import { ForbiddenException } from '@nestjs/common';
import cacheKeyEnum from '../../../common/enum/redisBase.enum.js';
import redisService from '../../../common/services/redis/redis.service.js';

export async function checkBlockingUser(
  {
    to,
    subject,
    data,
  }: {
    to: string;
    subject: string;
    data: any;
  },
  redisService: redisService,
) {
  let [blockedUser, attempts] = await Promise.all([
    redisService.getKeyTtl(
      redisService.cacheKey({
        filter: to,
        subject: cacheKeyEnum.block,
      }),
    ),
    redisService.getKey({
      key: redisService.cacheKey({
        filter: to,
        subject: cacheKeyEnum.emailAttempts,
      }),
    }),
  ]);
  if (blockedUser && blockedUser > 0)
    throw new ForbiddenException(
      `you are being blocked please wait for ${blockedUser}`,
    );

  if (!attempts) {
    attempts = (await redisService.setKey({
      key: redisService.cacheKey({
        filter: to,
        subject: cacheKeyEnum.emailAttempts,
      }),
      value: '0',
      ttl: 6 * 10,
    })) as string;
  }

  // incr attempts email
  await redisService.incrKey(
    redisService.cacheKey({
      filter: to,
      subject: cacheKeyEnum.emailAttempts,
    }),
  );

  // check attempts number
  if (Number(attempts) + 1 > 5) {
    await redisService
      .setKey({
        key: redisService.cacheKey({
          filter: to,
          subject: cacheKeyEnum.block,
        }),
        value: '1',
        ttl: 60 * 10,
      })
      .then(() => {
        throw new ForbiddenException('you are being blocked for 10min');
      });
  }
}

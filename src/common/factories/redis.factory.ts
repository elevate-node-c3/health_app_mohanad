import { ConfigService } from '@nestjs/config';
import { RedisModule } from 'nestjs-redis';
import { createClient } from 'redis';

export const redisFactory = () => ({
  provide: 'Redis_Client',
  useFactory: async (config: ConfigService) => {
    const client = createClient({
      url: config.get<string>('REDIS_URI'),
    });
    client.connect().then(() => {
      console.log('connected to redis');
    });
    return client;
  },

  inject: [ConfigService],
});

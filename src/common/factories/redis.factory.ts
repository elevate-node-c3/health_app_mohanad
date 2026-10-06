import { ConfigService } from '@nestjs/config';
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
  global : true,

  inject: [ConfigService],
});

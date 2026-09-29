import { ConfigModule } from '@nestjs/config';

export const configFactory = async () =>
  ConfigModule.forRoot({
    envFilePath: ['.env'],
    isGlobal: true,
  });

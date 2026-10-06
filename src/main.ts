import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app
    .connectMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://guest:guest@localhost:5672'],
        queue: 'notification',
        queueOptions: {
          durable: true,
        },
      },
    })
    .on('connect', () => {
      console.log('connected to message broker');
    });

  await app.startAllMicroservices();
  const port = config.get<string>('PORT');

  await app.listen(port ?? 3000);
  console.log(`server is listening on port:${port}`);
}
await bootstrap();

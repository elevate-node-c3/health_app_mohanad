import { ClientsModule, Transport } from '@nestjs/microservices';

export function notificationFactory() {
  return ClientsModule.register([
    {
      name: 'NOTIFICATION_SERVICE',
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://guest:guest@localhost:5672'],
        queue: 'notification',
        queueOptions: {
          durable: true,
        },
      },
    },
  ]);
}

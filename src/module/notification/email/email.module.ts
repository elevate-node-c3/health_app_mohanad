import { Module } from '@nestjs/common';
import { emailConsumer } from './email.consumer.js';
import { emailConsumerService } from './email.service.js';
import { emailService } from '../../../common/services/mailer/email.service.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  controllers: [emailConsumer],
  providers: [emailConsumerService, emailService],
})
export class emailModule {}

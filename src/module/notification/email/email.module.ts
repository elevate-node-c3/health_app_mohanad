import { Module } from '@nestjs/common';
import { emailConsumer } from './email.consumer.js';
import { emailConsumerService } from './email.service.js';
import { emailService } from '../../../common/services/mailer/email.service.js';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [emailConsumer],
  providers: [emailConsumerService, emailService, ConfigService],
})
export class emailModule {}

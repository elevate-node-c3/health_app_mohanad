import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import type { emailPayload } from '../../../common/types/emailPayload.type.js';
import { emailConsumerService } from './email.service.js';
import { notificationEnum } from '../../../common/enum/event.enum.js';

@Controller()
export class emailConsumer {
  constructor(private readonly _emailConsumerService: emailConsumerService) {}

  @EventPattern(notificationEnum.email)
  async consume(@Payload() data: emailPayload) {
    console.log('email has been sent');
    return await this._emailConsumerService.send(data);
  }
}

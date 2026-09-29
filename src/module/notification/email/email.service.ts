import { Injectable } from '@nestjs/common';
import { emailPayload } from '../../../common/types/emailPayload.type.js';
import { emailService } from '../../../common/services/mailer/email.service.js';

@Injectable()
export class emailConsumerService {
  constructor(private readonly _emailService: emailService) {}

  async send(data: emailPayload) {
    console.log(data);
    await this._emailService.sendEmail(data);
    console.log('email sent');
  }
}

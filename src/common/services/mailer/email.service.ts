import { Injectable } from '@nestjs/common';
import { transporter } from './transporter.js';
import { ConfigService } from '@nestjs/config';
import { emailTemplate } from './email.templetes.js';

export const sendEmail = async () => {};

@Injectable()
export class emailService {
  private _transporter = transporter;
  constructor(private readonly _config: ConfigService) {}

  async sendEmail({
    to,
    subject,
    data,
  }: {
    to: string;
    subject: string;
    data: any;
  }) {
    await this._transporter.sendMail({
      from: this._config.get<string>('MAIL_APP_SENDER'),
      to,
      subject,
      html: emailTemplate(data),
    });
  }
}

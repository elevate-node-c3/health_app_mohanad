import { ConfigService } from '@nestjs/config';
import nodeMailer from 'nodemailer';
const config = new ConfigService();
export const transporter = nodeMailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.get<string>('MAIL_APP_SENDER'),
    pass: config.get<string>('MAIL_APP_PASSWORD'),
  },
});

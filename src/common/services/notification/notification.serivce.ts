import { Injectable } from '@nestjs/common';
import { FirebaseProviderService } from './notification.provider.js';

@Injectable()
export class NotificationService {
  constructor(private readonly firebaseProvider: FirebaseProviderService) {}

  async sendToUser(params: {
    fcmToken: string;
    title: string;
    body: string;
    data?: any;
  }) {
    return await this.firebaseProvider.sendToDevice({
      token: params.fcmToken,
      title: params.title,
      body: params.body,
      data: params.data,
    });
  }
}

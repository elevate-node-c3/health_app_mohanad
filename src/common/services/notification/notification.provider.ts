import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging, Messaging } from 'firebase-admin/messaging';

@Injectable()
export class FirebaseProviderService {
  private readonly app: App;
  private readonly messaging: Messaging;
  private readonly config: ConfigService;

  constructor() {
    this.app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert({
              clientEmail: this.config.get<string>('client_email'),
              privateKey: this.config.get<string>('private_key'),
              projectId: this.config
                .get<string>('project_id')!
                .replace(/\\n/g, '\n'),
            }),
          });

    this.messaging = getMessaging(this.app);
  }

  async sendToDevice(params: {
    token: string;
    title: string;
    body: string;
    data?: Record<string, string>;
  }): Promise<string> {
    const message = {
      token: params.token,

      notification: {
        title: params.title,
        body: params.body,
      },

      ...(params.data && {
        data: params.data,
      }),
    };

    return this.messaging.send(message);
  }
}

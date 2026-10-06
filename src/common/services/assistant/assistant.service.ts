import { Injectable } from '@nestjs/common';
import { assistantProvider } from './assistant.provider.js';

@Injectable()
export class assistantService {
  constructor(private readonly _assistantProvider: assistantProvider) {}

  async ask(message: string) {
    return await this._assistantProvider.ask(message);
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssistantService } from './assistant.service.js';
import { AssistantController } from './assistant.controller.js';
import { Chat } from '../../database/models/chat.model.js';
import { Messages } from '../../database/models/messages.model.js';
import { Responses } from '../../database/models/responses.model.js';
import { ChatRepo } from '../../common/repository/chat.repo.js';
import { MessagesRepo } from '../../common/repository/messages.repo.js';
import { ResponsesRepo } from '../../common/repository/responses.repo.js';
import { assistantService } from '../../common/services/assistant/assistant.service.js';
import { assistantProvider } from '../../common/services/assistant/assistant.provider.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Chat, Messages, Responses]),
  ],
  controllers: [AssistantController],
  providers: [
    AssistantService,
    ChatRepo,
    MessagesRepo,
    ResponsesRepo,
    assistantService,
    assistantProvider,
    {
      provide: GoogleGenAI,
      useFactory: (config: ConfigService) =>
        new GoogleGenAI({ apiKey: config.getOrThrow<string>('GEMINI_API_KEY') }),
      inject: [ConfigService],
    },
  ],
})
export class AssistantModule {}

import { Injectable, NotFoundException } from '@nestjs/common';
import { ChatRepo } from '../../common/repository/chat.repo.js';
import { MessagesRepo } from '../../common/repository/messages.repo.js';
import { ResponsesRepo } from '../../common/repository/responses.repo.js';
import { CreateAssistantDto } from './dto/create-assistant.dto.js';
import { UpdateAssistantDto } from './dto/update-assistant.dto.js';
import { IUser } from '../../common/interfaces/user.interface.js';
import { assistantService } from '../../common/services/assistant/assistant.service.js';
import { chatReplayDTO } from './dto/chatReplay.dto.js';

@Injectable()
export class AssistantService {
  constructor(
    private readonly chatRepo: ChatRepo,
    private readonly messagesRepo: MessagesRepo,
    private readonly responsesRepo: ResponsesRepo,
    private readonly _assistantModel: assistantService,
  ) {}

  async createChat(createAssistantDto: CreateAssistantDto, user: IUser) {
    const { message } = createAssistantDto;
    const chat = await this.chatRepo.save({
      userId: user.id,
    });
    await this.messagesRepo.save({
      chatId: chat.id,
      timestamp: new Date(),
      userMessage: message,
    });

    const response = await this._assistantModel.ask(message);

    await this.responsesRepo.save({
      chatId: chat.id,
      responseMessage: response.text,
      timestamp: new Date(),
    });

    return response;
  }

  async replay(dto: chatReplayDTO) {
    const { chatId, message } = dto;
    const chat = await this.chatRepo.findOne({
      id: chatId,
    });

    if (!chat) throw new NotFoundException();
    await this.messagesRepo.save({
      chatId: chat.id,
      timestamp: new Date(),
      userMessage: message,
    });

    const response = await this._assistantModel.ask(message);

    await this.responsesRepo.save({
      chatId: chat.id,
      responseMessage: response.text,
      timestamp: new Date(),
    });

    return response;
  }

  async findAll(user: IUser) {
    return await this.chatRepo.find({
      where: {
        userId: user.id,
      },
    });
  }

  async findOne(id: string) {
    return await this.chatRepo.findOne(
      { id },
      {},
      {
        relations: {
          messages: true,
          responses: true,
        },
      },
    );
  }

  async update(id: string, updateAssistantDto: UpdateAssistantDto) {
    return `This action updates a #${id} assistant`;
  }

  async remove(id: string) {
    return this.chatRepo.update(
      { id },
      {
        deletedAt: new Date(),
      },
    );
  }
}

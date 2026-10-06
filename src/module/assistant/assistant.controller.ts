import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { AssistantService } from './assistant.service.js';
import { CreateAssistantDto } from './dto/create-assistant.dto.js';
import { UpdateAssistantDto } from './dto/update-assistant.dto.js';
import type { IUser } from '../../common/interfaces/user.interface.js';
import { authenticationGuard } from '../../common/guards/authentication.js';
import User from '../../common/decorators/user.decorator.js';
import { chatReplayDTO } from './dto/chatReplay.dto.js';

@UseGuards(authenticationGuard)
@Controller('assistant')
export class AssistantController {
  constructor(private readonly assistantService: AssistantService) {}

  @Post()
  async create(
    @Body() createAssistantDto: CreateAssistantDto,
    @User() user: IUser,
  ) {
    return await this.assistantService.createChat(createAssistantDto, user);
  }
  @Post(':chatId')
  async replay(@Body() message: string, @Param('chatId') chatId: string) {
    return await this.assistantService.replay({ message, chatId });
  }

  @Get()
  async findAll(@User() user: IUser) {
    return await this.assistantService.findAll(user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.assistantService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAssistantDto: UpdateAssistantDto,
  ) {
    return await this.assistantService.update(id, updateAssistantDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.assistantService.remove(id);
  }
}

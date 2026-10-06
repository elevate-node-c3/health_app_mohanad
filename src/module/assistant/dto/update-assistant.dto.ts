import { PartialType } from '@nestjs/mapped-types';
import { CreateAssistantDto } from './create-assistant.dto.js';

export class UpdateAssistantDto extends PartialType(CreateAssistantDto) {}

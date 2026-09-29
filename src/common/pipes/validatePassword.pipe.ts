import {
  ArgumentMetadata,
  BadRequestException,
  PipeTransform,
  ValidationPipe,
} from '@nestjs/common';
import { signUpDto } from '../../module/auth/dto/signUp.dto.js';

export class MatchPassword implements PipeTransform {
  transform(value: signUpDto, metadata: ArgumentMetadata) {
    if (value.password != value.confirm_password)
      throw new BadRequestException();
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { Question } from '../../database/models/question.model.js';

@Injectable()
export class QuestionRepo extends baseRepo<Question> {
  constructor(
    @InjectRepository(Question)
    questionRepository: Repository<Question>,
  ) {
    super(questionRepository);
  }
}
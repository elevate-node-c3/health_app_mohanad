import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { baseRepo } from './base.repo.js';
import { IClinic } from '../interfaces/clinic.interface.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { IArticles } from '../interfaces/article.interface.js';
import { Articles } from '../../database/models/articles.model.js';

@Injectable()
export class ArticleRepo extends baseRepo<IArticles> {
  constructor(
    @InjectRepository(Articles)
    articleRepository: Repository<Articles>,
  ) {
    super(articleRepository);
  }
}

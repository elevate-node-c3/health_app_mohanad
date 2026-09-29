import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IArticles } from '../../common/interfaces/article.interface.js';

@Entity()
export class Articles implements IArticles {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column('varchar')
  title: string;
  @Column('varchar')
  content: string;
  @Column('date')
  publishDate: Date;
  @Column('boolean')
  published: boolean;
}

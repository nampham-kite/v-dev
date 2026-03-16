import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { QuestionEntity } from '../entities/question.entity';

@Injectable()
export class QuestionRepository extends BaseRepository<QuestionEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(QuestionEntity, dataSource.createEntityManager());
  }
}

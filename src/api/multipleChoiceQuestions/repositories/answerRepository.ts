import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AnswerEntity } from '../entities/answer.entity';

@Injectable()
export class AnswerRepository extends BaseRepository<AnswerEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(AnswerEntity, dataSource.createEntityManager());
  }
}

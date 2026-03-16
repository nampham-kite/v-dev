import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SurveyEntity } from '../entities/survey.entity';

@Injectable()
export class SurveyRepository extends BaseRepository<SurveyEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(SurveyEntity, dataSource.createEntityManager());
  }
}

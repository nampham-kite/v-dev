import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TopicEntity } from '../entities/topic.entity';

@Injectable()
export class TopicRepository extends BaseRepository<TopicEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(TopicEntity, dataSource.createEntityManager());
  }
}

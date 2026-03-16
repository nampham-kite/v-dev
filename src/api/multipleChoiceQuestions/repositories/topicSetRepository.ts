import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TopicSetEntity } from '../entities/topicSet.entity';

@Injectable()
export class TopicSetRepository extends BaseRepository<TopicSetEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(TopicSetEntity, dataSource.createEntityManager());
  }
}

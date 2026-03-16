import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LabelEntity } from '../entities/label.entity';

@Injectable()
export class LabelRepository extends BaseRepository<LabelEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(LabelEntity, dataSource.createEntityManager());
  }
}

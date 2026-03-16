import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AttachmentEntity } from '../entities/attachment.entity';

@Injectable()
export class AttachmentRepository extends BaseRepository<AttachmentEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(AttachmentEntity, dataSource.createEntityManager());
  }
}

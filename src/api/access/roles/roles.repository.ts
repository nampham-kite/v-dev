import { BaseRepository } from '@/api/base/base.repository';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RoleEntity } from './entities/role.entity';

@Injectable()
export class RolesRepository extends BaseRepository<RoleEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(RoleEntity, dataSource.manager);
  }
}

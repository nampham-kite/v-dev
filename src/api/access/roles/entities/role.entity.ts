import { PermissionMapper } from '@/api/access/permissions/permissions.mapper';
import { RoleResDto } from '@/api/access/roles/dtos/role.res.dto';
import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  PrimaryColumn,
} from 'typeorm';
import { v7 } from 'uuid';
import { PermissionEntity } from '../../permissions/entities/permission.entity';

@Entity({ name: 'roles' })
export class RoleEntity extends AbstractEntity {
  @PrimaryColumn({ name: 'id', type: 'uuid' })
  id: string;

  @Index('IDX_role_slug_unique', { unique: true })
  @Column({
    type: 'varchar',
    nullable: false,
    length: 50,
  })
  slug: string;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 50,
  })
  name: string;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  active: boolean;

  @ManyToMany(() => PermissionEntity, (permission) => permission.id, {
    cascade: true,
  })
  @JoinTable({
    name: 'roles_permissions',
    joinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'permission_id',
      referencedColumnName: 'id',
    },
  })
  permissions: PermissionEntity[];

  constructor(role?: Partial<RoleEntity>) {
    super();
    this.id = v7();
    Object.assign(this, role);
  }

  public toDtoWithRelations(): RoleResDto {
    const dto = new RoleResDto();
    dto.id = this.id;
    dto.name = this.name;
    dto.permissions = this.permissions?.map((p) => PermissionMapper.toDto(p));
    dto.active = this.active;
    return dto;
  }
}

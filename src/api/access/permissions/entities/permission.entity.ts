import { AbstractEntity } from '@/database/entities/abstract.entity';
import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { v7 } from 'uuid';

@Entity({ name: 'permissions' })
export class PermissionEntity extends AbstractEntity {
  @PrimaryColumn({ name: 'id', type: 'uuid' })
  id: string;

  @Index('IDX_permission_slug', { unique: true })
  @Column({
    type: 'varchar',
    nullable: false,
    length: 200,
  })
  slug: string;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 160,
  })
  description: string;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  active: boolean;

  constructor(permission?: Partial<PermissionEntity>) {
    super();
    this.id = v7();
    Object.assign(this, permission);
  }
}

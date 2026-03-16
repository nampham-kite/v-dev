import { PermissionEntity } from '@/api/access/permissions/entities/permission.entity';
import { PermissionMapper } from '@/api/access/permissions/permissions.mapper';
import { RoleEntity } from '@/api/access/roles/entities/role.entity';
import { RoleMapper } from '@/api/access/roles/roles.mapper';
import { UserStatus } from '@/api/user/constants/user-status.enum';
import { UserResDto } from '@/api/user/dto/user.res.dto';
import { AbstractEntity } from '@/database/entities/abstract.entity';
import { hashPassword as hashPass } from '@/utils/password.util';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { v7 } from 'uuid';
import { SessionEntity } from './session.entity';

@Entity('user')
export class UserEntity extends AbstractEntity {
  @PrimaryColumn('uuid', { primaryKeyConstraintName: 'PK_user_id' })
  id: string;
  @Column({
    length: 50,
    nullable: true,
  })
  @Index('UQ_user_username', {
    where: '"deleted_at" IS NULL',
    unique: true,
  })
  username: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  firstName: string;
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  lastName: string;
  @Column()
  @Index('UQ_user_email', { where: '"deleted_at" IS NULL', unique: true })
  email!: string;

  @Column({ default: '' })
  phoneNumber?: string;

  @Column()
  password!: string;
  @Column({ default: '' })
  bio?: string;
  @Column({ default: '' })
  image?: string;
  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
  })
  isSuperUser: boolean;
  @DeleteDateColumn({
    type: 'timestamptz',
    default: null,
  })
  deletedAt: Date;
  @OneToMany(() => SessionEntity, (session) => session.user)
  sessions?: SessionEntity[];
  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.Active,
    nullable: false,
  })
  status: UserStatus;
  @ManyToMany(() => RoleEntity, (role) => role.id, {
    cascade: true,
  })
  @JoinTable({
    name: 'users_roles',
    joinColumn: {
      name: 'user_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
  })
  roles: RoleEntity[];
  @ManyToMany(() => PermissionEntity, (permission) => permission.id, {
    cascade: true,
  })
  @JoinTable({
    name: 'users_permissions',
    joinColumn: {
      name: 'user_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'permission_id',
      referencedColumnName: 'id',
    },
  })
  permissions: PermissionEntity[];

  constructor(data?: Partial<UserEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      this.password = await hashPass(this.password);
    }
  }

  public toDtoWithRelations(): UserResDto {
    const dto = new UserResDto();
    console.log(this);
    dto.id = this.id;
    dto.username = this.username;
    dto.firstName = this.firstName;
    dto.lastName = this.lastName;
    dto.permissions = this.permissions?.map(PermissionMapper.toDto);
    dto.roles = this.roles?.map(RoleMapper.toDto);
    dto.isSuperUser = this.isSuperUser;
    dto.status = this.status;
    return dto;
  }
}

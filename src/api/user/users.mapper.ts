import { PermissionMapper } from '@/api/access/permissions/permissions.mapper';
import { RoleMapper } from '@/api/access/roles/roles.mapper';
import { CreateUserReqDto } from '@/api/user/dto/create-user.req.dto';
import { UpdateUserReqDto } from '@/api/user/dto/update-user.req.dto';
import { UserResDto } from '@/api/user/dto/user.res.dto';
import { UserEntity } from '@/api/user/entities/user.entity';
import { plainToInstance } from 'class-transformer';

export class UsersMapper {
  public static toDto({
    id,
    username,
    firstName,
    lastName,
    bio,
    isSuperUser,
    status,
  }: UserEntity): UserResDto {
    return Object.assign(new UserResDto(), {
      id,
      username,
      firstName,
      lastName,
      bio,
      isSuperUser,
      status,
    });
  }

  public static toCreateEntity(dto: CreateUserReqDto): UserEntity {
    return plainToInstance(UserEntity, dto);
  }

  public static toUpdateEntity(
    entity: UserEntity,
    dto: UpdateUserReqDto,
  ): UserEntity {
    return plainToInstance(UserEntity, { ...entity, ...dto });
  }

  public toDtoWithRelations({
    id,
    username,
    firstName,
    lastName,
    bio,
    permissions,
    roles,
    isSuperUser,
    status,
  }: UserEntity): UserResDto {
    const dto = Object.assign(new UserResDto(), {
      id,
      username,
      firstName,
      bio,
      lastName,
      isSuperUser,
      status,
    });
    dto.permissions = permissions?.map(PermissionMapper.toDto);
    dto.roles = roles?.map(RoleMapper.toDto);
    return dto;
  }
}

import { PermissionEntity } from '@/api/access/permissions/entities/permission.entity';
import { PermissionMapper } from '@/api/access/permissions/permissions.mapper';
import { CreateRoleReqDto } from '@/api/access/roles/dtos/create-role.req.dto';
import { RoleResDto } from '@/api/access/roles/dtos/role.res.dto';
import { UpdateRoleReqDto } from '@/api/access/roles/dtos/update-role.req.dto';
import { RoleEntity } from '@/api/access/roles/entities/role.entity';
import slugify from 'slugify';

export class RoleMapper {
  public static toDto(entity: RoleEntity): RoleResDto {
    const dto = new RoleResDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.active = entity.active;
    return dto;
  }

  public static async toDtoWithRelations(
    entity: RoleEntity,
  ): Promise<RoleResDto> {
    const dto = new RoleResDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.permissions = entity.permissions.map(PermissionMapper.toDto);
    dto.active = entity.active;
    return dto;
  }

  public static toCreateEntity(dto: CreateRoleReqDto): RoleEntity {
    const entity = new RoleEntity();
    entity.name = dto.name;
    entity.slug = slugify(dto.name);
    entity.permissions = dto.permissions.map(
      (id) => new PermissionEntity({ id }),
    );
    entity.active = true;
    return entity;
  }

  public static toUpdateEntity(
    entity: RoleEntity,
    dto: UpdateRoleReqDto,
  ): RoleEntity {
    entity.name = dto.name;
    entity.slug = slugify(dto.name);
    entity.permissions = dto.permissions.map(
      (id) => new PermissionEntity({ id }),
    );
    entity.active = dto.active;
    return entity;
  }
}

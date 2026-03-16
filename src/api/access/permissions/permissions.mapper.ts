import { CreatePermissionReqDto } from '@/api/access/permissions/dtos/create-permission.req.dto';
import { PermissionResDto } from '@/api/access/permissions/dtos/permission.res.dto';
import { UpdatePermissionReqDto } from '@/api/access/permissions/dtos/update-permission.req.dto';
import { PermissionEntity } from '@/api/access/permissions/entities/permission.entity';
import { plainToInstance } from 'class-transformer';

export class PermissionMapper {
  public static toDto(entity: PermissionEntity): PermissionResDto {
    return plainToInstance(PermissionResDto, entity);
  }

  public static toCreateEntity(dto: CreatePermissionReqDto): PermissionEntity {
    return plainToInstance(PermissionEntity, dto);
  }

  public static toUpdateEntity(
    entity: PermissionEntity,
    dto: UpdatePermissionReqDto,
  ): PermissionEntity {
    return plainToInstance(PermissionEntity, dto);
  }
}

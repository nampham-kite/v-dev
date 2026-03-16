import { PermissionResDto } from '@/api/access/permissions/dtos/permission.res.dto';
import { BaseResDto } from '@/api/base/dto/base.res.dto';
import { Expose } from 'class-transformer';

export class RoleResDto extends BaseResDto {
  @Expose()
  id: string;
  @Expose()
  name: string;
  @Expose()
  permissions: PermissionResDto[];
  @Expose()
  active: boolean;
}

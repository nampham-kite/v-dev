import { BaseResDto } from '@/api/base/dto/base.res.dto';
import { Expose } from 'class-transformer';

export class PermissionResDto extends BaseResDto {
  @Expose()
  id: string;
  @Expose()
  slug: string;
  @Expose()
  description: string;
  @Expose()
  active: boolean;
}

import { PermissionType } from '@/api/access/permissions/types/permissions.type';
import { SetMetadata } from '@nestjs/common';

export const HAS_PERMISSION = 'HAS_PERMISSION';
export const HasPermissions = (...permissions: PermissionType[]) =>
  SetMetadata(HAS_PERMISSION, permissions);

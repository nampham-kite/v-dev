import { PERMISSIONS } from '@/api/access/permissions/constants/permissions.constant';

type Flatten<T, Prefix extends string = ''> = {
  [K in keyof T]: T[K] extends readonly string[]
    ? `${Prefix}${K & string}.${T[K][number]}`
    : T[K] extends Record<string, any>
      ? Flatten<T[K], `${Prefix}${K & string}.`>
      : never;
}[keyof T];

export type PermissionType = Flatten<typeof PERMISSIONS>;

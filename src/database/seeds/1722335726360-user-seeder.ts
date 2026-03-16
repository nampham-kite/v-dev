import { PermissionEntity } from '@/api/access/permissions/entities/permission.entity';
import { PermissionType } from '@/api/access/permissions/types/permissions.type';
import { RoleEntity } from '@/api/access/roles/entities/role.entity';
import { RolesType } from '@/api/access/roles/types/roles.type';
import { UserEntity } from '@/api/user/entities/user.entity';
import { SYSTEM_USER_ID } from '@/constants/app.constant';
import { DataSource, In } from 'typeorm';
import { Seeder, SeederFactoryManager } from 'typeorm-extension';

const rootUser = new UserEntity({
  username: 'root',
  firstName: 'Root',
  lastName: 'Sudo',
  isSuperUser: true,
  email: 'root@vmaster.com',
  password: '11111111',
  bio: "Hello, I'm Root",
  createdBy: SYSTEM_USER_ID,
  updatedBy: SYSTEM_USER_ID,
});
type PermissionSeedType = { slug: PermissionType; description: string };
type RoleAndPermissionType = {
  slug: RolesType;
  description: string;
  permissions: PermissionSeedType[];
};
const USER: RoleAndPermissionType = {
  slug: 'user',
  description: 'Người dùng',
  permissions: [],
};
const ADMIN: RoleAndPermissionType = {
  slug: 'admin',
  description: 'Quản trị viên',
  permissions: [
    {
      slug: 'admin.access.permissions.read',
      description: 'Xem quyền',
    },
    {
      slug: 'admin.access.permissions.create',
      description: 'Tạo quyền',
    },
    {
      slug: 'admin.access.permissions.update',
      description: 'Sửa quyền',
    },
    {
      slug: 'admin.access.permissions.delete',
      description: 'Xóa quyền',
    },
    {
      slug: 'admin.access.roles.read',
      description: 'Xem vai trò',
    },
    {
      slug: 'admin.access.roles.create',
      description: 'Tạo vai trò',
    },
    {
      slug: 'admin.access.roles.update',
      description: 'Sửa vai trò',
    },
    {
      slug: 'admin.access.roles.delete',
      description: 'Xóa vai trò',
    },
    {
      slug: 'admin.users.read',
      description: 'Xem người dùng',
    },
    {
      slug: 'admin.users.create',
      description: 'Tạo người dùng',
    },
    {
      slug: 'admin.users.update',
      description: 'Sửa người dùng',
    },
    {
      slug: 'admin.users.delete',
      description: 'Xóa người dùng',
    },
  ],
};
const MANAGER: RoleAndPermissionType = {
  slug: 'manager',
  description: 'Quản trị viên',
  permissions: [
    {
      slug: 'admin.access.permissions.read',
      description: 'Xem quyền',
    },
    {
      slug: 'admin.access.permissions.create',
      description: 'Tạo quyền',
    },
    {
      slug: 'admin.access.permissions.update',
      description: 'Sửa quyền',
    },
    {
      slug: 'admin.access.permissions.delete',
      description: 'Xóa quyền',
    },
    {
      slug: 'admin.access.roles.read',
      description: 'Xem vai trò',
    },
    {
      slug: 'admin.access.roles.create',
      description: 'Tạo vai trò',
    },
    {
      slug: 'admin.access.roles.update',
      description: 'Sửa vai trò',
    },
    {
      slug: 'admin.access.roles.delete',
      description: 'Xóa vai trò',
    },
    {
      slug: 'admin.users.read',
      description: 'Xem người dùng',
    },
    {
      slug: 'admin.users.create',
      description: 'Tạo người dùng',
    },
    {
      slug: 'admin.users.update',
      description: 'Sửa người dùng',
    },
    {
      slug: 'admin.users.delete',
      description: 'Xóa người dùng',
    },
  ],
};
const ROLE_AND_PERMISSIONS: { [key in RolesType]?: RoleAndPermissionType } = {
  admin: ADMIN,
  manager: MANAGER,
  user: USER,
};

export class UserSeeder1722335726360 implements Seeder {
  track = false;

  public async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<any> {
    return dataSource.transaction(async (manager) => {
      const roleNames = Object.keys(ROLE_AND_PERMISSIONS);
      // Distinct permissions contained in all roles
      const permissions = Array.from(
        new Map(
          roleNames.reduce(
            (acc: any[], r) =>
              acc.concat(
                ROLE_AND_PERMISSIONS[r].permissions.map((p) => [p.slug, p]),
              ),
            [],
          ),
        ).values(),
      ) as PermissionSeedType[];
      // Getting slugs form permissions
      const permissionSlugs = permissions.map((p) => p.slug);
      // Getting existing permissions from the DB
      const existingPermissions = await manager
        .getRepository(PermissionEntity)
        .find({
          where: { slug: In(permissionSlugs) },
        });
      // Mapping all permissions to permission entities
      const validPermissions = permissions.map((p) => {
        const existing = existingPermissions.find((e) => e.slug === p.slug);
        if (existing) {
          return existing;
        }
        return new PermissionEntity({
          ...p,
          createdBy: SYSTEM_USER_ID,
          updatedBy: SYSTEM_USER_ID,
        });
      });
      // Creating / updating permissions
      const savedPermissions = (
        await manager.getRepository(PermissionEntity).save(validPermissions)
      ).reduce((acc, p) => {
        return { ...acc, [p.slug]: p };
      }, {});

      // Creating roles
      const roles = roleNames.map((name) => {
        const permissions = ROLE_AND_PERMISSIONS[name].permissions.map(
          (p) => savedPermissions[p.slug],
        );
        return new RoleEntity({
          slug: ROLE_AND_PERMISSIONS[name].slug,
          name,
          permissions,
          createdBy: SYSTEM_USER_ID,
          updatedBy: SYSTEM_USER_ID,
        });
      });
      // Getting slugs form roles
      const roleSlugs = roles.map((p) => p.slug);
      // Getting existing roles from the DB
      const existingRoles = await manager.getRepository(RoleEntity).find({
        where: { slug: In(roleSlugs) },
        relations: { permissions: true },
      });
      // Mapping all roles to role entities
      const validRoles = await Promise.all(
        roles.map(async (r) => {
          const existing = existingRoles.find((e) => e.slug === r.slug);
          if (existing) {
            if (Object.keys(ROLE_AND_PERMISSIONS).includes(existing.slug)) {
              existing.permissions = [
                ...existing.permissions,
                ...ROLE_AND_PERMISSIONS[existing.slug].permissions.map(
                  (p) => savedPermissions[p.slug],
                ),
              ];
            }
            return existing;
          }
          return r;
        }),
      );

      const savedRoles = await manager
        .getRepository(RoleEntity)
        .save(validRoles);

      const userRepo = manager.getRepository(UserEntity);

      const dbRootUser = await userRepo.findOne({
        where: { username: rootUser.username },
        relations: { roles: true },
      });
      if (!dbRootUser) {
        rootUser.roles = [savedRoles.find((r) => r.slug === 'admin')];

        await userRepo.save(rootUser);
      } else {
        dbRootUser.roles = [savedRoles.find((r) => r.slug === 'admin')];
        await userRepo.save(dbRootUser);
      }

      const userFactory = factoryManager.get(UserEntity);
      const dbFakeUser = await userFactory.saveMany(10);
      dbFakeUser.map(
        (u) => (u.roles = [savedRoles.find((r) => r.slug === 'user')]),
      );
      await userRepo.save(dbFakeUser);
    });
  }
}

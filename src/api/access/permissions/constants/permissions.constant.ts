export const PERMISSIONS = {
  admin: {
    access: {
      roles: ['read', 'create', 'update', 'delete'] as const,
      permissions: ['read', 'create', 'update', 'delete'] as const,
    },
    users: ['read', 'create', 'update', 'delete'] as const,
  },
};

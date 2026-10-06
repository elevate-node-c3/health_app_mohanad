import { SetMetadata } from '@nestjs/common';

import { userRole } from '../enum/user.Role.enum.js';

export const accessRolesMetaDate = (
  roles: string[] = [userRole.user, userRole.guest],
) => {
  return SetMetadata('accessRoles', roles);
};

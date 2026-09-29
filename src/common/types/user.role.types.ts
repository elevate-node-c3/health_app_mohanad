import { userRole } from '../enum/user.Role.enum.js';

export type userTypes =
  userRole.user | userRole.admin | userRole.doctor | userRole.guest;

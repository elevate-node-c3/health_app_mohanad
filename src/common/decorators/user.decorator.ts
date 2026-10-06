import { createParamDecorator } from '@nestjs/common';
import { IUser } from '../interfaces/user.interface.js';
import { Request } from 'express';

const User = createParamDecorator((data: IUser, ctx) => {
  return async () => {
    const req: Request = ctx.switchToHttp().getRequest();
    return req.user;
  };
});

export default User;

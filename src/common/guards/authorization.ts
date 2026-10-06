import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  reflector: Reflector;
  constructor() {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const roles: string[] = this.reflector.getAllAndOverride('access-role', [
      context.getHandler(),
      context.getClass(),
    ]) ?? ['user'];
    let req: Request;
    let userRole: string;
    switch (context.getType()) {
      case 'http':
        req = context.switchToHttp().getRequest();
        userRole = req.decoded.role;
        if (!roles.includes(userRole)) return false;
        break;
      case 'ws':
        req = context.switchToWs().getClient();

        break;
      case 'rpc':
        req = context.switchToRpc().getContext();
        break;
    }

    return true;
  }
}

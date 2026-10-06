import { BadRequestException, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';

export class preAuthenticate implements NestMiddleware {
  use(req: Request, res: Response, next: (error?: any) => void) {
    if (!req.headers['authorization'])
      throw new BadRequestException('invalid token');

    return next();
  }
}

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class UserIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // In a real application, this would extract userId from JWT token or session
    // For this assignment, we'll use a mock userId from header or default to 'user-1'
    const userId = req.headers['x-user-id'] || 'user-1';
    req['userId'] = userId as string;
    next();
  }
}


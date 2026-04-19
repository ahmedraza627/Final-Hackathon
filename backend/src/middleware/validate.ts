import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

type SchemaBundle = {
  body?: z.ZodType<unknown>;
  query?: z.ZodType<unknown>;
  params?: z.ZodType<unknown>;
};

export function validate(schemas: SchemaBundle) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body) as Record<string, unknown>;
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as Request['query'];
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as Request['params'];
      }
      next();
    } catch (e) {
      if (e instanceof z.ZodError) {
        next(e);
        return;
      }
      next(new AppError(400, 'INVALID_REQUEST', 'Invalid request'));
    }
  };
}

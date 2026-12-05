import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { badRequest } from '../utils/app-error.js';

type RequestSchemas = {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
};

type ValidationIssue = {
  location: 'body' | 'params' | 'query';
  field: string;
  message: string;
};

/**
 * Validates parts of the request with zod schemas.
 * On success, the parsed (cleaned) values replace the originals.
 * On failure, responds 400 with a list of problems per field.
 *
 * Usage: router.post('/', validate({ body: createTaskSchema }), controller.create)
 */
export function validate(schemas: RequestSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const issues: ValidationIssue[] = [];

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (result.success) {
        req.body = result.data;
      } else {
        issues.push(...toIssues('body', result.error));
      }
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (result.success) {
        req.params = result.data as Request['params'];
      } else {
        issues.push(...toIssues('params', result.error));
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (result.success) {
        // In Express 5 `req.query` is read-only, so we redefine it with the parsed value
        Object.defineProperty(req, 'query', { value: result.data, writable: true });
      } else {
        issues.push(...toIssues('query', result.error));
      }
    }

    if (issues.length > 0) {
      next(badRequest('Validation failed', issues));
      return;
    }

    next();
  };
}

function toIssues(location: ValidationIssue['location'], error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    location,
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

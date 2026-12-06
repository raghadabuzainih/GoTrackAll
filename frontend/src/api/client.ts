// A small wrapper around fetch() for talking to the backend.
//
//   const tasks = await api.get<Task[]>('/tasks', { status: 'not_done' });
//   const task  = await api.post<Task>('/tasks', { title: 'Renew gym', deadline: '2026-12-27' });
//
// It always sends the auth cookie, sends/reads JSON, unwraps { data }, and turns
// error responses into an ApiError you can catch.

import { API_URL } from '../config';
import type { ApiErrorBody, ApiSuccess, ValidationIssue } from '../types/api';

/** An error returned by the API (or a network problem, with status 0). */
export class ApiError extends Error {
  status: number;
  details: ValidationIssue[];

  constructor(status: number, message: string, details: ValidationIssue[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// Called when the session has expired (any 401 outside /auth/*). Set by AuthProvider.
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

type QueryParams = Record<string, string | number | boolean | undefined>;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: QueryParams;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(API_URL + path);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      // Send the httpOnly auth cookie with every request (the API is on another port)
      credentials: 'include',
      headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?');
  }

  // Every API response is JSON; null if the body is empty or not JSON
  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    // Logged out behind our back (token expired, or password changed on another device).
    // /auth/* is excluded: a wrong password on the login page is a normal 401.
    if (response.status === 401 && !path.startsWith('/auth/')) {
      unauthorizedHandler?.();
    }

    const errorBody = json as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      errorBody?.error?.message ?? `Request failed (${response.status})`,
      errorBody?.error?.details ?? [],
    );
  }

  return (json as ApiSuccess<T>).data;
}

/** Shortcuts for the four HTTP methods the API uses. */
export const api = {
  get: <T>(path: string, query?: QueryParams) => apiRequest<T>(path, { query }),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
};

/**
 * Turns the API's validation details into { fieldName: message },
 * the shape Formik's setErrors() expects.
 */
export function toFieldErrors(error: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (error instanceof ApiError) {
    for (const issue of error.details) {
      if (issue.location === 'body' && issue.field && !fieldErrors[issue.field]) {
        fieldErrors[issue.field] = issue.message;
      }
    }
  }
  return fieldErrors;
}

/** A readable message for any error (for snackbars / alerts). */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong';
}

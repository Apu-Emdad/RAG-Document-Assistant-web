import baseAxios, { isAxiosError } from 'axios';
import type { Result } from './types';

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export const axios = baseAxios.create({ baseURL: API_URL });

/** The API's `message` for a failed request, or a fallback. */
export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong',
): string => {
  if (isAxiosError<Result>(error)) {
    return error.response?.data?.message ?? 'Could not reach the server';
  }
  return fallback;
};

import { z } from 'zod';

export const ACCEPTED_EXTENSIONS = ['md', 'txt', 'pdf'];
/** The API refuses a bigger file too. Keep both numbers the same. */
export const MAX_FILE_SIZE_MB = 5;
/** The most files the API takes in one upload. */
export const MAX_FILES = 10;

export const getExtension = (fileName: string): string =>
  fileName.split('.').pop()?.toLowerCase() ?? '';

export const documentFileSchema = z
  .instanceof(File)
  .refine(
    (file) => ACCEPTED_EXTENSIONS.includes(getExtension(file.name)),
    'Wrong file type. Use a .md, .txt or .pdf file.',
  )
  .refine(
    (file) => file.size <= MAX_FILE_SIZE_MB * 1024 * 1024,
    `This file is too big. The limit is ${MAX_FILE_SIZE_MB} MB.`,
  );

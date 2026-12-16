import dayjs from 'dayjs';

export const formatDate = (value: string | Date): string => {
  return dayjs(value).format('DD MMM YYYY');
};

/** A date with the time, e.g. 16 Dec 2026, 8:33 PM. */
export const formatDateTime = (value: string | Date): string => {
  return dayjs(value).format('DD MMM YYYY, h:mm A');
};

/** A time in milliseconds as text, e.g. 17.3s, or 3m 2s from one minute up. */
export const formatDuration = (ms: number): string => {
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;

  const wholeSeconds = Math.round(seconds);
  return `${Math.floor(wholeSeconds / 60)}m ${wholeSeconds % 60}s`;
};

/** The words of a question that are worth marking in a result (4 letters or more). */
export const getQueryWords = (question: string): string[] => {
  return question.match(/[\p{L}\p{N}]{4,}/gu) ?? [];
};

/** A size in bytes as text, e.g. 1.5 MB. */
export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

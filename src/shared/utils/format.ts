import dayjs from 'dayjs';

export const formatDate = (value: string | Date): string => {
  return dayjs(value).format('DD MMM YYYY');
};

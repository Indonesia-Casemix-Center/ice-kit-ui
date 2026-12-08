import type { DatePickerFormat } from '~/shared/format-time';

import { fDateTime } from '~/shared/format-time';

import { Tag } from './tag';

import type { TagProps } from './tag';

// ----------------------------------------------------------------------

export type DateTimeProps = Omit<TagProps, 'children'> & {
  date: DatePickerFormat;
  /** dayjs format template. Default `DD MMM YYYY HH:mm`. */
  format?: string;
};

/** Formatted date/time tag. Renders nothing for invalid dates. */
export function DateTime({
  date,
  format = 'DD MMM YYYY HH:mm',
  variant = 'outlined',
  color = 'default',
  sx,
  ...other
}: DateTimeProps) {
  const formatted = fDateTime(date, format);
  if (formatted === 'Invalid date') return null;

  return (
    <Tag
      color={color}
      variant={variant}
      sx={[
        { width: 'fit-content', maxWidth: 'unset', minWidth: 0, fontWeight: 400 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {formatted}
    </Tag>
  );
}

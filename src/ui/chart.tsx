import type { Theme, SxProps } from '@mui/material/styles';

import { lazy, Suspense, useState, useEffect } from 'react';

import Box from '@mui/material/Box';

// ----------------------------------------------------------------------

type ApexLike = {
  type?: string;
  series?: unknown;
  options?: unknown;
  width?: string | number;
  height?: string | number;
};

// `react-apexcharts` is an OPTIONAL peer dependency, loaded lazily.
const LazyChart = lazy(() =>
  import('react-apexcharts').then((m) => ({ default: m.default as React.ComponentType<ApexLike> }))
);

export type ChartProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  type: string;
  series: unknown;
  options?: unknown;
  sx?: SxProps<Theme>;
};

export function Chart({ type, series, options, sx, ...other }: ChartProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  return (
    <Box
      dir="ltr"
      sx={[
        { width: '100%', flexShrink: 0, position: 'relative' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {isClient && (
        <Suspense fallback={null}>
          <LazyChart type={type} series={series} options={options} width="100%" height="100%" />
        </Suspense>
      )}
    </Box>
  );
}

import Stack from '@mui/material/Stack';
import Box, { type BoxProps } from '@mui/material/Box';

type BaseResourceRendererProps = {
  resource: any;
  children?: React.ReactNode;
  actions?: React.ReactNode;
} & Omit<BoxProps, 'children' | 'key' | 'resource'>;

export function BaseResourceRenderer({
  resource,
  children,
  actions,
  ...boxProps
}: BaseResourceRendererProps) {
  return (
    <Box key={resource.id} {...boxProps} sx={{ mb: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>{children}</Box>
        {actions != null && (
          <Stack direction="row" spacing={0} alignItems="center">
            {actions}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

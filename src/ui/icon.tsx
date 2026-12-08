import type { IconifyIcon } from '@iconify/react';

import { useId } from 'react';
import { addIcon, Icon as IconifyReactIcon } from '@iconify/react';

import { styled } from '@mui/material/styles';

import { icons } from './icons';

import type { IconName } from './icons';

// ----------------------------------------------------------------------

let registered = false;

// Icon sets omit width/height when it equals the collection default (24); Iconify would assume 16.
function registerIcons() {
  if (registered) return;
  Object.entries(icons).forEach(([name, data]) =>
    addIcon(name, { width: 24, height: 24, ...(data as IconifyIcon) })
  );
  registered = true;
}

export type IconProps = Omit<React.ComponentProps<typeof IconRoot>, 'icon'> & {
  /** Bundled icon name (all icons the library uses are bundled; other Iconify names load online). */
  icon: IconName | (string & {});
  width?: number | string;
  height?: number | string;
};

export function Icon({ icon, width = 20, height, sx, ...other }: IconProps) {
  const id = useId();
  registerIcons();

  return (
    <IconRoot
      ssr
      id={id}
      icon={icon}
      sx={[
        { width, height: height ?? width, flexShrink: 0, display: 'inline-flex' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    />
  );
}

const IconRoot = styled(IconifyReactIcon)``;

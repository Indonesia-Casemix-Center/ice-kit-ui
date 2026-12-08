import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';

import { useOptionalIceKit } from '~/provider/ice-kit-provider';

// ----------------------------------------------------------------------

export type BreadcrumbLink = {
  name?: string;
  href?: string;
  icon?: React.ReactNode;
};

export type BreadcrumbsProps = {
  heading?: string;
  links?: BreadcrumbLink[];
  action?: React.ReactNode;
  sx?: SxProps<Theme>;
  /** Override link rendering (e.g. router link). Falls back to provider `renderLink`, then `<a>`. */
  renderLink?: (props: { href: string; children: React.ReactNode }) => React.ReactNode;
};

export function Breadcrumbs({ heading, links = [], action, sx, renderLink }: BreadcrumbsProps) {
  const providerRender = useOptionalIceKit()?.renderLink;
  const render = renderLink ?? providerRender;
  const lastIndex = links.length - 1;

  return (
    <Box sx={[{ mb: 3 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
        <Box sx={{ flexGrow: 1 }}>
          {heading && (
            <Typography variant="h4" sx={{ mb: 2 }}>
              {heading}
            </Typography>
          )}
          {links.length > 0 && (
            <MuiBreadcrumbs>
              {links.map((link, index) => {
                const content = (
                  <>
                    {link.icon}
                    {link.name}
                  </>
                );
                if (!link.href || index === lastIndex) {
                  return (
                    <Typography key={link.name ?? index} variant="body2" color="text.disabled">
                      {content}
                    </Typography>
                  );
                }
                return render ? (
                  <span key={link.name ?? index}>
                    {render({ href: link.href, children: content })}
                  </span>
                ) : (
                  <Link
                    key={link.name ?? index}
                    href={link.href}
                    variant="body2"
                    color="text.primary"
                    underline="hover"
                  >
                    {content}
                  </Link>
                );
              })}
            </MuiBreadcrumbs>
          )}
        </Box>
        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Box>
    </Box>
  );
}

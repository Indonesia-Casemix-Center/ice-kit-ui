// Theme, labels (default text is Indonesian), locale and currency.
import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { IceKitProvider, createIceTheme } from '@indonesia-casemix-center/ice-kit-ui';
import type { IceClient } from '@indonesia-casemix-center/ice-kit-ui';
import '@indonesia-casemix-center/ice-kit-ui/tokens.css'; // optional: --ice-* CSS variables

export function EnglishShell({ client, children }: { client: IceClient; children: ReactNode }) {
  return (
    <ThemeProvider theme={createIceTheme('dark')}>
      <IceKitProvider
        client={client}
        locale="en-US"
        currency="USD"
        labels={{ 'common.close': 'Close' }} // keys: see `defaultLabels`
        onNotify={(message, severity) => console.log(severity, message)}
      >
        {children}
      </IceKitProvider>
    </ThemeProvider>
  );
}

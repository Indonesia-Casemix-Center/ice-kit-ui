// The smallest working setup: claim page backed by the claims-console backend contract.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  IceKitProvider,
  IntegratedViewer,
  createIceClient,
  createFetchRequest,
} from '@indonesia-casemix-center/ice-kit-ui';

const queryClient = new QueryClient();

const client = createIceClient({
  request: createFetchRequest({
    baseUrl: '/api',
    // Called on every request, so a refreshed token is picked up.
    headers: () => ({ Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` }),
  }),
  baseUrl: '/api', // root for direct DICOM fetches; same value as above
});

export function ClaimPage({ sep }: { sep: string }) {
  return (
    <QueryClientProvider client={queryClient}>
      <IceKitProvider client={client}>
        <IntegratedViewer
          fetchKey={sep}
          fetchStrategy={async () => (await client.getClaimDetailBySep!(sep)).data}
          breadcrumbConfig={{ heading: 'Claim detail', links: [{ name: 'Claims', href: '/claims' }] }}
        />
      </IceKitProvider>
    </QueryClientProvider>
  );
}

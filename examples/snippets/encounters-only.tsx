// No claim: show FHIR encounters only. The claim sections are hidden automatically.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  IceKitProvider,
  IntegratedViewer,
  createIceClient,
  createFetchRequest,
} from '@indonesia-casemix-center/ice-kit-ui';

const queryClient = new QueryClient();
const client = createIceClient({ request: createFetchRequest({ baseUrl: '/api' }) });

export function EncounterPage({ encounterIds }: { encounterIds: string[] }) {
  return (
    <QueryClientProvider client={queryClient}>
      <IceKitProvider client={client}>
        <IntegratedViewer
          encounterIds={encounterIds}
          breadcrumbConfig={{ heading: 'Encounter viewer', links: [] }}
          onLoadError={(error) => console.error('load failed', error)}
        />
      </IceKitProvider>
    </QueryClientProvider>
  );
}

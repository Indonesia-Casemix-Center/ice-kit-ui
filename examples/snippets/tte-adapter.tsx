// Bridge to your own e-signature (TTE) cart. The library lists and jumps; signing stays in your app.
import { useState } from 'react';
import { IceKitProvider } from '@indonesia-casemix-center/ice-kit-ui';
import type { IceClient, TteCartItem, TteAdapter } from '@indonesia-casemix-center/ice-kit-ui';

export function WithCart({ client, children }: { client: IceClient; children: React.ReactNode }) {
  const [items, setItems] = useState<TteCartItem[]>([]);

  const tte: TteAdapter = {
    enabled: true,
    items,
    isItemSelected: (ref) => items.some((i) => i.targetReference === ref),
    highlightItem: (ref) => console.log('highlight', ref),
    openCart: () => console.log('open my cart drawer'),
    // Providing this shows an "add to cart" button on every resource.
    onToggleResource: (resource, selected) => {
      const targetReference = `${resource.resourceType}/${resource.id}`;
      setItems((prev) =>
        selected
          ? [...prev, { targetReference, resourceType: resource.resourceType }]
          : prev.filter((i) => i.targetReference !== targetReference)
      );
    },
  };

  return (
    <IceKitProvider client={client} tte={tte}>
      {children}
    </IceKitProvider>
  );
}

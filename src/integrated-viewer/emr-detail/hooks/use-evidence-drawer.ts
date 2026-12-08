import { useState, useCallback } from 'react';

export function useEvidenceDrawer() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPayload, setDrawerPayload] = useState<any>(null);

  const handleOpenRaw = useCallback((payload: any) => {
    setDrawerPayload(payload);
    setDrawerOpen(true);
  }, []);

  const handleCloseRaw = useCallback(() => {
    setDrawerOpen(false);
    setTimeout(() => setDrawerPayload(null), 200);
  }, []);

  return {
    drawerOpen,
    drawerPayload,
    handleOpenRaw,
    handleCloseRaw,
  };
}

import { useState, useCallback } from 'react';

export type ResourceHistoryContext = {
  encounterResources?: unknown[];
  encounterId?: string;
  provenanceResources?: unknown[];
};

export type ResourceHistoryPanelState = {
  open: boolean;
  resourceType: string | null;
  resourceId: string | null;
  sourcePayload: unknown | null;
  context: ResourceHistoryContext;
  selectedVersionId: string | null;
  selectedResource: unknown | null;
};

export type OpenHistoryParams = {
  resourceType: string;
  resourceId: string;
  sourcePayload: unknown;
  context?: ResourceHistoryContext;
};

export const INITIAL_RESOURCE_HISTORY_STATE: ResourceHistoryPanelState = {
  open: false,
  resourceType: null,
  resourceId: null,
  sourcePayload: null,
  context: {},
  selectedVersionId: null,
  selectedResource: null,
};

export function applyOpenHistory(params: OpenHistoryParams): ResourceHistoryPanelState {
  return {
    open: true,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    sourcePayload: params.sourcePayload,
    context: params.context ?? {},
    selectedVersionId: null,
    selectedResource: null,
  };
}

export function applySelectVersion(
  prev: ResourceHistoryPanelState,
  versionId: string,
  resource: unknown
): ResourceHistoryPanelState {
  return {
    ...prev,
    selectedVersionId: versionId,
    selectedResource: resource,
  };
}

export function applyClearSelection(prev: ResourceHistoryPanelState): ResourceHistoryPanelState {
  return {
    ...prev,
    selectedVersionId: null,
    selectedResource: null,
  };
}

export type UseResourceHistoryPanelReturn = {
  state: ResourceHistoryPanelState;
  openHistory: (params: OpenHistoryParams) => void;
  closeHistory: () => void;
  selectVersion: (versionId: string, resource: unknown) => void;
  clearSelection: () => void;
};

export function useResourceHistoryPanel(): UseResourceHistoryPanelReturn {
  const [state, setState] = useState<ResourceHistoryPanelState>(INITIAL_RESOURCE_HISTORY_STATE);

  const openHistory = useCallback((params: OpenHistoryParams) => {
    setState(applyOpenHistory(params));
  }, []);

  const closeHistory = useCallback(() => {
    setState(INITIAL_RESOURCE_HISTORY_STATE);
  }, []);

  const selectVersion = useCallback((versionId: string, resource: unknown) => {
    setState((prev) => applySelectVersion(prev, versionId, resource));
  }, []);

  const clearSelection = useCallback(() => {
    setState((prev) => applyClearSelection(prev));
  }, []);

  return {
    state,
    openHistory,
    closeHistory,
    selectVersion,
    clearSelection,
  };
}

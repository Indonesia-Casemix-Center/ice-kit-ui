import { it, expect, describe } from 'vitest';

import {
  applyOpenHistory,
  applySelectVersion,
  applyClearSelection,
  INITIAL_RESOURCE_HISTORY_STATE,
} from './use-resource-history-panel';

const SAMPLE_COMPOSITION = {
  resourceType: 'Composition',
  id: '00000000-0000-4000-8000-000000000008',
  meta: { versionId: 'MTc4NDU5MTA1NjI3MTI5MDAwMA' },
};

describe('useResourceHistoryPanel state transitions', () => {
  it('openHistory sets open=true and stores type/id', () => {
    const state = applyOpenHistory({
      resourceType: 'Composition',
      resourceId: SAMPLE_COMPOSITION.id,
      sourcePayload: SAMPLE_COMPOSITION,
      context: { encounterId: 'enc-1' },
    });

    expect(state.open).toBe(true);
    expect(state.resourceType).toBe('Composition');
    expect(state.resourceId).toBe(SAMPLE_COMPOSITION.id);
    expect(state.sourcePayload).toEqual(SAMPLE_COMPOSITION);
    expect(state.context.encounterId).toBe('enc-1');
    expect(state.selectedVersionId).toBeNull();
    expect(state.selectedResource).toBeNull();
  });

  it('selectVersion sets selectedVersionId and selectedResource', () => {
    const opened = applyOpenHistory({
      resourceType: 'Composition',
      resourceId: SAMPLE_COMPOSITION.id,
      sourcePayload: SAMPLE_COMPOSITION,
    });
    const historical = {
      ...SAMPLE_COMPOSITION,
      meta: { versionId: 'MTc2NTUyOTE5ODQ0NjY3NjAwMA' },
    };

    const state = applySelectVersion(opened, 'MTc2NTUyOTE5ODQ0NjY3NjAwMA', historical);

    expect(state.selectedVersionId).toBe('MTc2NTUyOTE5ODQ0NjY3NjAwMA');
    expect(state.selectedResource).toEqual(historical);
  });

  it('clearSelection clears version selection only', () => {
    const opened = applyOpenHistory({
      resourceType: 'Composition',
      resourceId: SAMPLE_COMPOSITION.id,
      sourcePayload: SAMPLE_COMPOSITION,
    });
    const selected = applySelectVersion(opened, 'v1', SAMPLE_COMPOSITION);
    const state = applyClearSelection(selected);

    expect(state.open).toBe(true);
    expect(state.resourceType).toBe('Composition');
    expect(state.selectedVersionId).toBeNull();
    expect(state.selectedResource).toBeNull();
  });

  it('closeHistory resets all state', () => {
    expect(INITIAL_RESOURCE_HISTORY_STATE).toEqual({
      open: false,
      resourceType: null,
      resourceId: null,
      sourcePayload: null,
      context: {},
      selectedVersionId: null,
      selectedResource: null,
    });
  });
});

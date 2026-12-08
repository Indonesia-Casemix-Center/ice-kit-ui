import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import IconButton from '@mui/material/IconButton';

import { Icon, Popover, usePopover } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { useViewJsonContext } from '~/integrated-viewer/contexts/view-json-context';
import { useOptionalFhirSimulationMode } from '~/integrated-viewer/contexts/fhir-simulation-mode-context';
import { useOptionalEncounterEverythingContext } from '~/integrated-viewer/contexts/integrated-viewer-context';

import type { ResourceHistoryContext } from '../../hooks/use-resource-history-panel';

type FhirResourcePayload = {
  resourceType?: string;
  id?: string;
  [key: string]: unknown;
};

type ResourceActionsMenuProps = {
  payload?: FhirResourcePayload;
  onOpen?: (payload: unknown) => void;
  historyContext?: ResourceHistoryContext;
};

export function ResourceActionsMenu({ payload, onOpen, historyContext }: ResourceActionsMenuProps) {
  const t = useLabels();
  const menuActions = usePopover();
  const isSimulation = useOptionalFhirSimulationMode();
  const viewJsonContext = useViewJsonContext();
  const encounterContext = useOptionalEncounterEverythingContext();

  const handleOpenRaw = onOpen ?? viewJsonContext?.onOpenRaw;
  const openHistory =
    viewJsonContext?.onOpenHistory ?? encounterContext?.resourceHistoryPanel.openHistory;

  const resourceType = payload?.resourceType;
  const resourceId = payload?.id;
  const canViewHistory = !isSimulation && Boolean(resourceType && resourceId && openHistory);

  const handleViewJson = () => {
    menuActions.onClose();
    if (payload && handleOpenRaw) {
      handleOpenRaw(payload);
    }
  };

  const handleViewHistory = () => {
    menuActions.onClose();
    if (!resourceType || !resourceId || !payload || !openHistory) {
      return;
    }

    openHistory({
      resourceType,
      resourceId,
      sourcePayload: payload,
      context: historyContext,
    });
  };

  return (
    <>
      <IconButton
        size="small"
        aria-label={t('emr.renderers.actions.resourceActions', 'resource actions')}
        onClick={menuActions.onOpen}
      >
        <Icon icon="eva:more-horizontal-fill" width={18} height={18} />
      </IconButton>

      <Popover
        open={menuActions.open}
        anchorEl={menuActions.anchorEl}
        onClose={menuActions.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuList>
          <MenuItem onClick={handleViewJson} disabled={!handleOpenRaw || !payload}>
            <Icon icon="solar:file-text-bold" />
            {t('emr.renderers.actions.viewJson', 'View JSON')}
          </MenuItem>
          {!isSimulation && (
            <MenuItem onClick={handleViewHistory} disabled={!canViewHistory}>
              <Icon icon="solar:clock-circle-bold" />
              {t('emr.renderers.actions.viewHistory', 'View History')}
            </MenuItem>
          )}
        </MenuList>
      </Popover>
    </>
  );
}

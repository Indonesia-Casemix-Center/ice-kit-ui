import type { IconName } from '~/ui';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';

import { Tag, Icon } from '~/ui';
import { useTte } from '~/tte/use-tte';
import { useLabels } from '~/provider/ice-kit-provider';

import type { TteStatus } from '../hooks/use-provenance';

type TteStatusLabelProps = {
  status: TteStatus;
  createEnabled?: boolean;
  contentChanged?: boolean;
  onVerify?: () => void;
};

const STATUS_CONFIG: Record<
  TteStatus,
  {
    labelKey: string;
    defaultLabel: string;
    color: 'default' | 'success' | 'warning' | 'info';
    icon: IconName;
    clickable: boolean;
  }
> = {
  checking: {
    labelKey: 'emr.docs.tteStatusChecking',
    defaultLabel: 'Memeriksa...',
    color: 'default',
    icon: 'solar:clock-circle-bold',
    clickable: false,
  },
  creating: {
    labelKey: 'emr.docs.tteStatusCreating',
    defaultLabel: 'Membuat TTE...',
    color: 'info',
    icon: 'solar:clock-circle-bold',
    clickable: false,
  },
  none: {
    labelKey: 'emr.docs.tteStatusNone',
    defaultLabel: 'Buat TTE',
    color: 'warning',
    icon: 'solar:danger-triangle-bold',
    clickable: false,
  },
  unsigned: {
    labelKey: 'emr.docs.tteStatusUnsigned',
    defaultLabel: 'Belum TTE',
    color: 'warning',
    icon: 'solar:smartphone-2-bold',
    clickable: false,
  },
  inCart: {
    labelKey: 'emr.docs.tteStatusInCart',
    defaultLabel: 'Dalam Bulk TTE',
    color: 'info',
    icon: 'solar:bill-list-bold',
    clickable: false,
  },
  signed: {
    labelKey: 'emr.docs.tteStatusSigned',
    defaultLabel: 'Sudah TTE',
    color: 'success',
    icon: 'solar:check-circle-bold',
    clickable: true,
  },
};

export function TteStatusLabel({
  status,
  createEnabled = true,
  contentChanged = false,
  onVerify,
}: TteStatusLabelProps) {
  const t = useLabels();
  const { enabled: isTteSigningEnabled } = useTte();
  // Prod: no "Buat TTE" — map none → Belum TTE (read-only).
  const displayStatus = status === 'none' && !isTteSigningEnabled ? 'unsigned' : status;
  const config = STATUS_CONFIG[displayStatus];
  const isLoading = status === 'checking' || status === 'creating';
  const createUnavailable = status === 'none' && !createEnabled && isTteSigningEnabled;
  const showContentChanged = status === 'signed' && contentChanged;
  const isClickable = config.clickable && Boolean(onVerify);

  const handleClick = () => {
    if (status === 'signed' && onVerify) {
      onVerify();
    }
  };

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
      <Tag
        variant="soft"
        color={createUnavailable ? 'default' : config.color}
        onClick={createUnavailable ? undefined : isClickable ? handleClick : undefined}
        startIcon={
          isLoading ? (
            <Box component="span" sx={{ display: 'inline-flex', lineHeight: 0 }}>
              <CircularProgress size={14} />
            </Box>
          ) : (
            <Icon icon={config.icon} />
          )
        }
        sx={{
          cursor: createUnavailable ? 'default' : isClickable ? 'pointer' : 'default',
        }}
      >
        {createUnavailable
          ? t('emr.docs.tteUnavailable', 'TTE tidak tersedia')
          : t(config.labelKey, config.defaultLabel)}
      </Tag>

      {showContentChanged && (
        <Tooltip title={t('emr.docs.documentChangedAfterTte', 'Dokumen berubah setelah TTE.')}>
          <Tag
            variant="soft"
            color="warning"
            startIcon={<Icon icon="solar:danger-triangle-bold" />}
          >
            {t('emr.docs.hasChanges', 'Ada perubahan')}
          </Tag>
        </Tooltip>
      )}
    </Box>
  );
}

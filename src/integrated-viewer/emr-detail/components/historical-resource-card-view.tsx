import type { FHIRComposition } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { fDateTime } from '~/shared/format-time';
import { Icon, DateTime, CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { ResumeCards } from './resume-card';
import { EncounterCards } from './encounter-card';
import { AnesthesiaCard } from './anesthesia-card';
import { entriesFrom } from '../../utils/fhir-helpers';
import { SurgicalNoteCard } from './surgical-note-card';
import { DeliveryNoteCard } from './delivery-note-card';
import { ProcedureNoteCard } from './procedure-note-card';
import { DeathCertificateCard } from './death-certificate-card';
import { ObservationRenderer } from './renderers/observation-renderer';
import { extractResourceVersionId } from '../../utils/provenance-helpers';
import { ServiceRequestRenderer } from './renderers/service-request-renderer';
import { getCompositionTypeCoding } from '../../utils/composition-type-labels';

import type { ResourceHistoryContext } from '../hooks/use-resource-history-panel';

type FhirResourceSnapshot = {
  resourceType?: string;
  id?: string;
  status?: string;
  date?: string;
  title?: string;
  type?: {
    coding?: Array<{ code?: string; display?: string }>;
  };
  meta?: {
    versionId?: string;
    lastUpdated?: string;
  };
  section?: Array<{
    title?: string;
    code?: { coding?: Array<{ code?: string; display?: string }> };
    entry?: Array<{ reference?: string }>;
  }>;
  author?: Array<{ display?: string; reference?: string }>;
  [key: string]: unknown;
};

const HISTORY_DATE_FORMAT = 'DD MMM YYYY HH:mm';

const RESUME_TITLE_BY_COMPOSITION_TYPE: Record<string, string> = {
  '97663-9': 'Resume Medis IGD',
  '75500-9': 'Resume Triage',
  '34105-7': 'Resume Medis Rawat Inap',
  '88645-7': 'Resume Medis Rawat Jalan',
  '11504-8': 'Laporan Operasi',
  '28570-0': 'Laporan Tindakan',
  '84062-9': 'Laporan Anestesi',
  '57057-2': 'Laporan Persalinan',
  '64297-5': 'Sertifikat Medis Penyebab Kematian',
};

type HistoricalResourceCardViewProps = {
  resource: unknown;
  sourcePayload: unknown | null;
  historyContext?: ResourceHistoryContext;
  onClearSelection: () => void;
  onOpenRaw: (payload: unknown) => void;
};

function getResourceTitle(resource: FhirResourceSnapshot): string {
  if (resource.resourceType === 'Composition') {
    const typeCode = resource.type?.coding?.[0]?.code;
    if (typeCode) {
      return (
        RESUME_TITLE_BY_COMPOSITION_TYPE[typeCode] ??
        resource.type?.coding?.[0]?.display ??
        'Composition'
      );
    }
    return resource.title || 'Composition';
  }

  return resource.resourceType ?? 'Resource';
}

function buildResourcesBundle(historyContext?: ResourceHistoryContext): {
  entry: Array<{ resource: unknown }>;
} {
  const resources = historyContext?.encounterResources ?? [];
  return {
    entry: resources.map((resource) => ({ resource })),
  };
}

/** Bundle with the selected historical Composition + supporting encounter resources (no other Compositions). */
function buildHistoricalResumeResources(
  composition: FhirResourceSnapshot,
  historyContext?: ResourceHistoryContext
): { entry: Array<{ resource: unknown }> } {
  const supporting = entriesFrom(historyContext?.encounterResources ?? []).filter((resource) => {
    const r = resource as { resourceType?: string };
    return r.resourceType !== 'Composition';
  });

  return {
    entry: [{ resource: composition }, ...supporting.map((resource) => ({ resource }))],
  };
}

function HistoricalCompositionBody({
  composition,
  historyContext,
}: {
  composition: FhirResourceSnapshot;
  historyContext?: ResourceHistoryContext;
}) {
  const { code: typeCode } = getCompositionTypeCoding(composition as FHIRComposition);
  const resources = buildResourcesBundle(historyContext);
  const encounterId = historyContext?.encounterId ?? '';

  switch (typeCode) {
    case '11504-8':
      return (
        <SurgicalNoteCard
          composition={composition as FHIRComposition}
          resources={resources}
          encounterId={encounterId}
          showActions={false}
        />
      );
    case '28570-0':
      return (
        <ProcedureNoteCard
          composition={composition as FHIRComposition}
          resources={resources}
          encounterId={encounterId}
          showActions={false}
        />
      );
    case '84062-9':
      return (
        <AnesthesiaCard
          composition={composition as FHIRComposition}
          resources={resources}
          encounterId={encounterId}
          showActions={false}
        />
      );
    case '57057-2':
      return (
        <DeliveryNoteCard
          composition={composition as FHIRComposition}
          resources={resources}
          encounterId={encounterId}
          showActions={false}
        />
      );
    case '64297-5':
      return (
        <DeathCertificateCard
          composition={composition as FHIRComposition}
          resources={resources}
          encounterId={encounterId}
          showActions={false}
        />
      );
    default:
      return (
        <ResumeCards
          resources={buildHistoricalResumeResources(composition, historyContext)}
          showActions={false}
          defaultExpanded
        />
      );
  }
}

function GenericResourceMetadata({ resource }: { resource: FhirResourceSnapshot }) {
  const t = useLabels();
  const typeDisplay = resource.type?.coding?.[0]?.display;
  const typeCode = resource.type?.coding?.[0]?.code;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {t('emr.dialogs.resourceType', 'Resource Type')}
        </Typography>
        <Typography variant="body2">{resource.resourceType ?? '—'}</Typography>
      </Box>

      <Box>
        <Typography variant="caption" color="text.secondary">
          {t('emr.dialogs.resourceId', 'ID')}
        </Typography>
        <Typography variant="body2" component="div">
          {resource.id ? <CopyableChip value={resource.id} /> : '—'}
        </Typography>
      </Box>

      {resource.status && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.dialogs.status', 'Status')}
          </Typography>
          <Typography variant="body2">{resource.status}</Typography>
        </Box>
      )}

      {resource.date && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.dialogs.documentDate', 'Document Date')}
          </Typography>
          <Typography variant="body2" component="div">
            <DateTime date={resource.date} format="DD MMM YYYY HH:mm" />
          </Typography>
        </Box>
      )}

      {(typeCode || typeDisplay) && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.dialogs.type', 'Type')}
          </Typography>
          <Typography variant="body2">
            {[typeCode, typeDisplay].filter(Boolean).join(' — ')}
          </Typography>
        </Box>
      )}

      {resource.meta?.lastUpdated && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.dialogs.lastUpdated', 'Last Updated')}
          </Typography>
          <Typography variant="body2">
            {fDateTime(resource.meta.lastUpdated, HISTORY_DATE_FORMAT)}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

function flattenEncounterResources(historyContext?: ResourceHistoryContext): unknown[] {
  return entriesFrom(historyContext?.encounterResources ?? []);
}

/** Historical Encounter + supporting resources from live $everything (best-effort refs). */
function HistoricalEncounterBody({
  encounter,
  historyContext,
}: {
  encounter: FhirResourceSnapshot;
  historyContext?: ResourceHistoryContext;
}) {
  const supporting = flattenEncounterResources(historyContext).filter((resource) => {
    const r = resource as { resourceType?: string; id?: string };
    if (r.resourceType === 'Encounter') {
      return false;
    }
    return true;
  });

  const synthetic = {
    entry: [{ resource: encounter }, ...supporting.map((resource) => ({ resource }))],
  };

  return <EncounterCards resources={synthetic} />;
}

function HistoricalTypedResourceBody({
  resource,
  historyContext,
}: {
  resource: FhirResourceSnapshot;
  historyContext?: ResourceHistoryContext;
}) {
  const everything = flattenEncounterResources(historyContext);

  switch (resource.resourceType) {
    case 'Encounter':
      return <HistoricalEncounterBody encounter={resource} historyContext={historyContext} />;
    case 'ServiceRequest':
      return <ServiceRequestRenderer resource={resource} everything={everything} />;
    case 'Observation':
      return <ObservationRenderer resource={resource} />;
    default:
      return <GenericResourceMetadata resource={resource} />;
  }
}

export function HistoricalResourceCardView({
  resource,
  sourcePayload,
  historyContext,
  onClearSelection,
  onOpenRaw,
}: HistoricalResourceCardViewProps) {
  const t = useLabels();
  const snapshot = resource as FhirResourceSnapshot;
  const title = getResourceTitle(snapshot);
  const versionId = snapshot.meta?.versionId;
  const lastUpdated = snapshot.meta?.lastUpdated;
  const currentVersionId = extractResourceVersionId(sourcePayload);
  const isCurrentVersion = Boolean(versionId && currentVersionId && versionId === currentVersionId);
  const isComposition = snapshot.resourceType === 'Composition';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Paper
        sx={{
          p: 2,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 2,
            mb: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5" color="primary" gutterBottom>
              {title}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              {versionId && (
                <CopyableChip value={versionId} color="info" sx={{ fontFamily: 'monospace' }} />
              )}
              {lastUpdated && (
                <Typography variant="caption" color="text.secondary">
                  {fDateTime(lastUpdated, HISTORY_DATE_FORMAT)}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="solar:file-text-bold" width={16} />}
              onClick={() => onOpenRaw(resource)}
            >
              {t('emr.dialogs.viewJson', 'View JSON')}
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<Icon icon="eva:arrow-back-fill" width={16} />}
              onClick={onClearSelection}
            >
              {t('common.back', 'Kembali')}
            </Button>
          </Box>
        </Box>

        {!isCurrentVersion && (
          <Alert severity="info" sx={{ mb: 0 }}>
            {t(
              'emr.dialogs.historicalVersionNotice',
              'Menampilkan versi historis. Referensi terkait mungkin tidak lengkap.'
            )}
          </Alert>
        )}
      </Paper>

      {isComposition ? (
        <HistoricalCompositionBody composition={snapshot} historyContext={historyContext} />
      ) : (
        <Paper
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <HistoricalTypedResourceBody resource={snapshot} historyContext={historyContext} />
        </Paper>
      )}
    </Box>
  );
}

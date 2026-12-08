import type { FHIREncounter } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { Card, Paper, Divider, CardContent } from '@mui/material';

import { Tag, Icon, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { calculateDuration } from '~/shared/format-time';

import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { BaseResourceRenderer } from './renderers/base-resource-renderer';
import {
  entriesFrom,
  getResourcesByType,
  getDpjpFromEncounter,
  isEmergencyEncounter,
  extractEncounterLocations,
  getCodeableConceptDisplay,
} from '../../utils/fhir-helpers';

export type EncounterCardsProps = {
  resources: any;
};

export function EncounterCards({ resources }: EncounterCardsProps) {
  const t = useLabels();
  const encounters = getResourcesByType(resources, 'Encounter') as FHIREncounter[];

  if (!encounters || encounters.length === 0) {
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Tag color="error">{t('emr.notes.encounterNotFound', 'Encounter tidak ditemukan')}</Tag>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      {encounters.map((encounter, index) => {
        const encounterId = encounter.id || `encounter-${index}`;

        const statusHistoryPeriods = (encounter.statusHistory || [])
          .map((history) => history.period)
          .filter(Boolean);
        const periodCandidates = [encounter.period, ...statusHistoryPeriods].filter(
          (period) => period?.start || period?.end
        );

        const periodStart = periodCandidates.reduce<string | undefined>((earliest, period) => {
          const start = period?.start;
          if (!start) return earliest;
          if (!earliest) return start;
          return new Date(start) < new Date(earliest) ? start : earliest;
        }, undefined);

        const periodEnd = periodCandidates.reduce<string | undefined>((latest, period) => {
          const end = period?.end;
          if (!end) return latest;
          if (!latest) return end;
          return new Date(end) > new Date(latest) ? end : latest;
        }, undefined);

        const duration = calculateDuration(periodStart, periodEnd);

        const identifiers = encounter.identifier || [];
        const faskesIdentifierSystem = identifiers.find((id) =>
          id.system?.includes('sys-ids.kemkes.go.id/encounter/')
        );
        const regId = faskesIdentifierSystem?.value;
        const orgId = encounter.serviceProvider?.reference?.split('/').pop();
        const dpjp = getDpjpFromEncounter(encounter);

        const orgs = getResourcesByType(resources, 'Organization');
        const orgName =
          (orgs || []).find((res: any) => res?.resourceType === 'Organization' && res?.id === orgId)
            ?.name ||
          encounter.serviceProvider?.display ||
          orgId;

        const encounterLocations = extractEncounterLocations(encounter);
        const sortedLocations = [...encounterLocations].sort((a, b) => {
          const aStart = a.period?.start;
          const bStart = b.period?.start;
          if (!aStart && !bStart) return 0;
          if (!aStart) return 1;
          if (!bStart) return -1;
          return new Date(aStart).getTime() - new Date(bStart).getTime();
        });

        const isEmergency = isEmergencyEncounter(encounter);

        // Extract Observations for this Encounter
        const observations = (getResourcesByType(resources, 'Observation') || []) as any[];
        const encounterObservations = observations.filter((obs) => {
          const encRef = obs.encounter?.reference;
          if (!encRef) return false;
          const encId = encRef.split('/').pop();
          return encId === encounter.id;
        });

        // 1. Sarana Transportasi Kedatangan
        const transportasiObs = encounterObservations.find((obs) =>
          obs.code?.coding?.some((c: any) => c.code === '74286-6')
        );
        const transportasiVal =
          transportasiObs?.valueCodeableConcept?.coding?.[0]?.display ||
          transportasiObs?.valueCodeableConcept?.text ||
          '—';

        // 2. Surat Pengantar Rujukan
        const rujukanObs = encounterObservations.find((obs) =>
          obs.code?.coding?.some((c: any) => c.code === 'OC000034')
        );
        let rujukanVal = '—';
        let rujukanServiceRequest = '';
        if (rujukanObs) {
          if (rujukanObs.valueBoolean !== undefined) {
            rujukanVal = rujukanObs.valueBoolean ? 'Ya' : 'Tidak';
          }
          if (rujukanObs.basedOn && rujukanObs.basedOn.length > 0) {
            const ref = rujukanObs.basedOn[0]?.reference || '';
            if (ref.includes('ServiceRequest/')) {
              rujukanServiceRequest = ref.split('/').pop() || '';
            }
          }
        }

        // 3. Kondisi Pasien Tiba (CTAS)
        const kondisiObs = encounterObservations.find((obs) =>
          obs.code?.coding?.some((c: any) => c.code === '75910-0')
        );
        const kondisiVal =
          kondisiObs?.valueCodeableConcept?.coding?.[0]?.display ||
          kondisiObs?.valueCodeableConcept?.text ||
          kondisiObs?.valueCodeableConcept?.coding?.[0]?.code ||
          '—';

        return (
          <Card sx={{ mb: 2 }} key={`encounter-card-${index}`}>
            <CardContent>
              <BaseResourceRenderer
                sx={{ mb: -3 }}
                key={encounterId}
                resource={encounter}
                actions={
                  <ResourceActionsMenu
                    payload={encounter}
                    historyContext={{
                      encounterId,
                      encounterResources: entriesFrom(resources),
                    }}
                  />
                }
              />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  px: 2,
                }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 4fr' },
                    gap: 2,
                  }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h4" color="primary">
                        {t('emr.notes.encounterTitle', 'Encounter')}
                      </Typography>
                      {identifiers.some(
                        (id) =>
                          id.system ===
                            'http://terminology.kemkes.go.id/CodeSystem/special-disease' &&
                          id.value === 'sensitive'
                      ) && (
                        <Tooltip
                          title={t(
                            'emr.notes.sensitiveCaseTooltip',
                            'Kasus Penyakit Khusus: Berkas ini mengandung data medis sensitif yang dilindungi kerahasiaannya.'
                          )}
                        >
                          <Tag
                            variant="soft"
                            color="error"
                            startIcon={<Icon icon="solar:danger-bold" />}
                            sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}
                          >
                            {t('emr.notes.sensitiveCase', 'Kasus Sensitif')}
                          </Tag>
                        </Tooltip>
                      )}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 2fr 1fr' },
                      gap: 2,
                    }}
                  >
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.notes.healthFacility', 'FASILITAS KESEHATAN')}
                      </Typography>
                      <Typography variant="body2">{orgName}</Typography>
                    </Box>

                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.notes.facilityRegNo', 'NO. REGISTER FASKES')}
                      </Typography>
                      <Typography variant="body2">{regId}</Typography>
                    </Box>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.notes.status', 'STATUS')}
                      </Typography>
                      <Typography variant="body2">
                        <Tag>{encounter.status}</Tag>
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ px: 2 }}>
                <Typography color="primary" variant="h6">
                  {t('emr.notes.visitInfo', 'Informasi Kunjungan')}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
                  gap: 2,
                }}
              >
                <Paper sx={{ px: 2 }}>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.careType', 'JENIS RAWAT')}
                    </Typography>
                    <Box>
                      <Tag>{getCodeableConceptDisplay(encounter.class, '—')}</Tag>
                    </Box>
                  </Box>
                </Paper>
                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.startTime', 'WAKTU MULAI')}
                    </Typography>
                    <Typography variant="body2">
                      <DateTime date={periodStart} />
                    </Typography>
                  </Box>
                </Paper>

                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.endTime', 'WAKTU SELESAI')}
                    </Typography>
                    <Typography variant="body2">
                      <DateTime date={periodEnd} />
                    </Typography>
                  </Box>
                </Paper>

                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.totalDuration', 'TOTAL DURASI')}
                    </Typography>
                    <Typography variant="body2">{duration}</Typography>
                  </Box>
                </Paper>

                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.dpjp', 'DOKTER PENANGGUNG JAWAB PERAWATAN')}
                    </Typography>
                    <Typography variant="body2">{dpjp?.display}</Typography>
                  </Box>
                </Paper>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ px: 2 }}>
                <Typography color="primary" variant="h6">
                  {t('emr.notes.locationHistory', 'Histori Lokasi')}
                </Typography>
              </Box>
              {sortedLocations.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0, mt: 1 }}>
                  {sortedLocations.map((loc, idx) => (
                    // <Paper key={`location-${locIndex}`} sx={{ px: 2, mt: 1 }}>

                    <Box
                      key={`location-${idx}`}
                      sx={{
                        borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`,
                        px: 2,
                        py: 1,
                        mb: 1,
                        backgroundColor: (theme) =>
                          idx % 2 === 1
                            ? alpha(theme.palette.grey[500], 0.1)
                            : alpha(theme.palette.grey[500], 0.0),
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 3fr 1fr 1fr' },
                          gap: 2,
                        }}
                      >
                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.location', 'LOKASI')}
                          </Typography>
                          <Typography variant="body2">
                            {loc.location?.display || loc.location?.reference || '-'}
                          </Typography>
                        </Box>
                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.time', 'WAKTU')}
                          </Typography>
                          <Typography variant="body2">
                            <DateTime date={loc.period?.start} />
                            {' - '}
                            <DateTime date={loc.period?.end} />
                          </Typography>
                        </Box>

                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.serviceClass', 'KELAS LAYANAN')}
                          </Typography>
                          <Box>
                            {loc.serviceClass && loc.serviceClass.code ? (
                              <Tag>{loc.serviceClass.display || loc.serviceClass.code}</Tag>
                            ) : (
                              '-'
                            )}
                            {(() => {
                              const upgradeCode = loc.upgradeClassIndicator?.code;
                              const upgradeIndicators = {
                                'naik-kelas': {
                                  icon: 'eva:arrow-circle-up-outline',
                                  label: t('emr.notes.upgradeClass', 'Naik kelas'),
                                },
                                'turun-kelas': {
                                  icon: 'eva:arrow-downward-fill',
                                  label: t('emr.notes.downgradeClass', 'Turun kelas'),
                                },
                                'titip-kelas': {
                                  icon: 'eva:arrow-back-fill',
                                  label: t('emr.notes.entrustedClass', 'Titip kelas'),
                                },
                              } as const;

                              const indicator = upgradeCode
                                ? upgradeIndicators[upgradeCode as keyof typeof upgradeIndicators]
                                : undefined;

                              if (!indicator) return null;

                              return (
                                <Box
                                  component="span"
                                  sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    ml: 0.75,
                                    transform: 'translateY(5px)',
                                  }}
                                >
                                  <Tooltip title={indicator.label}>
                                    <Icon
                                      icon={indicator.icon}
                                      width={22}
                                      height={22}
                                      sx={{ color: 'primary.main' }}
                                    />
                                  </Tooltip>
                                </Box>
                              );
                            })()}
                          </Box>
                        </Box>
                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.duration', 'DURASI')}
                          </Typography>
                          <Typography variant="body2">
                            {calculateDuration(loc.period?.start, loc.period?.end) || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('emr.notes.noLocationData', 'Tidak ada data lokasi')}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              <Box sx={{ px: 2 }}>
                <Typography color="primary" variant="h6">
                  {t('emr.notes.careTypeHistory', 'Histori Jenis Rawat')}
                </Typography>
              </Box>
              {encounter.classHistory && encounter.classHistory.length > 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0,
                    mt: 1,
                  }}
                >
                  {encounter.classHistory.map((cls, idx) => (
                    <Box
                      key={`location-${idx}`}
                      sx={{
                        borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`,
                        px: 2,
                        py: 1,
                        mb: 1,
                        backgroundColor: (theme) =>
                          idx % 2 === 1
                            ? alpha(theme.palette.grey[500], 0.1)
                            : alpha(theme.palette.grey[500], 0.0),
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 3fr 1fr 1fr' },
                          gap: 2,
                        }}
                      >
                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.careType', 'JENIS RAWAT')}
                          </Typography>
                          <Typography variant="body2">
                            <Tag>{getCodeableConceptDisplay(cls.class, '-')}</Tag>
                          </Typography>
                        </Box>
                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.time', 'WAKTU')}
                          </Typography>
                          <Typography variant="body2">
                            <DateTime date={cls.period?.start} />
                            {' - '}
                            <DateTime date={cls.period?.end} />
                          </Typography>
                        </Box>

                        <Box sx={{ mt: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {t('emr.notes.duration', 'DURASI')}
                          </Typography>
                          <Typography variant="body2">
                            {calculateDuration(cls.period?.start, cls.period?.end) || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('emr.notes.noCareTypeHistory', 'Tidak ada data histori jenis rawat')}
                  </Typography>
                </Box>
              )}

              {isEmergency && (
                <>
                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ px: 2, mb: 2 }}>
                    <Typography
                      color="primary"
                      variant="h6"
                      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      <Icon icon={'mdi:ambulance' as any} width={22} height={22} />
                      {t('emr.notes.emergencyData', 'Data Triase dan Gawat Darurat')}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
                      gap: 2,
                      px: 2,
                    }}
                  >
                    {/* Item 1 */}
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}
                      >
                        {t('emr.notes.arrivalTransport', 'SARANA TRANSPORTASI KEDATANGAN')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon
                          icon={'solar:bus-bold' as any}
                          width={16}
                          height={16}
                          sx={{ color: 'text.secondary' }}
                        />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {transportasiVal}
                        </Typography>
                        {transportasiObs && <ResourceActionsMenu payload={transportasiObs} />}
                      </Box>
                    </Box>

                    {/* Item 2 */}
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}
                      >
                        {t('emr.notes.referralLetter', 'SURAT PENGANTAR RUJUKAN')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Tag
                          variant="soft"
                          color={
                            rujukanVal === 'Ya'
                              ? 'success'
                              : rujukanVal === 'Tidak'
                                ? 'error'
                                : 'default'
                          }
                          sx={{ fontSize: '0.75rem', px: 1 }}
                        >
                          {rujukanVal}
                        </Tag>
                        {rujukanObs && <ResourceActionsMenu payload={rujukanObs} />}
                      </Box>
                    </Box>

                    {/* Item 3 */}
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}
                      >
                        {t('emr.notes.patientConditionOnArrival', 'KONDISI PASIEN TIBA (CTAS)')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tag variant="soft" color="info" sx={{ fontSize: '0.75rem', px: 1 }}>
                          {`${t('emr.notes.scalePrefix', 'Skala')} ${kondisiVal}`}
                        </Tag>
                        {kondisiObs && <ResourceActionsMenu payload={kondisiObs} />}
                      </Box>
                    </Box>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}

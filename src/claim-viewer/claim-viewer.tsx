import type { ClaimDetail } from '~/shared/types/claim';

import React from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { fNumber } from '~/shared/format-number';
import { Tag, DateTime, CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { fDateTime, formatPatterns } from '~/shared/format-time';

import { ResourceActionsMenu } from '../integrated-viewer/emr-detail/components/renderers/resource-actions-menu';

export default function ClaimViewer({
  claimDetail,
  onOpenRaw,
}: {
  claimDetail: ClaimDetail;
  onOpenRaw?: (p: any) => void;
}) {
  const t = useLabels();
  const avatarLabel = (claimDetail?.nama_pasien || '—')
    .split(' ')
    .map((s: string) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const billing = (claimDetail?.c2?.billing_group || {}) as Record<string, any>;
  // const inag: InagrouperResponse = claimDetail.inagrouper_response as InagrouperResponse;
  // const diagListRaw = (claimDetail?.diaglist || '').toString();
  // const diagCodes = diagListRaw.split(';').map((code: string) => code.trim()).filter(Boolean);
  // const primaryDiag = diagCodes[0] || '-';
  // const secondaryDiag = diagCodes.slice(1).join('; ') || '-';

  // const procListRaw = (claimDetail?.proclist || '').toString();
  // const procCodes = procListRaw.split(';').map((code: string) => code.trim()).filter(Boolean);
  // const primaryProc = procCodes[0] || '-';
  // const secondaryProc = procCodes.slice(1).join('; ') || '-';

  // const hakKelas = claimDetail?.kelas_rawat ? `Kelas ${claimDetail.kelas_rawat}` : '-';
  // const dpjp = claimDetail?.dpjp || '-';

  // Upgrade class class
  const upgradeKelasMap: Record<string, string> = {
    kelas_1: 'Kelas 1',
    kelas_2: 'Kelas 2',
    vip: 'Kelas VIP',
    vvip: 'Kelas VVIP',
  };
  const upgradeClassNarrative = claimDetail?.c2?.upgrade_class_class
    ? upgradeKelasMap[claimDetail.c2.upgrade_class_class] || claimDetail.c2.upgrade_class_class
    : '-';

  // Discharge status code to narrative mapping
  const dischargeStatusMap: Record<string, string> = {
    '1': 'Atas Persetujuan Dokter',
    '2': 'Dirujuk',
    '3': 'Pulang Paksa',
    '4': 'Meninggal',
    '5': 'Lain-lain',
  };

  const dischargeStatusNarrative = claimDetail?.discharge_status
    ? dischargeStatusMap[claimDetail.discharge_status] || claimDetail.discharge_status
    : '-';

  // Kode tarif to narrative mapping
  const kodeTarifMap: Record<string, string> = {
    RSCM: 'KELAS A RSCM',
    RSPON: 'KELAS A RSPON',
    RSJP: 'KELAS A RSJP',
    RSAB: 'KELAS A RSAB',
    AP: 'KELAS A PEMERINTAH',
    AS: 'KELAS A SWASTA',
    BP: 'KELAS B PEMERINTAH',
    BS: 'KELAS B SWASTA',
    CP: 'KELAS C PEMERINTAH',
    CS: 'KELAS C SWASTA',
    DP: 'KELAS D PEMERINTAH',
    DS: 'KELAS D SWASTA',
  };

  const kodeTarifNarrative = claimDetail?.kode_tarif
    ? kodeTarifMap[claimDetail.kode_tarif] || claimDetail.kode_tarif
    : '-';

  // Cara masuk (admit source) code to narrative mapping
  // Based on FHIR ValueSet: http://hl7.org/fhir/R4/valueset-encounter-admit-source.html
  const caraMasukMap: Record<string, string> = {
    'hosp-trans': 'Rujukan dari rumah sakit lain',
    emd: 'Dari unit gawat darurat',
    outp: 'Dari unit rawat jalan',
    born: 'Lahir di rumah sakit',
    gp: 'Rujukan dari dokter umum',
    mp: 'Rujukan dari dokter spesialis',
    nursing: 'Dari panti jompo',
    psych: 'Dari rumah sakit jiwa',
    rehab: 'Dari fasilitas rehabilitasi',
    other: 'Lainnya',
  };

  const caraMasukNarrative = claimDetail?.c2?.cara_masuk
    ? caraMasukMap[claimDetail.c2.cara_masuk] || claimDetail.c2.cara_masuk
    : '-';

  // Define billing group order and display names
  const billingOrder = [
    // Row 1
    { key: 'procedure_amt', label: 'Prosedur Non Bedah' },
    { key: 'surgical_amt', label: 'Prosedur Bedah' },
    { key: 'consul_amt', label: 'Konsultasi' },
    // Row 2
    { key: 'expert_amt', label: 'Tenaga Ahli' },
    { key: 'nursing_amt', label: 'Keperawatan' },
    { key: 'ancillary_amt', label: 'Penunjang' },
    // Row 3
    { key: 'radiology_amt', label: 'Radiologi' },
    { key: 'laboratory_amt', label: 'Laboratorium' },
    { key: 'blood_amt', label: 'Pelayanan Darah' },
    // Row 4
    { key: 'rehab_amt', label: 'Rehabilitasi' },
    { key: 'room_amt', label: 'Kamar / Akomodasi' },
    { key: 'intensive_amt', label: 'Rawat Intensif' },
    // Row 5
    { key: 'drug_amt', label: 'Obat' },
    { key: 'drug_chronic_amt', label: 'Obat Kronis' },
    { key: 'drug_chemo_amt', label: 'Obat Kemoterapi' },
    // Row 6
    { key: 'device_amt', label: 'Alkes' },
    { key: 'consumable_amt', label: 'BMHP' },
    { key: 'device_rent_amt', label: 'Sewa Alat' },
  ];

  // Create ordered billing items
  const orderedBillingItems = billingOrder
    .map((item) => ({
      ...item,
      value: billing[item.key],
    }))
    .filter((item) => item.value !== undefined && item.value !== null && item.value !== '');

  return (
    <Card sx={{ mb: 2, borderRadius: 2 }}>
      <CardContent>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', px: 2 }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr' },
              gap: 2,
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ bgcolor: 'primary.main' }}>{avatarLabel}</Avatar>
              <Box>
                <Typography variant="h6">{claimDetail.nama_pasien}</Typography>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr',
                    gap: 0.5,
                    mt: 0.5,
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
                    {t('claim.noSep', 'No SEP')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    :{' '}
                    {claimDetail?.sep ? (
                      <CopyableChip value={claimDetail.sep} />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        -
                      </Typography>
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
                    {t('claim.noPeserta', 'No Peserta')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    :{' '}
                    {claimDetail?.nokartu ? (
                      <CopyableChip value={claimDetail.nokartu} />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        -
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </Stack>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr' },
                gap: 2,
              }}
            >
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.birthDate', 'TANGGAL LAHIR')}
                </Typography>
                <Typography variant="body2">
                  {claimDetail.birth_date ? (
                    <DateTime date={claimDetail.birth_date} format={formatPatterns.date} />
                  ) : (
                    '-'
                  )}
                </Typography>
              </Box>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.age', 'UMUR')}
                </Typography>
                <Typography variant="body2">
                  {claimDetail.umur_tahun} {t('claim.years', 'TAHUN')}
                </Typography>
              </Box>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.gender', 'JENIS KELAMIN')}
                </Typography>
                <Typography variant="body2">
                  {claimDetail.sex === '1'
                    ? t('claim.genderMale', 'Laki-laki')
                    : claimDetail.sex === '2'
                      ? t('claim.genderFemale', 'Perempuan')
                      : '-'}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <ResourceActionsMenu
              payload={claimDetail as any}
              onOpen={() => onOpenRaw?.(claimDetail)}
            />
          </Stack>
        </Box>

        <Divider sx={{ my: 2 }} />
        <Box id="claim-kunjungan">
          <Box sx={{ px: 2 }}>
            <Typography color="primary" variant="h6">
              {t('claim.visitInfo', 'Informasi Kunjungan')}
            </Typography>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
            <Paper sx={{ px: 2 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.treatmentType', 'JENIS RAWAT')}
                </Typography>
                <Typography variant="body2">
                  {claimDetail.ptd == '2'
                    ? t('claim.outpatient', 'Rawat Jalan')
                    : claimDetail.ptd == '1'
                      ? t('claim.inpatient', 'Rawat Inap')
                      : '-'}
                </Typography>
              </Box>
            </Paper>
            <Paper sx={{ px: 2 }}>
              <Box
                sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('claim.treatmentPeriod', 'WAKTU PERAWATAN')}
                  </Typography>
                  <Typography variant="body2">
                    {claimDetail.admission_date ? (
                      <DateTime date={claimDetail.admission_date} format={formatPatterns.date} />
                    ) : (
                      '-'
                    )}{' '}
                    -{' '}
                    {claimDetail.discharge_date ? (
                      <DateTime date={claimDetail.discharge_date} format={formatPatterns.date} />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('claim.los', 'LOS')}
                  </Typography>
                  <Typography variant="body2">
                    {claimDetail.los} {t('claim.days', 'hari')}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            <Paper sx={{ px: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.admitSource', 'CARA MASUK')}
                </Typography>
                <Typography variant="body2">{caraMasukNarrative}</Typography>
              </Box>
            </Paper>
            <Paper sx={{ px: 2 }}>
              <Box
                sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}
              >
                {claimDetail.umur_hari <= 28 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('claim.birthWeight', 'BERAT LAHIR')}
                    </Typography>
                    <Typography variant="body2">
                      {fNumber(claimDetail.birth_weight)} {t('claim.gram', 'gram')}
                    </Typography>
                  </Box>
                )}
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('claim.entitledClass', 'KELAS HAK')}
                  </Typography>
                  <Typography variant="body2">
                    {t('claim.classPrefix', 'Kelas')} {claimDetail.kelas_rawat}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {claimDetail.c2.upgrade_class_ind == '1' && (
              <>
                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('claim.upgradeClass', 'NAIK KELAS')}
                    </Typography>
                    <Typography variant="body2">{upgradeClassNarrative}</Typography>
                  </Box>
                </Paper>
                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('claim.upgradeClassDays', 'LAMA HARI NAIK KELAS')}
                    </Typography>
                    <Typography variant="body2">
                      {fNumber(claimDetail.c2.upgrade_class_los)} {t('claim.days', 'hari')}
                    </Typography>
                  </Box>
                </Paper>
              </>
            )}

            {claimDetail.c2.ventilator?.use_ind == '1' && (
              <>
                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('claim.ventilator', 'VENTILATOR')}
                    </Typography>
                    <Typography variant="body2">
                      {fDateTime(claimDetail.c2.ventilator?.start_dttm)} -{' '}
                      {fDateTime(claimDetail.c2.ventilator?.stop_dttm)}
                    </Typography>
                  </Box>
                </Paper>
                <Paper sx={{ px: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('claim.intensiveCare', 'RAWAT INTENSIF')}
                    </Typography>
                    <Typography variant="body2">
                      {fNumber(claimDetail.icu_los)} {t('claim.days', 'hari')}
                    </Typography>
                  </Box>
                </Paper>
              </>
            )}

            <Paper sx={{ px: 2 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.dpjp', 'DPJP')}
                </Typography>
                <Typography variant="body2">{claimDetail.dpjp}</Typography>
              </Box>
            </Paper>
            <Paper sx={{ px: 2 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.dischargeStatus', 'CARA PULANG')}
                </Typography>
                <Typography variant="body2">{dischargeStatusNarrative}</Typography>
              </Box>
            </Paper>
            <Paper sx={{ px: 2 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.tariffType', 'JENIS TARIF')}
                </Typography>
                <Typography variant="body2">
                  {t('claim.tariffPrefix', 'TARIF')} {kodeTarifNarrative}
                </Typography>
              </Box>
            </Paper>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box id="claim-inacbg">
          <Box sx={{ px: 2 }}>
            <Typography color="primary" variant="h6">
              {t('claim.inacbgDetail', 'Detail INACBG')}
            </Typography>
          </Box>

          <Box>
            <Paper sx={{ px: 2, mt: 1 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.diagnosis', 'DIAGNOSA')}
                </Typography>
                {claimDetail.diaglist_expanded && claimDetail.diaglist_expanded.length > 0 ? (
                  <Box sx={{ mt: 0.5 }}>
                    {claimDetail.diaglist_expanded.map((diag, idx) => (
                      <Typography key={idx} variant="body2" component="div" sx={{ mb: 0.5 }}>
                        {diag.display || diag.code ? (
                          <>
                            {diag.display} {diag.code && <CopyableChip value={diag.code} />}{' '}
                            <Typography variant="body2" component="span" color="textSecondary">
                              {diag.rank == 1
                                ? t('claim.primary', 'primary')
                                : t('claim.secondary', 'secondary')}
                            </Typography>
                          </>
                        ) : (
                          '-'
                        )}
                      </Typography>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2">-</Typography>
                )}
              </Box>
            </Paper>

            <Paper sx={{ px: 2, mt: 3 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.procedure', 'PROSEDUR')}
                </Typography>
                {claimDetail.proclist_expanded && claimDetail.proclist_expanded.length > 0 ? (
                  <Box sx={{ mt: 0.5 }}>
                    {claimDetail.proclist_expanded.map((proc, idx) => (
                      <Typography key={idx} variant="body2" component="div" sx={{ mb: 0.5 }}>
                        {proc.display} <CopyableChip value={proc.code} />
                      </Typography>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2">-</Typography>
                )}
              </Box>
            </Paper>
          </Box>

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            <Paper sx={{ px: 2 }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.inacbg', 'INACBG')}
                </Typography>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2" component="div">
                    {claimDetail.deskripsi_inacbg} <CopyableChip value={claimDetail.inacbg} />
                  </Typography>
                </Box>
              </Box>
            </Paper>

            <Paper sx={{ px: 2, textAlign: 'right' }}>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.valueIdr', 'NILAI IDR')}
                </Typography>
                <Typography variant="body1">{fNumber(claimDetail.tarif_inacbg)}</Typography>
              </Box>
            </Paper>
          </Box>

          {claimDetail.sp != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {claimDetail.deskripsi_sp || '-'}{' '}
                    {claimDetail.sp && <Tag variant="soft">{claimDetail.sp}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_sp)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          {claimDetail.sr != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {claimDetail.deskripsi_sr || '-'}{' '}
                    {claimDetail.sr && <Tag variant="soft">{claimDetail.sr}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_sr)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          {claimDetail.sd != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {claimDetail.deskripsi_sd || '-'}{' '}
                    {claimDetail.sd && <Tag variant="soft">{claimDetail.sd}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_sd)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          {claimDetail.si != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {claimDetail.deskripsi_si || '-'}{' '}
                    {claimDetail.si && <Tag variant="soft">{claimDetail.si}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_si)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          {claimDetail.subacute != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {t('claim.subacute', 'SUB ACUTE')} ({t('claim.adlScore', 'ADL SCORE')}{' '}
                    {claimDetail.adl1 || '-'}){' '}
                    {claimDetail.subacute && <Tag variant="soft">{claimDetail.subacute}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_subacute)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          {claimDetail.chronic != 'None' && (
            <Box sx={{ mt: 0.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Paper sx={{ px: 2 }}>
                <Box sx={{ mt: 0, display: 'flex', gap: 1 }}>
                  <Typography variant="body2">
                    {t('claim.chronic', 'CHRONIC')} ({t('claim.adlScore', 'ADL SCORE')}{' '}
                    {claimDetail.adl2 || '-'}){' '}
                    {claimDetail.chronic && <Tag variant="soft">{claimDetail.chronic}</Tag>}
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ px: 2, textAlign: 'right' }}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="body1">{fNumber(claimDetail.tarif_chronic)}</Typography>
                </Box>
              </Paper>
            </Box>
          )}

          <Paper sx={{ px: 2 }}>
            <Box sx={{ mt: 3, textAlign: 'right' }}>
              <Typography variant="caption" color="text.secondary">
                {t('claim.totalClaimIdr', 'TOTAL KLAIM IDR')}
              </Typography>
              <Typography variant="h6">{fNumber(claimDetail.total_tarif)}</Typography>
            </Box>
          </Paper>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box id="claim-billing">
          <Box sx={{ px: 2 }}>
            <Typography color="primary" variant="h6">
              {t('claim.billing', 'Billing')}
            </Typography>
          </Box>

          <Box sx={{ mt: 2 }}>
            <Paper sx={{ px: 2 }}>
              {/* <Typography variant="caption" color="text.secondary">
                BILLING GROUP IDR
              </Typography> */}

              <Box>
                {orderedBillingItems.length > 0 ? (
                  <Grid container columnSpacing={2} rowSpacing={1}>
                    {orderedBillingItems.map((item) => (
                      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={item.key}>
                        <Box
                          sx={(theme) => ({
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: 1,
                            borderWidth: 0.5,
                            borderColor: theme.palette.divider,
                          })}
                        >
                          <Box
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <Typography variant="body2">{item.label}</Typography>
                          </Box>
                          <Typography variant="body2">{fNumber(item.value)}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {t('claim.noBillingGroupData', 'No billing group data')}
                  </Typography>
                )}
              </Box>

              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('claim.totalBillingIdr', 'TOTAL BILLING IDR')}
                </Typography>
                <Typography variant="h6">{fNumber(claimDetail.tarif_rs)}</Typography>
              </Box>
            </Paper>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';

import { Tag, softSx, DateTime, CopyableChip } from '~/ui';
import { useLabels, useIceClient } from '~/provider/ice-kit-provider';

import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { BaseResourceRenderer } from './renderers/base-resource-renderer';
import { QuestionnaireResponseDialog } from './questionnaire-response-dialog';
import {
  entriesFrom,
  getResourcesByType,
  getEncounterIdFromResources,
  extractCoverageEligibilityResponse,
  extractSepFromCoverageEligibilityResponse,
  extractParticipantNoFromCoverageEligibilityResponse,
} from '../../utils/fhir-helpers';

export type SepSectionCardProps = {
  resources: any;
  claimDetail?: any;
};

export function SepSectionCard({ resources, claimDetail }: SepSectionCardProps) {
  const t = useLabels();
  const client = useIceClient();
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const targetSep = claimDetail?.sep?.trim();
  const hasTargetSep = Boolean(
    targetSep && targetSep !== '-' && !targetSep.toLowerCase().includes('dummy')
  );

  const [covEligRes, setCovEligRes] = useState<any | null>(null);
  const [loadingSep, setLoadingSep] = useState<boolean>(hasTargetSep);

  useEffect(() => {
    let isMounted = true;

    if (!hasTargetSep) {
      // Fallback to resources only if no target SEP in claimDetail
      const initialCov = extractCoverageEligibilityResponse(resources);
      setCovEligRes(initialCov || null);
      setLoadingSep(false);
      return () => {
        isMounted = false;
      };
    }

    setLoadingSep(true);
    client
      .searchCoverageEligibilityResponseBySep(targetSep!)
      .then((bundle) => {
        if (!isMounted) return;
        const entries = Array.isArray(bundle?.entry) ? bundle.entry : [];
        const found = entries
          .map((e: any) => e.resource || e)
          .find((r: any) => r?.resourceType === 'CoverageEligibilityResponse');

        const foundSep = extractSepFromCoverageEligibilityResponse(found);
        if (found && (!foundSep || foundSep === targetSep)) {
          setCovEligRes(found);
        } else {
          setCovEligRes(null);
        }
      })
      .catch((err) => {
        console.error('Error fetching CoverageEligibilityResponse by SEP:', err);
        if (isMounted) setCovEligRes(null);
      })
      .finally(() => {
        if (isMounted) setLoadingSep(false);
      });

    return () => {
      isMounted = false;
    };
  }, [client, hasTargetSep, resources, targetSep]);

  if (loadingSep) {
    return (
      <Card sx={{ mb: 2 }} id="enc-sep-section">
        <CardContent
          sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 3, gap: 1.5 }}
        >
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            {t('emr.notes.loadingSep', 'Memuat data SEP...')}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const sepNumber = extractSepFromCoverageEligibilityResponse(covEligRes);
  const isFound = Boolean(covEligRes && (sepNumber ? sepNumber === targetSep : true));

  if (!isFound) {
    return (
      <Card sx={{ mb: 2 }} id="enc-sep-section">
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Tag color="error">{t('emr.notes.sepNotFound', 'SEP tidak ditemukan')}</Tag>
        </CardContent>
      </Card>
    );
  }

  const noPeserta = extractParticipantNoFromCoverageEligibilityResponse(covEligRes);
  const encounterId = getEncounterIdFromResources(resources) ?? '';

  // Extract organization / requester info
  const orgs = getResourcesByType(resources, 'Organization');
  const requesterRef = covEligRes?.requestor?.reference || covEligRes?.requestor?.display;
  const requesterOrgId = requesterRef?.split('/').pop();
  const requesterOrg = orgs.find(
    (res: any) => res?.resourceType === 'Organization' && res?.id === requesterOrgId
  );
  const faskesName =
    requesterOrg?.name || covEligRes?.requestor?.display || claimDetail?.kode_rs || '-';

  // Created time / document date
  const docDate =
    covEligRes?.created || covEligRes?.servicedPeriod?.start || claimDetail?.admission_date;
  const docDateValid =
    docDate != null && docDate !== '' && !Number.isNaN(new Date(docDate).getTime());

  // Status & disposition
  const status = covEligRes?.status || 'active';
  const disposition = covEligRes?.disposition;

  // Contained Coverage details
  const contained = Array.isArray(covEligRes?.contained) ? covEligRes.contained : [];
  const coverage = contained.find((c: any) => c?.resourceType === 'Coverage');
  const coverageClass = Array.isArray(coverage?.class) ? coverage.class : [];
  const classItem = coverageClass.find((cl: any) => cl?.type?.coding?.[0]?.code === 'class');
  const groupItem = coverageClass.find((cl: any) => cl?.type?.coding?.[0]?.code === 'group');

  const kelasHak =
    classItem?.name ||
    (classItem?.value
      ? `Kelas ${classItem.value}`
      : claimDetail?.kelas_rawat
        ? `Kelas ${claimDetail.kelas_rawat}`
        : '-');
  const jenisPeserta = groupItem?.name || groupItem?.value || '-';

  // Contained CoverageEligibilityRequest
  const covEligReq = contained.find((c: any) => c?.resourceType === 'CoverageEligibilityRequest');

  // Contained QuestionnaireResponse (e.g. Q0006 for SEP / JKN Claim)
  const reqContained = Array.isArray(covEligReq?.contained) ? covEligReq.contained : [];
  const qrQuestionnaire =
    reqContained.find((c: any) => c?.resourceType === 'QuestionnaireResponse') ||
    contained.find((c: any) => c?.resourceType === 'QuestionnaireResponse');

  const findQrAnswer = (items: any[], linkId: string): any => {
    if (!Array.isArray(items)) return undefined;
    for (const it of items) {
      if (it?.linkId === linkId) return it?.answer?.[0];
      if (Array.isArray(it?.item)) {
        const found = findQrAnswer(it.item, linkId);
        if (found !== undefined) return found;
      }
    }
    return undefined;
  };

  const qrItems = Array.isArray(qrQuestionnaire?.item) ? qrQuestionnaire.item : [];

  // Patient details
  const patientRef =
    covEligRes?.patient?.reference ||
    coverage?.beneficiary?.reference ||
    covEligReq?.patient?.reference;
  const patientId = patientRef?.split('/').pop();
  const patients = getResourcesByType(resources, 'Patient');
  const patientObj = patients.find(
    (p: any) => p?.id === patientId || (patientRef && patientRef.endsWith(p?.id))
  );

  const qrSubjectName = qrQuestionnaire?.subject?.display;
  const patientName =
    qrSubjectName ||
    patientObj?.name?.[0]?.text ||
    (Array.isArray(patientObj?.name?.[0]?.given)
      ? `${patientObj?.name?.[0]?.given?.join(' ')} ${patientObj?.name?.[0]?.family || ''}`.trim()
      : undefined) ||
    covEligRes?.patient?.display ||
    coverage?.beneficiary?.display ||
    claimDetail?.nama_pasien ||
    '-';

  const patientBirthDate = patientObj?.birthDate || claimDetail?.birth_date;
  const patientGenderRaw =
    patientObj?.gender ||
    (claimDetail?.sex === '1' ? 'male' : claimDetail?.sex === '2' ? 'female' : claimDetail?.sex);
  const patientGender =
    patientGenderRaw === 'male'
      ? 'Laki-laki'
      : patientGenderRaw === 'female'
        ? 'Perempuan'
        : patientGenderRaw || '-';

  const patientTelecom = patientObj?.telecom?.find((item: any) => item?.system === 'phone')?.value;
  const patientMrId = patientObj?.identifier?.find(
    (id: any) =>
      id?.type?.coding?.some((c: any) => c?.code === 'MR') || id?.system?.includes('medical-record')
  );
  const mrNo = patientMrId?.value || claimDetail?.mrn;
  const finalNoPeserta = noPeserta || claimDetail?.nokartu;

  // Encounter & service details
  const encounters = getResourcesByType(resources, 'Encounter');
  const primaryEncounter = encounters[0];

  const qrJenisPelayananAnswer = findQrAnswer(qrItems, '1');
  const qrJenisPelayananDisplay =
    qrJenisPelayananAnswer?.valueCoding?.display ||
    (qrJenisPelayananAnswer?.valueCoding?.code === 'IMP'
      ? 'Rawat Inap'
      : qrJenisPelayananAnswer?.valueCoding?.code === 'AMB'
        ? 'Rawat Jalan'
        : qrJenisPelayananAnswer?.valueCoding?.code);

  const jnsRawat =
    qrJenisPelayananDisplay ||
    primaryEncounter?.class?.display ||
    primaryEncounter?.class?.code ||
    (covEligReq?.facility
      ? 'Rawat Inap'
      : claimDetail?.kelas_rawat
        ? `Kelas ${claimDetail.kelas_rawat}`
        : '-');

  const qrAsalRujukan =
    findQrAnswer(qrItems, '2.1')?.valueCoding?.display ||
    findQrAnswer(qrItems, '2.1')?.valueCoding?.code;
  const qrNoRujukan = findQrAnswer(qrItems, '2.3')?.valueString;
  const qrPpkRujukan =
    findQrAnswer(qrItems, '2.4')?.valueReference?.display ||
    findQrAnswer(qrItems, '2.4')?.valueReference?.reference;

  let faskesPerujuk = '-';
  if (qrPpkRujukan || qrAsalRujukan || qrNoRujukan) {
    const parts = [
      qrPpkRujukan,
      qrAsalRujukan ? `(${qrAsalRujukan})` : '',
      qrNoRujukan ? `No: ${qrNoRujukan}` : '',
    ].filter(Boolean);
    faskesPerujuk = parts.join(' ');
  }

  const qrPoliTujuanAnswer = findQrAnswer(qrItems, '4.1');
  const qrPoliDisplay =
    qrPoliTujuanAnswer?.valueCoding?.display || qrPoliTujuanAnswer?.valueCoding?.code;
  const subSpesialis =
    qrPoliDisplay ||
    primaryEncounter?.serviceType?.text ||
    primaryEncounter?.serviceType?.coding?.[0]?.display ||
    primaryEncounter?.location?.[0]?.location?.display ||
    covEligReq?.facility?.display ||
    '-';

  const qrDpjpRef = findQrAnswer(qrItems, '13.2')?.valueReference;
  const qrDpjpDisplay = qrDpjpRef?.display || qrDpjpRef?.reference;
  const dpjpPractitioner = primaryEncounter?.participant?.find(
    (p: any) =>
      p?.individual?.reference?.includes('Practitioner/') ||
      p?.type?.some((typeItem: any) =>
        typeItem?.coding?.some((c: any) => c?.code === 'ATND' || c?.code === 'PPRF')
      )
  );
  const dokterName =
    qrDpjpDisplay ||
    covEligReq?.enterer?.display ||
    covEligReq?.enterer?.reference ||
    dpjpPractitioner?.individual?.display ||
    claimDetail?.dpjp ||
    '-';

  const qrNoSuratKontrol = findQrAnswer(qrItems, '13.1')?.valueString;

  const reqDiagnosis = covEligReq?.item?.[0]?.diagnosis?.[0]?.diagnosisCodeableConcept;
  const reqDiagCode = reqDiagnosis?.coding?.[0]?.code;
  const reqDiagDisplay = reqDiagnosis?.coding?.[0]?.display || reqDiagnosis?.text;

  const conditions = getResourcesByType(resources, 'Condition');
  const primaryCondition =
    conditions.find((c: any) =>
      c?.category?.some((cat: any) =>
        cat?.coding?.some((code: any) => code?.code === 'encounter-diagnosis')
      )
    ) || conditions[0];
  const condDiagCode = primaryCondition?.code?.coding?.[0]?.code;
  const condDiagDisplay =
    primaryCondition?.code?.coding?.[0]?.display || primaryCondition?.code?.text;

  const claimDiag = claimDetail?.diaglist_expanded?.[0]?.display
    ? `${claimDetail.diaglist_expanded[0].code} (${claimDetail.diaglist_expanded[0].display})`
    : claimDetail?.diaglist || undefined;

  const finalDiagCode = reqDiagCode || condDiagCode;
  const finalDiagText = reqDiagDisplay || condDiagDisplay;
  const diagnosaAwal = finalDiagCode
    ? `${finalDiagCode}${finalDiagText ? ` (${finalDiagText})` : ''}`
    : finalDiagText || claimDiag || '-';

  const penjaminName =
    covEligRes?.insurer?.display || coverage?.payor?.[0]?.display || 'BPJS Kesehatan';

  return (
    <Card sx={{ mb: 2 }} id="enc-sep-section">
      <CardContent>
        {covEligRes && (
          <BaseResourceRenderer
            sx={{ mb: -3 }}
            resource={covEligRes}
            actions={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {qrQuestionnaire && (
                  <Button
                    size="small"
                    variant="text"
                    color="primary"
                    sx={[
                      softSx('primary'),
                      {
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        px: 1.5,
                        py: 0.25,
                        textTransform: 'none',
                      },
                    ]}
                    onClick={() => setQrDialogOpen(true)}
                  >
                    {t('emr.notes.questionnaireDetail', 'Detail Kuesioner (Q0006)')}
                  </Button>
                )}
                <ResourceActionsMenu
                  payload={covEligRes}
                  historyContext={{
                    encounterId,
                    encounterResources: entriesFrom(resources),
                  }}
                />
              </Box>
            }
          />
        )}

        {qrQuestionnaire && (
          <QuestionnaireResponseDialog
            open={qrDialogOpen}
            onClose={() => setQrDialogOpen(false)}
            qr={qrQuestionnaire}
          />
        )}

        {/* Document Header matching SPRI layout */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
          }}
        >
          <Box>
            <Typography variant="h4" color="primary">
              {t('emr.notes.sepTitle', 'Surat Eligibilitas Peserta (SEP)')}
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: 0.5,
                mt: 1,
                alignItems: 'center',
              }}
            >
              {sepNumber && (
                <>
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
                    {t('emr.notes.sepNumber', 'No SEP')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    : <CopyableChip value={sepNumber} color="default" sx={softSx('default')} />
                  </Box>
                </>
              )}
              {finalNoPeserta && (
                <>
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
                    {t('emr.notes.participantNumber', 'No Peserta')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    : <CopyableChip value={finalNoPeserta} color="default" sx={softSx('default')} />
                    {mrNo && (
                      <Typography variant="caption" color="text.secondary">
                        (MR: {mrNo})
                      </Typography>
                    )}
                  </Box>
                </>
              )}
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 2fr 1fr' },
              gap: 1,
            }}
          >
            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.healthFacility', 'FASILITAS KESEHATAN')}
              </Typography>
              <Typography variant="body2">{faskesName}</Typography>
            </Box>

            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.docDate', 'TANGGAL DOKUMEN')}
              </Typography>
              <Typography variant="body2">
                {docDateValid ? <DateTime date={docDate} format="DD MMM YYYY HH:mm" /> : '-'}
              </Typography>
            </Box>

            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.status', 'STATUS')}
              </Typography>
              <Typography variant="body2">
                <Tag color={status === 'active' ? 'success' : 'default'}>{status}</Tag>
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Content Details Grid */}
        <Box
          sx={{
            pl: 2,
            pr: 4,
            py: 0.5,
            pb: 1,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.participantName', 'NAMA PESERTA')}
              </Typography>
              <Typography variant="body2">{patientName}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.birthDateGender', 'TGL. LAHIR / KELAMIN')}
              </Typography>
              <Typography variant="body2">
                {patientBirthDate ? (
                  <>
                    <DateTime date={patientBirthDate} format="DD-MM-YYYY" /> ({patientGender})
                  </>
                ) : (
                  patientGender
                )}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.careType', 'JENIS RAWAT')}
              </Typography>
              <Typography variant="body2">{jnsRawat}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.classRight', 'HAK KELAS')}
              </Typography>
              <Typography variant="body2">{kelasHak}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.participantType', 'JENIS PESERTA')}
              </Typography>
              <Typography variant="body2">{jenisPeserta}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.guarantor', 'PENJAMIN')}
              </Typography>
              <Typography variant="body2">{penjaminName}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.subSpecialistClinic', 'SUB / SPESIALIS / POLI')}
              </Typography>
              <Typography variant="body2">{subSpesialis}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.doctorDpjp', 'DOKTER (DPJP)')}
              </Typography>
              <Typography variant="body2">{dokterName}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.referringFacility', 'FASKES PERUJUK')}
              </Typography>
              <Typography variant="body2">{faskesPerujuk}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.initialDiagnosis', 'DIAGNOSA AWAL')}
              </Typography>
              <Typography variant="body2">{diagnosaAwal}</Typography>
            </Box>
            {patientTelecom && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.notes.phoneNumber', 'NO. TELEPON')}
                </Typography>
                <Typography variant="body2">{patientTelecom}</Typography>
              </Box>
            )}

            {qrNoSuratKontrol && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.notes.controlLetter', 'SURAT KONTROL')}
                </Typography>
                <Typography variant="body2">{qrNoSuratKontrol}</Typography>
              </Box>
            )}

            {disposition && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.notes.notes', 'CATATAN')}
                </Typography>
                <Typography variant="body2">{disposition}</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

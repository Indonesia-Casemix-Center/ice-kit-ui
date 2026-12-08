import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { Icon, Chart, softSx } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { isEnteredInError } from '~/integrated-viewer/utils/fhir-helpers';

type IcuCardexChartProps = {
  resources: any; // Encounter everything bundle
};

// Helper to check if observation is vital sign
function isObservationVitalSign(observation: any): boolean {
  if (!observation) return false;
  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catSystem = (category?.coding?.[0]?.system || '').toLowerCase();
  const codeDisplay = (
    observation.code?.coding?.[0]?.display ||
    observation.code?.text ||
    ''
  ).toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || '').toLowerCase();

  const vitalSignTerms = [
    'blood pressure',
    'systolic',
    'diastolic',
    'heart rate',
    'pulse',
    'temperature',
    'respiratory rate',
    'oxygen saturation',
    'sp02',
    'tanda vital',
    'tekanan darah',
    'nadi',
    'suhu',
    'pernapasan',
    'apgar',
    'weight',
    'height',
    'bmi',
  ];

  return (
    catCode === 'vital-signs' ||
    (catSystem.includes('observation-category') && catCode === 'vital-signs') ||
    vitalSignTerms.some((term) => codeDisplay.includes(term)) ||
    codeCode.startsWith('85354') ||
    codeCode.startsWith('8867') ||
    codeCode.startsWith('9279') ||
    codeCode.startsWith('8310') ||
    codeCode.startsWith('59408')
  );
}

export function IcuCardexChart({ resources }: IcuCardexChartProps) {
  const theme = useTheme();
  const t = useLabels();
  const [open, setOpen] = useState(false);

  // Extract entries
  const entries = useMemo(() => {
    if (!resources) return [];
    const bundleEntries = Array.isArray(resources.entry) ? resources.entry : [];
    return bundleEntries.map((e: any) => e.resource || e).filter(Boolean);
  }, [resources]);

  // Extract and group vital signs
  const vitalSignsData = useMemo(() => {
    const rawVitals = entries.filter(
      (r: any) =>
        r.resourceType === 'Observation' && !isEnteredInError(r) && isObservationVitalSign(r)
    );

    // Grouping by categories/codes
    const hrPoints: { x: number; y: number; dateStr: string }[] = [];
    const tempPoints: { x: number; y: number; dateStr: string }[] = [];
    const rrPoints: { x: number; y: number; dateStr: string }[] = [];
    const spo2Points: { x: number; y: number; dateStr: string }[] = [];
    const systolicPoints: { x: number; y: number; dateStr: string }[] = [];
    const diastolicPoints: { x: number; y: number; dateStr: string }[] = [];

    rawVitals.forEach((obs: any) => {
      const dateStr = obs.effectiveDateTime || obs.effectivePeriod?.start;
      if (!dateStr) return;
      const timestamp = new Date(dateStr).getTime();

      const mainCode = obs.code?.coding?.[0]?.code || '';
      const mainDisplay = (obs.code?.coding?.[0]?.display || obs.code?.text || '').toLowerCase();

      const addValue = (type: 'hr' | 'temp' | 'rr' | 'spo2' | 'sbp' | 'dbp', val: number) => {
        const pt = { x: timestamp, y: val, dateStr };
        if (type === 'hr') hrPoints.push(pt);
        if (type === 'temp') tempPoints.push(pt);
        if (type === 'rr') rrPoints.push(pt);
        if (type === 'spo2') spo2Points.push(pt);
        if (type === 'sbp') systolicPoints.push(pt);
        if (type === 'dbp') diastolicPoints.push(pt);
      };

      // Try main value first
      const valNum = obs.valueQuantity?.value;
      const hasValue = valNum !== undefined && valNum !== null;

      if (
        mainCode === '8867-4' ||
        mainDisplay.includes('heart rate') ||
        mainDisplay.includes('nadi') ||
        mainDisplay.includes('pulse')
      ) {
        if (hasValue) addValue('hr', valNum);
      } else if (
        mainCode === '8310-5' ||
        mainDisplay.includes('temperature') ||
        mainDisplay.includes('suhu') ||
        mainDisplay.includes('temp')
      ) {
        if (hasValue) addValue('temp', valNum);
      } else if (
        mainCode === '9279-1' ||
        mainDisplay.includes('respiratory') ||
        mainDisplay.includes('pernapasan') ||
        mainDisplay.includes('breath')
      ) {
        if (hasValue) addValue('rr', valNum);
      } else if (
        mainCode === '59408-5' ||
        mainDisplay.includes('oxygen saturation') ||
        mainDisplay.includes('spo2') ||
        mainDisplay.includes('saturasi')
      ) {
        if (hasValue) addValue('spo2', valNum);
      } else if (mainCode === '8480-6' || mainDisplay.includes('systolic')) {
        if (hasValue) addValue('sbp', valNum);
      } else if (mainCode === '8462-4' || mainDisplay.includes('diastolic')) {
        if (hasValue) addValue('dbp', valNum);
      }

      // Check components (common in blood pressure panels)
      if (Array.isArray(obs.component)) {
        obs.component.forEach((comp: any) => {
          const compCode = comp.code?.coding?.[0]?.code || '';
          const compDisplay = (
            comp.code?.coding?.[0]?.display ||
            comp.code?.text ||
            ''
          ).toLowerCase();
          const compVal = comp.valueQuantity?.value;
          if (compVal === undefined || compVal === null) return;

          if (compCode === '8480-6' || compDisplay.includes('systolic')) {
            addValue('sbp', compVal);
          } else if (compCode === '8462-4' || compDisplay.includes('diastolic')) {
            addValue('dbp', compVal);
          } else if (compCode === '8867-4' || compDisplay.includes('heart rate')) {
            addValue('hr', compVal);
          } else if (compCode === '8310-5' || compDisplay.includes('temperature')) {
            addValue('temp', compVal);
          } else if (compCode === '9279-1' || compDisplay.includes('respiratory')) {
            addValue('rr', compVal);
          } else if (
            compCode === '59408-5' ||
            compDisplay.includes('oxygen saturation') ||
            compDisplay.includes('spo2')
          ) {
            addValue('spo2', compVal);
          }
        });
      }
    });

    // Sorter function
    const sortByTime = (a: any, b: any) => a.x - b.x;
    hrPoints.sort(sortByTime);
    tempPoints.sort(sortByTime);
    rrPoints.sort(sortByTime);
    spo2Points.sort(sortByTime);
    systolicPoints.sort(sortByTime);
    diastolicPoints.sort(sortByTime);

    return {
      hrPoints,
      tempPoints,
      rrPoints,
      spo2Points,
      systolicPoints,
      diastolicPoints,
    };
  }, [entries]);

  // Check if we have any data to plot
  const hasData =
    vitalSignsData.hrPoints.length > 0 ||
    vitalSignsData.tempPoints.length > 0 ||
    vitalSignsData.rrPoints.length > 0 ||
    vitalSignsData.spo2Points.length > 0 ||
    vitalSignsData.systolicPoints.length > 0 ||
    vitalSignsData.diastolicPoints.length > 0;

  if (!hasData) {
    return null;
  }

  // Base options function to get individual chart options
  const getChartOptions = (color: string) => ({
    chart: {
      type: 'line' as const,
      zoom: { enabled: false },
      toolbar: { show: false },
      sparkline: { enabled: false },
    },
    xaxis: {
      type: 'datetime' as const,
      labels: {
        datetimeUTC: false,
        style: {
          colors: theme.palette.text.secondary,
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: theme.palette.text.secondary,
        },
      },
    },
    stroke: {
      width: 3,
      curve: 'smooth' as const,
    },
    markers: {
      size: 4,
      strokeWidth: 1,
    },
    colors: [color],
    tooltip: {
      x: {
        format: 'dd/MM/yyyy HH:mm',
      },
    },
  });

  return (
    <Box sx={{ px: 2, py: 1 }}>
      <Button
        variant="text"
        color="primary"
        sx={softSx('primary')}
        startIcon={<Icon icon={'solar:chart-2-linear' as any} />}
        onClick={() => setOpen(true)}
      >
        {t('emr.dialogs.viewCardex', 'Lihat Cardex')}
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth scroll="paper">
        <DialogTitle
          sx={{
            m: 0,
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon
              icon={'solar:pulse-bold' as any}
              width={24}
              sx={{ color: theme.palette.primary.main }}
            />
            <Typography variant="h6">
              {t('emr.dialogs.vitalSignsTrendCardex', 'Grafik Tren Tanda Vital (Cardex ICU)')}
            </Typography>
          </Box>
          <IconButton onClick={() => setOpen(false)}>
            <Icon icon={'solar:close-circle-bold' as any} />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Heart Rate Chart */}
            {vitalSignsData.hrPoints.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      variant="subtitle1"
                      color="error.main"
                      sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Icon icon={'solar:heart-bold' as any} />{' '}
                      {t('emr.dialogs.heartRateTitle', 'Detak Jantung (HR / Nadi) - bpm')}
                    </Typography>
                    <Box sx={{ height: 260 }}>
                      <Chart
                        type="line"
                        series={[
                          {
                            name: t('emr.dialogs.heartRateSeries', 'Detak Jantung'),
                            data: vitalSignsData.hrPoints.map((p) => [p.x, p.y]),
                          },
                        ]}
                        options={getChartOptions('#FF4842')}
                        sx={{ height: 260 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Combined Blood Pressure Chart (Systolic & Diastolic) */}
            {(vitalSignsData.systolicPoints.length > 0 ||
              vitalSignsData.diastolicPoints.length > 0) && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      variant="subtitle1"
                      color="primary.main"
                      sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Icon icon={'solar:pulse-bold' as any} />{' '}
                      {t(
                        'emr.dialogs.bloodPressureTitle',
                        'Tekanan Darah (Sistol / Diastol) - mmHg'
                      )}
                    </Typography>
                    <Box sx={{ height: 260 }}>
                      <Chart
                        type="line"
                        series={[
                          ...(vitalSignsData.systolicPoints.length > 0
                            ? [
                                {
                                  name: t('emr.dialogs.systolicSeries', 'Sistolik'),
                                  data: vitalSignsData.systolicPoints.map((p) => [p.x, p.y]),
                                },
                              ]
                            : []),
                          ...(vitalSignsData.diastolicPoints.length > 0
                            ? [
                                {
                                  name: t('emr.dialogs.diastolicSeries', 'Diastolik'),
                                  data: vitalSignsData.diastolicPoints.map((p) => [p.x, p.y]),
                                },
                              ]
                            : []),
                        ]}
                        options={{
                          ...getChartOptions('#1890FF'),
                          colors: ['#1890FF', '#7A0C2E'],
                        }}
                        sx={{ height: 260 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Temperature Chart */}
            {vitalSignsData.tempPoints.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      variant="subtitle1"
                      color="warning.main"
                      sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Icon icon={'solar:thermometer-bold' as any} />{' '}
                      {t('emr.dialogs.bodyTemperatureTitle', 'Suhu Tubuh - °C')}
                    </Typography>
                    <Box sx={{ height: 260 }}>
                      <Chart
                        type="line"
                        series={[
                          {
                            name: t('emr.dialogs.bodyTemperatureSeries', 'Suhu Tubuh'),
                            data: vitalSignsData.tempPoints.map((p) => [p.x, p.y]),
                          },
                        ]}
                        options={getChartOptions('#FFC107')}
                        sx={{ height: 260 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Respiratory Rate Chart */}
            {vitalSignsData.rrPoints.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      variant="subtitle1"
                      color="info.main"
                      sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Icon icon={'solar:wind-bold' as any} />{' '}
                      {t('emr.dialogs.respiratoryRateTitle', 'Laju Pernapasan (RR) - tpm')}
                    </Typography>
                    <Box sx={{ height: 260 }}>
                      <Chart
                        type="line"
                        series={[
                          {
                            name: t('emr.dialogs.respiratoryRateSeries', 'Pernapasan'),
                            data: vitalSignsData.rrPoints.map((p) => [p.x, p.y]),
                          },
                        ]}
                        options={getChartOptions('#1890FF')}
                        sx={{ height: 260 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* SpO2 Chart */}
            {vitalSignsData.spo2Points.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      variant="subtitle1"
                      color="success.main"
                      sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Icon icon={'solar:waterdrops-bold' as any} />{' '}
                      {t('emr.dialogs.oxygenSaturationTitle', 'Saturasi Oksigen (SpO2) - %')}
                    </Typography>
                    <Box sx={{ height: 260 }}>
                      <Chart
                        type="line"
                        series={[
                          {
                            name: t('emr.dialogs.oxygenSaturationSeries', 'Saturasi Oksigen'),
                            data: vitalSignsData.spo2Points.map((p) => [p.x, p.y]),
                          },
                        ]}
                        options={getChartOptions('#54D62C')}
                        sx={{ height: 260 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} variant="outlined">
            {t('common.close', 'Tutup')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

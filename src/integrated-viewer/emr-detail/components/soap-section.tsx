import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { fDate } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';

import { MedicationTable } from './medication-table';
import { ResourceRenderer } from './resource-renderer';
import { buildResumeMedications } from '../../utils/resume-medications';

type SoapSectionProps = {
  title: string;
  subsections: Record<string, any[]>;
  everything?: any[];
  options?: {
    onOpenDicom?: (is: any) => void;
    studyObservationsCache?: Record<string, any[]>;
    studyReportsCache?: Record<string, any[]>;
    extractStudyUid?: (identifiers: any[]) => string | null;
  };
};

export function SoapSection({ title, subsections, everything = [], options }: SoapSectionProps) {
  const t = useLabels();
  const hasData = Object.keys(subsections).length > 0;
  if (!hasData) {
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {t('emr.docs.noDataAvailable', 'No data available')}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
        {title}
      </Typography>
      {Object.entries(subsections).map(([subsection, resources]) => {
        if (subsection === 'Medication (Prescription)') {
          const { rows, others } = buildResumeMedications(resources, everything, {
            requireAdministration: true,
          });

          return (
            <Box key={subsection} sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                {subsection} ({rows.length + others.length})
              </Typography>
              {others.map((resource: any, idx: number) => (
                <ResourceRenderer
                  key={resource.id || idx}
                  resource={resource}
                  options={options}
                  everything={everything}
                  showCaptions={idx <= 0}
                />
              ))}
              {rows.length > 0 && (
                <MedicationTable
                  rows={rows}
                  everything={everything}
                  showAdministration
                  flagIncomplete={false}
                />
              )}
            </Box>
          );
        }

        const isVitalSigns = subsection.toLowerCase().includes('vital sign');
        const isMedication =
          subsection.toLowerCase().includes('medication') ||
          resources.some(
            (r) =>
              r.resourceType === 'MedicationRequest' || r.resourceType === 'MedicationStatement'
          );

        const getResourceDate = (r: any) =>
          r.authoredOn || r.effectiveDateTime || r.effectivePeriod?.start || r.dateAsserted || null;

        const shouldGroupByDate = isVitalSigns || isMedication;

        const displayResources = [...resources];
        if (shouldGroupByDate) {
          displayResources.sort((a, b) => {
            const rawDateA = getResourceDate(a);
            const rawDateB = getResourceDate(b);
            const dateA = rawDateA ? new Date(rawDateA).getTime() : 0;
            const dateB = rawDateB ? new Date(rawDateB).getTime() : 0;
            return dateB - dateA;
          });
        }

        // Check if items span more than 1 day
        const dates = shouldGroupByDate
          ? displayResources
              .map((r) => {
                const d = getResourceDate(r);
                return d ? fDate(d) : null;
              })
              .filter(Boolean)
          : [];
        const uniqueDates = Array.from(new Set(dates));
        const spansMoreThanOneDay = shouldGroupByDate && uniqueDates.length > 1;

        // Group by date if spansMoreThanOneDay
        const groupedByDate: Record<string, any[]> = {};
        if (spansMoreThanOneDay) {
          displayResources.forEach((r) => {
            const d = getResourceDate(r);
            const dateKey = d ? fDate(d) : 'Unknown Date';
            if (!groupedByDate[dateKey]) {
              groupedByDate[dateKey] = [];
            }
            groupedByDate[dateKey].push(r);
          });
        }

        return (
          <Box key={subsection} sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              {subsection} ({resources.length})
            </Typography>

            {spansMoreThanOneDay
              ? Object.entries(groupedByDate).map(([dateKey, groupResources]) => (
                  <Box key={dateKey} sx={{ mb: 1.5, pl: 1 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mt: 1.5, mb: 0.5, fontWeight: 600, color: 'text.secondary' }}
                    >
                      {dateKey}
                    </Typography>
                    {groupResources.map((resource: any, idx: number) => (
                      <ResourceRenderer
                        key={resource.id || Math.random()}
                        resource={resource}
                        options={options}
                        everything={everything}
                        showCaptions={idx <= 0}
                      />
                    ))}
                  </Box>
                ))
              : displayResources.map((resource: any, idx: number) => (
                  <ResourceRenderer
                    key={resource.id || Math.random()}
                    resource={resource}
                    options={options}
                    everything={everything}
                    showCaptions={idx <= 0}
                  />
                ))}
          </Box>
        );
      })}
    </Box>
  );
}

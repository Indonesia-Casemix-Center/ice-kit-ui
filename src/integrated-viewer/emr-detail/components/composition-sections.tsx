import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import { sanitizeHtml } from '~/shared/sanitize-html';
import { useLabels } from '~/provider/ice-kit-provider';

import { stripHtml, lookupRefResource, renderResolvedResourceSummary } from '../../utils';

type CompositionSectionsProps = {
  sections: any[];
  bundleEntries: any[];
};

export function CompositionSections({ sections, bundleEntries }: CompositionSectionsProps) {
  const t = useLabels();
  // Split sections into top sections and narrative sections
  const memoizedSections = useMemo(() => {
    const narrativeThreshold = 250;
    const localTopSections: any[] = [];
    const localNarrativeSections: any[] = [];

    sections.forEach((s: any) => {
      const plain = stripHtml(s.text || '');
      const title = (s.title || '').toString().toLowerCase();

      // Filter out ClinicalImpression / Rasional Klinis sections
      const isClinicalImpression =
        title.includes('clinical impression') ||
        title.includes('rasional klinis') ||
        title.includes('rasional') ||
        /clinical.*impression/i.test(title);

      if (isClinicalImpression) {
        return; // Skip this section
      }

      // Also filter out entries that reference ClinicalImpression resources
      const hasClinicalImpressionRef =
        Array.isArray(s.entries) &&
        s.entries.some(
          (ref: string) =>
            ref.toLowerCase().includes('clinicalimpression') ||
            ref.toLowerCase().includes('clinical-impression')
        );

      if (hasClinicalImpressionRef) {
        return; // Skip this section
      }

      const isNarrative =
        plain.length > narrativeThreshold ||
        /perjalanan|anamnesis|riwayat|keluhan|kunjungan|keluhan/i.test(title);
      if (isNarrative) localNarrativeSections.push(s);
      else localTopSections.push(s);
    });

    return { topSections: localTopSections, narrativeSections: localNarrativeSections };
  }, [sections]);

  const { topSections, narrativeSections } = memoizedSections;

  if (sections.length === 0) {
    return (
      <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {t('emr.docs.noSectionsAvailable', 'Tidak ada bagian dokumen yang tersedia.')}
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, color: 'primary.dark' }}>
        {t('emr.docs.medicalResumeContent', 'Isi Dokumen Resume Medis')}
      </Typography>

      {topSections.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            gap: 2,
            mb: 2,
          }}
        >
          {topSections.map((s: any, i: number) => (
            <Paper key={`top-${i}`} sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="subtitle1"
                sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}
              >
                {s.title}
              </Typography>

              {Array.isArray(s.entries) && s.entries.length > 0 ? (
                <Box sx={{ mt: 1 }}>
                  {(s.entries as string[]).map((ref: string, j: number) => {
                    const res = lookupRefResource(ref, bundleEntries);
                    // Filter out ClinicalImpression resources
                    if (res && res.resourceType === 'ClinicalImpression') {
                      return null;
                    }
                    return (
                      <Box key={`entry-${j}`} sx={{ mb: 0.5 }}>
                        <Typography variant="body2" color="text.secondary">
                          {renderResolvedResourceSummary(res)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              ) : s.text ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1, whiteSpace: 'pre-wrap' }}
                >
                  {stripHtml(s.text || '').slice(0, 200)}
                  {stripHtml(s.text || '').length > 200 ? '…' : ''}
                </Typography>
              ) : (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 1, fontStyle: 'italic' }}
                >
                  {t('common.noData', 'Tidak ada data')}
                </Typography>
              )}
            </Paper>
          ))}
        </Box>
      )}

      {narrativeSections.map((s: any, i: number) => (
        <Paper key={`narr-${i}`} sx={{ p: 2, mt: 2, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
            {s.title}
          </Typography>
          <Box
            sx={{
              mt: 1,
              p: 2,
              bgcolor: 'background.default',
              borderRadius: 1,
              '& p': { margin: 0, marginBottom: 1 },
              '& p:last-child': { marginBottom: 0 },
            }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(s.text || '') }}
          />
          {Array.isArray(s.entries) &&
            s.entries.length > 0 &&
            (() => {
              // Filter out ClinicalImpression references
              const filteredEntries = (s.entries as string[]).filter((ref: string) => {
                const res = lookupRefResource(ref, bundleEntries);
                return res && res.resourceType !== 'ClinicalImpression';
              });

              return filteredEntries.length > 0 ? (
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 1, fontWeight: 600 }}
                  >
                    {t('emr.docs.relatedReferences', 'Referensi Terkait')} ({filteredEntries.length}
                    )
                  </Typography>
                  {filteredEntries.map((ref: string, j: number) => {
                    const res = lookupRefResource(ref, bundleEntries);
                    return (
                      <Typography
                        key={`narr-entry-${j}`}
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', mb: 0.5 }}
                      >
                        • {renderResolvedResourceSummary(res)}
                      </Typography>
                    );
                  })}
                </Box>
              ) : null;
            })()}
        </Paper>
      ))}
    </Box>
  );
}

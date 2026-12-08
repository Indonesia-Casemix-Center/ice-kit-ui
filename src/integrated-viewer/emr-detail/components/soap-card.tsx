import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Accordion, { accordionClasses } from '@mui/material/Accordion';

import { Icon } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { SoapSection } from './soap-section';
import { ResourceRenderer } from './resource-renderer';

type SoapCardProps = {
  soapGrouped: {
    S?: Record<string, any[]>;
    O?: Record<string, any[]>;
    A?: Record<string, any[]>;
    P?: Record<string, any[]>;
  };
  otherResources?: any[];
  everything?: any[];
  options?: {
    onOpenDicom?: (is: any) => void;
    studyObservationsCache?: Record<string, any[]>;
    studyReportsCache?: Record<string, any[]>;
    extractStudyUid?: (identifiers: any[]) => string | null;
  };
};

export function SoapCard({
  soapGrouped,
  otherResources = [],
  everything = [],
  options,
}: SoapCardProps) {
  const t = useLabels();
  // Filter out "Other Resource(s)" from O section if it exists
  const filteredO = { ...soapGrouped.O };
  if (filteredO['Other Resource(s)']) {
    delete filteredO['Other Resource(s)'];
  }

  const isMedicationReviewQuestionnaire = (resource: any) => {
    if (!resource || resource.resourceType !== 'QuestionnaireResponse') return false;
    const qUrl = (resource.questionnaire || '').toString().toLowerCase();
    return qUrl.includes('/questionnaire/q0007') || qUrl.includes('q0007');
  };

  const screeningResources = otherResources.filter(
    (r) => r?.resourceType === 'QuestionnaireResponse' && !isMedicationReviewQuestionnaire(r)
  );

  const remainingOtherResources = otherResources.filter(
    (r) => !(r?.resourceType === 'QuestionnaireResponse' && !isMedicationReviewQuestionnaire(r))
  );

  return (
    <>
      <SoapSection
        title={t('emr.docs.soapSubjective', 'S - Subjective')}
        subsections={soapGrouped.S || {}}
        everything={everything}
        options={options}
      />
      <Divider sx={{ my: 2 }} />
      <SoapSection
        title={t('emr.docs.soapObjective', 'O - Objective')}
        subsections={filteredO}
        everything={everything}
        options={options}
      />
      <Divider sx={{ my: 2 }} />
      <SoapSection
        title={t('emr.docs.soapAssessment', 'A - Assessment')}
        subsections={soapGrouped.A || {}}
        everything={everything}
        options={options}
      />
      <Divider sx={{ my: 2 }} />
      <SoapSection
        title={t('emr.docs.soapPlan', 'P - Plan')}
        subsections={soapGrouped.P || {}}
        everything={everything}
        options={options}
      />

      {screeningResources.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Accordion
            elevation={0}
            defaultExpanded
            sx={{
              '&::before': { display: 'none' },
              boxShadow: 'none',
              [`&.${accordionClasses.expanded}`]: {
                boxShadow: 'none',
                backgroundColor: 'transparent',
              },
            }}
          >
            <AccordionSummary expandIcon={<Icon icon="eva:arrow-ios-downward-fill" />}>
              <Typography variant="h6" sx={{ color: 'primary.main' }}>
                {t('emr.docs.screeningQuestionnaires', 'Skrining / Kuesioner Lainnya')} (
                {screeningResources.length})
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1}>
                {screeningResources.map((resource: any) => (
                  <ResourceRenderer
                    key={resource.id || Math.random()}
                    resource={resource}
                    options={options}
                    everything={everything}
                  />
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        </>
      )}

      {remainingOtherResources.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Accordion
            elevation={0}
            sx={{
              '&::before': { display: 'none' },
              boxShadow: 'none',
              // Theme default adds z8 shadow + paper bg when expanded
              [`&.${accordionClasses.expanded}`]: {
                boxShadow: 'none',
                backgroundColor: 'transparent',
              },
            }}
          >
            <AccordionSummary expandIcon={<Icon icon="eva:arrow-ios-downward-fill" />}>
              <Typography variant="h6" sx={{ color: 'primary.main' }}>
                {t('emr.docs.otherResources', 'Other Resource(s)')} (
                {remainingOtherResources.length})
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1}>
                {remainingOtherResources.map((resource: any) => (
                  <ResourceRenderer
                    key={resource.id || Math.random()}
                    resource={resource}
                    options={options}
                    everything={everything}
                  />
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        </>
      )}
    </>
  );
}

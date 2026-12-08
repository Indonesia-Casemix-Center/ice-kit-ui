import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { isEnteredInError, getTriageBorderColor } from '~/integrated-viewer/utils/fhir-helpers';

import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import {
  AllergyRenderer,
  ConditionRenderer,
  ProcedureRenderer,
  MedicationRenderer,
  ObservationRenderer,
  ImagingStudyRenderer,
  FamilyHistoryRenderer,
  OtherResourceRenderer,
  ServiceRequestRenderer,
  RiskAssessmentRenderer,
  DiagnosticReportRenderer,
  DocumentReferenceRenderer,
  ClinicalImpressionRenderer,
} from './renderers';

export type ResourceRendererProps = {
  resource: any;
  everything: any[];
  showCaptions?: boolean;
  isOdd?: boolean;
  asResult?: boolean;
  options?: {
    onOpenDicom?: (is: any) => void;
    studyObservationsCache?: Record<string, any[]>;
    studyReportsCache?: Record<string, any[]>;
    extractStudyUid?: (identifiers: any[]) => string | null;
  };
};

const customRenderers = new Map<string, React.ComponentType<ResourceRendererProps>>();

/** Register (or override) a renderer for a FHIR resourceType. Returns an unregister function. */
export function registerResourceRenderer(
  resourceType: string,
  component: React.ComponentType<ResourceRendererProps>
): () => void {
  customRenderers.set(resourceType, component);
  return () => {
    if (customRenderers.get(resourceType) === component) {
      customRenderers.delete(resourceType);
    }
  };
}

export function CompositionSectionRenderer({
  resource,
  everything,
  options,
  showCaptions,
  asResult,
  isOdd = false,
}: ResourceRendererProps) {
  return (
    <Box
      sx={{
        backgroundColor: 'transparent',
        position: 'relative',
        mt: 1,
        pl: 1,
        pr: 5,
        borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          zIndex: 1,
        }}
      >
        <ResourceActionsMenu payload={resource} />
      </Box>
      <Typography variant="body2">{resource.text.div}</Typography>
    </Box>
  );
}

export function ResourceRenderer({
  resource,
  everything,
  options,
  showCaptions,
  asResult,
  isOdd = false,
}: ResourceRendererProps) {
  const t = useLabels();
  if (!resource || !resource.resourceType) {
    return null;
  }

  if (isEnteredInError(resource)) {
    return null;
  }

  const resourceType = resource.resourceType;

  let content: React.ReactNode;
  /** Renderers that already provide ResourceActionsMenu via BaseResourceRenderer actions; skip wrapper button to avoid duplicate */
  const hasOwnViewJson = false;
  const Custom = customRenderers.get(resourceType);

  if (Custom) {
    content = (
      <Custom
        resource={resource}
        everything={everything}
        options={options}
        showCaptions={showCaptions}
        asResult={asResult}
        isOdd={isOdd}
      />
    );
  } else {
    switch (resourceType) {
      case 'Condition':
        content = <ConditionRenderer everything={everything} resource={resource} />;
        break;

      case 'Observation':
        content = (
          <ObservationRenderer
            resource={resource}
            asResult={asResult}
            showCaptions={showCaptions}
          />
        );
        break;

      case 'DiagnosticReport':
        content = <DiagnosticReportRenderer resource={resource} everything={everything} />;
        break;

      case 'ImagingStudy':
        content = <ImagingStudyRenderer resource={resource} options={options} />;
        break;

      case 'ServiceRequest':
        content = <ServiceRequestRenderer resource={resource} everything={everything} />;
        break;

      case 'MedicationRequest':
      case 'MedicationStatement':
      case 'MedicationDispense':
      case 'MedicationAdministration':
        content = <MedicationRenderer resource={resource} everything={everything} />;
        break;

      case 'ClinicalImpression':
        content = <ClinicalImpressionRenderer resource={resource} everything={everything} />;
        break;

      case 'AllergyIntolerance':
        content = <AllergyRenderer everything={everything} resource={resource} />;
        break;

      case 'FamilyMemberHistory':
        content = <FamilyHistoryRenderer resource={resource} />;
        break;

      case 'Procedure':
        content = <ProcedureRenderer resource={resource} everything={everything} />;
        break;

      case 'DocumentReference':
        content = <DocumentReferenceRenderer resource={resource} everything={everything} />;
        break;

      case 'RiskAssessment':
        content = <RiskAssessmentRenderer resource={resource} everything={everything} />;
        break;

      default:
        content = <OtherResourceRenderer resource={resource} everything={everything} />;
        break;
    }
  }

  const isSensitive =
    Array.isArray(resource.identifier) &&
    resource.identifier.some(
      (id: any) =>
        id.system === 'http://terminology.kemkes.go.id/CodeSystem/special-disease' &&
        id.value === 'sensitive'
    );

  const triageBorderColor = getTriageBorderColor(resource);

  return (
    <Box
      sx={{
        backgroundColor: isOdd ? 'action.hover' : 'transparent',
        '&:hover': {
          backgroundColor: 'action.selected',
        },
        position: 'relative',
        mt: 1,
        pl: 1,
        borderLeft: (theme) => {
          if (asResult) return '';
          if (triageBorderColor) return `solid 4px ${triageBorderColor}`;
          return `solid 4px ${theme.palette.grey[500]}`;
        },
      }}
    >
      {!hasOwnViewJson && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: 1,
          }}
        >
          <ResourceActionsMenu payload={resource} />
        </Box>
      )}
      {isSensitive && (
        <Box sx={{ pt: 0.5, pb: 0.5, pr: 6, display: 'inline-flex' }}>
          <Tag
            variant="soft"
            color="error"
            sx={{ height: 16, fontSize: '0.55rem', textTransform: 'uppercase', fontWeight: 'bold' }}
          >
            {t('emr.renderers.sensitive', 'Sensitif')}
          </Tag>
        </Box>
      )}
      {content}
    </Box>
  );
}

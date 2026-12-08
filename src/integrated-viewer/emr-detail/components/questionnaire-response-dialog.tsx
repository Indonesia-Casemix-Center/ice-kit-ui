import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { Tag, neutralBg } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { prettyDate } from '../../utils';

type QuestionnaireResponseDialogProps = {
  open: boolean;
  onClose: () => void;
  qr: any;
};

// Helper to format the answer
const renderAnswer = (answer: any, t: (key: string, fallback?: string) => string) => {
  if (!answer) return null;

  if (answer.valueCoding) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
        <Tag color="primary">{answer.valueCoding.display || answer.valueCoding.code}</Tag>
        {answer.valueCoding.code && (
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
            ({answer.valueCoding.code})
          </Typography>
        )}
      </Box>
    );
  }
  if (answer.valueBoolean !== undefined) {
    const val = answer.valueBoolean;
    return (
      <Tag color={val ? 'success' : 'error'} variant="soft">
        {val ? t('emr.notes.yes', 'Ya') : t('emr.notes.no', 'Tidak')}
      </Tag>
    );
  }
  if (answer.valueString !== undefined) {
    return (
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {answer.valueString}
      </Typography>
    );
  }
  if (answer.valueInteger !== undefined || answer.valueDecimal !== undefined) {
    return (
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {answer.valueInteger ?? answer.valueDecimal}
      </Typography>
    );
  }
  if (answer.valueDate || answer.valueDateTime) {
    return (
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {prettyDate(answer.valueDate || answer.valueDateTime)}
      </Typography>
    );
  }
  if (answer.valueReference?.reference) {
    return (
      <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
        {answer.valueReference.reference}
      </Typography>
    );
  }
  if (answer.valueQuantity) {
    const qty = answer.valueQuantity;
    return (
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {qty.value} {qty.unit || qty.code || ''}
      </Typography>
    );
  }
  if (answer.valueUri) {
    return (
      <Typography
        component="a"
        href={answer.valueUri}
        target="_blank"
        rel="noopener noreferrer"
        variant="body2"
        color="primary"
        sx={{ fontWeight: 500, textDecoration: 'underline' }}
      >
        {answer.valueUri}
      </Typography>
    );
  }
  if (answer.valueTime) {
    return (
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {answer.valueTime}
      </Typography>
    );
  }
  if (answer.valueAttachment) {
    const att = answer.valueAttachment;
    return (
      <Typography
        component="a"
        href={att.url}
        target="_blank"
        rel="noopener noreferrer"
        variant="body2"
        color="primary"
        sx={{ fontWeight: 500, textDecoration: 'underline' }}
      >
        {att.title || t('emr.notes.attachment', 'Attachment')} ({att.contentType || ''})
      </Typography>
    );
  }
  return null;
};

// Recursive component to render hierarchical questionnaire items
const QuestionnaireItemRow = ({
  item,
  depth = 0,
  t,
}: {
  item: any;
  depth: number;
  t: (key: string, fallback?: string) => string;
}) => {
  if (!item) return null;

  const hasAnswers = Array.isArray(item.answer) && item.answer.length > 0;
  const hasChildren = Array.isArray(item.item) && item.item.length > 0;

  return (
    <Box
      sx={{
        pl: depth > 0 ? 2 : 0,
        mt: 1.5,
        borderLeft: depth > 0 ? '1px dashed' : 'none',
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'flex-start' },
          gap: 1,
          pb: 0.5,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: hasChildren ? 600 : 400,
              color: hasChildren ? 'text.primary' : 'text.secondary',
            }}
          >
            {item.linkId && (
              <Box
                component="span"
                sx={{
                  fontWeight: 600,
                  mr: 1,
                  color: 'primary.main',
                  fontSize: '0.85rem',
                }}
              >
                {item.linkId}
              </Box>
            )}
            {item.text}
          </Typography>
        </Box>
        {hasAnswers && (
          <Box
            sx={{
              mt: { xs: 0.5, sm: 0 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 0.5,
            }}
          >
            {item.answer.map((ans: any, idx: number) => (
              <Box key={idx}>{renderAnswer(ans, t)}</Box>
            ))}
          </Box>
        )}
      </Box>
      {hasChildren && (
        <Box sx={{ mt: 0.5 }}>
          {item.item.map((subItem: any, idx: number) => (
            <QuestionnaireItemRow
              key={subItem.linkId || idx}
              item={subItem}
              depth={depth + 1}
              t={t}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export function QuestionnaireResponseDialog({
  open,
  onClose,
  qr,
}: QuestionnaireResponseDialogProps) {
  const t = useLabels();
  if (!qr) return null;

  const items = Array.isArray(qr.item) ? qr.item : [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: 2,
          height: '85vh',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6">
          {t('emr.notes.questionnaireDetailTitle', 'Detail Isian Kuesioner / Skrining')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {qr.questionnaire || 'Questionnaire Response'}
        </Typography>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{ py: 2, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}
      >
        <Box
          sx={{
            mb: 2,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            bgcolor: neutralBg,
            p: 1.5,
            borderRadius: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {t('emr.notes.statusUpper', 'STATUS')}:{' '}
            <Box component="strong" sx={{ color: 'text.primary' }}>
              {qr.status || '-'}
            </Box>
          </Typography>
          {qr.authored && (
            <Typography variant="caption" color="text.secondary">
              {t('emr.notes.timeUpper', 'WAKTU')}:{' '}
              <Box component="strong" sx={{ color: 'text.primary' }}>
                {prettyDate(qr.authored)}
              </Box>
            </Typography>
          )}
          {qr.author?.reference && (
            <Typography variant="caption" color="text.secondary">
              {t('emr.notes.authorUpper', 'PENGISI')}:{' '}
              <Box component="strong" sx={{ color: 'text.primary' }}>
                {qr.author.reference}
              </Box>
            </Typography>
          )}
        </Box>

        <Box sx={{ flex: 1 }}>
          {items.length > 0 ? (
            items.map((item: any, idx: number) => (
              <Box key={item.linkId || idx} sx={{ mb: 2 }}>
                <QuestionnaireItemRow item={item} depth={0} t={t} />
                {idx < items.length - 1 && <Divider sx={{ mt: 2 }} />}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
              {t('emr.notes.noQuestionAnswerData', 'Tidak ada data pertanyaan/jawaban.')}
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="contained" color="inherit">
          {t('common.close', 'Tutup')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

import { it, expect } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

import { MedicationTable } from './medication-table';
import { buildResumeMedications } from '../../utils/resume-medications';

it('renders a medication row with its cycle steps and expands the detail', () => {
  const request = {
    resourceType: 'MedicationRequest',
    id: 'req-1',
    status: 'completed',
    medicationCodeableConcept: { coding: [{ code: '123', display: 'Obat Contoh' }] },
  };
  const { rows } = buildResumeMedications([request], [request], { requireAdministration: true });

  render(<MedicationTable rows={rows} everything={[request]} showAdministration />);

  expect(screen.getByText('Obat Contoh')).toBeTruthy();
  expect(screen.getByText('Tidak lengkap')).toBeTruthy();
  ['Resep', 'Dispense', 'Beri'].forEach((step) => expect(screen.getByText(step)).toBeTruthy());

  fireEvent.click(screen.getByRole('button', { name: 'Detail Obat Contoh' }));
  expect(screen.getByText('Resource MedicationDispense belum tersedia di bundle.')).toBeTruthy();
  cleanup();
});

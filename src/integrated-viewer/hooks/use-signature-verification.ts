import { useState, useCallback } from 'react';

import { validateProvenanceSignature } from '../utils/provenance-helpers';

export type SignatureVerificationResult = {
  isValid: boolean;
  signer: string | null;
  signedDate: string | null;
  signatureType: string | null;
  kid: string | null;
  message: string;
};

export type SignatureVerificationData = {
  provenance: any;
  validationResult: SignatureVerificationResult | null;
};

export function useSignatureVerification() {
  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState(false);
  const [signatureVerifyData, setSignatureVerifyData] = useState<SignatureVerificationData | null>(
    null
  );

  const verifySignature = useCallback((provenance: any, composition: any) => {
    if (!provenance || !composition) {
      return;
    }

    const validationResult = validateProvenanceSignature(provenance, composition);

    setSignatureVerifyData({
      provenance,
      validationResult,
    });
    setSignatureVerifyDialogOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setSignatureVerifyDialogOpen(false);
    // Clear data after animation
    setTimeout(() => {
      setSignatureVerifyData(null);
    }, 200);
  }, []);

  return {
    signatureVerifyDialogOpen,
    signatureVerifyData,
    verifySignature,
    closeDialog,
  };
}

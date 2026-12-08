export function extractStudyUidFromIdentifier(identifiers: any[] = []) {
  if (!Array.isArray(identifiers)) return null;

  // 1. Look for urn:dicom:uid
  const dicomId = identifiers.find(
    (id: any) => id.system && id.system.toString().toLowerCase().includes('urn:dicom:uid')
  );
  if (dicomId?.value) {
    const val = dicomId.value;
    return val.startsWith('urn:oid:') ? val.replace('urn:oid:', '') : val;
  }

  // 2. Fallback to any urn:oid
  const oidId = identifiers.find(
    (id: any) => id.system && id.system.toString().toLowerCase().includes('urn:oid')
  );
  if (oidId?.value) {
    return oidId.value.startsWith('urn:oid:') ? oidId.value.replace('urn:oid:', '') : oidId.value;
  }

  // 3. Last resort: use the first identifier value if it looks like an OID (contains dots)
  const probableOid = identifiers.find((id: any) => id.value && id.value.toString().includes('.'));

  return probableOid?.value || null;
}

export function findAcsnIdentifierInServiceRequest(sr: any) {
  if (!sr || !Array.isArray(sr.identifier)) return null;

  const acsnId = sr.identifier.find((it: any) => {
    const hasAcsnType = it.type?.coding?.some(
      (c: any) => c.code === 'ACSN' || c.code?.toLowerCase() === 'acsn'
    );
    const hasAcsnSystem = it.system && it.system.toString().toLowerCase().includes('/acsn/');
    return hasAcsnType || hasAcsnSystem;
  });

  if (!acsnId || !acsnId.system || !acsnId.value) return null;

  return {
    system: acsnId.system,
    value: acsnId.value,
  };
}

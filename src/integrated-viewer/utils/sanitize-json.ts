export function sanitizeCreatorIdentifiers(val: any): any {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) {
    return val.map(sanitizeCreatorIdentifiers);
  }
  if (typeof val === 'object') {
    const res: Record<string, any> = {};
    for (const key of Object.keys(val)) {
      if (key === 'identifier' && Array.isArray(val[key])) {
        res[key] = val[key]
          .filter((ident: any) => {
            if (!ident || typeof ident !== 'object') return true;
            const systemStr = String(ident.system || '').toLowerCase();
            return !systemStr.includes('/creator') && !systemStr.endsWith('creator');
          })
          .map(sanitizeCreatorIdentifiers);
      } else {
        res[key] = sanitizeCreatorIdentifiers(val[key]);
      }
    }
    return res;
  }
  return val;
}

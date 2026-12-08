export const iceTokens = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'muted',
  'muted-foreground',
  'accent',
  'info',
  'success',
  'warning',
  'destructive',
  'border',
  'ring',
  'radius',
  'shadow-sm',
  'shadow-md',
  'font-sans',
  'font-mono',
] as const;

export type IceToken = (typeof iceTokens)[number];

/** `iceVar('primary', '#00a76f')` → `var(--ice-primary, #00a76f)`. Always pass a fallback. */
export const iceVar = (token: IceToken, fallback: string) => `var(--ice-${token}, ${fallback})`;

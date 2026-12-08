export const TTE_TARGET_REFERENCE_ATTR = 'data-tte-target-reference';

export function getTteTargetSelector(targetReference: string): string {
  return `[${TTE_TARGET_REFERENCE_ATTR}="${CSS.escape(targetReference)}"]`;
}

/** Scroll the page to the EMR card for a cart item's targetReference. */
export function scrollToTteResource(targetReference: string, headerOffset = 110): boolean {
  const el = document.querySelector(getTteTargetSelector(targetReference)) as HTMLElement | null;
  if (!el) {
    return false;
  }

  const scrollTarget =
    (el.closest('[id^="enc-composition-"]') as HTMLElement | null) ??
    (el.closest('.MuiCard-root') as HTMLElement | null) ??
    el;

  const offsetPosition = scrollTarget.getBoundingClientRect().top + window.scrollY - headerOffset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth',
  });

  return true;
}

import { it, expect, describe } from 'vitest';

import { bundleMinimal } from '~/__fixtures__/bundle-minimal';

import { groupResourcesBySOAP } from './soap-mapper';

const resources = bundleMinimal.entry.map((e) => e.resource);
const encounter = resources.find((r) => r.resourceType === 'Encounter');

// Summarise as "section -> category -> [Type/id]" so the snapshot stays small and readable.
const summarize = (res: any[]) => {
  const { grouped, otherResources } = groupResourcesBySOAP(res, encounter);
  const sections = Object.fromEntries(
    Object.entries(grouped).map(([section, categories]) => [
      section,
      Object.fromEntries(
        Object.entries(categories).map(([category, items]) => [
          category,
          items.map((r: any) => `${r.resourceType}/${r.id}`),
        ])
      ),
    ])
  );
  return { sections, other: otherResources.map((r: any) => `${r.resourceType}/${r.id}`) };
};

describe('groupResourcesBySOAP', () => {
  it('groups the synthetic bundle into S/O/A/P sections', () => {
    expect(summarize(resources)).toMatchSnapshot();
  });

  it('does not place structural resources (Patient, Encounter, Composition) in any section', () => {
    const { sections, other } = summarize(resources);
    const placed = [
      ...Object.values(sections).flatMap((c) => Object.values(c).flat()),
      ...other,
    ].join(' ');
    expect(placed).not.toMatch(/Patient\/|Encounter\/|Composition\//);
  });

  it('returns empty sections for no resources', () => {
    const { sections, other } = summarize([]);
    expect(other).toEqual([]);
    expect(Object.values(sections).every((c) => Object.keys(c).length === 0)).toBe(true);
  });
});

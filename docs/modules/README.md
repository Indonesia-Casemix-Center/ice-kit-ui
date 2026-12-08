# Module plans

Each file: scope (with FE paths and line counts), coupling to remove, tasks, acceptance, risks. Order follows dependencies. Execution stays gated per `../PLAN.md`.

| # | Module | Phase | Depends on |
|---|---|---|---|
| 01 | [Foundation: provider, client, labels, cache](01-foundation-provider-client.md) | P1/P2 | 04 |
| 02 | [UI primitives](02-ui-primitives.md) | P1/P3 | 03, 04 |
| 03 | [Tokens and theming](03-tokens-theme.md) | P1/P3 | — |
| 04 | [Shared types, constants, utils](04-shared-utils-types.md) | P1 | — |
| 05 | [Integrated viewer core](05-integrated-viewer-core.md) | P1/P2 | 01–04 |
| 06 | [EMR detail](06-emr-detail.md) | P1–P3 | 01–05, 09 |
| 07 | [Cost detail](07-cost-detail.md) | P1–P3 | 02–04 |
| 08 | [DICOM / imaging](08-dicom-imaging.md) | P1/P2/P5 | 01–03 |
| 09 | [Provenance, history, view-JSON](09-provenance-history.md) | P1/P2 | 01, 02, 04 |
| 10 | [TTE adapter (list + jump)](10-tte-adapter.md) | P2 | 01, 02, 04 |
| 11 | [Claim viewer + confidence dock](11-claim-viewer.md) | P1/P2 | 01, 02, 04, 06 |
| 12 | [Labels, tests, fixtures, anonymisation](12-i18n-labels-tests-fixtures.md) | P2/P4 | all |
| 13 | [Packaging, CI, release](13-packaging-ci-release.md) | P5/P6 | all |
| 14 | [FE integration](14-fe-integration.md) | P7 | published pkg |

Suggested migration order (de-risk first): 04 → 03 → 02 → 01 → 07 (cost-detail, end-to-end pilot) → 09 → 10 → 06 → 05 → 11 → 08 → 12 → 13.

# ice-kit-ui guide

React components for FHIR R4 patient encounters: EMR, cost, DICOM and provenance in one viewer. Claim mode is optional.

| I want to... | Read |
|---|---|
| Install and render something in 5 minutes | [getting-started.md](./getting-started.md) |
| Connect my own backend or auth | [backend.md](./backend.md) |
| Get the API contract (OpenAPI) | [openapi.yaml](./openapi.yaml) |
| Look up props, provider options, exports | [reference.md](./reference.md) |
| Fix an error | [troubleshooting.md](./troubleshooting.md) |
| Copy working code | [`examples/snippets`](../../examples/snippets) (type-checked) and [`examples/demo`](../../examples/demo) (runnable app, mock data) |
| Give an AI agent the short version | [`llms.txt`](../../llms.txt) |

Concepts in one minute:

- **`IceKitProvider`** holds an `IceClient` (your data access), labels, cache and TTE options. Everything else reads from it.
- **`IceClient`** is an interface of about 15 async methods that return FHIR JSON. `createIceClient` implements it for the claims-console backend; implement it yourself for any other FHIR server.
- **`IntegratedViewer`** is the full screen: encounters, EMR sections, costs, imaging and history, plus claim summary and confidence dock in claim mode. **`ClaimViewer`** is the claim summary card alone.
- The library never writes to your backend except one `POST .../provenance`, and it never signs anything.

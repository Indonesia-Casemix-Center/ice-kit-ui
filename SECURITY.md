# Security policy

## Reporting a vulnerability
Please do not open a public issue. Report privately through GitHub's "Report a vulnerability" (Security tab) on this repository, or contact the Indonesia Casemix Center maintainers.

## Patient data
This library renders clinical and claim data supplied by your backend. It stores nothing unless you opt in through the provider's `cache` option, which writes patient data to browser storage. Never commit real patient data, tokens or `.env` values to this repository; `yarn scan` and CI check for common cases.

# Alora Homes V2.1 — release candidate

## Changes
- Original V1 hero restored byte-for-byte.
- WhatsApp links include the current editable welcome text; sending still requires guest consent and manual confirmation.
- Properties section in admin; new properties begin unpublished, with no inherited photos or Airbnb URL. Publish after entering all required content and uploading five property-specific photos. Public portfolio appears automatically when multiple properties are available. Hide or restore a published property from Website. Existing confirmed guest guides remain accessible until revoked or expired.
- Saving an expense automatically switches the finance report to the saved expense date and refreshes totals. Existing records can be edited and deleted. No confirmed reproduction of the user's original symptom was possible; this addresses a likely date-filter cause.
- Existing databases receive an additive visibility-column migration. This distribution has no database, accounts, guest records or test data.

## Verification
`npm test` passed in the build environment (Node 22.16.0 with experimental SQLite). Tests cover server requests, authentication, permission checks, publishing, property visibility, photo access, booking conflicts, expense create/edit/delete, monthly and yearly totals, CSV content, property isolation, persistence after restart, guest links, client template rendering and simulated expense form submission. Actual browser navigation was blocked by the environment; visual and real WhatsApp application testing remain pending. Production target is Node 24 or newer; validate on the chosen runtime and host.

## Before commercial launch
Review the actual property listing, contact details, authorised photos and review excerpts, house rules, privacy notice, guest data retention, applicable local legal requirements and Airbnb policies. Complete private guest guide settings. Run a desktop and mobile acceptance test, including WhatsApp on a consenting test number. Configure a real domain, HTTPS, persistent private storage, backups and a tested restore. Follow README.md for Docker/Caddy deployment. No direct payment or automated Airbnb/WhatsApp integration is enabled. No independent security audit or live hosting test has been performed.

# Alora Homes V2.2
- Exact V2.1 source and public design retained.
- Named owner and family identities, persistent unique colors, names captured at action time.
- Private attribution beneath editable booking, finance, property, gallery, review, itinerary, public content and settings records.
- Separate activity history with date/member/property/action filtering, pagination and owner CSV export. Authenticated server-side identity, transactional writes and append-only activity triggers.
- Legacy rows and older actions are not assigned invented creators. Ambiguous replacement rows retain unknown original creator. Existing accounts are migrated and can set their names in Family.
- Log records change categories and safe numeric financial differences, not full private snapshots. No guest names/numbers, passwords, Wi-Fi values, guide tokens or invitation secrets in activity details.
- Database remains local/private. The ZIP contains no personal or demo database.

Verification: Node 24 automated API, integration, migration, permission, persistence, privacy and client render tests passed. Full browser visual testing, live WhatsApp delivery, deployment and independent security review remain pending. Host operators retain direct database access, so this is an application-level append-only history rather than an externally tamper-proof ledger.

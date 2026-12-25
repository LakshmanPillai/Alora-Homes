# Alora Homes V2.2

A guest website and private family dashboard for the Hospet home. The Node server builds each page from the current published data. SQLite stores content, bookings, images, family accounts and finances on your own disk. No npm dependencies or cloud accounts are required to try it.

## Run on Windows

1. Install Node.js 24 LTS from [nodejs.org](https://nodejs.org/). Extract this ZIP into a new folder. Keep the original website separately.
2. Double-click **Start-Windows.cmd**. Keep the terminal open. Alternatively run `npm start` inside the extracted project. Use `npm.cmd start` if PowerShell blocks npm scripts.
3. Open [the family dashboard](http://127.0.0.1:4173/admin). The first time, paste the private setup code from your terminal and set your email and a unique password of at least 12 characters. No password is bundled. The code changes on restart until you create the owner.
4. Visit [the guest site](http://127.0.0.1:4173/). Stop the server with Ctrl+C. Start it again to resume.

Use the same commands on macOS or Linux. Use the full project, including dist. There is no install step. A static file host or the VS Code Live Server extension cannot run this app. If the port is occupied, stop the old server, or in PowerShell use `$env:PORT=4174` before `npm.cmd start`.

## Upgrade from V2.1

1. Stop the old running server (Ctrl+C in its terminal).
2. Before changing any files, make a private backup of your old project, especially its data folder. You can run npm.cmd run backup in the old project before stopping it, or copy the entire data directory after stopping it.
3. Extract the V2.2 ZIP into a separate new folder. To retain your local database, copy the entire old project's data folder into the new project's root (next to package.json). If you configured DATA_DIR externally, keep pointing at that same persistent directory instead. Never copy an active database while the server is writing.
4. Run npm.cmd start. Existing accounts and records remain intact. The server adds the new tables and columns automatically. If you want a fresh site, simply omit the data copy.
5. Go to Family and set your display name. The owner can rename existing family members and invite new ones by name. Existing logins still work.
6. Use Activity for filters and history. Owners can export CSV. Never publish the activity CSV or share it with guests.

Each member receives a persistent color and account ID. The latest recorded editor and time appear beneath changed fields and rows. The original recorded creator is also shown where known. Existing rows have no fabricated historical metadata. Gallery and itinerary reordering retains unchanged entries' authorship, while the collection history records order changes. Where several replacement rows cannot be matched confidently, their original creators remain unknown. Draft edits and publication are distinguished. The activity log stores names, times, actions, record identifiers, field names and financial amount changes. Passwords, guest details, private field values and guide/invitation secrets are never copied into the log. The history is append-only through the app and guarded by SQLite triggers; a host operator with direct database privileges is outside that protection.

For Docker updates, preserve the existing project name and volumes. Back up first, replace application code, then rebuild. Do not remove volumes. The application will migrate the existing database on startup.

## Your first 10 minutes

- **Website.** Edit the heading, message, public contacts and FAQs. Choose Save draft, then Preview saved. Publish all updates every public section of the selected property. Discard draft restores the entire published version. Save before changing pages. A second admin editing the same version will be asked to reload.
- **Gallery.** Upload a JPEG, WebP or PNG, add a short caption and accessible description, and use the arrows to reorder it. Keep 5–40 photos. The first five form the grid. The original front photo illustrates the stay until removed. Uploaded files stay in SQLite even if removed from the gallery. Treat all property photos as public. Never upload ID images.
- **Reviews.** Manually update the Airbnb rating, count, date and authorised excerpts. The supplied snapshot is dated December 2026. Verify it and remove any unapproved excerpts before launch. Airbnb holds the live reviews, rates and reservations. No scraping or automatic import occurs.
- **Itineraries.** The one-day highlights have their own schedule. Two to five days use the corresponding first two to five route days. Editing a shared day updates every plan using it. Guests can share the selected route or use Print / Save PDF. Travel times are suggestions. Check road access, ticketing and opening days before travel.
- **Guest guide.** Enter the actual address, private Google Maps share link, property manager, contact number, guest Wi-Fi credentials, welcome copy and arrival rules. Unknown details start empty. The public map shows the selected property’s approximate area. Leave private data out of public fields and welcome copy. Confirm the property contact, arrival call instructions, house rules, guest capacity and public photographs before launch.
- **Family.** Create a link for each relative's email. Share the single-use link privately and separately confirm their identity. Links expire in 24 hours. There is no automated email delivery. The owner can remove access and revoke sessions. Only invite trusted family members because they can edit all homes, read guest details and view finances. Local links work only on the same computer. Wait for HTTPS hosting to invite others.
- **Additional properties.** The owner can start an unpublished property in Properties. Update the Airbnb URL, town, capacity, amenities, photos, rules, FAQs, itineraries and Google Maps query before publishing. The Hampi destination branding is shared. Future locations outside this region will require destination changes.

## Reservations and guest messages

1. Add the stay manually after confirming it on Airbnb. Use the guest's first name where possible. The local calendar never blocks Airbnb dates. Record cancellations promptly. A confirmed stay or maintenance block prevents another confirmed stay covering the same night. Pending requests may overlap.
2. Use Airbnb messaging by default. Only enter a WhatsApp number for permitted contact and enable WhatsApp once the guest has opted in. Review the number including country code. Never paste a third party's address, guest IDs or a password into notes.
3. Open **Bookings → Welcome** on an active or upcoming confirmed stay. Create a private guide, check the preview, then copy the message to your chosen channel. **Send via WhatsApp** opens the selected chat with the current draft already filled in. Check the recipient and press Send yourself. Copy message remains available. No automatic sends, payments or direct reservations are enabled.
4. The private link contains a random secret. Anyone with the link can see that stay's arrival information, including Wi-Fi if set, and submit a party size, arrival time and house-rule acknowledgement. Never post it publicly. Reopen the original link after refreshing. Save it when generated because the dashboard stores only its hash. Replacing or revoking a link, cancelling a booking or changing key reservation fields invalidates it. It expires after 30 days or at the end of the checkout day in India, whichever comes first. Issue close to arrival and revoke at departure. Check the booking list again for arrival responses. They do not change the Airbnb reservation.
5. ID checks are off by default. Enable the in-person option only after confirming the applicable requirements and disclosing the check in Airbnb's additional rules. A tick records completion. No ID numbers, photos, scans or uploads are collected. Review [Airbnb's policy](https://www.airbnb.co.in/help/article/4169) before changing the process. Keep only the minimum reservation data you require and delete old records in line with your actual obligations. Review privacy notices before accepting guests.
6. **Finances** counts expected net payouts for confirmed arrivals in the check-in period. Received is tracked separately. Net income subtracts recorded expenses. Occupancy counts occupied nights in the period, including stays crossing month boundaries, divided by calendar nights. It includes future confirmed nights. Amounts are saved as integer paise. Annual CSV exports include all booking statuses and expenses, excluding guest names and numbers. Filter cancelled and pending entries out when working with totals. These are operational records, not tax statements.

## Hosting

The recommended topology is one small Linux server with persistent disk, Docker Compose, the Node app and Caddy for HTTPS. The package includes deployment files for that setup. A domain, server, billing and live guest details are intentionally unconfigured. Check the full renewal cost including backups and tax against the ₹500–₹1,000 monthly target before buying. Do not purchase hosting until you are ready. No domain has been reserved.

1. Use a domain you own. Point its DNS records to the server. Configure restricted SSH access and allow public HTTP and HTTPS on ports 80 and 443. Keep the app port 4173 internal. Install Docker Engine with the Compose plugin. See [Docker installation](https://docs.docker.com/engine/install/) and [Caddy HTTPS](https://caddyserver.com/docs/automatic-https).
2. Transfer the clean project to a private directory on the server outside other web roots. Keep its directory and Compose project name stable, since those identify the volumes. Use one app instance. Do not copy a demo database into production.
3. On the server, run the following inside the project. Protect the terminal and replace the example domain in .env with the real hostname only.

```sh
umask 077
cp .env.example .env
sed -i "s/^SETUP_TOKEN=.*/SETUP_TOKEN=$(openssl rand -hex 32)/" .env
nano .env
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

4. Open your HTTPS hostname with /admin. Use the private SETUP_TOKEN from .env once to create the owner account. Remove its value from .env and rerun `docker compose up -d`. Keep .env and all backups private. If the volume is missing, a production server without the token refuses to initialise an empty database.
5. Verify HTTPS, /health, /admin login, owner invitation, guest links, phone layout, draft preview, actual Maps pin, print output, off-site booking links and CSV downloads with a test stay. Revoke the test link and delete the record. Publish your verified content. Sitemap and canonical URLs follow the configured origin.
6. Update the deployment with `docker compose up -d --build` after a backup. Preserve volumes. Never use a volume-removing teardown when you need existing data. Monitor disk, keep Docker images and the OS updated and use a host with private encrypted storage and off-site backups. Test restores regularly.

For other hosts, run `node serve.mjs` with Node 24, NODE_ENV=production, PUBLIC_ORIGIN set to the exact public HTTPS origin without a trailing slash, a private SETUP_TOKEN of 32 random bytes for first boot, and DATA_DIR set to a writable persistent directory. Keep the HTTP service behind an HTTPS proxy preserving the Host header. Use PORT for the internal listener. Do not expose SQLite, backups or configuration publicly. This application uses disk storage and requires a persistent server. Static-only, ephemeral and multi-replica deployments are unsuitable.

## Backups and recovery

Run `npm run backup` locally or `docker compose exec app node backup.mjs` on the server. The command prints the snapshot path. For Docker, use `docker compose cp app:/data/backup-TIMESTAMP.db ./private-backup.db` with the actual name. Store snapshots encrypted off the server, set a retention schedule and remove expired copies. Backups contain credentials, secrets and personal data. Daily backups are recommended and require scheduling with your host. Treat private files as sensitive even when a password is required for dashboard access.

To restore, stop the app, preserve a copy of the existing data directory, then replace alora.db with a verified snapshot in the same directory or volume, removing stale alora.db-wal and alora.db-shm sidecars only while stopped. Keep ownership writable by the app. On Linux Docker the app runs as the node user. Restart and invalidate old sessions and links with the recovery command below. A restored snapshot can bring back previously revoked links.

If the owner forgets their password, run `node owner-recovery.mjs owner@example.org` from the project with the correct owner email and DATA_DIR. In Docker use `docker compose exec app node owner-recovery.mjs owner@example.org`. This signs everyone out and invalidates all pending invitations and guest links. Change the temporary password immediately in Family. For a family member the owner can remove and reinvite the account.

## Development and tests

- Run `npm test` on Node 24. The checks create their own temporary database, exercise the HTTP API, verify the original reservation logic and test client rendering with a minimal DOM. They do not use your real database. No external services are contacted.
- Main files are serve.mjs (HTTP), api.mjs (permissions and operations), storage.mjs (SQLite), validation.mjs (data rules), render.mjs (public HTML) and dist (scripts and styling). The defaults in home.mjs and trips.mjs seed only a new database. Change existing content via the dashboard. Keep data/ out of source control.
- Original listing photographs were provided via the owner's Airbnb listing. The original V1 Hampi hero and destination scenes are generated illustrations, not property views. Cormorant and DM Sans licences are included in dist/assets.
- Route references include Karnataka Tourism guides to [Hampi](https://karnatakatourism.org/en/destinations/hampi/), [Anegundi](https://karnatakatourism.org/en/destinations/anegundi/), [Tungabhadra Dam](https://karnatakatourism.org/en/attractions/tungabhadra-dam/) and [Daroji](https://karnatakatourism.org/en/experiences/daroji-sloth-bear-sanctuary/).

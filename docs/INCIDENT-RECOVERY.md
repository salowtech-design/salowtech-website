# Salowtech incident recovery plan

Private company document. Prepared 22 November 2026, 17:02 IST.

This is a recovery procedure, not a claim that an incident has happened or that every security request is finished. Production data must never be replaced merely to test these steps.

## 1. Recognize and contain

Treat an unexpected administrator, unexplained website change, leaked credential, unauthorized enquiry export, missing records or provider security alert as a possible incident. Preserve the original alert, time, affected account, request or release identifier, and screenshots. Do not publish customer details while investigating.

Check the live website and the hosting/database dashboards through known official entry points. Separate an ordinary outage or expired connection from evidence of unauthorized access. A failed connection alone does not establish a breach.

Stop the affected operation before making the situation harder to reverse. A suspected form or administrator compromise may require temporarily disabling that specific write or login path while the public pages remain available. If a site-wide outage is unavoidable, state that impact before proceeding under the owner's authority. Do not delete enquiries, backups or suspicious evidence as a first response.

Revoke a confirmed leaked temporary deployment token. For other credentials, first identify every dependent service and the supported replacement route. Preserve working owner access while staging a replacement, unless retaining it would leave a confirmed active compromise open. Actions outside the existing instruction, including data-loss recovery, paid changes, account recovery and external notices, need the owner's decision.

## 2. Evidence and access checklist

Record what changed, when it was first observed, the last known-good check, affected URLs and records, and what was done to contain it. Save available provider activity and deployment records before retention limits expire. Do not put passwords, API keys, session cookies or decrypted customer exports in the incident notes.

Inventory company access separately: Cloudflare hosting, Supabase database, company Google Drive and mailbox, source archive, and the independent backup recovery secret. A website login is not an infrastructure login. A functioning Drive connection does not prove that mailbox authorization is healthy.

Persistent application activity logging and the full new administrator authentication system were unfinished at this document's checkpoint. Do not assume there is a complete forensic history. Keep available evidence rather than inventing missing history.

## 3. Restore website code safely

Choose a known-good release from before the incident, not automatically the newest archive. Keep a copy of the current affected source and deployment metadata for investigation.

The current tested source backup requires BOTH source Part1 and media Part2. Download the exact pair from the company account, verify SHA256 values and ZIP integrity, and extract into a fresh directory. The source archive deliberately excludes production secrets. Restore those only through secure hosting settings using the separately saved credentials.

Before release, perform a clean dependency install, lint, automated tests, production build, public widget-configuration checks and visual inspection. Check responsive pages, light appearance, forms, CAPTCHA, administrator sign-in/session expiry/sign-out and missing assets. Use synthetic enquiry data only when a real write test is approved, and keep it separate from customer records.

Update only the existing salowtech-production service in the Salowtech Cloudflare account. Use the minimum temporary script/asset deployment permission already agreed for releases, without adding unrelated targets or permissions. Stop rather than widening access if the upload cannot run within that scope.

After a successful upload, independently confirm which version is serving production and test the affected routes. A failed auxiliary dashboard read is not proof that the upload failed, so check production before retrying a write. Revoke the temporary token immediately afterward, verify that it no longer authorizes requests, and remove temporary copies. Keep the previous usable release until the replacement is verified.

## 4. Restore application data in isolation first

Use the latest verified encrypted snapshot from before the unwanted change. Save a fresh protected copy of the current database before any owner-approved production replacement, so newer legitimate enquiries are not silently lost.

The encrypted recovery kit contains the recovery script, backup script, public encryption key, certificate, non-secret configuration, grants, test receipt and an initial encrypted snapshot. The separate recovery secret is named "Salowtech encrypted backup recovery v1". It is not the database password and is not included in the kit. Never paste that secret into a message, command argument or log.

Verify the downloaded encrypted file against its manifest. Obtain the recovery secret through the secure recovery process and place it only in a temporary private file. The supplied recovery script authenticates the encrypted content, checks the SQL checksum and removes that key file. Its output is a private SQL file, not an automatic production restore.

Restore into an isolated PostgreSQL 17 database with no public listener. Prepare the non-login roles referenced by the dump: anon, authenticated, service_role and salowtech_backup_reader. Import with error-stop and a single transaction. Do not restore into the production project as a test.

Compare each table's row count and canonical content hash, plus schema, indexes, functions, triggers and RLS policies. Canonical comparison uses UTC and C collation. Investigate a mismatch rather than bypassing it. Test application behavior against the isolated copy before choosing a production cutover.

Before production recovery, the owner must decide which recovery point to use and how legitimate records created afterward will be preserved or reconciled. Keep a record of affected enquiry references without disclosing their private contents unnecessarily. Verify the final production counts, required records, policies and customer-facing behavior, then remove decrypted temporary SQL and private test data.

## 5. Rotate only what is affected

A leaked deployment token, application database credential, administrator credential and backup recovery key are different incidents. Replacing one does not replace the others.

For a compromised application credential, stage a replacement with only the permissions the application needs, deploy and verify it, then revoke the old credential. Broad Supabase key changes can affect several services, so inventory those dependencies before revocation. Do not remove RLS or weaken CAPTCHA, CSRF or origin checks to make a recovery appear successful.

For compromised administrator access, invalidate affected sessions and complete the verified replacement-password/MFA path. Do not reset the owner's Google, GitHub or other infrastructure password as a shortcut to a website problem.

If the backup recovery key may be exposed, retain the old key only under a secure recovery process for existing archives, create a new independently protected key version for future snapshots, and verify recovery before retiring any required version. Losing a required recovery key makes its encrypted backups unusable. Never replace a key silently and claim old archives remain recoverable.

## 6. Verification and reopening

Reopen an affected function only after checking the cause and the repair. Required checks include HTTPS and headers; public asset integrity; forms and server-side validation; CAPTCHA and CSRF; unauthorized administrator/data requests denied; expected owner access; session expiry and sign-out; database permissions and RLS; all retained enquiry references; and a newly saved, downloaded and verified encrypted backup.

Check phone and desktop pixels, light appearance under dark device preference, console errors, overflow and native anchor clearance. Browser emulation is not proof of behavior on a physical Vivo or Oppo device. Ask for a physical-device retest only where that remaining uncertainty matters.

Record the recovery point, release identifier, tests, remaining gaps, credentials revoked and any temporary restriction still in place. Give the owner a factual incident summary and next steps. Do not claim no customer impact without evidence. Customer, staff or regulator notices require a separate authorized decision about audience and wording.

## 7. Verified recovery assets and limits

At the 22 November 2026 checkpoint, the application backup covers public-schema leads, page_views and website_leads, including their schema, functions, triggers, indexes and RLS. It does NOT cover provider-managed authentication, storage files or full-project point-in-time recovery. New authentication, tables or uploaded files require an expanded backup inventory and a new restore test before being treated as protected.

The tested initial snapshot restored seven enquiries and both empty analytics tables into isolated PostgreSQL 17. All table hashes matched, all three restored tables had RLS, and nine policies were present. Manifest tampering was rejected. This was not a production restore.

The next daily snapshot was privately saved and downloaded again on 22 November 2026 at 16:54 IST, with matching archive and encrypted-payload checksums. Daily follow-through must stay healthy. The recovery-point age is measured from the latest successfully saved and verified snapshot, not from a scheduled attempt. There is no guaranteed production recovery time and no claim of provider point-in-time recovery.

Private company backup folder: https://drive.google.com/drive/folders/186rd4D9Q0hb8lcnk0JkbYfSV4D0Y3RpX?authuser=salowtech%40gmail.com

Private encrypted recovery kit: https://drive.google.com/file/d/1Ga2511VzZLbUH9Bujcjdv6WuC29mewXi/view?usp=drivesdk&authuser=salowtech%40gmail.com

Refresh this plan after administrator migration, database-permission changes, new data stores, a production recovery or a changed backup format. Test recovery again after those changes and during the periodic security review. Keep archives required for recovery out of obsolete-file cleanup.

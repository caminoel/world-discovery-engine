# Editorial Bridge → external Social Media Planner

## Confirmed boundary

World Discovery Engine supplies upstream intelligence. The separate planner owns social accounts, channel scheduling, graphic production, publishing and analytics. No account credentials, scheduled times or posting commands cross this boundary. A saved discovery requires no export.

## M9 inspection

[Editorial Bridge](M9-EDITORIAL.md) implements version `1.0` for private inspection. The current research revision identifies the claim and review version. `rightsStopAt` is an exclusive UTC date. `previousPackageId` is null for the first edition. Approval metadata and the SHA-256 digest are kept outside the package. The [M10 rehearsal](M10-PLANNER.md) exercises delivery, receipt and retry semantics with a synthetic receiver in development. The external API remains unconfirmed.

## Proposed v1 package

Build one immutable UTF-8 JSON snapshot per approved story revision, brand and target. Start with manual inspection in M9. Add transport in M10. Names below are proposed wire keys. No endpoint is live.

| Required field | Type and meaning |
| --- | --- |
| schemaVersion, packageId, storyId, revision, createdAt | Version string, stable package and story IDs, positive revision integer and UTC timestamp |
| masterStory | Object with title, language and ordered sections. Each factual section references verified claim IDs. |
| brandAssignment | Object with assignment ID and one configured brand ID |
| contentPillar | Pillar ID valid for that brand |
| editorialAngle | Specific reader question and perspective |
| researchPackage | Summary, scope, methods, explicit limitations, open questions and review references. Exclude private notes. |
| verifiedClaims | Nonempty array of ID, revision, statement, scope, review reference and evidence links with source IDs and locators |
| sourceReferences | Array of cited source IDs, title, author or institution, date when known, URL or archive reference, access date, usage rights and credit |
| visualBrief | Purpose, asset references, rights, credits, restrictions and AI illustration labels. Explicit empty asset list allowed. |
| mapRequirements | Array of geographic question, extent, layers, time, real data references, precision, rights and attribution. Empty when no map is required. |

Include a reference to the previous package for a correction. Keep separate approvals per brand. If both brands select a discovery, they may cite the same verified claim revision. Their packages have distinct story IDs, angles and receipts.

## Proposed validation and delivery

1. Validate schema, version, brand/pillar pair, review scope and all cross-references. Reject demo data, stale reviews, unsupported claims, unknown rights and missing expert sign-off. Limitations may explain unknowns without asserting them. Check [editorial rules](EDITORIAL-RULES.md) again immediately before sending.
2. Require explicit human export. Redact restricted content. Persist an immutable snapshot and digest before transport. Send via an adapter using authenticated HTTPS and an agreed idempotency key derived from target, story ID and revision.
3. Record a receipt with package ID, revision, outcome and timestamp. Identical retries return the same receipt. A reused key with different bytes is a conflict. A receipt confirms ingestion only.
4. Retry transient timeouts, rate limits and server failures with bounded backoff and the same key. Stop on authentication, schema or policy failure. Show the reason and preserve the draft. Reconcile unknown outcomes before resending.
5. For a revoked claim, suspend new exports, flag affected receipts and request a correction or withdrawal from the planner. Keep the audit trail. A revised story requires a new review, revision and key.

**Contract checks** — Accept a complete single-brand package. Reject a pillar from the other brand, a dangling citation, a missing credit, a demo story and a scientific story lacking expert approval. Repeat delivery after a lost receipt without creating a duplicate.

**Open with planner owner** — Endpoint, authentication and key rotation, payload limits, compatible version policy, retention, receipt format, correction semantics and responsibility for confirming withdrawals. No external connection until agreed.

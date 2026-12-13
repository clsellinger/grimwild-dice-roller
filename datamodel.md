# Grimwild Companion: Data Model

**Status:** Canonical design for the `rebuild` branch; not yet implemented or tested.  
**Related documents:** `project.md`, `game_rules.md`. (`.github/copilot-instructions.md` is planned but not yet present.)

## 1. Purpose and principles

This document defines the intended Firestore records, ownership boundaries, relationships and state transitions for the multi-campaign rebuild.

- **One persistent character:** A character belongs to a user, not a campaign. Its identity, attributes, progression and enduring resources are not copied into campaign records.
- **Many-to-many participation:** A character may participate in several campaigns; a user may have multiple active characters in the same campaign.
- **Contextual gameplay state:** Scene and Session uses, Thread allowances, Help, adjustments and campaign gameplay records are associated with the relevant campaign or Session.
- **No navigation resets:** Opening pages, reconnecting, switching campaigns or selecting another character never refreshes resources.
- **Explicit authority:** Authentication, approved membership, character ownership and GM permissions are separate checks. A join code is only a discovery mechanism.
- **Canonical identifiers:** Firebase Auth UID for users; generated Firestore IDs for campaigns, characters, Sessions and gameplay events. Membership/request document IDs are user UIDs; character link/state IDs are character IDs.
- **Atomic operations:** Use Firestore transactions or batched writes where an action changes multiple related records. A successful client-side check is not a security guarantee.

All fields below describe the intended model. A coding agent must not treat this document as evidence that a matching implementation exists.

## 2. Firestore layout

```text
users/{userId}
characters/{characterId}
campaignCodes/{code}
campaigns/{campaignId}
  members/{userId}
  joinRequests/{userId}
  characterLinks/{characterId}
  characterState/{characterId}
  sessions/{sessionId}
    rolls/{rollId}
    helpRequests/{helpRequestId}
    adjustments/{adjustmentId}
    pools/{poolId}
```

**Authoritative state:**

| Concern | Canonical location |
|---|---|
| Identity and authentication | Firebase Authentication |
| User display profile | `users/{userId}` |
| Character sheet, progression, Spark, Marks, Harm, enduring Conditions | `characters/{characterId}` |
| Campaign settings and current Session pointer | `campaigns/{campaignId}` |
| Approval and role | `campaigns/{campaignId}/members/{userId}` |
| Participation | `campaigns/{campaignId}/characterLinks/{characterId}` |
| Thread and limited-use abilities in a campaign | `campaigns/{campaignId}/characterState/{characterId}` |
| Current Scene boundary | `campaigns/{campaignId}/sessions/{sessionId}` |
| Rolls, Help, adjustments and Pools | Subcollections of that Session |

Descriptive names may be cached for display, but IDs and canonical records determine permissions and current values. Do not copy a character sheet into a participation or character-state record.

## 3. Users

**Path:** `users/{userId}` (ID equals Firebase Auth UID)

| Field | Type | Notes |
|---|---|---|
| `displayName` | string | Display only |
| `email` | string | Display/contact only; not an authorization key |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

Authentication is managed by Firebase Authentication, supporting Google and email/password. User profiles are not authoritative membership or character inventories.

## 4. Campaigns

**Path:** `campaigns/{campaignId}`

| Field | Type | Notes |
|---|---|---|
| `name` | string | Required |
| `gmUid` | string | Creator; initial model has one GM |
| `allowExistingCharacters` | boolean | Defaults to `false` |
| `joinCode` | string | Current active two-word code |
| `currentSessionId` | string or null | Authoritative pointer to active Session |
| `status` | enum | `active`, `archived` |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

The creator becomes GM and an approved member in the same logical creation operation. A GM may change the import setting; switching it off prevents **new** imports and template-based creations, but never removes previously admitted characters. Campaign access must be determined from membership, not a copied list of user IDs.

### Invitation codes

**Path:** `campaignCodes/{code}`

| Field | Type | Notes |
|---|---|---|
| `campaignId` | string | Target campaign |
| `createdAt` | timestamp | Server timestamp |

Use two short, pronounceable dictionary words separated by a hyphen, selected with cryptographically secure randomness. Reserve a code atomically and retry collisions. Regeneration atomically creates a new mapping, updates the campaign pointer and invalidates the old mapping. Code lookup must reveal only the minimum needed to request membership; it does not grant access to campaign data.

## 5. Memberships and join requests

### Approved membership

**Path:** `campaigns/{campaignId}/members/{userId}`

| Field | Type | Notes |
|---|---|---|
| `uid` | string | Matches document ID |
| `role` | enum | `gm`, `player` |
| `status` | enum | `approved`, `removed` |
| `joinedAt` | timestamp | Approval time |
| `selectedCharacterId` | string or null | UI selection for this campaign |

Only approved members can access private campaign records. A selected character is a **preference**, not proof of ownership or participation. On selection, verify that the character belongs to the user and has an active participation link. The user can switch between several active characters without resetting resources.

### Join request

**Path:** `campaigns/{campaignId}/joinRequests/{userId}`

| Field | Type | Notes |
|---|---|---|
| `uid` | string | Matches document ID |
| `status` | enum | `pending`, `approved`, `rejected` |
| `requestedAt` | timestamp | Server timestamp |
| `reviewedAt` | timestamp or null | Review time |
| `reviewedBy` | string or null | GM UID |
| `displayName` | string | Optional cached applicant name (display only, max 100 chars) so the GM can identify the applicant |

Implementation notes (campaign membership milestone): My Campaigns uses collection-group queries on `members.uid` and `joinRequests.uid` (field overrides in `rebuild/firestore.indexes.json`). A rejected applicant may request again; pending/approved requests cannot be duplicated. Approval writes the request update and the member document in one transaction, and rules require both. Members cannot be removed or edited yet.

An authenticated user enters a code, creates a pending request, and waits for GM approval. Approval creates membership and updates the request atomically. Handle duplicate requests and approvals idempotently. Pending applicants must not gain private campaign access.

## 6. Persistent characters

**Path:** `characters/{characterId}`

| Field | Type | Notes |
|---|---|---|
| `ownerUid` | string | Immutable owner UID |
| `name` | string | Required |
| `status` | enum | `active`, `retired`, `dead` |
| `attributes` | map | `brawn`, `agility`, `wits`, `presence` |
| `path` | string | Character path |
| `nature` | string | Character description |
| `backgrounds` | array | Character facts |
| `wises` | array | Character facts |
| `talents` | array | Stable talent IDs and enduring configuration |
| `gear` | array | Persistent equipment |
| `bonds` | array | Persistent relationships |
| `progression` | map | Level, XP and progression |
| `resources` | map | Persistent Spark and other enduring resources |
| `harm` | map | Attribute Marks and Harm states |
| `vex` | map | Active Vex state, if applicable |
| `conditions` | array | Enduring Conditions and their metadata |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

The exact nested rules mechanics and limits are defined by `game_rules.md`. Attributes use the Community Edition's starting range and allocation rules; later changes require valid progression or authorized GM operations.

### Persistent vs temporary

**Persistent on the global character:** attributes, talents owned, progression, Spark, Marks, Harm and enduring Conditions. Vex remains on the character while active. These values travel with the same character between campaigns.

**Temporary in campaign context:** Thread allowance, per-Scene/per-Session talent usage and other limited-use counters. These are not duplicated into the global character sheet.

**Session records:** rolls, pending Help, GM adjustments and Pools.

A campaign GM does not acquire unrestricted write permission over a global character simply because it participates in their campaign. Rules must authorize specific operations, tied to an active participation link and the GM's campaign role.

## 7. Character participation

**Path:** `campaigns/{campaignId}/characterLinks/{characterId}`

| Field | Type | Notes |
|---|---|---|
| `characterId` | string | Matches document ID and global character |
| `ownerUid` | string | Matches global character owner |
| `status` | enum | `active`, `inactive`, `removed` |
| `joinedAt` | timestamp | Server timestamp |

The link establishes participation, **not a character copy**. The owner must be an approved campaign member to add a link. Existing-character imports require `allowExistingCharacters == true` at the time of import; turning it off later does not invalidate the link.

### Creation paths

1. **Create New Character:** Create a new global character and an active link in the campaign. Allowed even if imports are disabled.
2. **Import Existing Character:** Link a previously owned global character without copying its record. Allowed only when imports are enabled.
3. **Create New Character Based Off Import:** Copy selected starting sheet data into an editable new character, assign a new global ID, then create its campaign link. The two characters must have independent mutable records. Allowed only when imports are enabled.

A player can have several active links in the same campaign. Retired/dead characters remain stored, subject to eligibility rules.

## 8. Campaign-specific character state

**Path:** `campaigns/{campaignId}/characterState/{characterId}`

This is **temporary gameplay state for one persistent character in one campaign**. It is not a second character sheet.

| Field | Type | Notes |
|---|---|---|
| `characterId` | string | Matches document ID |
| `ownerUid` | string | Matches global character owner |
| `sessionId` | string or null | Session for which state was last initialized |
| `sceneId` | string or null | Scene for which state was last refreshed |
| `thread` | map | `remaining`, `maximum` |
| `abilityUses` | map | Keyed by stable talent/ability ID |
| `updatedAt` | timestamp | Server timestamp |

Each `abilityUses[abilityId]` contains:

- `remaining`: integer
- `maximum`: integer
- `refresh`: `scene`, `session`, or `manual`

The authoritative talent definition remains on the global character. This document tracks only current availability in the campaign. An ability's allowance may be modified by a talent, so do not hardcode every maximum to one.

### Refresh boundaries

**New Scene:** Generate a new Scene ID; refresh only `refresh: scene` abilities. Preserve Thread, per-Session uses, Spark, Harm and Conditions.

**New Session:** Create a new Session and initial Scene; refresh `refresh: session` and `refresh: scene` abilities; refresh Thread to the rules-defined allowance; apply any other explicit pre-session effects. Spark persists, although a separate rules-defined pre-session Spark award may change its value.

**Manual:** Never automatically refresh `refresh: manual` abilities.

These transitions must be idempotent: repeated requests for the same Session/Scene boundary must not grant resources twice. The stored `sessionId` and `sceneId` are refresh markers, not reasons to reset on page load. The same character may have distinct temporary state in different campaigns, without duplicating its persistent character sheet.

## 9. Sessions and Scenes

**Path:** `campaigns/{campaignId}/sessions/{sessionId}`

| Field | Type | Notes |
|---|---|---|
| `campaignId` | string | Parent campaign |
| `name` | string | Optional human-friendly label |
| `status` | enum | `active`, `completed` |
| `startedAt` | timestamp | Server timestamp |
| `endedAt` | timestamp or null | Completion time |
| `createdBy` | string | GM UID |
| `currentSceneId` | string or null | Current Scene boundary |
| `sceneNumber` | integer | Monotonically increasing within Session |

The campaign's `currentSessionId` points to the active Session. A campaign has at most one active Session. A new Session uses a generated ID independent of the campaign ID. Completed Sessions and their records are retained.

**Scenes need not be separate documents.** A unique Scene ID and counter on the Session record are sufficient for the current application. If Scene-specific historical metadata becomes necessary, extend the model deliberately rather than assuming such a collection exists.

### Explicit transition protocol

1. GM initiates a Scene or Session transition.
2. Verify GM authority and current boundary.
3. Create/update the authoritative boundary ID once.
4. Refresh only applicable temporary character state and any rules-defined persistent awards.
5. Record completion of the transition so retries do not duplicate effects.

For a small campaign, transactions/batches are appropriate. If a transition spans multiple write batches, record a transition identifier and completion state so partially applied refreshes can be resumed safely. Do not rely on client navigation or listener callbacks to perform refreshes.

## 10. Rolls

**Path:** `campaigns/{campaignId}/sessions/{sessionId}/rolls/{rollId}`

| Field | Type | Notes |
|---|---|---|
| `characterId` | string | Character performing roll |
| `playerUid` | string | Acting user |
| `source` | enum | `player`, `gm` |
| `rollType` | enum | e.g. `action`, `defense`, `story`, `montage` |
| `attribute` | string or null | When applicable |
| `d6` | array of integers | Rolled d6 values |
| `d8` | array of integers | Thorn values |
| `baseLevel` | integer | Before cuts |
| `finalLevel` | integer | After cuts |
| `cuts` | integer | Thorn cuts |
| `sparkSpent` | integer | When applicable |
| `helpCharacterIds` | array of strings | Helpers included |
| `gmAdjustmentId` | string or null | Consumed adjustment |
| `createdAt` | timestamp | Server timestamp |

Additional validated fields may record Marks, resource revisions and specific mechanics. A roll must identify the correct campaign, Session and participating character. Player rolls require ownership and active participation. Roll creation and related resource/Help/adjustment consumption must be consistent and atomic where required.

Rolls are historical records; ordinary players cannot rewrite them. Shared notifications are presentation derived from rolls, not authoritative state. Player notifications dismiss automatically after ten seconds or manually. The GM interface presents the latest, second-latest and scrollable earlier history in the agreed layout.

## 11. Help requests

**Path:** `campaigns/{campaignId}/sessions/{sessionId}/helpRequests/{helpRequestId}`

| Field | Type | Notes |
|---|---|---|
| `helperCharacterId` | string | Assisting character |
| `targetCharacterId` | string | Receiving character |
| `status` | enum | `offered`, `approved`, `withdrawn`, `consumed` |
| `revision` | integer | Optimistic transition/version marker |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |
| `consumedRollId` | string or null | Linked roll |

Help is **between characters**, not merely user accounts. Both characters must actively participate. The helper must control the helping character; the recipient must control the target. A consumed request cannot be reused. See `game_rules.md` for the assistance die and shared-risk rules.

## 12. GM adjustments

**Path:** `campaigns/{campaignId}/sessions/{sessionId}/adjustments/{adjustmentId}`

| Field | Type | Notes |
|---|---|---|
| `characterId` | string | Target character |
| `createdBy` | string | GM UID |
| `status` | enum | `pending`, `consumed`, `cancelled` |
| `adjustment` | map | Validated supported numerical modifiers |
| `createdAt` | timestamp | Server timestamp |
| `consumedRollId` | string or null | Linked roll |

Only the campaign GM may create or administer an adjustment. The target character's authorized roll consumes it at most once. Never key these records only by the player's UID: one player may control several characters.

## 13. Diminishing Pools

**Path:** `campaigns/{campaignId}/sessions/{sessionId}/pools/{poolId}`

| Field | Type | Notes |
|---|---|---|
| `name` | string | Pool label |
| `type` | enum | `task`, `pressure`, `timer`, `resource`, `power`, `linked`, or other documented type |
| `initialDice` | integer | Initial size |
| `currentDice` | integer | Current size |
| `shared` | boolean | Player visibility |
| `status` | enum | `active`, `exhausted`, `archived` |
| `characterId` | string or null | Optional character association |
| `conditionId` | string or null | Optional Condition association |
| `createdBy` | string | GM UID |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

The Community Edition removes Pool dice showing 1–3, retaining 4–6. Pool rolls and adjustments should be recorded as gameplay events when needed for history and consistency. Only authorized GM operations change campaign Pools; players may read shared Pools. A Condition-linked Pool references a stable Condition identifier, not a duplicate Condition object.

**Scope note:** The core model stores Pools in Sessions. If a long-lived Campaign Pool must persist across Sessions, introduce a campaign-level Pool location or explicit carry-forward rule **before implementing that feature**. Do not silently discard or reset long-lived Pools at Session boundaries.

## 14. Resource integrity and transactions

### Persistent resource changes

Spark, Marks, Harm and enduring Conditions update the global character record, subject to ownership and narrowly authorized GM gameplay operations.

### Contextual resource changes

Thread and limited-use ability counters update `characterState/{characterId}` in the relevant campaign. The current Session/Scene IDs determine the correct refresh boundary.

### Atomic operations

Use Firestore transactions or coordinated batches for:

- Campaign creation and unique code reservation.
- Membership approval.
- Character creation with its participation link.
- Roll recording with Spark/Mark expenditure and Help/adjustment consumption.
- Pool depletion.
- Limited-use ability expenditure.
- Scene/Session transition and relevant refreshes.

Validate bounds, legal status transitions, ownership, approved membership, campaign role, participation and matching boundary IDs. Never allow clients to arbitrarily overwrite counters or fabricate roll-linked state transitions.

### Idempotency

A repeated action must not:

- Spend the same resource twice.
- Consume the same Help or adjustment twice.
- Apply a Scene/Session refresh twice.
- Award pre-session Spark twice.
- Create duplicate membership or participation records.

Use stable action/transition identifiers and transaction preconditions as appropriate. Do not add an elaborate distributed workflow framework for normal small-campaign operations.

## 15. Security requirements

Firestore rules must enforce:

1. Authentication for private data.
2. Approved membership for private campaign access.
3. GM permissions restricted to administered campaigns.
4. Player control restricted to their own characters with active participation.
5. Persistent character ownership independent of campaign membership.
6. GM edits to persistent characters limited to explicitly authorized gameplay operations.
7. No private access merely from knowing a join code.
8. Legal resource values and state transitions, including cross-document operations.
9. No broad temporary permissions during development.

**Required negative tests:** unauthenticated user; outsider; pending applicant; player in a different campaign; player modifying another player's character; GM acting outside their campaign; forged rolls; repeated consumption; unauthorized refresh; use of a character not linked to the campaign.

Firestore rules must be validated in an emulator before staging deployment. Client-side checks are useful UX but are not security enforcement.

## 16. Data conventions and evolution

- Use server timestamps for authoritative creation and modification times.
- Prefer stable IDs over copied records.
- Use clear enums and explicit nullable fields.
- Store only the temporary state needed for gameplay; avoid duplicating the character sheet.
- Keep the code, rules, tests and this document aligned when changing any field or path.
- Introduce schema versioning and migration scripts when changes affect existing records.
- Keep `main` and its v0.12 data/rules untouched until the integrated replacement has passed staging tests.

## 17. Briar Road migration

The original Briar Road campaign is historical data, not the new schema template. Migration must:

1. Back up the current Firestore database and deployment.
2. Map legacy characters to stable global character IDs.
3. Preserve ownership, attributes, progression and persistent resources.
4. Create campaign membership and character participation links.
5. Translate Session history, Help, adjustments and Pools where meaningful.
6. Initialize temporary character state at an explicit Session/Scene boundary.
7. Be repeatable without duplicate records.
8. Be tested against a restored staging snapshot before production cutover.

Do not infer migration success from script completion alone. Verify both record integrity and gameplay journeys.

## 18. Implementation status and acceptance checks

**Status:** Architecture documented. No claim of implementation or successful Firestore integration testing.

Before declaring the model implemented, verify:

- [ ] Campaign creation, join request and GM approval.
- [ ] Multiple active characters per player within one campaign.
- [ ] One character imported into two campaigns with shared persistent state.
- [ ] Independent new character created from an existing character.
- [ ] Scene refresh affects only per-Scene abilities.
- [ ] Session refresh affects Thread and per-Session/per-Scene uses, without resetting Spark or Harm.
- [ ] Navigation and character switching cause no refresh.
- [ ] Help and adjustments are character-specific and consumed once.
- [ ] Roll/resource transactions and Pool updates are consistent.
- [ ] Security rules reject cross-campaign and cross-character access.
- [ ] Briar Road migration and v0.12 fallback are verified.

Update this document whenever an approved schema change is made, together with relevant code, rules, tests and migration procedures.

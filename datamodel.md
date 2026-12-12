# Grimwild Companion: Data Model

## Purpose

This document defines the canonical data structures and relationships for Grimwild Companion.

All application components must use these structures consistently.

The model supports:
- Multiple campaigns per user.
- Multiple characters per user.
- Characters participating in multiple campaigns.
- Multiple characters belonging to one player within a campaign.
- Persistent character identity and progression.
- Campaign-specific sessions and gameplay.
- Secure membership and GM administration.

This document describes the intended architecture for the rebuild.

Implementation details must be validated against Firestore security rules and application tests before being considered complete.

---

## 1. Design Principles

### Persistent character identity

Characters are independent entities owned by users.

A character is not owned by a campaign.

A character may participate in multiple campaigns without being duplicated.

Changes to a character's persistent attributes, progression and resources are reflected wherever that character is used.

### Campaign membership

Users join campaigns through an approval process.

Campaign membership determines access and permissions.

Knowing a campaign invitation code does not grant access to private campaign information.

### Separation of concerns

The data model distinguishes:

1. Users and authentication.
2. Persistent characters.
3. Campaigns and membership.
4. Character participation in campaigns.
5. Campaign sessions.
6. Gameplay records.

### No unnecessary duplication

Persistent character information must not be copied into campaign-specific character records.

Limited descriptive information may be cached for display purposes, but the canonical character record remains authoritative.

### Explicit resource management

Navigating between screens must not reset character resources.

Resource changes occur through gameplay actions or explicit Scene and Session transitions, according to GAME_RULES.md.

---

## 2. Firestore Collection Structure

Canonical collections:

users/{userId}

characters/{characterId}

campaigns/{campaignId}
    members/{userId}
    joinRequests/{userId}
    characterLinks/{characterId}
    sessions/{sessionId}
        rolls/{rollId}
        helpRequests/{helpRequestId}
        adjustments/{adjustmentId}
        pools/{poolId}

campaignCodes/{code}

The collection hierarchy is intentional.

Persistent characters are stored globally.

Campaign membership, character participation and gameplay records are stored within their respective campaigns.

Session IDs are generated independently of campaign IDs.

---

## 3. Users

Path:

users/{userId}

The document ID is the Firebase Authentication UID.

Fields:

- displayName: string
- email: string
- createdAt: timestamp
- updatedAt: timestamp

Authentication credentials are managed by Firebase Authentication, not Firestore.

The application supports:
- Google authentication.
- Email/password authentication.

Users may own multiple characters and belong to multiple campaigns.

User profiles must not contain authoritative copies of campaign memberships or character records.

---

## 4. Campaigns

Path:

campaigns/{campaignId}

Fields:

- name: string
- gmUid: string
- allowExistingCharacters: boolean
- joinCode: string
- createdAt: timestamp
- updatedAt: timestamp
- status: string

Allowed status values:

- active
- archived

The campaign creator automatically becomes its GM and administrator.

### Existing-character setting

allowExistingCharacters defaults to false.

When false:
- Players may create new characters.
- Players may not import existing characters.
- Players may not create characters based on imports.

When true:
- Players may create new characters.
- Players may import existing characters.
- Players may create independent copies based on existing characters.

Changing this setting does not remove characters already admitted to the campaign.

### GM administration

The GM may:
- Manage campaign settings.
- Approve membership requests.
- Regenerate invitation codes.
- Manage campaign gameplay.
- Administer campaign-specific resources and records.

GM authority applies only to campaigns they administer.

The initial model supports one GM per campaign.

---

## 5. Campaign Invitation Codes

Path:

campaignCodes/{code}

Fields:

- campaignId: string
- createdAt: timestamp

Each campaign has one active invitation code.

Codes consist of two randomly selected, pronounceable words joined by a hyphen.

Example:

silver-forest

The word dictionary should favour short words, approximately five to seven characters.

Codes must be generated using a cryptographically secure random source.

Uniqueness must be enforced atomically.

### Code behaviour

- Codes identify campaigns for joining.
- Codes are not authentication credentials.
- Entering a code creates a membership request.
- GM approval is required before access is granted.
- Regenerating a code invalidates the previous code.
- Regeneration does not affect existing memberships.

Code lookup must not expose private campaign information.

---

## 6. Campaign Memberships

Path:

campaigns/{campaignId}/members/{userId}

Fields:

- uid: string
- role: string
- status: string
- joinedAt: timestamp
- selectedCharacterId: string or null

Allowed roles:

- gm
- player

Allowed membership statuses:

- approved
- removed

Only approved members may access private campaign information.

### Selected character

selectedCharacterId identifies the character currently selected by the player for that campaign.

It is a navigation and gameplay-context preference.

It does not establish character ownership or participation.

Those permissions must be verified independently.

A player may change their selected character without changing campaign membership.

Selecting a character must not reset its resources.

### Multiple characters

A player may have several characters associated with one campaign.

All may remain active.

The selected character determines which character the Player interface currently controls.

---

## 7. Membership Requests

Path:

campaigns/{campaignId}/joinRequests/{userId}

Fields:

- uid: string
- status: string
- requestedAt: timestamp
- reviewedAt: timestamp or null
- reviewedBy: string or null

Allowed statuses:

- pending
- approved
- rejected

### Joining workflow

1. An authenticated user enters a valid campaign code.
2. The application identifies the campaign.
3. A pending membership request is created.
4. The GM reviews the request.
5. Approval creates an approved membership record.
6. The player may enter the campaign and select or create a character.

Approval must be an atomic operation where required to maintain consistency.

Membership requests must not expose private campaign data.

Repeated requests must be handled safely without creating duplicate memberships.

---

## 8. Persistent Characters

Path:

characters/{characterId}

Fields:

- ownerUid: string
- name: string
- status: string
- createdAt: timestamp
- updatedAt: timestamp

Character profile fields:

- attributes: map
- path: string
- nature: string
- backgrounds: array
- wises: array
- talents: array
- gear: array
- bonds: array

Character progression fields:

- progression: map

Character resource fields:

- resources: map
- harm: map
- vex: map
- conditions: array

These structures must be defined in detail in GAME_RULES.md before implementing their gameplay mutations.

### Ownership

ownerUid identifies the character's owner.

Only the owner may make ordinary player-authorised changes.

Campaign GMs may perform explicitly authorised gameplay operations affecting participating characters.

GM access must be verified through campaign membership and character participation.

A GM must not receive unrestricted authority over a character merely because that character has previously participated in their campaign.

### Persistent state

Character attributes, progression and resources belong to the global character record.

Campaign participation does not create a separate copy.

The application does not need special concurrency handling for simultaneous use of the same character in different campaigns.

Normal Firestore transaction safeguards still apply.

### Character status

Allowed values:

- active
- retired
- dead

Retired and dead characters remain persistent records.

Their visibility and eligibility for gameplay are governed by application behaviour and GM decisions.

---

## 9. Character Participation

Path:

campaigns/{campaignId}/characterLinks/{characterId}

Fields:

- characterId: string
- ownerUid: string
- status: string
- joinedAt: timestamp

Allowed status values:

- active
- inactive
- removed

This record establishes that a character participates in a campaign.

It does not contain a duplicate character sheet.

### Relationships

One character may have links to several campaigns.

One campaign may contain several characters belonging to the same user.

The character's owner must be an approved campaign member when creating a participation link.

### Importing existing characters

Importing creates a participation link to the original character.

The original character ID is preserved.

All persistent changes affect the original character record.

### Creating new characters

Creating a character generates a new global character ID.

The character is owned by the creating user.

A participation link is then established for the current campaign.

### Creating a character based on an import

This operation:

1. Reads an existing character owned by the user.
2. Creates a new editable character sheet.
3. Copies the appropriate starting information.
4. Allows editing before saving.
5. Creates a new global character record.
6. Creates a participation link for the new character.

The new character receives a different character ID.

Subsequent changes to either character must not affect the other.

No shared mutable references or campaign-specific copies are permitted.

---

## 10. Campaign Sessions

Path:

campaigns/{campaignId}/sessions/{sessionId}

Fields:

- campaignId: string
- name: string
- status: string
- startedAt: timestamp
- endedAt: timestamp or null
- createdBy: string

Allowed status values:

- active
- completed

A campaign may contain multiple sessions.

Only one session should be designated as the current active gameplay session at a time.

The campaign must provide an authoritative way to identify its current session.

### Session boundaries

Starting or ending a session may trigger resource changes defined in GAME_RULES.md.

Session transitions must be explicit.

Entering or leaving an interface does not create a new session or refresh resources.

Historical sessions and gameplay records remain available according to permissions.

---

## 11. Dice Rolls

Path:

campaigns/{campaignId}/sessions/{sessionId}/rolls/{rollId}

Fields:

- characterId: string
- playerUid: string
- source: string
- attribute: string
- d6: array
- d8: array
- baseLevel: number
- finalLevel: number
- cuts: number
- sparkSpent: number
- helpCharacterId: string or null
- gmAdjustmentId: string or null
- createdAt: timestamp

Allowed source values:

- player
- gm

Additional fields may record:
- Harm interactions.
- Resource revisions.
- Roll descriptions.
- Other rules-defined modifiers.

### Roll integrity

A roll must identify the character performing it.

The player must own that character and have permission to use it in the current campaign.

Resource expenditure and roll creation must remain consistent.

Where a roll consumes resources, the changes must be handled atomically.

Roll results are immutable historical records except for explicitly authorised administrative corrections.

### Shared notifications

Roll records provide the authoritative source for shared notifications.

Notifications are presentation behaviour, not separate persistent character state.

Player roll notifications:
- Appear on other players' screens.
- Disappear automatically after ten seconds.
- May be dismissed manually.

GM roll presentation follows the GM Dashboard requirements.

---

## 12. Help Requests

Path:

campaigns/{campaignId}/sessions/{sessionId}/helpRequests/{helpRequestId}

Fields:

- helperCharacterId: string
- targetCharacterId: string
- status: string
- revision: number
- createdAt: timestamp
- updatedAt: timestamp
- consumedRollId: string or null

Allowed statuses:

- offered
- approved
- withdrawn
- consumed

Help relationships are between characters, not merely user accounts.

This distinction is essential because one user may control multiple characters.

### Help integrity

- Both characters must participate in the campaign.
- The helper must be authorised to control the helping character.
- The recipient must be authorised to control the receiving character.
- A Help request must not be consumed more than once.
- Consuming Help must be linked to the relevant roll.

Detailed Help mechanics belong in GAME_RULES.md.

---

## 13. GM Dice Adjustments

Path:

campaigns/{campaignId}/sessions/{sessionId}/adjustments/{adjustmentId}

Fields:

- characterId: string
- createdBy: string
- status: string
- adjustment: map
- createdAt: timestamp
- consumedRollId: string or null

Allowed statuses:

- pending
- consumed
- cancelled

Adjustments are targeted at characters, not user accounts.

Only the campaign GM may create or modify an adjustment.

A pending adjustment may be consumed only by an authorised roll for its target character.

An adjustment must not be consumed more than once.

---

## 14. Diminishing Pools

Path:

campaigns/{campaignId}/sessions/{sessionId}/pools/{poolId}

Fields:

- name: string
- currentDice: number
- initialDice: number
- shared: boolean
- status: string
- createdBy: string
- createdAt: timestamp
- updatedAt: timestamp

Allowed statuses:

- active
- exhausted
- archived

Additional fields may describe:
- Pool purpose.
- Associated character or Condition.
- Pool history.
- Rules-specific behaviour.

### Pool ownership

Pools belong to a campaign session.

They do not belong to a persistent character unless explicitly linked.

Only authorised GM operations may create or modify campaign Pools.

Players may view shared Pools.

Detailed Pool mechanics belong in GAME_RULES.md.

---

## 15. Resource State and Transactions

Persistent resources belong to characters.

Examples include:
- Spark.
- Thread.
- Harm.
- Vex.
- Conditions.

The exact resource schema and refresh rules must follow GAME_RULES.md.

### Required behaviour

- Screen navigation never refreshes resources.
- Changing campaigns never automatically refreshes resources.
- Selecting another character never refreshes resources.
- Resource spending must be validated.
- Resource changes must be atomic where required.
- Resource state must remain consistent with recorded gameplay actions.

### Concurrency

Use Firestore transactions for operations requiring consistency between multiple records.

Examples:
- Creating campaigns and invitation codes.
- Approving membership.
- Creating characters and participation links.
- Spending resources while recording rolls.
- Consuming Help or GM adjustments.

Avoid unnecessary transaction complexity for ordinary display operations.

---

## 16. Security Model

Firestore rules must enforce the following boundaries.

### Authentication

Private application data requires authentication.

### User ownership

Users may access and manage their own persistent characters.

Access to other users' characters must be explicitly authorised.

### Campaign access

Only approved members may access private campaign information.

### GM permissions

GM authority is restricted to campaigns the GM administers.

GM authority over persistent character records must be limited to authorised gameplay operations.

### Character participation

Players may only control characters they own and that participate in the current campaign.

### Invitation codes

Invitation codes provide campaign discovery only.

Possession of a code must not grant campaign membership or private data access.

### Transaction validation

Security rules must validate important state transitions.

Client-side checks are not sufficient security controls.

### Testing

Security rules must be tested against:
- Unauthenticated users.
- Authenticated non-members.
- Pending applicants.
- Approved players.
- Campaign GMs.
- Players from other campaigns.
- Attempts to modify another user's character.
- Attempts to forge or repeat gameplay operations.

Never grant broad temporary access to simplify development.

---

## 17. Data Access Conventions

### Canonical identifiers

Use Firebase Authentication UIDs for users.

Use generated Firestore document IDs for:
- Campaigns.
- Characters.
- Sessions.
- Rolls.
- Help requests.
- Adjustments.
- Pools.

Use the user UID as the document ID for campaign membership and membership requests.

Use the character ID as the document ID for campaign participation links.

### References

Store stable identifiers rather than copying complete records.

Resolve authoritative information from its canonical record.

### Timestamps

Use Firestore server timestamps for authoritative creation and modification times.

### Data validation

Validate:
- Required fields.
- Enumerated values.
- Numeric bounds.
- Ownership.
- Membership.
- Legal state transitions.

### Schema changes

Changes to canonical structures must update:
1. DATA_MODEL.md.
2. Relevant application code.
3. Firestore security rules.
4. Relevant tests.
5. Migration procedures, where applicable.

Do not introduce incompatible field names independently across components.

---

## 18. Migration Principles

The original Briar Road campaign is historical application data.

Migration must:
- Preserve existing character information.
- Establish global character identities.
- Create campaign participation links.
- Preserve relevant gameplay history.
- Avoid unnecessary duplication.
- Preserve ownership and permissions.
- Be repeatable without duplicating records.
- Be tested against a backup before production use.

The existing v0.12 application remains functional until the replacement is validated.

Migration must not be performed against live data without an approved cutover procedure.

---

## 19. Implementation Status

Status: Architecture defined; implementation pending.

The structures in this document are the intended canonical model for the rebuild.

They are not evidence that the corresponding Firestore collections, rules or application features have been implemented.

Before implementation, verify that all components use these paths and field names consistently.

Update this document whenever an approved schema change occurs.

---

## 20. Related Documentation

PROJECT.md
- Project purpose, architecture and development workflow.

GAME_RULES.md
- Grimwild Community Edition mechanics.
- Dice resolution.
- Resource behaviour.
- Harm, Vex and Conditions.
- Help.
- Diminishing Pools.
- Scene and Session transitions.

.github/copilot-instructions.md
- Repository-specific instructions for coding agents.

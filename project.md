# Grimwild Companion

## Project overview

Grimwild Companion is a lightweight web application supporting face-to-face and voice-based online play of the Grimwild tabletop roleplaying game.

Its purpose is to handle game mechanics, bookkeeping and information-sharing without replacing the social experience of tabletop play.

It is not a virtual tabletop. Maps, tokens and tactical positioning are outside its intended scope.

## Technology

- Hosting: GitHub Pages
- Domain: grimwild-companion.com
- Authentication: Firebase Authentication
- Database: Cloud Firestore
- Frontend: HTML, CSS and vanilla JavaScript

Keep the application lightweight. Do not introduce frameworks, build systems or dependencies without a demonstrated need.

## Development status

The existing v0.12 application is the working reference implementation.

The `main` branch must remain functional throughout development.

The `rebuild` branch is for a clean architectural rebuild using the established design decisions.

Previous v0.14 and v0.15 integration attempts are experimental reference material, not validated releases.

The immediate objective is a complete, tested multi-campaign application.

## Core architecture

### Users
- Authenticate using Google or email/password.
- Arrive at My Campaigns after signing in.
- Can belong to multiple campaigns.
- Can own multiple persistent characters.

### Campaigns
- Have a GM who also acts as administrator.
- Support membership requests and GM approval.
- Use randomly generated two-word invitation codes.
- May permit or prohibit importing existing characters.
- Contain campaign-specific sessions and gameplay records.

### Characters
- Belong to users, independently of campaigns.
- Can participate in multiple campaigns.
- Retain their identity, attributes and progression across campaigns.
- Are associated with campaigns rather than duplicated.
- Can be used alongside other characters owned by the same player.

Character creation supports:
1. Creating a new character.
2. Importing an existing character, when permitted.
3. Creating an independent character based on an existing character, when permitted.

### Gameplay
The application supports:
- Grimwild dice rolling.
- Character attributes and resources.
- Harm, Vex and Conditions.
- Help requests.
- GM dice adjustments.
- Diminishing Pools.
- Shared roll notifications.
- Scene and Session resource management.

The Grimwild Community Edition is the authoritative rules reference.

Existing working gameplay implementations should be reused where practical, rather than unnecessarily rewritten.

## Application interfaces

### My Campaigns
The landing page for authenticated users.

Supports campaign creation, joining, selection and navigation.

### Player interface
Supports character management, resources, dice rolling, Help and shared gameplay information.

### GM Dashboard
Supports campaign administration, character oversight, dice adjustments, Help requests, Diminishing Pools and roll history.

## Development principles

1. Preserve working functionality.
2. Build against an agreed architecture and data model.
3. Implement small, bounded changes that integrate into the complete application.
4. Test meaningful behaviour, not merely code syntax.
5. Commit working changes to version control.
6. Keep the repository documentation current.
7. Avoid speculative complexity and unnecessary dependencies.
8. Do not repeatedly reopen settled design decisions.
9. Never weaken production security rules to simplify testing.
10. Do not describe untested functionality as complete.

## Security

Firestore rules must enforce:
- Authentication for private information.
- Campaign-specific membership and permissions.
- GM authority restricted to administered campaigns.
- Player access restricted to approved campaigns.
- User ownership of persistent characters.
- No access granted merely through possession of an invitation code.

Use a separate Firebase test environment before production deployment.

## Development workflow

1. Select one bounded implementation task.
2. Identify its interfaces and acceptance criteria.
3. Implement the change.
4. Run relevant tests.
5. Review and commit the working result.
6. Update project documentation and current status.

A sequence of small commits should contribute to one coherent integrated release.

Do not deploy partial rebuilds over the working application.

## Project reference files

- project.md: Project purpose, architecture and development status.
- datamodel.md: Firestore collections, records and relationships.
- game_rules.md: Authoritative gameplay mechanics and resource behaviour.
- .github/copilot-instructions.md: Instructions for repository coding agents (planned; not yet present).

## Current milestone

Establish the clean rebuild foundation.

Initial work:
1. Define the Firestore data model.
2. Establish shared application configuration.
3. Implement authentication and campaign membership.
4. Implement persistent character management.
5. Integrate existing gameplay mechanics.
6. Complete the Player and GM interfaces.
7. Test the complete application.
8. Prepare migration and deployment.

## Current status

- Development branch created: rebuild.
- Architectural direction agreed.
- Repository documentation being established.
- Isolated application shell, shared Firebase configuration and authentication foundation added on the rebuild branch.
- The rebuild app is configured for the separate staging Firebase project (grimwild-companion-staging); Google and email/password providers are enabled, and Firestore is unused (deny-all rules).
- Verified: automated unit tests (fakes) pass; Firebase SDK 13.4.0 CDN modules resolve; the page loads in headless Chrome, initialises Firebase and reports "Not signed in." without console errors.
- Manual interactive testing by the user passed: registration, sign-in/out, session persistence, password reset email, Google sign-in, and cancelled-popup retry. Failed-credential errors now show a generic message (no account-existence leak).
- Campaign creation and membership implemented in rebuild/ (campaigns, two-word join codes, join requests, GM approve/reject, My Campaigns) with Firestore rules and indexes in rebuild/firestore.rules and rebuild/firestore.indexes.json. Automated: unit tests and Firestore-emulator rules tests pass. NOT yet deployed to staging and not manually tested against staging; characters and gameplay are not implemented.
- Production v0.12 remains the reference implementation.

Update this section whenever a development milestone is completed.

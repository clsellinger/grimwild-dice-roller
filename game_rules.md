# Grimwild Companion: Game Rules

**Ruleset:** Grimwild: Community Edition, version 1.0  
**Authority:** Groov Games, October 2026  
**Status:** Verified core mechanics and application requirements

## 1. Purpose

This document defines the gameplay mechanics implemented by Grimwild Companion.

The authoritative source is *Grimwild: Community Edition*, version 1.0.

Official rulebook: https://groov-games.itch.io/grimwild-community-edition

Page references throughout this document refer to the printed page numbers in that edition.

### Rules authority

1. The Community Edition takes precedence over earlier Grimwild editions.
2. The published rules take precedence over previous Companion implementations.
3. Optional rules are excluded unless explicitly enabled.
4. Narrative judgements remain with the players and GM.
5. Application-specific behaviours are identified separately from published mechanics.

Do not invent mechanics to fill gaps.

## 2. Application philosophy

Grimwild Companion supports face-to-face and voice-based Theatre-of-the-Mind play.

Its purpose is to:

- Handle dice and mechanical calculations.
- Track characters and resources.
- Reduce bookkeeping.
- Communicate gameplay information.
- Support GM administration.

It must not replace narration, conversation or GM judgement.

The guiding sequence is:

**Fiction → Rules → Fiction**

The application should resolve mechanical operations quickly and return attention to the game.

### Automation boundaries

Automate:

- Dice generation.
- Numerical calculations.
- Resource expenditure.
- Resource limits.
- Diminishing Pool calculations.
- Recording gameplay events.
- Sharing results.
- Rules-defined resource refreshes.

Leave to the table:

- Whether an action is possible.
- Whether a roll is necessary.
- Which attribute applies.
- Thorn assignments.
- Narrative consequences.
- Condition interpretation.
- Critical bonus selection.
- Whether fictional circumstances justify recovery.

## 3. Character attributes

**Reference: pages 23 and 47**

Characters have four attributes:

| Attribute | Represents |
|---|---|
| Brawn | Power, menace and toughness |
| Agility | Precision, athletics and reflexes |
| Wits | Intelligence, trickery and situational awareness |
| Presence | Influence, willpower and understanding people |

### Character creation

- Begin with 1 in each attribute.
- Distribute four additional points.
- No attribute may exceed 3.
- No attribute may be lower than 1.

The total starting attribute allocation is eight points.

Attributes determine the base number of d6 rolled for relevant actions and defenses.

### Character persistence

Attributes belong to the persistent character record.

They are not duplicated into campaign-specific character records.

Changes to attributes must be reflected wherever the character participates.

### Optional progression

The optional Stat Progression rule on page 175 permits a single attribute increase instead of a talent when levelling.

This optional rule is not enabled by default.

## 4. Action rolls

**Reference: pages 11–12 and 18**

Action rolls resolve risky actions.

The GM selects the appropriate attribute based on the character's approach.

The player rolls a number of d6 equal to that attribute, plus any authorised bonus dice.

The highest d6 determines the initial outcome.

### Outcome thresholds

| Highest d6 | Outcome | Meaning |
|---|---|---|
| 6 | Perfect | Success without trouble |
| 4–5 | Messy | Success with trouble |
| 1–3 | Grim | Failure with trouble |

### Critical results

A Critical occurs when at least two d6 show 6.

A Critical:

- Is a Perfect result.
- Cannot be reduced by Thorns.
- Allows the player to select a Critical bonus.

The three standard bonuses are:

**Greater Effect**

The action has greater impact.

If the action triggers a Task Pool, remove one die before rolling that Pool.

**Secondary Effect**

The character gains the effect of another related Perfect action.

**Setup**

The character creates an advantage for a follow-up action, normally granting +1d without sharing the risk.

If none of these bonuses is appropriate, the rules suggest taking Spark instead.

### Implementation

The dice engine must return:

- Individual d6 values.
- Highest d6.
- Whether the result is Critical.
- Base outcome.
- Thorn results.
- Number of cuts.
- Final outcome.

Critical bonus selection is a separate interaction after the roll.

Do not automatically choose a narrative Critical bonus.

## 5. Thorns

**Reference: page 12**

Thorns represent significant difficulty factors.

Each Thorn is a d8.

| Thorn result | Effect |
|---|---|
| 1–6 | No effect |
| 7–8 | One cut |

Each cut reduces the outcome by one step:

Perfect → Messy → Grim → Disaster

Multiple cuts accumulate.

A Critical cannot be cut.

### Disaster

A Disaster occurs when a Grim result is reduced further.

It represents a particularly severe failure.

The player takes Spark when rolling a Disaster.

Additional cuts beyond Disaster do not create further named outcome categories.

### Implementation

- Display Thorn dice separately from d6.
- Count each Thorn showing 7 or 8.
- Apply cuts after determining the base result.
- Preserve Critical immunity.
- Record the original and final outcomes.

The GM normally assigns approximately zero to two Thorns, although the rules impose no general maximum.

Do not impose an arbitrary maximum on GM-assigned Thorns.

## 6. Spark

**Reference: page 13**

Spark represents cinematic momentum.

### Limits

- Maximum: 2 Spark.
- Each Spark spent adds +1d to a roll.
- Spark is spent before rolling.
- Spark carries between sessions.

Spark may be spent on any type of roll the character makes.

### Gaining Spark

Standard sources include:

- Introducing a Tangle.
- Rolling a Disaster.
- Resolving a story arc.
- Participating in a Quarrel.
- Having another character's Bond toward you change.
- Other explicitly defined talents or gameplay events.

The pre-session procedure also awards Spark.

Spark gained beyond the normal maximum is not retained unless a specific rule provides otherwise.

### Implementation

The application must:

- Display current Spark.
- Permit expenditure before rolling.
- Add the appropriate d6.
- Prevent expenditure beyond available Spark.
- Apply authorised gains.
- Enforce the maximum.
- Preserve Spark across Scene and Session transitions.

Resource expenditure and roll recording must remain consistent.

## 7. Thread

**Reference: page 26**

Thread allows players to introduce meaningful story details.

### Standard allocation

Each character has two Thread per session.

Some talents increase this allowance.

### Spending Thread

Thread may establish:

- Character details.
- Relevant equipment or contacts.
- Scene elements.
- Setting information.
- Opportunities consistent with the character's Vantage or story arcs.

The GM may accept, qualify or veto proposed details.

A Story Roll may be required when a detail is doubtful or particularly consequential.

Thread cannot override established events or completed rolls.

### Implementation

The application must:

- Display available Thread.
- Support spending one Thread.
- Record the expenditure.
- Allow an optional description.
- Restore the character's appropriate allowance during the pre-session procedure.

Do not automatically spend Thread when a player declares a narrative detail.

The player chooses whether to spend it.

## 8. Vantage

**Reference: pages 13–14**

Vantage represents what a character can plausibly accomplish, given their identity, abilities and circumstances.

The four categories are:

| Vantage | Typical treatment |
|---|---|
| Certain | Automatic success |
| Reasonable | Roll, usually zero or one Thorn |
| Doubtful | Difficult roll, commonly two or more Thorns |
| Impossible | Action cannot be attempted |

Vantage considers:

- Backgrounds and Wises.
- Talents.
- Attributes.
- Conditions.
- Equipment.
- Fictional circumstances.
- Current opportunities and obstacles.

### Implementation

Vantage is primarily a GM judgement.

The Companion may display relevant character information and permit GM adjustments.

Do not implement an automatic Vantage scoring system.

## 9. Assistance and Help

**Reference: page 15**

Characters may assist allies.

### Standard Assist

1. The helping character describes their assistance.
2. The helper rolls one d6.
3. The die joins the recipient's dice for determining the result.
4. The helper shares the risk and consequences.

Multiple characters may assist when the fiction permits.

Each assisting character contributes their own die.

### Important distinction

Assistance is not simply an anonymous bonus die.

The assisting character participates in the action and shares its risks.

### Setup assistance

A Setup may grant +1d without the assisting character sharing the risk.

This must remain distinct from ordinary assistance.

### Protecting Others

A character may protect an ally targeted by an impact move arising from that ally's own action.

The protector makes a one-die Defense Roll.

- Perfect: Both avoid the trouble.
- Messy: Consequences are reduced for both, or redirected to the protector.
- Grim: Both suffer the consequences.

### Companion implementation

Help must identify:

- Helping character.
- Receiving character.
- Campaign and Session.
- Offered die.
- Approval state.
- Resulting roll.

Help interactions must be character-specific, not merely user-specific.

The established Companion workflow is:

1. Offer Help.
2. Recipient approves or declines.
3. Helper rolls their contribution.
4. Contribution joins the recipient's roll.
5. Help is recorded as consumed.

The application must preserve the distinction between offered, approved, withdrawn and consumed Help.

A Help contribution cannot be consumed twice.

## 10. Defense Rolls

**Reference: page 16**

Defense Rolls resolve attempts to avoid incoming danger.

The GM chooses the relevant attribute.

Defense Rolls are used when danger does not arise directly from the character's own Action Roll.

### Outcomes

| Result | Effect |
|---|---|
| Perfect | Avoid the danger |
| Messy | Reduce the consequences |
| Grim | Suffer the full consequences |
| Disaster | Suffer worsened consequences and take Spark |

Defense Rolls use the standard dice and Thorn mechanics.

### Implementation

The roller must distinguish Action Rolls from Defense Rolls.

Both use the same underlying dice resolution engine.

Their narrative interpretations differ.

The application must not automatically assign damage based solely on the Defense Roll result.

The GM determines the consequences.

## 11. Story Rolls

**Reference: pages 17 and 93**

Story Rolls resolve uncertain questions not covered by more specific mechanics.

The GM selects the dice pool based on the odds.

| Odds | Dice |
|---|---|
| Bad | 1d |
| Even | 2d |
| Good | 3d |

The highest die determines the result using the normal outcome thresholds.

Thorns may apply where appropriate.

Story Rolls can resolve:

- Uncertain fictional details.
- NPC reactions.
- Events outside the character's direct control.
- Other questions requiring a random outcome.

### Implementation

The GM should be able to initiate a Story Roll.

The result should be broadcast to players.

The application must not automatically assign a particular narrative interpretation.

## 12. Montage Rolls

**Reference: page 17**

Montage Rolls resolve extended sequences without playing out every action.

Each participating player makes a two-die Action Roll.

The highest outcome among participants determines the overall result.

Individual outcomes may still introduce interesting complications.

### Implementation

The GM initiates a Montage Roll.

Participating characters submit their results.

The application:

1. Collects individual results.
2. Displays each contribution.
3. Determines the overall highest outcome.
4. Broadcasts the collective result.
5. Allows dismissal after narration.

Do not discard individual results after calculating the group outcome.

## 13. Marks

**Reference: page 28**

Marks represent minor temporary damage.

Each of the four attributes may be marked.

### Mechanical effect

When a marked attribute is rolled:

1. Add one Thorn.
2. Make the roll.
3. Clear the mark.

If an already marked attribute would receive another mark, it instead receives Harm.

A character may receive a mark even when suffering related Harm, provided the attribute is not already marked.

### Pushing Yourself

Pushing Yourself normally causes the character to mark an attribute of their choice after the relevant action resolves.

### Implementation

Store marks individually for:

- Brawn.
- Agility.
- Wits.
- Presence.

The roller must detect applicable marks.

The extra Thorn and clearing of the mark must be coordinated with the roll.

Do not clear marks merely because a player opens the dice interface.

## 14. Harm

**Reference: pages 28–29**

Harm represents significant physical or mental injury.

### Bloodied

Physical Harm.

Adds one Thorn to:

- Brawn.
- Agility.

### Rattled

Mental Harm.

Adds one Thorn to:

- Wits.
- Presence.

### Desperate

Severe Harm.

Normally occurs when a character suffers further Harm while already affected by the relevant type.

Adds one Thorn to all rolls.

Some actions may become impossible.

### Dropped

A character suffering further Harm while Desperate becomes Dropped.

They are removed from the current Scene.

The player makes a Story Roll, normally two dice, to determine the severity of the outcome.

The player retains authority over major permanent changes to their character, including death.

### Implementation

Track Bloodied, Rattled, Desperate and Dropped separately.

Harm-related Thorns must stack with other applicable Thorns.

Do not automatically determine permanent injuries or character death.

These require player and GM decisions.

## 15. Vex

**Reference: page 30**

Vex represents an immediate emotional reaction.

When Vex is inflicted, the player chooses one response:

- Fight.
- Flight.
- Freeze.
- Freakout.

The response is interpreted through the fiction and normally lasts a brief narrative interval.

### Implementation

The application should:

1. Record that Vex has been inflicted.
2. Present the four responses.
3. Allow the player to select one.
4. Record the selection.
5. Allow the state to be resolved.

Do not automatically determine the character's actions.

Vex is not a permanent emotional condition by default.

## 16. Conditions

**Reference: page 30**

Conditions represent specific injuries, maladies or circumstances.

They may be:

- Short-term.
- Urgent.
- Long-term.
- Permanent.

### Mechanical effect

A Condition adds one Thorn when it specifically hinders a roll.

Conditions may also reduce Vantage or make certain actions impossible.

Some Conditions are associated with Diminishing Pools.

### Resolution

Conditions clear when appropriate to the fiction.

Possible requirements include:

- A Scene ending.
- Rest.
- Treatment.
- A Pool reaching zero.
- A specific narrative event.

### Implementation

Each Condition should support:

- Name.
- Description.
- Category.
- Active or resolved status.
- Optional associated Pool.
- Relevant mechanical effect.
- Resolution notes.

The GM determines when a Condition applies.

Do not automatically apply every Condition to every roll.

Do not automatically remove Conditions at Session boundaries.

## 17. Healing and Recovery

**Reference: page 31**

### Marks

Marks normally clear when their associated attribute is rolled.

A significant period of rest also clears marks.

### Harm

Harm may be cleared through appropriate treatment.

Treatment generally requires:

- Time.
- Tools.
- Training.

Potent magic may directly heal Harm.

A significant stretch of rest clears marks and Harm.

### Conditions

Conditions clear according to their nature and circumstances.

Some require treatment or specific narrative events.

### Implementation

Provide authorised controls to:

- Clear marks.
- Clear Harm.
- Resolve Conditions.
- Record treatment or recovery.

Do not automatically clear all damage when a Scene ends.

Recovery must reflect the rules and relevant fictional circumstances.

## 18. Diminishing Pools

**Reference: pages 19–20**

Diminishing Pools track progress, threats, resources and unfolding events.

### Standard procedure

1. Roll every die currently in the Pool.
2. Remove each die showing 1, 2 or 3.
3. Retain dice showing 4, 5 or 6.
4. Update the Pool size.
5. When the Pool reaches zero, its event occurs.

### Typical Pool sizes

| Size | Typical use |
|---|---|
| 2d | Short |
| 4d | Medium |
| 8d | Long |

These are guidelines, not mandatory limits.

### Pool types

**Task Pools**

Track progress toward completing a complex task.

**Pressure Pools**

Track approaching threats.

**Timer Pools**

Track events unfolding over time.

**Resource Pools**

Track limited supplies or resources.

**Power Pools**

Represent abilities that diminish with use.

**Linked Pools**

Represent sequential phases of a larger challenge.

**Campaign Pools**

Track long-term developments across Sessions.

### Task Pool exceptions

When a Task Pool roll removes no dice, a character may:

- Push Yourself, taking a mark to remove one die.
- Pivot to achieve an appropriate Secondary Effect instead.

The GM may also spend Suspense to remove a die from another type of Pool when its roll removes none.

### Greater Effect

Certain abilities and Critical bonuses remove one die before the Pool is rolled.

This reduction is separate from the dice removed by the roll itself.

### Pool exhaustion

When a Pool reaches zero:

- Its associated event occurs.
- The Pool is marked exhausted.
- It is no longer rolled unless a specific rule allows it to refresh.

### Implementation

The GM must be able to:

- Create Pools.
- Name Pools.
- Choose their type.
- Set their size.
- Roll them.
- Apply authorised reductions.
- Adjust their size.
- Link Pools.
- Archive Pools.
- Control player visibility.

The application must preserve the results of individual Pool rolls.

## 19. Power Pools

**Reference: page 20**

Power Pools are Diminishing Pools representing abilities.

They are rolled as Action Rolls in place of an attribute.

The highest die determines the action result.

Dice showing 1–3 are then removed from the Pool.

### Additional dice

Bonus dice from Spark or other sources are tracked separately.

They contribute to the Action Roll but do not become part of the Power Pool.

They do not affect which Power Pool dice diminish.

### Implementation

The dice engine must distinguish:

- Power Pool dice.
- Bonus dice.
- Thorn dice.

Only the Power Pool's own dice are eligible for depletion.

## 20. Scene management

**Reference: page 96**

Scenes are continuous periods of related action.

The GM determines when a Scene begins or ends.

### Companion requirements

Scene transitions must be explicit.

Changing application screens is not a Scene transition.

Changing characters is not a Scene transition.

### Per-Scene abilities

Some talents and abilities refresh each Scene.

Examples include certain Path talents and associated resources.

The application must support their refresh without resetting unrelated resources.

### Conditions

Some short-term Conditions may expire when a Scene ends.

Their removal remains subject to the relevant fictional circumstances.

## 21. Session management

**Reference: pages 31–32**

Sessions are distinct periods of campaign play.

### Pre-session procedure

Before each Session after the first:

1. Players recall the previous Session.
2. Each shares their character's best moment.
3. Each character takes Spark.
4. Thread is refreshed.
5. Per-session talents are refreshed.
6. The GM takes Suspense and recaps the previous Session.

### Experience

Characters normally receive one XP after each Session.

The GM may award a bonus XP for a particularly noteworthy Session.

Characters begin at level 1 and normally progress to level 7.

Advancement grants new talents and may improve Core talents.

### Companion requirements

Starting a new Session must:

- Create a distinct Session record.
- Preserve historical gameplay.
- Identify the active Session.
- Apply the appropriate pre-session refreshes.
- Preserve Spark.
- Preserve persistent character progression.
- Avoid clearing unrelated damage or Conditions.

### Important distinction

Session refreshes and natural healing are different processes.

A new Session does not automatically constitute a period of rest.

## 22. Talent management

**References: pages 31–32 and 53–90**

Talents provide special abilities.

They may grant:

- Bonus dice.
- Additional resources.
- Special actions.
- Expanded Vantage.
- Power Pools.
- Per-Scene uses.
- Per-Session uses.
- Other specific effects.

### Implementation approach

Talents must be represented as persistent character abilities.

Their temporary usage state must be tracked separately.

Each tracked ability should define:

- Talent identifier.
- Resource or usage limit.
- Current uses.
- Refresh boundary.
- Relevant modifiers.
- Optional notes.

### Automation boundaries

Do not attempt to automate every talent's narrative effect.

Automate clearly defined numerical mechanics.

Provide manual controls for abilities requiring interpretation.

The initial rebuild does not require complete automated support for every published talent.

## 23. GM dice adjustments

**Companion-specific functionality**

The GM may prepare authorised adjustments for a character's next roll.

Adjustments may include:

- Additional dice.
- Additional Thorns.
- Other supported numerical modifiers.

### Requirements

- Adjustments target characters, not user accounts.
- Only the campaign GM may create them.
- Adjustments belong to the current campaign context.
- Pending adjustments are visible to the relevant player.
- An adjustment may be consumed only once.
- Consumed adjustments are linked to the resulting roll.

The implementation must preserve the existing working adjustment functionality where compatible with the Community Edition.

## 24. Shared roll notifications

**Companion-specific functionality**

### Player rolls

When a player rolls:

- The GM receives the result.
- Other players receive a floating notification.
- Notifications disappear after ten seconds.
- Notifications may be dismissed manually.

The rolling character should not receive a redundant notification.

### GM Dashboard

Display:

1. Latest roll prominently.
2. Second-most-recent roll in a smaller card.
3. Earlier rolls in a single scrollable history.

Compact history format:

Grom: Grim | 5 4 2 | 2 7

### Story and Montage Rolls

The GM can initiate these rolls.

Results should be broadcast to players and remain dismissible after narration.

## 25. Character persistence and portability

**Companion-specific architecture**

Characters belong to users independently of campaigns.

A character may participate in multiple campaigns.

Persistent state includes:

- Attributes.
- Backgrounds and Wises.
- Talents.
- Progression.
- Spark.
- Harm.
- Conditions.
- Other enduring character details.

### Session-specific state

Some gameplay state is associated with a particular campaign or Session.

Examples include:

- Pending Help.
- GM adjustments.
- Session roll history.
- Campaign Pools.
- Current Scene.
- Session-specific ability usage.

The implementation must distinguish these from persistent character identity.

### Character importing

Importing an existing character associates it with another campaign.

It does not create a duplicate character.

### Creating from an import

Creating a new character based on an existing character produces an independent record.

Changes to either character must not affect the other.

## 26. Transaction integrity

Gameplay operations must preserve consistency.

Use Firestore transactions where necessary for:

- Resource expenditure linked to rolls.
- Mark consumption.
- Help consumption.
- GM adjustment consumption.
- Pool modifications.
- Authorised resource refreshes.

### Required safeguards

Prevent:

- Spending unavailable resources.
- Reusing consumed Help.
- Reusing consumed adjustments.
- Unauthorised character changes.
- Duplicate processing of gameplay events.
- Invalid dice or resource values.

Normal Firestore transaction safeguards are sufficient.

Do not introduce unnecessary concurrency infrastructure.

## 27. Testing requirements

### Action rolls

Verify:

- Grim, Messy and Perfect thresholds.
- Critical detection.
- Critical immunity to Thorns.
- Single and multiple cuts.
- Disaster results.
- Spark expenditure.
- Spark gain on Disaster.

### Marks and Harm

Verify:

- Mark adds one Thorn.
- Mark clears after its attribute is rolled.
- Repeated marks escalate appropriately.
- Bloodied affects physical attributes.
- Rattled affects mental attributes.
- Desperate affects all rolls.
- Dropped requires appropriate resolution.

### Help

Verify:

- One-die assistance.
- Multiple helpers.
- Character-specific targeting.
- Shared risk information.
- Approval and withdrawal.
- Single consumption.
- Multiple characters belonging to one player.

### Pools

Verify:

- Removal of dice showing 1–3.
- Retention of dice showing 4–6.
- Pool exhaustion.
- Greater Effect reductions.
- Task Pool push and pivot.
- Power Pool bonus-dice separation.
- Linked Pool progression.

### Resources

Verify:

- Spark maximum.
- Thread allowance.
- Valid spending.
- Invalid spending.
- Scene refreshes.
- Session refreshes.
- Navigation without refresh.
- Character switching without refresh.

### Multiplayer

Verify:

- Player-to-GM roll sharing.
- Player-to-player notifications.
- Character-specific Help.
- Character-specific adjustments.
- Campaign-specific permissions.
- Character portability.

## 28. Deferred functionality

The following mechanics may be implemented incrementally after the core application is functional:

- Complete automated talent effects.
- Advanced spellcasting.
- Detailed Arcana management.
- Quarrel workflows.
- Exploration mechanics.
- Faction management.
- Advanced campaign challenges.
- Optional rules and setting dials.

Their absence must not prevent implementation of the core multi-campaign application.

## 29. Implementation conventions

### Separate mechanics from presentation

Dice calculations must not depend on the Player or GM interface.

### Preserve narrative discretion

The GM and players remain responsible for interpreting fictional consequences.

### Use authoritative identifiers

Gameplay events must reference the correct:

- Campaign.
- Session.
- Character.
- User.

### Record meaningful events

Persist rolls and resource changes required for gameplay consistency.

Avoid unnecessary duplication of transient interface state.

### Respect the source

When implementing a mechanic not described here, consult the Community Edition rulebook.

Do not use earlier Grimwild editions as substitutes.

## 30. Implementation status

This document defines the intended rules implementation for the clean rebuild.

It does not establish that any feature has been implemented or tested.

The existing v0.12 application remains the reference for previously working Companion functionality.

Its mechanics must be checked against this document before reuse.

### Required documentation updates

Changes to gameplay mechanics must update:

1. game_rules.md.
2. Relevant application code.
3. Relevant automated tests.
4. datamodel.md, where the change affects persistent data.

## 31. Related documentation

**project.md**

Project purpose, architecture and development workflow.

**datamodel.md**

Canonical Firestore structures, relationships and ownership.

**.github/copilot-instructions.md** (planned; not yet present in the repository)

Repository-specific instructions for coding agents.

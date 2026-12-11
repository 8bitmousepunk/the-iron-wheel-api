# Feature Specification: Campaign Character Sheets

**Feature Branch**: `master`

**Created**: 2026-12-11

**Status**: Draft

**Input**: Document the existing REST service for storing character sheets for a single tabletop role-playing campaign.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and retrieve a character sheet (Priority: P1)

As a campaign participant, I want to save a character sheet and retrieve it by its assigned identifier so I can use it in later sessions.

**Why this priority** — A saved sheet is the starting point for managing a character throughout the campaign.

**Independent Test** — Create a sheet from a completed character profile and retrieve it using the identifier returned at creation.

**Acceptance Scenarios**

1. **Given** a completed profile with maximum health of 5, maximum willpower of 4, and maximum integrity of 7, **when** a participant saves it, **then** the saved sheet has an assigned identifier, five healthy boxes, current willpower of 4, current integrity of 7, and zero beats, experience, melee armor, and ranged armor.
2. **Given** a saved sheet, **when** a participant retrieves it by its assigned identifier, **then** they receive the full sheet, including the submitted profile, traits, and current play state.
3. **Given** a profile without a portrait, **when** a participant saves it, **then** the sheet is available without a portrait. Given two sheets with the same name, each is retrievable by its own identifier.

### User Story 2 - Browse the campaign roster (Priority: P2)

As a campaign participant, I want to see all saved characters or scan a compact roster so I can find a sheet by character or player name.

**Why this priority** — The roster lets participants find sheets without already knowing their identifiers.

**Independent Test** — Retrieve both roster views for a campaign with two saved sheets, including one without a portrait.

**Acceptance Scenarios**

1. **Given** two saved sheets, **when** a participant requests the default roster, **then** both full sheets are returned.
2. **Given** two saved sheets, **when** a participant requests the compact roster, **then** each entry shows its identifier, character name, player name, and portrait link when present.
3. **Given** an empty roster, **when** a participant requests either view, **then** they receive an empty list.

### User Story 3 - Update a sheet during play (Priority: P2)

As a campaign participant, I want to save changes to individual parts of a character sheet so it reflects what happened during play.

**Why this priority** — Health, resources, and advancement can change between sessions.

**Independent Test** — Update selected play values and one attribute on an existing sheet, then retrieve it and compare it with its prior state.

**Acceptance Scenarios**

1. **Given** a saved sheet, **when** a participant changes its portrait, health, willpower, integrity, merits, initiative, beats, experience, attributes, skills, or armor, **then** subsequent retrieval reflects the submitted changes and retains unspecified top-level fields.
2. **Given** a group with multiple attributes or skills, **when** a participant targets one nested value, **then** that value changes and its sibling values are retained. When they submit an entire group as the value to update, the submitted group replaces the previous group.
3. **Given** a sheet identifier that has never been saved, **when** a participant attempts an update, **then** the update fails and the roster remains unchanged.

### User Story 4 - Remove a sheet from the roster (Priority: P3)

As a campaign participant, I want to remove a retired or accidental sheet so it stops appearing in the shared roster.

**Why this priority** — Removal keeps the active roster relevant after the core create, read, and update flows are in use.

**Independent Test** — Remove one of two saved sheets, check both roster views, and attempt to retrieve the removed sheet.

**Acceptance Scenarios**

1. **Given** two saved sheets, **when** a participant removes one by its identifier, **then** it disappears from both roster views, direct retrieval fails, and the other sheet remains available.
2. **Given** a sheet that has already been removed, **when** a participant repeats the removal, **then** the request succeeds and the roster remains the same.

### Edge Cases

- A lookup for an unknown or removed identifier fails. The existing behavior provides no dedicated missing-sheet response.
- Supplying the compact selection chooses the compact view even if the supplied value is empty or reads as false. Omitting the selection gives the full view.
- Changing a sheet value saves the supplied change. Creation is when the starting values are set. The service does not recalculate current health, willpower, or integrity when their maxima are edited.
- Character operations are available without signing in. The character data includes a player name as a sheet field, independent of any account.
- The sheet model defines expected fields and value types. The existing service does not enforce complete sheet validation or game-rule ranges on submissions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — The service MUST save a character profile containing a character name, player name, age, virtue, vice, concept, maximum health, maximum willpower, maximum integrity, merits, size, speed, defense, initiative, attributes, and skills, with an optional portrait link.
- **FR-002** — On creation, the service MUST return the saved sheet with an assigned identifier, one healthy box per point of maximum health, current willpower and integrity at their respective maxima, and zero beats, experience, melee armor, and ranged armor.
- **FR-003** — A caller MUST be able to retrieve a saved sheet in full by its assigned identifier. A request for a missing sheet MUST fail.
- **FR-004** — The default roster MUST return all saved sheets in full. The compact roster MUST return only each sheet's identifier, character name, player name, and portrait link when present. Both views MUST return an empty list when there are no sheets.
- **FR-005** — A caller MUST be able to update selected sheet fields or nested values by identifier. Updating a whole field MUST replace that field and preserve other fields. Updating a nested value directly MUST preserve its siblings. Updating a missing sheet MUST fail without creating one.
- **FR-006** — A caller MUST be able to remove a sheet by identifier. Subsequent roster views MUST omit the sheet, direct retrieval MUST fail, and repeating removal MUST leave the roster unchanged.
- **FR-007** — The service MUST provide the same roster to callers without requiring them to sign in.

### Key Entities *(include if feature involves data)*

- **Character sheet** — A saved record with an assigned identifier, character and player names, an optional portrait link, and the character's profile, traits, and current play state.
- **Campaign roster** — The shared set of saved sheets for one campaign. Each compact roster entry provides the information needed to identify and open its full sheet.
- **Health track and resources** — An ordered set of boxes that can be healthy or record bashing, lethal, or aggravated damage, plus maximum and current values for willpower and integrity.
- **Traits and advancement** — Mental, physical, and social attributes and skills, named merits with levels, combat and movement values, melee and ranged armor, beats, and experience. A skill has a numeric level and can include a specialization.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — For every valid sheet in the acceptance sample, one save followed by one lookup returns the same assigned identifier, all submitted profile fields, and all expected starting values.
- **SC-002** — With zero or two saved sheets, each roster view returns the expected count, each compact entry lets the caller open the matching full sheet, and compact entries contain zero fields outside the four documented fields.
- **SC-003** — In every partial-edit acceptance scenario, all targeted values reflect the submitted changes, and no unrelated sheet or untargeted sibling value changes.
- **SC-004** — After one successful removal, the sheet is absent from both roster views and cannot be retrieved by its former identifier. Repeating removal leaves the same visible roster.

## Assumptions

- Single campaign defines the scope of the shared roster. Campaign selection, separate rosters, and participant roles are outside this baseline.
- The campaign uses the sheet fields already present in the service, including virtue, vice, integrity, and beats. Character creation and advancement rules are handled outside the service.
- Acceptance scenarios use well-formed sheets and an available persistence service. The success criteria are verification targets derived from source review.

---
description: "Verification tasks for the existing campaign character sheets API"
---

# Tasks for Campaign Character Sheets

Use [plan.md](plan.md), [spec.md](spec.md), [data-model.md](data-model.md), [the REST contract](contracts/characters-rest.md), and [quickstart.md](quickstart.md). Verify the current API against an isolated Firestore emulator.

## Phase 1 — Setup

- [X] T001 Verify the repository ignore rules in `.gitignore`, `.prettierignore`, and `eslint.config.mjs` for the tools in `package.json`.
- [X] T002 Locate Node.js 22, the installed dependencies, Java, the Firestore emulator, curl, and jq for the local launcher in `quickstart.md`.

## Phase 2 — Foundation

- [X] T003 Start an empty demo Firestore project and the loopback AppModule launcher described in `quickstart.md`. Compare its setup with `index.ts` and verify the two empty roster responses.

## Phase 3 — US1 Create and retrieve a character sheet (P1)

**Independent check** — Save complete profiles with and without a portrait and fetch both. Reject an incomplete profile.

- [X] T004 [US1] Run the creation and retrieval checks in `quickstart.md` against `src/characters/characters.service.ts`, including duplicate names. Compare the payload and defaults with the character sheet fields in `data-model.md` (CharacterSheet.id, CharacterSheet.name, CharacterSheet.playerName, CharacterSheet.age, CharacterSheet.virtue, CharacterSheet.vice, CharacterSheet.concept, CharacterSheet.imageUrl, CharacterSheet.maxHealth, CharacterSheet.maxWillpower, CharacterSheet.maxIntegrity, CharacterSheet.merits, CharacterSheet.size, CharacterSheet.speed, CharacterSheet.defense, CharacterSheet.initiative, CharacterSheet.attributes, CharacterSheet.skills, CharacterSheet.health, CharacterSheet.willpower, CharacterSheet.integrity, CharacterSheet.beats, CharacterSheet.experience, CharacterSheet.armor).

## Phase 4 — US2 Browse the campaign roster (P2)

**Independent check** — Compare full and compact reads first on an empty roster and again with two sheets.

- [X] T005 [US2] Run the roster checks in `quickstart.md` against `src/characters/characters.controller.ts`, including both compact query forms and the exact optional portrait projection defined in `data-model.md` (CharacterSheet.id, CharacterSheet.name, CharacterSheet.playerName, CharacterSheet.imageUrl).

## Phase 5 — US3 Update a sheet during play (P2)

**Independent check** — Update a seeded sheet and compare both records with the expected results. Try to update an unsaved ID and recheck the roster.

- [X] T006 [US3] Verify dotted edits, map replacement, other play-state edits, edits to maxima, and rejection of a missing sheet against `src/characters/characters.service.ts` and the update rules in `contracts/characters-rest.md` and `data-model.md` (CharacterSheet.imageUrl, CharacterSheet.health, CharacterSheet.willpower, CharacterSheet.integrity, CharacterSheet.merits, CharacterSheet.initiative, CharacterSheet.beats, CharacterSheet.experience, CharacterSheet.attributes, CharacterSheet.skills, CharacterSheet.armor, CharacterSheet.maxHealth, CharacterSheet.maxWillpower, CharacterSheet.maxIntegrity).

## Phase 6 — US4 Remove a sheet (P3)

**Independent check** — Delete one of two sheets, inspect both roster views and direct lookup, and repeat the deletion.

- [X] T007 [US4] Run the removal, missing lookup, and repeat-deletion checks in `quickstart.md` against `src/characters/characters.controller.ts`.

## Phase 7 — Cross-cutting verification

- [X] T008 [P] Run the existing unit and e2e suites in `package.json` and `test/app.e2e-spec.ts` and identify any failures outside the character lifecycle.
- [X] T009 [P] Compare the observed HTTP scenarios with FR-001–FR-007 and SC-001–SC-004 in `spec.md` and the status codes in `contracts/characters-rest.md`.

- [X] T010 Fix Firebase setup in `src/characters/characters.controller.spec.ts` and `src/characters/characters.service.spec.ts`, and replace the obsolete root-route assertion in `test/app.e2e-spec.ts` with the documented character request validation check. Rerun both Jest suites.

## Dependencies and execution order

Setup precedes the launcher. The shared quickstart session uses the US1 fixtures for US2 and US3, and checks US4 last because it removes a fixture. With independent seeded emulator projects, US2, US3, and US4 can each be checked independently. After the lifecycle checks, the existing Jest suites and acceptance trace can run in parallel.

## Implementation strategy

Verify creation and lookup first, then check roster behavior, edits, and removal. Review any discrepancy against the implementation and contract before changing application behavior.

## Verification results

- The loopback API with Node.js 22 and a fresh Firestore emulator passed the acceptance scenarios for FR-001 through FR-007 and SC-001 through SC-004. The HTTP checks used the default validation pipe and required no authentication header.
- The original unit and e2e fixtures failed during setup because their fixtures did not initialize Firebase Admin. After T010, both unit tests and the character request validation e2e test pass on Node.js 22. The character lifecycle was verified against Firestore.

## Phase 8: Convergence

- [X] T011 Make the generated Firestore document identifier authoritative in create, lookup, and both roster responses in `src/characters/characters.service.ts` when request data or an existing record contains an `id` field. Add regression coverage for identifier consistency per FR-002, FR-003, FR-004, US1/AC3, and SC-002 (partial).

## Phase 9: Convergence

- [ ] T012 Replace the catch-all rule in `.prettierignore` with targeted exclusions for dependencies and generated output. Verify that Prettier includes the TypeScript files under `src/` and `test/` targeted by the format script in `package.json`, and still excludes generated files, per T001 (partial).

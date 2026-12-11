# Implementation Plan: Campaign Character Sheets

**Branch** — `master` (current Git branch) | **Date** — 2026-12-11 | **Spec** — [Campaign Character Sheets](spec.md)

**Input** — `specs/001-campaign-character-sheets/spec.md`

## Summary

Document and verify the existing single-campaign character-sheet service. Keep the NestJS controller and Firestore service as the reference for creating, retrieving, listing, editing, and removing sheets. Define the deployed HTTP behavior and use a local Firestore emulator to verify the lifecycle and compact roster behavior.

## Technical Context

| Area | Baseline |
| --- | --- |
| Language and runtime | TypeScript 5.8.3 on Node.js 22, with an ES2023 target |
| Primary dependencies | NestJS 11.1.0 with Express, Firebase Admin 12.7.0, Firebase Functions 6.3.2, class-validator 0.14.1 |
| Storage | Firestore 7.11.0 client via Firebase Admin, one `characters` collection |
| Testing | Jest and Supertest scaffolds exist. The [quickstart](quickstart.md) defines HTTP acceptance checks against an isolated Firestore emulator. |
| Target platform | Firebase HTTPS function `api` in `europe-central2`. Local validation uses a loopback listener. |
| Project type | REST service |
| Performance goals | Functional criteria in the spec. The compact view reduces the returned fields per sheet. |
| Constraints | One shared roster, existing schema and wire spellings, top-level DTO validation in the Functions entry point, unauthenticated character routes |
| Scale and scope | Single campaign. Full and compact lists return the whole roster without ordering or pagination guarantees. |

## Constitution Check

- Before research, the [constitution](../../.specify/memory/constitution.md) was an unfilled template with no ratified principles or applicable gates.
- After design, the plan retains the existing application module, runtime dependencies, and storage schema. There are no applicable violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-campaign-character-sheets/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── characters-rest.md
└── quickstart.md
```

### Source Code (repository root)

```text
index.ts                         # Firebase Functions HTTPS entry point
src/
├── app.module.ts
├── main.ts                      # Standalone Nest bootstrap
├── auth/
└── characters/
    ├── characters.controller.ts
    ├── characters.module.ts
    ├── characters.service.ts
    ├── dto/
    └── entities/
test/
└── app.e2e-spec.ts
```

**Structure decision** — Use the existing character module and Functions wrapper as the implementation baseline. The specification, contract, and verification guide live alongside each other.

## Delivery Phases

1. **Phase 0 — Research.** Confirm entry points, request validation, Firestore semantics, and an isolated validation environment. See [research.md](research.md).
2. **Phase 1 — Design.** Record the [data model](data-model.md), [REST contract](contracts/characters-rest.md), and [runnable acceptance guide](quickstart.md).
3. **Follow-on verification.** Use the quickstart to establish a baseline for FR-001 through FR-007 and SC-001 through SC-004. Review any discrepancies against the source and contract before making behavioral changes. The existing root e2e scaffold is not a character acceptance check.

# Research for Campaign Character Sheets

## R1 — Runtime and validation baseline

**Decision** — Use the Firebase Functions wrapper in [index.ts](../../index.ts) as the reference for the HTTP contract. Use Node 22, NestJS, and the locked dependencies for repeatable validation.

**Rationale** — The Functions wrapper initializes Firebase Admin, enables CORS, and installs the default Nest `ValidationPipe`. The [standalone bootstrap](../../src/main.ts) listens for requests but provides neither Admin initialization nor that pipe. The [DTOs](../../src/characters/dto/) define top-level validation. The default pipe leaves extra properties in place, and the nested interfaces have no recursive validation decorators. [Nest validation](https://docs.nestjs.com/techniques/validation)

**Alternatives considered** — A standalone boot with `npm run start` omits the Functions validation and requires a separate Admin initialization path. A stricter DTO policy would change the accepted request shape.

## R2 — Persistence and partial updates

**Decision** — Use the existing `characters` collection and server-generated document identifiers. Preserve full collection reads, the compact projection, and existing field-path updates.

**Rationale** — The [service](../../src/characters/characters.service.ts) has one collection for one campaign. Its native Firestore update accepts dotted paths that preserve siblings, and assigning a whole map replaces it. Update requires an existing document. Deleting an absent document without a precondition succeeds. Initialization of play state happens in the create operation. [Firestore nested field updates](https://firebase.google.com/docs/firestore/manage-data/add-data#update_fields_in_nested_objects)

**Alternatives considered** — A campaign collection, read/merge/write for edits, and a new storage abstraction would add behavior or complexity beyond the baseline.

## R3 — HTTP compatibility and errors

**Decision** — Record the five current operations, the presence-based compact selector, existing field spellings, and the current HTTP responses. Preserve the character controller's current access behavior.

**Rationale** — The [controller](../../src/characters/characters.controller.ts) checks whether the compact query parameter exists and applies no authentication guard. It uses Nest's default status codes. Missing reads and updates reach the standard exception filter as unhandled errors. The [sheet model](../../src/characters/entities/character.entity.ts) supplies the stored field names and health values. [Nest response status defaults](https://docs.nestjs.com/controllers#status-code), [Nest exception filters](https://docs.nestjs.com/exception-filters)

**Alternatives considered** — Parsing `compact` as a boolean, normalizing field spellings, mapping missing sheets to 404, or enabling authentication would each change the existing contract.

## R4 — Isolated validation

**Decision** — Verify the character lifecycle against a fresh Firestore emulator in a demo project, using a small local launcher for the real AppModule and the Functions wrapper's HTTP pipe.

**Rationale** — The Firestore Admin SDK can target a local emulator through `FIRESTORE_EMULATOR_HOST`. The demo project lets validation run without a private service account or live campaign data. The checked-in Jest tests are scaffolds. They do not cover the character lifecycle, and the root e2e case targets a route absent from AppModule. [Firebase Admin SDK emulator setup](https://firebase.google.com/docs/emulator-suite/connect_firestore#admin_sdks)

**Alternatives considered** — The Functions emulator would also exercise the wrapper, but the current entry point requires a private JSON credential at build and startup. A mocked store can isolate defaults but cannot verify the real Firestore field-path behavior.

## Resolved planning inputs

The source and lockfile establish the runtime, persistence, endpoint behavior, and validation approach. The acceptance criteria measure correctness for a single roster and set no response-time or throughput target.

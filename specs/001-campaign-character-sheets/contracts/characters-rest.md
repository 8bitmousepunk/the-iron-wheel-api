# Character Sheets REST Contract

Paths are relative to the existing HTTPS function or the [local validation listener](../quickstart.md). The Functions entry point enables CORS and uses the default Nest validation pipe. All five character operations require a Firebase ID token in the `Authorization: Bearer <token>` header. Read and create responses are JSON. Send JSON request bodies with `Content-Type: application/json`.

| Method and path | Successful response | Behavior |
| --- | --- | --- |
| `POST /characters` | `201` with the full created sheet | Persists a profile with a generated identifier and initializes current play state. |
| `GET /characters` | `200` with an array | Returns full sheets by default. Presence of the `compact` query parameter, including `?compact` and `?compact=false`, returns compact entries. An empty roster returns `[]` in either view. |
| `GET /characters/{id}` | `200` with the full sheet | Looks up the assigned identifier. |
| `PATCH /characters/{id}` | `200` with an empty body | Applies the supplied fields or dotted field paths. Read the sheet again to retrieve the updated representation. |
| `DELETE /characters/{id}` | `200` with an empty body | Removes the sheet. Deleting an already missing sheet also succeeds. |

List order is unspecified. There is no pagination. A compact item contains the sheet identifier, character name, player name, and optional portrait link as `id`, `name`, `playerName`, and `imageUrl`.

## Create request

| Input | Top-level check in the Functions wrapper |
| --- | --- |
| `name`, `playerName`, `virtue`, `vice`, `concept` | Required nonempty strings |
| `age`, `maxHealth`, `maxWillpower`, `maxIntegrity`, `size`, `speed`, `defense`, `initiative` | Required numbers. Use a nonnegative integer for `maxHealth`. |
| `merits` | Required array, which may be empty |
| `attributes`, `skills` | Required nonempty objects |
| `imageUrl` | Optional string |
| `armor` | Optional legacy numeric input. Creation always persists an armor object with zero melee and ranged values. |

The response includes the [full sheet shape and defaults](../data-model.md). Creation supplies `health`, `willpower`, `integrity`, `beats`, `experience`, and `armor`.

## Update request

The DTO declares optional `imageUrl` as a string, `health` and `merits` as arrays, `willpower`, `integrity`, `initiative`, `beats`, and `experience` as numbers, and `attributes`, `skills`, and `armor` as nonempty objects when provided. Dotted paths pass through to Firestore. For example, `{"attributes.mental.wits": 3}` updates only wits. Assigning `attributes` as a map replaces the entire attributes field.

Validation is shallow. The Functions wrapper does not enable a field allowlist or recursively validate map keys and array members. The declared sheet shape, including current health and attribute spellings, is documented in the [data model](../data-model.md).

## Error behavior

| Case | Current result |
| --- | --- |
| Firebase ID token is missing or cannot be verified | `401` |
| Request fails an applied DTO check | `400` from the Functions entry point's validation pipe |
| Missing sheet on GET or PATCH | `500` from the standard exception handler because the current service does not map missing records to a specific HTTP error |
| Other unhandled storage or processing failure | `500` |

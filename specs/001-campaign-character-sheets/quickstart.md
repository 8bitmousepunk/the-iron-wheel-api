# Quickstart for Campaign Character Sheets

Run from the repository root. The guide uses Node.js 22, npm, the Firebase CLI, Java 21 or later, curl, and jq. The demo Firebase project keeps validation local. The emulator host and project ID must match the launcher. [Firebase emulator setup](https://firebase.google.com/docs/emulator-suite/install_and_configure), [Admin SDK emulator connection](https://firebase.google.com/docs/emulator-suite/connect_firestore#admin_sdks)

## Start a clean emulator and API

In terminal 1:

```sh
npm ci
firebase emulators:start --only firestore --project demo-iron-wheel
```

In terminal 2, start the existing AppModule on loopback with the same validation pipe as the function. This bootstraps Firebase Admin with a demo project ID, so the ignored service-account JSON is unnecessary.

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node -r ts-node/register <<'NODE'
const { initializeApp } = require('firebase-admin/app');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { AppModule } = require('./src/app.module');

async function start() {
  initializeApp({ projectId: 'demo-iron-wheel' });
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3000, '127.0.0.1');
}

start().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
NODE
```

Use terminal 3 for the scenarios below, in order. The launcher exercises the real controller, service, validation pipe, and persistence layer on loopback. See the [REST contract](contracts/characters-rest.md) for all response statuses and the [data model](data-model.md) for the sheet fields.

## Verify empty, create, and retrieve

Both roster views start empty. An incomplete profile gives 400. The first valid profile has no portrait, and its create response includes the starting values.

```sh
set -eu
base=http://127.0.0.1:3000/characters
curl -fsS "$base" | jq -e '. == []'
curl -fsS "$base?compact" | jq -e '. == []'

status=$(curl -sS -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' \
  -d '{}' "$base")
test "$status" = 400

profile=$(cat <<'JSON'
{
  "name": "Rowan",
  "playerName": "Morgan",
  "age": 28,
  "virtue": "Loyal",
  "vice": "Reckless",
  "concept": "Scout",
  "maxHealth": 5,
  "maxWillpower": 4,
  "maxIntegrity": 7,
  "merits": [],
  "size": 5,
  "speed": 9,
  "defense": 3,
  "initiative": 5,
  "attributes": {
    "mental": {"intelligence": 2, "wits": 2, "resolve": 2},
    "physical": {"strenght": 2, "dextery": 3, "stamina": 2},
    "social": {"presence": 2, "manipulation": 2, "composure": 2}
  },
  "skills": {
    "mental": {"academics": 0, "computer": 0, "crafts": 0, "investigation": 0, "medicine": {"level": 1, "specification": "First aid"}, "occult": 0, "politics": 0, "science": 0},
    "physical": {"athletics": 1, "brawl": 0, "drive": 0, "firearms": 0, "larceny": 0, "stealth": 1, "survival": 1, "weaponry": 0},
    "social": {"animalKen": 0, "empathy": 0, "expression": 0, "intimidation": 0, "persuasion": 0, "socialize": 0, "streetwise": 0, "subterfuge": 0}
  }
}
JSON
)
created=$(curl -fsS -H 'Content-Type: application/json' -d "$profile" "$base")
id=$(printf '%s' "$created" | jq -er '.id | strings | select(length > 0)')
printf '%s' "$created" | jq -e --argjson profile "$profile" '
  . == ($profile + {
    id: .id,
    health: ["healthy", "healthy", "healthy", "healthy", "healthy"],
    willpower: 4, integrity: 7, beats: 0, experience: 0,
    armor: {melee: 0, ranged: 0}
  })
'
curl -fsS "$base/$id" | jq -e --argjson created "$created" '. == $created'
```

## Verify full and compact rosters

Create a second sheet with the same character name and a portrait. Confirm each sheet has its own ID and can be retrieved independently. The default list returns full sheets. Supplying `compact=false` still selects compact fields.

```sh
second_profile=$(printf '%s' "$profile" |
  jq '. + {playerName: "Taylor", imageUrl: "https://example.com/rowan.png"}')
second=$(curl -fsS -H 'Content-Type: application/json' -d "$second_profile" "$base")
second_id=$(printf '%s' "$second" | jq -er '.id | strings | select(length > 0)')
test "$id" != "$second_id"

curl -fsS "$base/$second_id" | jq -e --argjson second "$second" '. == $second'
curl -fsS "$base" | jq -e --argjson first "$created" --argjson second "$second" '
  sort_by(.id) == ([$first, $second] | sort_by(.id))
'
curl -fsS "$base?compact=false" | jq -e --arg id "$id" --arg other "$second_id" '
  sort_by(.id) == (
    [{id: $id, name: "Rowan", playerName: "Morgan"},
     {id: $other, name: "Rowan", playerName: "Taylor", imageUrl: "https://example.com/rowan.png"}]
    | sort_by(.id)
  )
'
```

## Verify edits and removal

A dotted edit preserves its neighboring attributes. Replacing the armor map stores exactly the submitted map. An update for the removed ID fails, the remaining sheet stays intact, and repeat removal returns 200.

```sh
status=$(curl -fsS -o /dev/null -w '%{http_code}' -X PATCH \
  -H 'Content-Type: application/json' \
  -d '{"willpower":3,"attributes.mental.wits":3,"armor":{"melee":1}}' "$base/$id")
test "$status" = 200
curl -fsS "$base/$id" | jq -e --argjson before "$created" '
  . == ($before | .willpower = 3 | .attributes.mental.wits = 3 | .armor = {melee: 1})
'

status=$(curl -fsS -o /dev/null -w '%{http_code}' -X DELETE "$base/$id")
test "$status" = 200
status=$(curl -sS -o /dev/null -w '%{http_code}' "$base/$id")
test "$status" = 500
status=$(curl -sS -o /dev/null -w '%{http_code}' -X PATCH \
  -H 'Content-Type: application/json' -d '{"willpower":3}' "$base/$id")
test "$status" = 500
status=$(curl -fsS -o /dev/null -w '%{http_code}' -X DELETE "$base/$id")
test "$status" = 200

curl -fsS "$base" | jq -e --argjson second "$second" '. == [$second]'
curl -fsS "$base?compact" | jq -e --arg id "$second_id" '
  . == [{id: $id, name: "Rowan", playerName: "Taylor", imageUrl: "https://example.com/rowan.png"}]
'
```

Successful `jq` checks print `true`. Stop the local launcher and emulator when finished. Start a fresh emulator without import data to repeat the empty-roster scenario. The repository's existing Jest scaffolds do not verify this lifecycle.

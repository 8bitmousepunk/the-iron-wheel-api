# Data Model for Campaign Character Sheets

## Campaign roster

One roster consists of zero or more character sheets in the Firestore `characters` collection. A Firestore document contains one full sheet. Its generated document identifier is included in responses as `id`. Character and player names are descriptive values and can be shared across sheets. A player name has no account relationship. The compact roster is a projection of the existing documents.

## Character sheet

| Fields | Shape |
| --- | --- |
| `id` | Generated string identifier on responses |
| `name`, `playerName`, `virtue`, `vice`, `concept` | Strings |
| `age`, `size`, `speed`, `defense`, `initiative` | Numbers |
| `imageUrl` | Optional portrait link stored as a string |
| `maxHealth`, `maxWillpower`, `maxIntegrity` | Numbers supplied at creation |
| `health` | Ordered array of `healthy`, `bashing`, `lethal`, or `agravated` values. The last value preserves the wire spelling. |
| `willpower`, `integrity`, `beats`, `experience` | Numbers |
| `merits` | Array of entries with a string `name` and numeric `level` |
| `armor` | Object with numeric `melee` and `ranged` values |
| `attributes` | Mental, physical, and social groups of numeric ratings |
| `skills` | Mental, physical, and social groups. Each rating is a number or an object with a numeric `level` and string `specification`. |

| Group | Attribute keys | Skill keys |
| --- | --- | --- |
| `mental` | `intelligence`, `wits`, `resolve` | `academics`, `computer`, `crafts`, `investigation`, `medicine`, `occult`, `politics`, `science` |
| `physical` | `strenght`, `dextery`, `stamina` | `athletics`, `brawl`, `drive`, `firearms`, `larceny`, `stealth`, `survival`, `weaponry` |
| `social` | `presence`, `manipulation`, `composure` | `animalKen`, `empathy`, `expression`, `intimidation`, `persuasion`, `socialize`, `streetwise`, `subterfuge` |

Attribute keys preserve the existing wire spellings. A compact entry contains `id`, `name`, `playerName`, and `imageUrl` when supplied.

## Lifecycle and validation

| Transition | Stored effect |
| --- | --- |
| Create | Save the profile, assign an identifier, set `health` to `maxHealth` healthy boxes, initialize current willpower and integrity to their maxima, and initialize both advancement counters and both armor values to zero. |
| Update existing sheet | Replace each supplied field or explicitly targeted nested value. Omitted fields are preserved. Supplied maps and arrays replace the value at the addressed path. The service does not recompute derived starting values when maxima change. |
| Update missing sheet | Reject the update and leave the roster unchanged. |
| Remove | Delete the sheet. A repeat removal of the same identifier leaves the roster unchanged. |

The table at the top describes the intended sheet shape. The Functions entry point applies shallow DTO checks. The service defines no game-rule ranges or cross-field validation for updates. At creation, use a nonnegative integer for `maxHealth` because it determines the array length. An accepted numeric type alone does not guarantee a valid array length. See the [REST contract](contracts/characters-rest.md) for exact input rules.

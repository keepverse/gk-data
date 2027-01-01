# fantasy pack

Original-IP fantasy content pack. First consumer: the legion vertical slice
(`docs/architecture/legion-build/adr-fantasy-legion-slice.md`,
`tasks/fantasy-legion-slice-plan.md` in gk-workflow).

## Fixture (T0.2) — semantic attributes referenced from VCMI Castle base units

Source: VCMI `config/creatures/castle.json` (base units only; upgraded variants out of
scope) + `config/schemas/creature.json` field list. The VCMI tree in this workspace does
**not** carry numeric creature stats (they are inherited from original game data files
that are not shipped), so magnitudes are derived from the pack's own tier bands below —
relative order only is referenced, no number is copied.

| Tier | Pack unit | VCMI reference | Role | Size in VCMI data | Flying | Abilities (VCMI types) |
|---|---|---|---|---|---|---|
| 1 | fantasy.spearman | pikeman | melee | single | no | CHARGE_IMMUNITY |
| 2 | fantasy.bowman | archer | ranged (shots 12) | single | no | SHOOTER |
| 3 | fantasy.gryphon | griffin | melee | **doubleWide** | yes | FLYING, ADDITIONAL_RETALIATION val 1 |
| 4 | fantasy.longswordsman | swordsman | melee | single | no | — |
| 5 | fantasy.cleric | monk | ranged (shots 12) | single | no | SHOOTER |
| 6 | fantasy.lancer | cavalier | melee | **doubleWide** | no | JOUSTING val 5 |
| 7 | fantasy.seraph | angel | melee | single | yes | FLYING (+ MORALE/HATE/KING deferred) |

Note on size: the owner decision for this slice was "double-wide as in the original";
the original data marks **griffin and cavalier** double-wide and angel single, so the
pack follows the data (the double-wide mechanism is built either way).

## Ability inventory (T0.4)

In-slice vocabulary lives in `data/seed/legion/_registry/ability-vocab.v1.json`
(`legion.charge-immunity`, `legion.shooter`, `legion.flying`,
`legion.extra-retaliation`, `legion.jousting`) — new registry data, append-only,
consumed as passive-tree-shaped ability data (no ability engine is ported from VCMI).
Deferred with reasons recorded in the vocab file: `MORALE`, `HATE`, `KING`;
casters/spells and upgraded variants are outside the base-7 fixture.

## Layout

- `pack.json` — pack manifest (id, corpora, consumers, validators). The simulator loads
  packs through this manifest (Wave 2), never through hardcoded paths.
- `data/seed/legion/units.v1.json` — kind `legion-unit` (7 entries, identity + mechanism
  semantics; magnitudes by tier band).
- `data/seed/legion/actions.v1.json` — kind `legion-action` (`fantasy.basic-attack`).
- `data/seed/legion/_registry/ability-vocab.v1.json` — ability vocabulary (append-only).
- `data/seed/legion/_tuning/tier-bands.v1.json` — tier 1–7 magnitude bands.

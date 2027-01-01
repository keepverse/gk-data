# fantasy pack

The default content of Keepverse: one short loop — make a character, fight, loot, grow, fight harder —
made of few records, each doing something no other record does.

Everything here is original: names, rules text and numbers were written for this pack, under the
repository's [MIT license](../../LICENSE). The client draws its own art, so the pack carries no images.

## Layout

- `pack.json` — what the pack contains and who reads it. Programs find files only through it.
- `data/rpg/` — the game itself. One file per kind of record (`species`, `skills`, `tree`, `bases`,
  `affixes`, `fabled`, …), with every shared number in `tuning.json` and every shared word in `words.json`.
- `data/seed/` — names and starting saves that the older server needs to start.

## Adding a record

Give it an `only` line: what it does that no other record does. The loader refuses a record that names
something unknown, and the test `Every_record_plays_a_part_in_a_battle` in gk-core prints the battle
where each one was first seen working.

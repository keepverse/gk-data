# Location-map free asset packs

Free, redistributable top-down 2D packs downloaded on 2026-12-28 for the
[location-map plan](../../docs/location-map/README.md). This directory holds
the source archives, hashes and licenses. The offline importer in
`tools/import-pack.mjs` (wave L4) extracts tiles into normalized profiles and
atlases under `web/public/packs/`.

Machine-readable provenance, hashes and license fields live in
[`packs.json`](packs.json). License texts and attribution files are copied to
[`licenses/`](licenses/), while the original archives stay unmodified in
[`packs/`](packs/).

## What is here

| Pack | Grid | Best for | License |
|---|---|---|---|
| [Kenney Tiny Town](https://kenney.nl/assets/tiny-town) | 16x16 | Town exterior, roads, houses, foliage | CC0-1.0 |
| [Kenney Tiny Farm](https://kenney.nl/assets/tiny-farm) | 16x16 | Farm, crops, animals, rural paths | CC0-1.0 |
| [Kenney Tiny Dungeon](https://kenney.nl/assets/tiny-dungeon) | 16x16 | Dungeon, sewer, props, Tiled sample | CC0-1.0 |
| [Kenney Roguelike/RPG pack](https://kenney.nl/assets/roguelike-rpg-pack) | 16x16 | Interiors, walls, roofs, furniture, sample maps | CC0-1.0 |
| [LPC Base Assets](https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles) | 32x32 | Directional walk-cycle characters, castle/house/dungeon tiles | GPL-3.0-or-later OR CC-BY-SA-3.0 |
| [Ninja Adventure (Godot 4 snapshot)](https://github.com/pixel-boy/NinjaAdventure) | 16x16 | Animated characters, village/interior tilesets, music | CC0-1.0 |

## Start with

Use the Kenney **Tiny** series as the first location-map family: Tiny Town,
Tiny Farm and Tiny Dungeon share the 16x16 grid, palette direction and release
family. Add the Kenney Roguelike/RPG pack for house interiors and Tiled sample
maps. Keep the packs separate per screen; palettes differ between families.

- Tiny Town villagers are static scenery sprites. Use a directional character
  sheet for the player: LPC (`male_walkcycle.png`, `female_walkcycle.png`,
  576x256) or Ninja Adventure (`content/character/*/sprite.png`, 64x112) for
  the first animation test.
- LPC is the only pack here with attribution/share-alike terms. Keep
  `licenses/lpc_base_assets-CREDITS.TXT` with any distribution.
- Time Fantasy (paid) and commercial game art must stay outside Git. See
  [open-source publish rules](../../docs/open-source/publish-rules.md).

## Verification

```powershell
# Check archive hashes and byte sizes recorded in packs.json
Get-ChildItem packs/*.zip | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()
  "$($_.Name) $($_.Length) $h"
}
```

Hashes were checked against the source listings where published (Kenney Tiny
packs and the Kenney Roguelike/RPG pack) and recorded from the downloaded files.
The original archives are kept unchanged so their hashes remain reproducible.

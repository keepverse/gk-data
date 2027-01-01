#!/usr/bin/env node
// Offline pack importer: source zips in assets/packs -> normalized atlas + PackProfile
// in web/public/packs/<profile-id>/. Source archives stay unmodified for provenance.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import AdmZip from "adm-zip";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const packsDir = path.join(pkgRoot, "assets", "packs");
const outRoot = path.join(pkgRoot, "web", "public", "packs");

const ZIP = {
  town: "kenney_tiny-town.zip",
  farm: "kenney_tiny-farm.zip",
  dungeon: "kenney_tinydungeon.zip",
  lpc: "lpc_base_assets.zip",
};

const zipCache = new Map();
function readZip(zipKey) {
  const fileName = ZIP[zipKey] ?? zipKey;
  if (!zipCache.has(fileName)) zipCache.set(fileName, new AdmZip(path.join(packsDir, fileName)));
  return zipCache.get(fileName);
}
function readEntry(zipKey, entryPath) {
  const zip = readZip(zipKey);
  const entry = zip.getEntries().find((item) => !item.isDirectory && item.entryName === entryPath);
  if (!entry) throw new Error(`missing ${entryPath} in ${ZIP[zipKey] ?? zipKey}`);
  return entry.getData();
}

function K(zip, index, w = 16, h = 16, x = 0, y = 0) {
  return {
    zip,
    entry: `Tiles/tile_${String(index).padStart(4, "0")}.png`,
    rect: { x, y, w, h },
  };
}
function L(file, x = 0, y = 0, w = 32, h = 32) {
  return { zip: "lpc", entry: `LPC Base Assets/tiles/${file}`, rect: { x, y, w, h } };
}
function P(file, x = 0, y = 64, w = 64, h = 64) {
  return { zip: "lpc", entry: `LPC Base Assets/sprites/people/${file}`, rect: { x, y, w, h }, full: true };
}
function staticActor(source) {
  return {
    anchor: "bottom-center",
    footprintCells: 1,
    frames: { "*": [source] },
  };
}
function lpcActor(file) {
  // Standard LPC walkcycle: rows are up, left, down, right; 9 columns of 64x64.
  const rowOf = { n: 0, w: 1, s: 2, e: 3 };
  const cols = [0, 1, 2];
  const frames = {};
  for (const [dir, row] of Object.entries(rowOf)) {
    frames[dir] = cols.map((col) => ({
      zip: "lpc",
      entry: `LPC Base Assets/sprites/people/${file}`,
      rect: { x: col * 64, y: row * 64, w: 64, h: 64 },
      full: true,
    }));
  }
  return { anchor: "bottom-center", footprintCells: 1, frames };
}

const PROFILES = {
  "kenney-tiny": {
    tile: { width: 16, height: 16 },
    license: "CC0-1.0",
    source: "Kenney Tiny Town 1.1, Tiny Farm 1.0, Tiny Dungeon 1.0 (kenney.nl); see location-map/assets/packs.json",
    cols: 12,
    tiles: {
      "terrain.ground": K("town", 0),
      "terrain.grass": K("town", 0),
      "terrain.street": K("town", 41),
      "terrain.square": K("town", 61),
      "terrain.field": K("farm", 49),
      "terrain.path": K("town", 41),
      "terrain.bridge": K("town", 45),
      "terrain.rock": K("dungeon", 0),
      "terrain.dirt": K("farm", 0),
      "building.roof": K("town", 62),
      "building.wall": K("town", 65),
      "building.door": K("town", 85),
      "prop.tree": K("town", 4),
      "prop.fence": K("town", 44),
      "prop.well": K("farm", 24),
      "prop.stall": K("farm", 70),
      "prop.exit": K("dungeon", 92),
      "prop.chest": K("dungeon", 74),
      "prop.crate": K("dungeon", 75),
      "prop.torch": K("dungeon", 127),
      "prop.sign": K("town", 95),
      "prop.deco.0": K("town", 90),
      "prop.deco.1": K("town", 91),
      "prop.deco.2": K("town", 92),
      "prop.deco.3": K("town", 93),
      "prop.deco.4": K("town", 94),
      "prop.deco.5": K("town", 95),
      "prop.deco.6": K("town", 96),
      "prop.deco.7": K("town", 97),
      "dungeon.rock": K("dungeon", 0),
      "dungeon.floor": K("dungeon", 42),
      "dungeon.wall": K("dungeon", 4),
      "dungeon.liquid": K("dungeon", 8),
      "dungeon.prop.0": K("dungeon", 74),
      "dungeon.prop.1": K("dungeon", 75),
      "dungeon.prop.2": K("dungeon", 64),
      "dungeon.prop.3": K("dungeon", 65),
      "dungeon.prop.4": K("dungeon", 68),
      "dungeon.prop.5": K("dungeon", 92),
      "dungeon.prop.6": K("dungeon", 69),
      "dungeon.prop.7": K("dungeon", 81),
      "interior.wall": K("town", 76),
      "interior.floor": K("farm", 101),
      "interior.door": K("town", 85),
      "furniture.bed": K("town", 104),
      "furniture.table": K("town", 105),
      "furniture.chair": K("town", 106),
      "furniture.counter": K("town", 107),
      "furniture.shelf": K("town", 108),
      "furniture.chest": K("dungeon", 74),
      "furniture.crate": K("dungeon", 75),
      "furniture.barrel": K("dungeon", 65),
      "furniture.hearth": K("dungeon", 9),
    },
    actors: {
      "actor.party": staticActor(K("dungeon", 84)),
      "actor.guard": staticActor(K("dungeon", 87)),
      "actor.villager": staticActor(K("town", 130)),
      "actor.merchant": staticActor(K("town", 131)),
    },
  },
  "lpc-base": {
    tile: { width: 32, height: 32 },
    license: "GPL-3.0-or-later OR CC-BY-SA-3.0; some assets also OGA-BY-3.0; see location-map/assets/licenses/lpc_base_assets-CREDITS.TXT",
    source: "Liberated Pixel Cup Base Assets (OpenGameArt), 32x32 tiles + 4-direction 64x64 walkcycles",
    cols: 8,
    tiles: {
      "terrain.ground": L("grass.png", 0, 0),
      "terrain.grass": L("grass.png", 0, 0),
      "terrain.street": L("dirt.png", 0, 0),
      "terrain.square": L("cement.png", 0, 0),
      "terrain.field": L("dirt2.png", 0, 0),
      "terrain.path": L("dirt.png", 0, 0),
      "terrain.water": L("water.png", 0, 0),
      "terrain.bridge": L("bridges.png", 0, 0),
      "terrain.rock": L("rock.png", 0, 0),
      "terrain.dirt": L("dirt2.png", 0, 0),
      "building.roof": L("house.png", 0, 0),
      "building.wall": L("house.png", 0, 64),
      "building.door": L("house.png", 64, 64),
      "prop.tree": L("treetop.png", 0, 0),
      "prop.well": L("barrel.png", 0, 0),
      "prop.stall": L("cabinets.png", 0, 0),
      "prop.chest": L("chests.png", 0, 0),
      "prop.crate": L("cabinets.png", 32, 0),
      "prop.sign": L("signs.png", 0, 0),
      "prop.exit": L("stairs.png", 0, 0),
      "prop.torch": L("castle_lightsources.png", 0, 0),
      "dungeon.rock": L("rock.png", 0, 0),
      "dungeon.floor": L("dungeon.png", 32, 32),
      "dungeon.wall": L("dungeon.png", 0, 32),
      "dungeon.liquid": L("brackish.png", 0, 0),
      "dungeon.prop.0": L("barrel.png", 0, 0),
      "dungeon.prop.1": L("chests.png", 0, 0),
      "dungeon.prop.2": L("cabinets.png", 0, 0),
      "dungeon.prop.3": L("buckets.png", 0, 0),
      "dungeon.prop.4": L("barrel.png", 32, 0),
      "dungeon.prop.5": L("stairs.png", 0, 0),
      "dungeon.prop.6": L("chests.png", 32, 0),
      "dungeon.prop.7": L("cup.png", 0, 0),
      "interior.wall": L("inside.png", 0, 0),
      "interior.floor": L("castlefloors.png", 32, 0),
      "interior.door": L("house.png", 64, 64),
      "furniture.bed": L("inside.png", 64, 0),
      "furniture.table": L("inside.png", 96, 0),
      "furniture.chair": L("cabinets.png", 0, 32),
      "furniture.counter": L("kitchen.png", 0, 0),
      "furniture.shelf": L("cabinets.png", 32, 32),
      "furniture.chest": L("chests.png", 0, 0),
      "furniture.crate": L("cabinets.png", 32, 0),
      "furniture.barrel": L("barrel.png", 0, 0),
      "furniture.hearth": L("kitchen.png", 32, 0),
    },
    actors: {
      "actor.party": lpcActor("male_walkcycle.png"),
      "actor.guard": lpcActor("soldier.png"),
      "actor.villager": lpcActor("female_walkcycle.png"),
      "actor.merchant": lpcActor("princess.png"),
    },
  },
};

async function buildProfile(profileId, def) {
  const sources = [];
  const seen = new Set();
  const addSource = (source) => {
    const key = `${source.zip}:${source.entry}:${source.rect.x},${source.rect.y},${source.rect.w},${source.rect.h}`;
    if (!seen.has(key)) {
      seen.add(key);
      sources.push({ key, ...source });
    }
    return key;
  };
  for (const source of Object.values(def.tiles)) addSource(source);
  for (const actor of Object.values(def.actors)) {
    for (const frames of Object.values(actor.frames)) for (const source of frames) addSource(source);
  }

  const slot = Math.max(...sources.map((source) => Math.max(source.rect.w, source.rect.h)));
  const cols = def.cols ?? Math.min(12, Math.max(4, Math.floor(512 / slot)));
  const rows = Math.ceil(sources.length / cols);
  const atlasW = cols * slot;
  const atlasH = rows * slot;
  const placed = new Map();
  const composites = [];
  for (const [index, source] of sources.entries()) {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = col * slot;
    const y = row * slot;
    placed.set(source.key, { x, y, w: source.rect.w, h: source.rect.h });
    const zipBuffer = readEntry(source.zip, source.entry);
    const meta = await sharp(zipBuffer).metadata();
    const { x: sx, y: sy, w, h } = source.rect;
    if (sx < 0 || sy < 0 || sx + w > (meta.width ?? 0) || sy + h > (meta.height ?? 0)) {
      throw new Error(`${profileId}: rect out of bounds for ${source.entry} (${sx},${sy},${w},${h}) in ${meta.width}x${meta.height}`);
    }
    const input = await sharp(zipBuffer).extract({ left: sx, top: sy, width: w, height: h }).png().toBuffer();
    composites.push({ input, left: x, top: y });
  }

  const outDir = path.join(outRoot, profileId);
  fs.mkdirSync(outDir, { recursive: true });
  await sharp({
    create: { width: atlasW, height: atlasH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(composites)
    .png()
    .toFile(path.join(outDir, "atlas.png"));

  const frameOf = (source) => {
    const key = `${source.zip}:${source.entry}:${source.rect.x},${source.rect.y},${source.rect.w},${source.rect.h}`;
    return placed.get(key);
  };
  const tiles = {};
  for (const [semantic, source] of Object.entries(def.tiles)) {
    tiles[semantic] = { frame: frameOf(source) };
  }
  const actors = {};
  for (const [visual, actor] of Object.entries(def.actors)) {
    const frames = {};
    for (const [dir, list] of Object.entries(actor.frames)) {
      frames[dir] = list.map(frameOf);
    }
    actors[visual] = {
      anchor: actor.anchor,
      footprintCells: actor.footprintCells,
      frames,
    };
  }
  const packManifest = JSON.parse(fs.readFileSync(path.join(pkgRoot, "assets", "packs.json"), "utf8"));
  const usedZips = new Set();
  for (const source of Object.values(def.tiles)) usedZips.add(source.zip);
  for (const actor of Object.values(def.actors)) {
    for (const frames of Object.values(actor.frames)) for (const source of frames) usedZips.add(source.zip);
  }
  const sourceArchives = [...usedZips]
    .map((zipKey) => ZIP[zipKey] ?? zipKey)
    .map((fileName) => {
      const entry = (packManifest.packs ?? []).find((pack) => typeof pack.archive === "string" && pack.archive.endsWith(`/${fileName}`));
      if (!entry) return null;
      return {
        name: entry.name,
        sourceArchive: `location-map/assets/${entry.archive}`,
        bytes: entry.bytes,
        sha256: entry.sha256,
        license: entry.license,
        source_url: entry.source_url,
        creator: entry.creator,
      };
    })
    .filter(Boolean);
  const profile = {
    schemaVersion: 1,
    id: profileId,
    projection: "top-down-3/4",
    tile: def.tile,
    atlas: { image: "atlas.png" },
    tiles,
    actors,
    fallback: { mode: "flat-color" },
    license: def.license,
    source: def.source,
    sourceArchives,
    generatedBy: "location-map/tools/import-pack.mjs",
  };
  fs.writeFileSync(path.join(outDir, "profile.json"), `${JSON.stringify(profile, null, 2)}\n`);
  console.log(
    `${profileId}: ${Object.keys(tiles).length} tiles, ${Object.keys(actors).length} actors, atlas ${atlasW}x${atlasH} (${sources.length} unique frames)`,
  );
}

for (const [id, def] of Object.entries(PROFILES)) {
  await buildProfile(id, def);
}

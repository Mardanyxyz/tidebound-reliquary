// Tidebound Reliquary — hand-in program.
//
// The grader runs this file twice in a sealed container: the repository is
// read-only, /output is writable, and there is no network. Our whole job is
// to ferry two folders across that boundary unchanged — game/ (the static
// roguelike deckbuilder) and screenshots/ (its renders) — and then seal the
// parcel with dossier.json, the byte-exact summary the kit library builds
// from those same folders. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output so the identical run can be rehearsed locally.
//
// Everything here is deterministic: directory entries are visited in sorted
// order, no clock or random value is consulted, and file bytes are copied
// verbatim, so both grader runs produce identical output.

import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The repository root is wherever this file lives, never the caller's cwd:
// the grader may launch us from anywhere.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// Gate limits, mirrored so a violation fails loudly here with a clear
// message instead of silently shipping an invalid parcel.
const LIMITS = {
  dossierTextBytes: 1_572_864, // 1.5 MiB ceiling for the dossier text
  screenshotCount: 4,
  screenshotBytes: 262_144, // 256 KiB per render
  gameEntries: 993,
  gameBytes: 48 * 1024 * 1024,
  gamePathBytes: 1_000,
} as const;

function fail(reason: string): never {
  throw new Error(`tidebound hand-in: ${reason}`);
}

// Recursively mirror one folder into the output tree. Only plain files and
// directories may cross; a symlink or special file aborts the hand-in,
// because the gate counts those as invalid anyway. Returns the number of
// entries copied and their total byte size for the final report line.
function mirrorFolder(sourceDir: string, targetDir: string): { entries: number; bytes: number } {
  if (!existsSync(sourceDir)) fail(`missing folder ${sourceDir}`);
  const rootStat = lstatSync(sourceDir);
  if (!rootStat.isDirectory()) fail(`${sourceDir} is not a directory`);

  let entries = 0;
  let bytes = 0;
  const walk = (from: string, to: string): void => {
    mkdirSync(to, { recursive: true });
    const names = readdirSync(from).sort();
    for (const name of names) {
      const src = join(from, name);
      const dst = join(to, name);
      const stat = lstatSync(src);
      entries += 1;
      if (stat.isDirectory()) {
        walk(src, dst);
      } else if (stat.isFile()) {
        copyFileSync(src, dst);
        bytes += stat.size;
      } else {
        fail(`${src} is neither a plain file nor a directory`);
      }
    }
  };
  walk(sourceDir, targetDir);
  return { entries, bytes };
}

// Screenshots get their own pre-flight: the gate wants 3 or 4 renders, the
// first by name acting as the cover, each within the size cap. Catching a
// miscount here keeps the failure message in our own words.
function checkScreenshots(shotsDir: string): string[] {
  if (!existsSync(shotsDir)) fail("screenshots/ folder is missing");
  const names = readdirSync(shotsDir)
    .filter((name) => !name.startsWith("."))
    .sort();
  if (names.length < 3 || names.length > LIMITS.screenshotCount) {
    fail(`screenshots/ holds ${names.length} images, the gate wants 3 or 4`);
  }
  for (const name of names) {
    const stat = lstatSync(join(shotsDir, name));
    if (!stat.isFile()) fail(`screenshots/${name} is not a plain file`);
    if (stat.size > LIMITS.screenshotBytes) {
      fail(`screenshots/${name} is ${stat.size} bytes, over the ${LIMITS.screenshotBytes} cap`);
    }
  }
  return names;
}

function main(): void {
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) fail("game/index.html is missing");

  const shotNames = checkScreenshots(shotsDir);

  // Build the dossier from the source folders before copying anything: if
  // the library rejects the parcel, /output stays untouched.
  const dossier = buildDossier(repoRoot, {
    text_max_bytes: LIMITS.dossierTextBytes,
    screenshots: { max: LIMITS.screenshotCount, max_bytes: LIMITS.screenshotBytes },
    game_max_files: LIMITS.gameEntries,
    game_max_bytes: LIMITS.gameBytes,
    game_path_max_bytes: LIMITS.gamePathBytes,
  });
  if (dossier.length > LIMITS.dossierTextBytes) {
    fail(`dossier.json would be ${dossier.length} bytes, over the 1.5 MiB cap`);
  }

  mkdirSync(outputRoot, { recursive: true });
  const game = mirrorFolder(gameDir, join(outputRoot, "game"));
  const shots = mirrorFolder(shotsDir, join(outputRoot, "screenshots"));
  writeFileSync(join(outputRoot, "dossier.json"), dossier);

  // Read the parcel back before declaring success: a truncated write or a
  // missing entry page must surface here, not in the gate's verdict.
  const sealed = lstatSync(join(outputRoot, "dossier.json"));
  if (sealed.size !== dossier.length) {
    fail(`dossier.json on disk is ${sealed.size} bytes, expected ${dossier.length}`);
  }
  if (!existsSync(join(outputRoot, "game", "index.html"))) {
    fail("copied game/ has no index.html in the output parcel");
  }

  console.log(
    `Tidebound Reliquary handed in: game ${game.entries} entries/${game.bytes} bytes, ` +
      `screenshots ${shotNames.length} (${shots.bytes} bytes, cover ${shotNames[0]}), ` +
      `dossier.json ${dossier.length} bytes -> ${outputRoot}`,
  );
}

main();

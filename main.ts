// Donut Duel: Recipes Go Head to Head (make.fun).
//
// This program writes one donut recipe to entry.txt in the output
// directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when set (locally:
// mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The recipe is a plain string literal below: no network, no files read,
// nothing outside this repository. Before writing, the program refuses to
// run if the recipe would fail the gate (empty, whitespace only, or over
// 1000 characters).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The idea: a brown-butter vanilla donut a beginner can actually cook
// tonight. Brioche-style dough (400 g flour, 180 ml milk, 2 eggs, 60 g
// butter, 7 g yeast) proves twice for a light crumb, fries at a steady
// 175°C, and gets a brown-butter glaze made from the same butter, so the
// topping tastes like the donut instead of sitting on top of it. Every
// amount is exact, every step carries a time and a temperature, and the
// only judgement call a first timer has to make is "deep golden".
const RECIPE = `Brown-Butter Vanilla Donuts (makes 12)

Dough: 400 g bread flour, 60 g sugar, 7 g instant yeast, 8 g fine salt, 180 ml whole milk, 2 eggs (100 g), 60 g soft unsalted butter, 5 ml vanilla extract.
Glaze: 120 g icing sugar, 30 g brown butter, 30 ml milk, 2 ml vanilla extract, 1 g salt.

1. Warm milk to 40°C. Mix flour, sugar, yeast and salt. Add milk, eggs and vanilla; knead 8 minutes until smooth.
2. Add butter in pieces; knead 5 minutes until soft and elastic. Cover and prove 60 minutes at 26°C until doubled.
3. Roll dough 1.5 cm thick. Cut 8 cm rings with a 3 cm hole. Prove 30 minutes until puffy.
4. Heat oil to 175°C. Fry 90 seconds per side until deep golden. Drain 2 minutes on paper.
5. Melt butter until nutty brown, 3 minutes; cool 2 minutes. Whisk with icing sugar, milk, vanilla and salt until smooth. Dip warm donuts once; set 10 minutes.

Tip: fry 3 at a time so the oil stays at 175°C; eat warm, or keep 1 day in an airtight tin.`;

const MAX_CHARS = 1000;

// The bounty requires a glaze: refuse a recipe that forgets it, the same
// way as an empty or over-long one.
if (!/glaze/i.test(RECIPE)) {
    process.stderr.write(
        'donut-duel: the recipe must include a glaze\n',
    );
    process.exit(1);
}

if (RECIPE.trim().length === 0 || RECIPE.length > MAX_CHARS) {
    process.stderr.write(
        'donut-duel: the recipe is ' + RECIPE.length + ' characters, the gate allows 1 to ' + MAX_CHARS + '\n',
    );
    process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, 'entry.txt');
writeFileSync(entryPath, RECIPE, 'utf8');
// Read the file back and confirm what landed on disk is byte-for-byte the
// recipe above: a partial write or a stray newline would hand the judge a
// different text, so refuse to report success unless it matches exactly.
const written = readFileSync(entryPath, 'utf8');
if (written !== RECIPE) {
    process.stderr.write(
        'donut-duel: read-back mismatch: entry.txt does not match the recipe\n',
    );
    process.exit(1);
}
process.stdout.write(
    'donut-duel: wrote ' + RECIPE.length + ' characters to ' + entryPath + '\n',
);

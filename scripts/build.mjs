/**
 * @file
 * Build script for soe_theme.
 *
 *   npm run build             CSS + JS
 *   npm run build:css         CSS only
 *   npm run build:js          JS only
 *   npm run watch             rebuild on change
 *
 * CSS: Dart Sass compiles
 *   - src/scss/<name>.scss            -> dist/css/<name>.css   (global libraries)
 *   - components/<c>/<c>.scss         -> components/<c>/<c>.css (SDC styles)
 * and autoprefixer runs on the result. Partials (files starting with "_") are
 * never compiled on their own.
 *
 * JS: esbuild bundles
 *   - src/js/<name>.js                -> dist/js/<name>.js
 *   - components/<c>/src/<c>.js       -> components/<c>/<c>.js
 *
 * Decanter is resolved from node_modules at build time only. The compiled
 * files are committed and Drupal reads them directly.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as sass from 'sass';
import postcss from 'postcss';
import autoprefixer from 'autoprefixer';
import * as esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nodeModules = path.join(root, 'node_modules');
const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1];
const watch = args.includes('--watch');

// Decanter (and bourbon inside it) still uses webpack-style "~package" imports.
const tildeImporter = {
  findFileUrl(url) {
    if (!url.startsWith('~')) return null;
    return new URL(url.slice(1), pathToFileURL(nodeModules + '/'));
  },
};

// Decanter is written for the legacy @import API; keep its noise out of the log.
const silenceDeprecations = [
  'import', 'global-builtin', 'color-functions', 'slash-div',
];

/**
 * Collect [source, destination] pairs for every stylesheet entry point.
 */
function cssEntries() {
  const entries = [];
  const globalDir = path.join(root, 'src/scss');
  for (const file of fs.readdirSync(globalDir)) {
    if (file.endsWith('.scss') && !file.startsWith('_')) {
      entries.push([path.join(globalDir, file), path.join(root, 'dist/css', file.replace(/\.scss$/, '.css'))]);
    }
  }
  for (const component of componentDirs()) {
    const name = path.basename(component);
    const src = path.join(component, `${name}.scss`);
    if (fs.existsSync(src)) {
      entries.push([src, path.join(component, `${name}.css`)]);
    }
  }
  return entries;
}

/**
 * Collect esbuild entry points as { outPath: sourcePath }.
 */
function jsEntries() {
  const entries = {};
  const globalDir = path.join(root, 'src/js');
  for (const file of fs.readdirSync(globalDir)) {
    // Only top-level "name.js" files are entry points; modules live in subfolders.
    if (/^[a-z0-9-]+\.js$/.test(file) && fs.statSync(path.join(globalDir, file)).isFile()) {
      entries[path.join('dist/js', file.replace(/\.js$/, ''))] = path.join(globalDir, file);
    }
  }
  for (const component of componentDirs()) {
    const name = path.basename(component);
    const src = path.join(component, 'src', `${name}.js`);
    if (fs.existsSync(src)) {
      entries[path.relative(root, path.join(component, name))] = src;
    }
  }
  return entries;
}

function componentDirs() {
  const dir = path.join(root, 'components');
  return fs.readdirSync(dir)
    .map((d) => path.join(dir, d))
    .filter((d) => fs.statSync(d).isDirectory());
}

/**
 * Copy any Decanter image a stylesheet references into assets/decanter/.
 *
 * Decanter's SCSS points at its own images through $su-image-path. Copying just
 * the ones in use keeps the theme free of node_modules at runtime.
 */
function copyDecanterImages(css) {
  const source = path.join(nodeModules, 'decanter/core/src/img');
  const target = path.join(root, 'assets/decanter');
  for (const [, file] of css.matchAll(/assets\/decanter\/([\w.@-]+)/g)) {
    const from = path.join(source, file);
    const to = path.join(target, file);
    if (!fs.existsSync(to) && fs.existsSync(from)) {
      fs.mkdirSync(target, { recursive: true });
      fs.copyFileSync(from, to);
      console.log(`  img  assets/decanter/${file}`);
    }
  }
}

async function buildCss() {
  const prefixer = postcss([autoprefixer({ grid: true })]);
  let failed = 0;
  for (const [src, dest] of cssEntries()) {
    try {
      const result = sass.compile(src, {
        loadPaths: [nodeModules, path.join(root, 'src/scss')],
        importers: [tildeImporter],
        style: 'expanded',
        quietDeps: true,
        silenceDeprecations,
        logger: {
          // Decanter's own @warn calls (modular-spacing etc.) are not actionable here.
          warn(message, options) {
            if (options.deprecation || /deprecated|will be removed in Decanter/i.test(message)) return;
            console.warn(`  WARN ${message}`);
          },
        },
      });
      const prefixed = await prefixer.process(result.css, { from: src, to: dest });
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, prefixed.css + '\n');
      copyDecanterImages(prefixed.css);
      console.log(`  css  ${path.relative(root, dest)}`);
    }
    catch (e) {
      failed++;
      console.error(`  ERR  ${path.relative(root, src)}\n${e.message}`);
    }
  }
  if (failed && !watch) process.exitCode = 1;
}

function esbuildOptions() {
  return {
    absWorkingDir: root,
    entryPoints: jsEntries(),
    outdir: root,
    bundle: true,
    format: 'iife',
    target: ['es2018'],
    logLevel: 'warning',
    legalComments: 'none',
  };
}

async function buildJs() {
  await esbuild.build(esbuildOptions());
  for (const out of Object.keys(jsEntries())) console.log(`  js   ${out}.js`);
}

if (!only || only === 'css') await buildCss();
if (!only || only === 'js') await buildJs();

if (watch) {
  console.log('Watching for changes…');
  let timer;
  const rebuildCss = () => { clearTimeout(timer); timer = setTimeout(buildCss, 150); };
  for (const dir of ['src/scss', 'components']) {
    fs.watch(path.join(root, dir), { recursive: true }, (event, file) => {
      if (file && file.endsWith('.scss')) rebuildCss();
    });
  }
  const ctx = await esbuild.context(esbuildOptions());
  await ctx.watch();
}

# SOE Theme

Standalone Drupal theme for Stanford School of Engineering sites. It looks the
same as `soe_basic`, but it is a complete theme. Its base theme is core's
`stable9`, it has no `stanford_basic` base theme, and it does not need
Decanter at runtime.

- Machine name: `soe_theme`
- Drupal: `^10.3 || ^11` (single directory components are in core)
- Targets `stanford_profile_helper` **10.x** (jumpstart_ui as ui_patterns 1.x
  patterns), which is what `soe_profile` 12.x requires.

## What changed from soe_basic + stanford_basic

| | soe_basic | soe_theme |
|---|---|---|
| Base theme | `stanford_basic` → `stable9` | `stable9` |
| Templates | Split across both themes, plus `@decanter/...` and `@basic/...` includes | All in this theme; Decanter markup is inlined into components |
| Header, nav, footers, hero, stat card | Global CSS, Decanter Twig | Single directory components with their own CSS/JS |
| Build | webpack + node-sass (two builds) | Dart Sass + esbuild, one `npm run build` |
| Decanter | npm dependency of both themes | Build-time devDependency only |

Compiled CSS was checked declaration by declaration against a compile of the
current `stanford_basic` + `soe_basic` sources. The rules are the same. The
only differences are the renamed selectors listed under
[Migrating a site](#migrating-a-site-from-soe_basic).

## Layout

```
soe_theme/
├── soe_theme.info.yml          base theme: stable9
├── soe_theme.libraries.yml     global library + page-specific libraries
├── soe_theme.theme             merged stanford_basic + soe_basic preprocess
├── theme-settings.php          lockup, brand bar, dropdowns, Stanford Medicine logo
├── soe_theme.layouts.yml       "SOE Full Width Header" section
├── soe_theme.react_behaviors.yml  page title banner gradients
├── components/                 single directory components (see below)
├── templates/                  Drupal templates; most render a component
│   └── patterns/               overrides of jumpstart_ui patterns → components
├── src/scss/                   global SCSS (entry points at the top level)
│   ├── _init.scss              shared variables/mixins, emits no CSS
│   └── soe/                    SOE brand layer
├── src/js/                     global JS entry + shared modules (lib/)
├── dist/                       compiled global CSS/JS (committed)
├── assets/                     fonts, images, Decanter images in use
├── algolia-search/             Algolia results island (prebuilt)
└── decoupled-menu/             React main menu island (prebuilt)
```

## Single directory components

| Component | Rendered by | Has CSS | Has JS |
|---|---|---|---|
| `masthead` | `page.html.twig`, `page--user--login.html.twig` | ✓ | sticky editor tabs |
| `brand_bar` | `masthead`, `pattern-brandbar` | ✓ | |
| `lockup` | branding block, `local_footer`, `pattern-lockup` | ✓ | |
| `site_search` | search blocks | ✓ | |
| `main_nav` | `menu--main.html.twig` | ✓ | multi-menu |
| `secondary_nav` | `menu--secondary-nav`, `book-tree--secondary-nav` | ✓ | |
| `logo` | `global_footer`, `pattern-logo` | ✓ | |
| `global_footer` | `page.html.twig`, `pattern-globalfooter` | ✓ | |
| `local_footer` | `pattern-localfooter` | ✓ | |
| `hero` | `pattern-hero` (banner, page title banner) | ✓ | |
| `stat_card` | `pattern-stat-card` | ✓ | |
| `alert` | status messages, unpublished notice, Rabbit Hole | global | global |

Each component folder holds `<name>.component.yml`, `<name>.twig`,
`<name>.scss` (the entry point that imports Decanter's partial and the theme
overrides, `_<name>.basic.scss` / `_<name>.soe.scss`), and the compiled
`<name>.css`. JavaScript sources are in `src/<name>.js` and compile to
`<name>.js`.

**CSS order.** Drupal loads SDC CSS before all theme-library CSS. Each
component's `libraryOverrides` puts its stylesheet in the `theme` category, so
it still loads after jumpstart_ui's module CSS, as stanford_basic's did. Only
rules that sat early in the old cascade (Decanter and stanford_basic
component styles) moved into components. SOE theme-layer rules stay global in
`dist/css/theme.css`, so they still win.

**Kept global on purpose.**

- Alert CSS and dismiss JS: `.su-alert` markup also comes from
  stanford_notifications, simple blocks and WYSIWYG content.
- Skip-link CSS: the secondary nav and filter menus print skip links too.
- Super footer and page title banner gradients: they are Display Suite
  layouts keyed on block and entity classes, not theme templates.

**Pattern overrides.** `templates/patterns/` replaces the templates of
jumpstart_ui's brandbar, globalfooter, logo, lockup, localfooter, hero and
stat_card patterns with the matching component, so the component's CSS loads
wherever the pattern is used. The pattern libraries (module CSS) still attach
as before. When SOE moves to `stanford_profile_helper` 11.x (jumpstart_ui as
SDCs), these templates stop being used. At that point, add
`replaces: 'jumpstart_ui:<name>'` to the matching component instead.

## Image banner variants

Banner paragraphs have a **Banner shape** option (`banner_variant_info` in
`soe_theme.react_behaviors.yml`). Each shape keeps the image at one aspect
ratio on every breakpoint.

| Option | Class | Ratio | Responsive image style |
|---|---|---|---|
| Default | none | current behavior | display's `stanford_hero_block_wide` |
| Fixed | `soe-banner--fixed` | 3:1 (1920×640) | `soe_banner_fixed`, cropped |
| Tall | `soe-banner--tall` | 16:9 (1920×1080) | `soe_banner_tall`, cropped |
| Whole, text left / right | `soe-banner--whole-left` / `-right` (plus `soe-banner--whole`) | 16:9 banner | `soe_banner_whole`, scaled to fit 1920×1080, not cropped |

- No new display mode: `soe_theme_preprocess_ds_entity_view()` swaps the
  responsive image style for each paragraph, but only once that style exists
  in config.
- Fixed and Tall: below the overlay breakpoint (lg for Fixed, md for Tall),
  the card moves under the image. From that breakpoint up, it sits over the
  image.
- Whole: from md up, the uncropped image takes the banner's height (up to
  66% of its width) and a solid panel (`$soe-banner-whole-panel`, SOE black)
  fills the rest, holding the text. The theme sets
  `--soe-banner-image-ratio` from the image's dimensions so the panel starts
  where the image ends. Below md, the image shows at its own ratio with the
  panel underneath.
- Styles live in `components/hero/_hero.variants.scss`.

## Build

```
nvm use          # Node 22
npm install
npm run build    # CSS + JS
npm run watch    # rebuild on change
npm run build:css / build:js
```

`scripts/build.mjs` compiles:

- `src/scss/<name>.scss` → `dist/css/<name>.css`
- `components/<c>/<c>.scss` → `components/<c>/<c>.css`
- `src/js/global.js` → `dist/js/global.js`
- `components/<c>/src/<c>.js` → `components/<c>/<c>.js`

It also copies any Decanter image a stylesheet references into
`assets/decanter/`. Commit the compiled files; Drupal reads them directly.

The `algolia-search/` and `decoupled-menu/` islands are separate React
projects with their own `package.json`. Their `dist/` is committed, and they
only need rebuilding when you change them.

## Migrating a site from soe_basic

1. Add the theme to the codebase and run `drush theme:enable soe_theme`. The
   block placements in `config/optional/` (`soe_theme_*`, mirroring
   `soe_basic_*`) install with it.
2. Copy theme settings. Lockup and brand bar values were in
   `soe_basic.settings`; `nav_dropdown_enabled` was read from
   **`stanford_basic.settings`** and now lives in `soe_theme.settings`
   (default `true`, matching SOE).
3. Run `drush config:set system.theme default soe_theme`, then `drush cr`.
4. In `soe_profile` config:
   - `config_ignore.settings`: add `'~block.block.soe_theme_*'`.
   - `printable.settings` `css_include`: point it at
     `.../soe_theme/dist/css/print.css`.
   - `system.theme` / `core.extension`: switch to `soe_theme` and drop
     `soe_basic` and `stanford_basic` when ready.

The layout ID `soe_basic_full_width_header` keeps its old name, so event and
event series Layout Builder config keeps working.

### Intentional differences

- Block-ID-based selectors were renamed with the theme:
  `.block-soe-basic-config-pages-stanford-super-footer` →
  `.block-soe-theme-…`, `#block-stanford-basic-local-tasks` →
  `#block-soe-theme-local-tasks`, `.stanford-basic--outline` →
  `.soe-theme--outline`. On soe_basic, the sticky editor tabs and content
  outline never ran because they looked for a `stanford_basic` block ID.
  They now run for logged-in editors. Anonymous visitors see no change.
- `drupalSettings.stanford_basic.*` is now `drupalSettings.soe_theme.*`. The
  multi-menu JS and the decoupled menu island (source and dist) were updated
  to match.
- Status messages: each message type now gets its own icon. stanford_basic
  reused the first type's icon for every type on the page.
- Dropped: IE polyfills, Decanter's unused `.su-main-nav` JS, CKEditor 4
  stylesheet, and the `core/modernizr` dependency (removed in Drupal 11).
- Dart Sass rejects `modular-typography(1.3)`, which node-sass rounded up. It
  is now `modular-typography(2)`, the same 1.5625em.

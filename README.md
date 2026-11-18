# immald-website

Website for the **IMMALD** trial — Infection Mitigation Measures in Advanced Alcohol-Associated Liver Disease (NIAAA).
Layout and structure follow the AlcHepNet website: static HTML + Bootstrap 4 + jQuery, with the shared
`navbar.html`, `footer.html`, and `search-modal.html` loaded into every page by `include.js`.

## Preview locally

The shared includes are fetched with AJAX, so pages must be served over HTTP (opening files directly won't work):

```bash
python3 -m http.server 8000 -d src
# open http://localhost:8000/
```

## Layout

```
src/
├── index.html                 Home (carousel, about, trial summary, institutions)
├── Organization/              Consortium structure, clinical centers, DCC
├── Trial/                     Overview, background, design, IMM, eligibility, aims & endpoints
├── Conduct/                   Enrollment & consent, schedule of events, follow-up, data quality & safety
├── Timeline/  Publications/
├── navbar.html  footer.html  search-modal.html
├── include.js                 Loads shared includes; subfolder pages set <body data-root="../">
├── theme-switcher.js          "Color theme" picker (top-right of header)
├── main.css                   AlcHepNet styles + theme presets ([data-theme] CSS variables)
└── images/                    logo.svg, favicon.svg, figures/ (from protocol & summary slides), orgs/
```

## Color themes

Eight presets are defined at the top of `src/main.css` (`blue` default, `navy`, `nci`, `ocean`, `slate`, `lavender`, `dusk`, `coral`).
The picker stores the choice in `localStorage` (`immald-theme`). A "Custom colors (test)" section at the bottom of the picker has two hue sliders
(Major: navbar, titles, buttons, links; Minor: accent) stored as `immald-theme-major` / `immald-theme-minor`;
remove it from `theme-switcher.js` once a theme is final. Once a theme is chosen, set it as the `:root`
default in `main.css` and remove the switcher if no longer needed.

## Search

After editing page content, rebuild the search index:

```bash
python3 build_search_index.py
```

## Source materials

Content is summarized from the IMMALD Study Protocol (v1.0, dated 9.30.2026, file `10.5.26`) and the IMMALD summary
slides (10.24.2026). Where the two sources disagree, the site follows the protocol.

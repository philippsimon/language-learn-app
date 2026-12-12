# UI and application framework

- Status: Accepted
- Date: 2026-12-12
- Related requirements: REQ-008
- Approval evidence: The owner asked the implementer to "select by yourself the
  best option" between e.g. MUI and Vue.js or React (project thread, 2026-12-12).
- Supersedes / superseded by: None

## Context

A small static single-page app: four screens (study, words, progress,
settings), one shared state persisted to localStorage, no routing or server.
Needed components: cards, buttons, chips, selects, dialogs, a searchable data
table and a number input. It should look good on phones and desktops.

## Options

1. **Vue 3 + Vuetify (chosen).** Vuetify is a complete Material Design library
   for Vue with a data table, number input, chip groups, dialogs, themes and
   responsive helpers built in. Vue's `reactive()` state plus one deep `watch`
   is enough to persist everything, with no state library. Single-file
   components keep template, logic and styles together; `vue-tsc` type-checks
   templates. `vite-plugin-vuetify` imports only the components in use.
2. **React + MUI.** Equally capable, larger ecosystem. Needs more code for the
   same result here: state persistence via context/hooks or a store library,
   and the MUI data grid with search/filter is a separate package. No feature
   of this app needs React's ecosystem.
3. **Plain TypeScript, no framework.** Smallest bundle, but every component
   (dialogs, table, accessible chips) would be hand-written.

## Decision and rationale

Vue 3 (Composition API, `<script setup>`, TypeScript) with Vuetify 4 and the
`@mdi/js` SVG icons, built with Vite and tested with Vitest. It covers all
needed components out of the box with the least app code, and the reactive
state model maps directly onto "save every change to localStorage".

## Consequences

- Bundle is about 190 kB gzipped JS + 50 kB CSS, acceptable for a study app.
- TypeScript is pinned to 6.x because `vue-tsc` needs the TypeScript JS API,
  which the native TypeScript 7 compiler does not ship.
- Vuetify 4 uses Material 3 typography classes (`text-headline-large`,
  `text-body-medium`, ...), not the v3 names (`text-h4`, `text-body-1`).

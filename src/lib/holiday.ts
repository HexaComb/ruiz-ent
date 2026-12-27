// Seasonal Christmas skin. This is the only switch: set it to false and the
// site builds byte-for-byte as it does outside the holidays (no class, markup,
// styles or font request). Everything it controls lives in
// src/components/holiday/, src/styles/holiday*.css and the HOLIDAY_THEME
// blocks in the components that import this file.
//
// Header and Footer render on every page. Adding any import to them changes
// how Astro orders page styles even with the flag off, so Layout passes the
// flag (and Footer's snowdrift path) to them as props and their markup is inlined.
export const HOLIDAY_THEME = false;

export const snowdriftPath =
  'M0 24V14C40 6 90 4 140 10S240 18 300 12 420 2 500 8 620 18 700 12 830 3 920 9 1040 17 1120 11 1250 3 1330 8 1410 14 1440 12V24Z';

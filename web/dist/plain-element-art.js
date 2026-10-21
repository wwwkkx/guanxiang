/* Decorative five-element sculptures. Fixed, local SVG templates only. */
(function (root) {
  'use strict';

  const art = Object.freeze({
    木: `<svg class="gx-element-art gx-element-art--wood" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-plain-art-wood-leaf" x1="25" y1="16" x2="66" y2="66" gradientUnits="userSpaceOnUse"><stop stop-color="#bad8ba"/><stop offset=".46" stop-color="#7cae91"/><stop offset="1" stop-color="#4f8375"/></linearGradient>
        <linearGradient id="gx-plain-art-wood-trunk" x1="39" y1="49" x2="54" y2="81" gradientUnits="userSpaceOnUse"><stop stop-color="#b6a17e"/><stop offset="1" stop-color="#78654f"/></linearGradient>
        <linearGradient id="gx-plain-art-wood-light" x1="27" y1="18" x2="54" y2="55" gradientUnits="userSpaceOnUse"><stop stop-color="#f1f1d5" stop-opacity=".76"/><stop offset="1" stop-color="#b8d6bc" stop-opacity="0"/></linearGradient>
      </defs>
      <ellipse cx="48" cy="83" rx="24" ry="5" fill="#556b60" opacity=".11"/>
      <path d="M45 50h7l2 28-6 4-7-4z" fill="url(#gx-plain-art-wood-trunk)"/>
      <path d="m48 54 1 27 5-3-2-28z" fill="#5d6654" opacity=".25"/>
      <path d="M48 13c-9 6-12 11-13 18-10 0-18 8-18 18 0 11 11 17 21 15 4 7 17 8 22 1 12 1 20-6 19-17 0-10-8-18-18-18-1-8-5-14-13-17Z" fill="url(#gx-plain-art-wood-leaf)" stroke="#5b8a78" stroke-opacity=".38" stroke-width="1"/>
      <path d="M48 13c-9 6-12 11-13 18-10 0-18 8-18 18 0 5 2 9 6 12l25-15z" fill="url(#gx-plain-art-wood-light)"/>
      <path d="m48 24 1 36m-1-13L31 38m18 16 17-13" fill="none" stroke="#e1e9ca" stroke-opacity=".58" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.3"/>
      <path d="M40 30c1-4 4-8 7-10M24 46c1-4 4-7 8-8" fill="none" stroke="#f3f3dc" stroke-opacity=".66" stroke-linecap="round" stroke-width="1.6"/>
      <path d="M60 65c12 1 20-6 19-17" fill="none" stroke="#91b5ac" stroke-opacity=".75" stroke-linecap="round" stroke-width="1"/>
    </svg>`,
    火: `<svg class="gx-element-art gx-element-art--fire" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-plain-art-fire-body" x1="34" y1="19" x2="65" y2="80" gradientUnits="userSpaceOnUse"><stop stop-color="#f1c2a6"/><stop offset=".47" stop-color="#d78d7c"/><stop offset="1" stop-color="#ae655d"/></linearGradient>
        <linearGradient id="gx-plain-art-fire-heart" x1="39" y1="45" x2="53" y2="81" gradientUnits="userSpaceOnUse"><stop stop-color="#f7dfb8"/><stop offset="1" stop-color="#eab286"/></linearGradient>
        <linearGradient id="gx-plain-art-fire-edge" x1="31" y1="30" x2="62" y2="78" gradientUnits="userSpaceOnUse"><stop stop-color="#f6e0c7" stop-opacity=".8"/><stop offset="1" stop-color="#e5a7a2" stop-opacity="0"/></linearGradient>
      </defs>
      <ellipse cx="48" cy="84" rx="23" ry="4" fill="#925e55" opacity=".1"/>
      <path d="M48 12c5 14-9 21-5 34 6-2 10-8 12-15 5 5 8 12 10 19 4-2 6-5 7-9 6 8 8 17 4 26-5 11-14 16-27 16-17 0-29-11-28-25 1-11 10-21 12-31 1 8 4 12 7 14-3-13 7-20 8-29Z" fill="url(#gx-plain-art-fire-body)" stroke="#b97869" stroke-opacity=".34" stroke-linejoin="round" stroke-width="1"/>
      <path d="M48 12c1 12-8 21-8 29-3-2-6-6-7-14-2 10-11 20-12 31 0 8 3 14 9 19 1-18 12-21 13-31-4-13 10-20 5-34Z" fill="url(#gx-plain-art-fire-edge)"/>
      <path d="M49 44c2 10-6 14-5 21 4-1 6-4 8-8 6 6 10 12 7 18-2 5-6 8-12 8-7 0-13-5-13-12 0-10 11-16 15-27Z" fill="url(#gx-plain-art-fire-heart)"/>
      <path d="M48 19c-1 10-8 16-6 25M28 56c1-5 5-10 6-14" fill="none" stroke="#f7dcc4" stroke-opacity=".76" stroke-linecap="round" stroke-width="1.5"/>
      <path d="M62 77c5-3 8-7 9-13" fill="none" stroke="#eeb8b6" stroke-opacity=".72" stroke-linecap="round" stroke-width="1.1"/>
    </svg>`,
    土: `<svg class="gx-element-art gx-element-art--earth" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-plain-art-earth-stone" x1="28" y1="26" x2="67" y2="81" gradientUnits="userSpaceOnUse"><stop stop-color="#d8c6ac"/><stop offset=".45" stop-color="#b39a7d"/><stop offset="1" stop-color="#8d745d"/></linearGradient>
        <linearGradient id="gx-plain-art-earth-front" x1="19" y1="53" x2="67" y2="88" gradientUnits="userSpaceOnUse"><stop stop-color="#d4b18b"/><stop offset="1" stop-color="#9c765d"/></linearGradient>
        <linearGradient id="gx-plain-art-earth-top" x1="28" y1="28" x2="51" y2="57" gradientUnits="userSpaceOnUse"><stop stop-color="#f0e2c8"/><stop offset="1" stop-color="#c1a88b"/></linearGradient>
      </defs>
      <ellipse cx="48" cy="83" rx="33" ry="5" fill="#78654f" opacity=".12"/>
      <path d="m49 20 15 13 5 17 15 17-7 13-31 4-29-9 4-20 15-16 3-13Z" fill="url(#gx-plain-art-earth-stone)" stroke="#9b8268" stroke-opacity=".4" stroke-linejoin="round" stroke-width="1"/>
      <path d="m49 20 15 13-13 13-15-7 3-13Z" fill="url(#gx-plain-art-earth-top)"/>
      <path d="m51 46 13-13 5 17 15 17-28-1Z" fill="#947c66" opacity=".5"/>
      <path d="m36 39 15 7 5 20-35-11Z" fill="#d2b99a" opacity=".56"/>
      <path d="m21 55 35 11 28 1-7 13-31 4-29-9Z" fill="url(#gx-plain-art-earth-front)"/>
      <path d="m20 64 26 9 32-4m-60 4 28 7 31-5" fill="none" stroke="#e9d3b1" stroke-opacity=".56" stroke-linejoin="round" stroke-width="1.3"/>
      <path d="m40 29 8-4 9 8m-25 15-6 7" fill="none" stroke="#f1e4cd" stroke-opacity=".8" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/>
      <path d="m56 66-5-20-15-7" fill="none" stroke="#f3e2c7" stroke-opacity=".42" stroke-linejoin="round" stroke-width="1"/>
    </svg>`,
    金: `<svg class="gx-element-art gx-element-art--metal" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-plain-art-metal-crystal" x1="26" y1="19" x2="69" y2="81" gradientUnits="userSpaceOnUse"><stop stop-color="#f4e6be"/><stop offset=".4" stop-color="#d6bc85"/><stop offset="1" stop-color="#a38754"/></linearGradient>
        <linearGradient id="gx-plain-art-metal-face" x1="34" y1="21" x2="55" y2="71" gradientUnits="userSpaceOnUse"><stop stop-color="#fff4d7"/><stop offset="1" stop-color="#e2cd9f"/></linearGradient>
        <linearGradient id="gx-plain-art-metal-edge" x1="53" y1="31" x2="66" y2="76" gradientUnits="userSpaceOnUse"><stop stop-color="#d2bc91"/><stop offset="1" stop-color="#9c845f"/></linearGradient>
      </defs>
      <ellipse cx="48" cy="84" rx="27" ry="4" fill="#9c855d" opacity=".12"/>
      <path d="m48 12 23 22 5 30-28 20-28-20 5-30Z" fill="url(#gx-plain-art-metal-crystal)" stroke="#b49b6a" stroke-opacity=".48" stroke-linejoin="round" stroke-width="1"/>
      <path d="m48 12 8 27-8 45-16-29 3-27Z" fill="url(#gx-plain-art-metal-face)"/>
      <path d="m48 12 23 22-15 5Z" fill="#efe0b8"/>
      <path d="m56 39 15-5 5 30-28 20Z" fill="url(#gx-plain-art-metal-edge)"/>
      <path d="m20 64 12-9 16 29Z" fill="#b39561" opacity=".7"/>
      <path d="m25 34 10-6-3 27-12 9Z" fill="#eddab0" opacity=".74"/>
      <path d="m35 28 13-16 8 27-24 16 16 29m8-45 20 25" fill="none" stroke="#fff0cc" stroke-opacity=".6" stroke-linejoin="round" stroke-width="1"/>
      <path d="m28 35 8-5 9-12" fill="none" stroke="#fff7e2" stroke-opacity=".87" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/>
      <path d="m69 40 3 22-10 8" fill="none" stroke="#d6c5a4" stroke-opacity=".68" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.1"/>
    </svg>`,
    水: `<svg class="gx-element-art gx-element-art--water" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-plain-art-water-drop" x1="30" y1="25" x2="67" y2="78" gradientUnits="userSpaceOnUse"><stop stop-color="#c1dce0"/><stop offset=".44" stop-color="#8bb3c5"/><stop offset="1" stop-color="#5f89a5"/></linearGradient>
        <linearGradient id="gx-plain-art-water-light" x1="36" y1="23" x2="49" y2="77" gradientUnits="userSpaceOnUse"><stop stop-color="#e4eff0" stop-opacity=".94"/><stop offset="1" stop-color="#b1d0d7" stop-opacity=".06"/></linearGradient>
        <linearGradient id="gx-plain-art-water-ripple" x1="17" y1="79" x2="79" y2="85" gradientUnits="userSpaceOnUse"><stop stop-color="#80a4b2" stop-opacity=".12"/><stop offset=".5" stop-color="#7ba5ba" stop-opacity=".55"/><stop offset="1" stop-color="#80a4b2" stop-opacity=".12"/></linearGradient>
      </defs>
      <ellipse cx="48" cy="82" rx="31" ry="5.5" fill="none" stroke="url(#gx-plain-art-water-ripple)" stroke-width="1.2"/>
      <ellipse cx="48" cy="81" rx="20" ry="3" fill="#6e98aa" opacity=".13"/>
      <path d="M48 12C42 26 23 42 23 58a25 25 0 0 0 50 0c0-16-19-32-25-46Z" fill="url(#gx-plain-art-water-drop)" stroke="#769dac" stroke-opacity=".44" stroke-linejoin="round" stroke-width="1"/>
      <path d="M48 12C42 26 23 42 23 58c0 11 7 20 17 24-9-14-9-28 1-44 5-9 7-17 7-26Z" fill="url(#gx-plain-art-water-light)"/>
      <path d="M48 12c3 18 4 26 15 38 6 8 5 20-1 28 7-4 11-12 11-20 0-16-19-32-25-46Z" fill="#7096b2" opacity=".24"/>
      <path d="M41 31c-5 7-12 16-12 25 0 4 1 7 2 9" fill="none" stroke="#edf5ef" stroke-opacity=".79" stroke-linecap="round" stroke-width="2"/>
      <path d="M64 65c-2 6-6 10-12 11" fill="none" stroke="#b6d5df" stroke-opacity=".8" stroke-linecap="round" stroke-width="1.3"/>
    </svg>`
  });

  root.GuanxiangElementArt = Object.freeze({
    version: 'GX-element-art-2026.10.16',
    markup(name) {
      return Object.prototype.hasOwnProperty.call(art, name) ? art[name] : '';
    }
  });
}(globalThis));

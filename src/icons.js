const paths = {
  clearSky:
    '<circle cx="9" cy="9" r="3.5"/><path d="M9 2v1.4M2 9h1.5m.7-4.8 1 1M14 4l-1 1M3.8 14l1-1M8 20a3 3 0 0 1 0-6 5 5 0 0 1 9.8-.6A3.3 3.3 0 0 1 19 20Z"/>',
  sprout: '<path d="M12 21v-8C5 14 3 10 3 6c6-.4 9 1.6 9 7 0-7 3-10 10-10 0 6-3 10-10 10M7 21h10"/>',
  peak: '<path d="M2 19 11 4l9 15ZM7 12l2 1.5 2-2 2 2 2-1.5M18 10l4 7"/>',
  home: '<path d="m2 10 9-7q1-1 2 0l9 7-2 0v9q0 2-2 2h-4v-7h-4v7H6q-2 0-2-2v-9z" stroke="none" fill="currentColor"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  image:
    '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-4.5-4.5-9 10"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m4 0h3m-8 3h2"/>',
  flag: '<path d="M5 21V4c5-5 10 5 16 0v11c-6 5-11-5-16 0"/>',
  external: '<path d="M6 18 18 6M6 6h12v12"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  club: '<path d="M4 21V8l8-5 8 5v13M8 21v-8h8v8M2 21h20M11 8h2"/>',
  send: '<path d="M3 10 22 2l-8 20-3-9-8-3Zm8 3L22 2"/>',
  sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.3 1.3m11.4 11.4L19 19M5 19l1.3-1.3M17.7 6.3 19 5"/>',
  moon: '<path d="M10 3A9.3 9.3 0 1 0 21 15 9 9 0 0 1 10 3Z"/>',
  rain: '<path d="M5 15a4 4 0 0 1 .3-8 6 6 0 0 1 11.7 1A4 4 0 0 1 19 15M10 13l-3 7m7-7-3 7m6-4-2 5"/>',
  snow: '<path d="M12 2v20M4 7l16 10M4 17 20 7M9 4l3 2 3-2M9 20l3-2 3 2M4 11l3-2-.2-3M17 18v-3l3-1M4 13l3 2v3M17 6v3l3 2"/>',
  fall: '<path d="M5 18C1 9 10 5 20 3c1 12-4 19-15 15Zm-2 3L15 9"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
  return: '<path d="m9 4-6 6 6 6m-6-6h11a6 6 0 0 1 6 6v3"/>',
  speaker: '<path d="M3 10v5h4l11 4V5L7 9H4q-1 0-1 1m4-1v6l2 5h3l-1-4m10-6v4"/>',
  pad: '<path d="M8 6h8q4 0 5 5l1 6q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-6q1-5 5-5Z"/><path d="M6 11h4M8 9v4m7-1h.1m2-2h.1"/>',
  mute: '<path d="M11 4 6 9H3v6h3l5 5zM16 10l5 5m-5 0 5-5"/>',
  sound: '<path d="M11 4 6 9H3v6h3l5 5zM15 9q3 3 0 6m3-9q6 6 0 12"/>',
  play: '<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
}
Object.assign(paths, {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
  group:
    '<circle cx="9" cy="8" r="4"/><path d="M2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 4a4 4 0 0 1 0 8m2 2a5 5 0 0 1 4 5v1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  right: '<path d="M3 12h18M14 5l7 7-7 7"/>',
  left: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  down: '<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M9 15.25h6"/>',
  pen: '<path d="m14 6 4 4m-1-7 4 4-13 13-5 1 1-5z"/>',
  pin: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  search: '<circle cx="10" cy="10" r="7.3"/><path d="m16 16 5 5"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 7 9 6 9-6"/>',
  chat: '<path d="M12 3a10 8.5 0 0 0-8.2 13.3L3 21l4.9-1.9A10 8.5 0 1 0 12 3Z"/><path d="M8 11.5h.2m3.8 0h.2m3.8 0h.2"/>',
  heart: '<path d="M12 21C2 14 1 10 3 6a5.6 5.6 0 0 1 9 .1A5.6 5.6 0 0 1 21 6c2 4 1 8-9 15Z"/>',
  eye: '<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  star: '<path d="m12 2 3 6.6 7 .9-5 5.2 1.2 7.1L12 18l-6.2 3.8L7 14.7 2 9.5l7-.9Z"/>',
  reward: '<path d="M7 3h10v5c0 10-10 10-10 0ZM7 5H3q0 8 6 8M17 5h4q0 8-6 8m-3 3v4m-5 1h10"/>',
  spark: '<path d="m10 4 2.4 6.7L19 13l-6.6 2.3L10 22l-2.4-6.7L1 13l6.6-2.3ZM19 2v6M16 5h6"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2.5 3h6.6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
  share: '<path d="M5 10H3v11h18V10h-2M12 15V2M7 7l5-5 5 5"/>',
  download: '<path d="M3 15v6h18v-6M12 2v13m-6-6 6 6 6-6"/>',
  film: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-4v12l-6-4Z"/>',
  history: '<path d="M3 11a9 9 0 1 1 1 6M3 5v6h6m3-5v6l4 2"/>',
  sliders:
    '<path d="M3 6h11m4 0h3m-18 6h3m4 0h11m-18 6h11m4 0h3"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  focus:
    '<circle cx="12" cy="12" r="3.5"/><path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/>',
  crop: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/>',
  crown: '<path d="m3 6 5 5 4-8 4 8 5-5-2 12H5Zm3 15h12"/>',
  dots: '<path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="3.6"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  filter: '<path d="M3 4h18l-7 9v6l-4 2v-8Z"/>',
  link: '<path d="m9 15 6-6m-4-3 2.2-2.2a5 5 0 0 1 7 7L18 13m-5 5-2.2 2.2a5 5 0 0 1-7-7L6 11"/>',
})
export const ic = (id, s = 18, w = 1.75) =>
  '<svg width="' +
  s +
  '" height="' +
  s +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
  w +
  '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[id] +
  '</svg>'

// Carabuff's own icon set: chunky, rounded, duotone (dark green outline, lime fill), drawn on a 24 x 24 grid.
// Same look on every phone (emoji differ by brand). Use <Icon name="coin" size={22} />; colours come from CSS
// (--ic-line, --ic-fill), so an icon can sit on light or dark surfaces.
const F = { fill: 'var(--ic-fill, #C8EDA0)', stroke: 'currentColor', strokeWidth: 1.9, strokeLinejoin: 'round', strokeLinecap: 'round' };
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
const D = { fill: 'currentColor' };

const ICONS = {
  sweat: <><path {...F} d="M12 3s-7 7.5-7 12a7 7 0 0 0 14 0c0-4.5-7-12-7-12Z" /><path {...S} d="M8.5 15a3.5 3.5 0 0 0 3.5 3.5" /></>,
  coin: <><circle {...F} cx="12" cy="12" r="9" /><circle {...S} cx="12" cy="12" r="5.5" /><path {...S} d="M12 9.5v5" /></>,
  flame: <path {...F} d="M12 3c3 3.5 6 6 6 10.5a6 6 0 0 1-12 0c0-2.5 1.2-4.3 2.8-5.4.2 2 1.2 3.2 2.4 3.6C10.4 9 11 6 12 3Z" />,
  calendar: <><rect {...F} x="3" y="5" width="18" height="16" rx="3.5" /><path {...S} d="M3 10h18M8 3v4M16 3v4" /><path {...S} d="m8.5 15 2.2 2.2 4.3-4.4" /></>,
  town: <><path {...F} d="M3 21v-9l5-4 5 4v9Z" /><path {...F} d="M13 21V9.5l4-3.5 4 3.5V21" /><path {...S} d="M2 21h20M7 21v-4h2v4" /></>,
  quests: <><rect {...F} x="5" y="3" width="14" height="18" rx="2.5" /><path {...S} d="m8 8 1.2 1.2L11.5 7M13.5 8.5H16M8 13l1.2 1.2 2.3-2.2M13.5 13.5H16M8.5 17.5h3" /></>,
  run: <><circle {...F} cx="15" cy="4.5" r="2" /><path {...S} d="M6.5 11.5 10 9l3.5 1 1.5 3.5 3 .5M10 9l-1.5 5 3.5 2.5-1 4.5M8.5 14 5 18.5" /></>,
  walk: <><circle {...F} cx="13" cy="4.5" r="2" /><path {...S} d="m13 8-2 6 3 3 1 4M11 11l-3 2v3M13 8l3 3 2.5.5M11 14l-2.5 7" /></>,
  bike: <><circle {...F} cx="6" cy="16" r="4" /><circle {...F} cx="18" cy="16" r="4" /><path {...S} d="M6 16 9.5 9h5L18 16M9.5 9 12 16h-1M13 6h2.5" /></>,
  swim: <><circle {...F} cx="16.5" cy="7" r="2" /><path {...S} d="m5 13 4-4 4 2.5 3-1M3 17.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" /></>,
  row: <><path {...F} d="M2.5 17h19L19 20.5H5Z" /><circle {...F} cx="12" cy="6.5" r="2" /><path {...S} d="m12 9-1.5 4.5H15M4 9.5l16 8" /></>,
  rope: <><path {...S} d="M6 4v5M18 4v5M6 9c0 9 12 9 12 0" /><rect {...F} x="4.5" y="3" width="3" height="5" rx="1.5" /><rect {...F} x="16.5" y="3" width="3" height="5" rx="1.5" /></>,
  hike: <><path {...F} d="m2 20 7-11 4 6 3-4 6 9Z" /><path {...S} d="m7.5 11.5 1.5 1.5 1.5-1.5" /></>,
  ball: <><circle {...F} cx="12" cy="12" r="9" /><path {...S} d="M3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8" /></>,
  star: <path {...F} d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z" />,
  flex: <><path {...F} d="M3 20v-4.5C3 13 5 12 7 12.5c1-2.5 4-3 6-1l1.6 1.4.9-5.4C15.4 6 15 5 15.5 3.9c.7-1.3 3.2-1.2 3.9.2.7 1.4 0 2.9-.5 3.9l-.5 6c0 3.5-2 6-5.5 6Z" /><path {...S} d="M8.5 15.8c1.5-.9 3-.6 4 .5" /></>,
  splits: <><path {...F} d="m12 3 9 5-9 5-9-5Z" /><path {...S} d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5" /></>,
  family: <><path {...F} d="M12 20.5s-8.5-5-8.5-11.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 8.5 2.1C20.5 15.5 12 20.5 12 20.5Z" /><path {...S} d="M9.5 12.5h5M12 10v5" /></>,
  bell: <><path {...F} d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" /><path {...S} d="M10 20.5a2.2 2.2 0 0 0 4 0" /></>,
  gear: <><path {...F} d="m12 2.5 2 2.3 3-.5.8 2.9 2.7 1.4-1.1 2.8 1.1 2.8-2.7 1.4-.8 2.9-3-.5-2 2.3-2-2.3-3 .5-.8-2.9-2.7-1.4L4.6 11.4 3.5 8.6l2.7-1.4.8-2.9 3 .5Z" /><circle {...S} cx="12" cy="12" r="3" /></>,
  search: <><circle {...F} cx="10.5" cy="10.5" r="6.5" /><path {...S} d="m15.5 15.5 5 5" /></>,
  shop: <><path {...F} d="M4.5 8h15l-1.2 12.5H5.7Z" /><path {...S} d="M8.5 8V7a3.5 3.5 0 0 1 7 0v1M9 12.5a3 3 0 0 0 6 0" /></>,
  edit: <><path {...F} d="m4 20 1-4.5L15.5 5l3.5 3.5L8.5 19Z" /><path {...S} d="m13.5 7 3.5 3.5M4 20h5" /></>,
  chest: <><path {...F} d="M3 11V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2Z" /><rect {...F} x="3" y="11" width="18" height="9.5" rx="2" /><rect {...S} x="10.5" y="9.5" width="3" height="4" rx="1" /></>,
  badge: <><path {...S} d="m8 2.5 2.5 6M16 2.5l-2.5 6" /><circle {...F} cx="12" cy="14.5" r="6.5" /><path {...S} d="m12 11.5.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2Z" /></>,
  camera: <><rect {...F} x="2.5" y="7" width="19" height="13.5" rx="3.5" /><path {...S} d="m8.5 7 1.5-3h4l1.5 3" /><circle {...S} cx="12" cy="13.5" r="3.5" /></>,
  break: <><circle {...F} cx="12" cy="13" r="4.5" /><path {...S} d="M12 4.5v1.5M4.5 13H3M21 13h-1.5M6.5 7.5l1 1M17.5 7.5l-1 1M3 20.5h18" /></>,
  check: <><circle {...F} cx="12" cy="12" r="9" /><path {...S} d="m8 12.5 2.8 2.8L16.5 9.5" /></>,
  dumbbell: <><rect {...F} x="2.5" y="8" width="4" height="8" rx="1.5" /><rect {...F} x="17.5" y="8" width="4" height="8" rx="1.5" /><path {...S} d="M6.5 12h11M1.5 10.5v3M22.5 10.5v3" /></>,
  home: <><path {...F} d="M3.5 11 12 4l8.5 7v9.5h-17Z" /><path {...S} d="M10 20.5v-5h4v5" /></>,
  chair: <><path {...F} d="M7 3.5h10v8H7Z" /><path {...S} d="M5.5 11.5h13M7 11.5 6 20.5M17 11.5l1 9M8 16h8" /></>,
  units: <><rect {...F} x="3" y="4" width="18" height="16.5" rx="4" /><path {...S} d="M7.5 9.5a6 6 0 0 1 9 0M12 13l2.5-3.5" /><path {...S} d="M8.5 16.5h7" /></>,
  clock: <><circle {...F} cx="12" cy="13" r="8" /><path {...S} d="M12 9v4l2.5 2M9.5 3h5" /></>,
  backup: <><path {...F} d="M4 14v5.5h16V14Z" /><path {...S} d="M12 3.5v10M8 9.5l4 4 4-4" /></>,
  import: <><path {...F} d="M4 14v5.5h16V14Z" /><path {...S} d="M12 13.5v-10M8 7.5l4-4 4 4" /></>,
  person: <><circle {...F} cx="12" cy="8" r="4" /><path {...F} d="M4.5 20.5a7.5 7.5 0 0 1 15 0Z" /></>,
  voice: <><path {...F} d="M4 5.5h16v10.5h-8l-4.5 4V16H4Z" /><path {...S} d="M8 9.5h8M8 12.5h5" /></>,
  rings: <><circle {...F} cx="12" cy="12" r="9" /><circle {...S} cx="12" cy="12" r="5.5" /><circle {...D} cx="12" cy="12" r="1.8" /></>,
  plus: <><circle {...F} cx="12" cy="12" r="9" /><path {...S} d="M12 8v8M8 12h8" /></>,
  inbox: <><path {...F} d="M3 13.5 5.5 5h13l2.5 8.5v6H3Z" /><path {...S} d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5" /></>,
  skip: <><circle {...F} cx="12" cy="12" r="9" /><path {...S} d="m9 8 5 4-5 4M15.5 8v8" /></>,
  lock: <><rect {...F} x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path {...S} d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" /></>,
  flower: <><circle {...F} cx="12" cy="9" r="3" /><path {...S} d="M12 12v8.5M12 17c-2-2-5-2-6 0M12 6V3M9 9H6M18 9h-3" /></>,
  bench: <><path {...F} d="M3 11h18v3H3Z" /><path {...S} d="M5 14v6M19 14v6M4 7h16" /></>,
  lamp: <><circle {...F} cx="12" cy="6" r="3.5" /><path {...S} d="M12 9.5v11M9 20.5h6" /></>,
  flag: <><path {...F} d="M6 4h12l-3 4 3 4H6Z" /><path {...S} d="M6 3v18" /></>,
  fountain: <><path {...F} d="M3 15h18l-2 5.5H5Z" /><path {...S} d="M12 15V6M12 6c-3 0-4 3-4 5M12 6c3 0 4 3 4 5" /></>,
  batteryLow: <><rect {...F} x="2.5" y="7" width="17" height="10" rx="2.5" /><path {...S} d="M21.5 10.5v3" /><rect {...D} x="5" y="9.5" width="3" height="5" rx="1" /></>,
  battery: <><rect {...F} x="2.5" y="7" width="17" height="10" rx="2.5" /><path {...S} d="M21.5 10.5v3" /><rect {...D} x="5" y="9.5" width="9" height="5" rx="1" /></>,
  bolt: <path {...F} d="M13.5 2.5 5 13.5h6l-1.5 8 8.5-11h-6Z" />,
  thumb: <><path {...F} d="M7.5 10.5 11 3.5c1.5 0 2.5 1 2.5 2.5v3.5H19a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7.5Z" /><rect {...F} x="3" y="10.5" width="4.5" height="10" rx="1.5" /></>,
  bandage: <><rect {...F} x="2" y="8" width="20" height="8" rx="4" transform="rotate(-35 12 12)" /><circle {...D} cx="11" cy="11" r=".9" /><circle {...D} cx="13" cy="13" r=".9" /><circle {...D} cx="11" cy="13" r=".9" /><circle {...D} cx="13" cy="11" r=".9" /></>,
  hammer: <><path {...F} d="M5 6.5 9.5 3l6 5-3 3.5Z" /><path {...S} d="m12.5 11.5 8 8.5" /></>,
  statue: <><rect {...F} x="6.5" y="16.5" width="11" height="4" rx="1" /><circle {...F} cx="12" cy="11.5" r="4" /><path {...S} d="M8.6 9.3C6.4 8.4 5.6 6.4 6 4.5M15.4 9.3c2.2-.9 3-2.9 2.6-4.8M10.5 13h3" /></>,
};

export const ICON_NAMES = Object.keys(ICONS);

// Colour by area of the app: one accent per area so the same kind of thing always looks the same.
// Game style (like chunky mobile-game icons): glossy gradient fill g = [highlight, base, shade], a near-black outline
// and a small drop shadow; tiles are dark beveled squares. line/fill/tile are kept for flat uses.
export const TONES = {
  train: { line: '#C8FF00', fill: '#3C4A10', tile: '#222A12', g: ['#F1FF9E', '#C8FF00', '#6E8F00'] },
  cardio: { line: '#5BB3FF', fill: '#173A5E', tile: '#14263A', g: ['#B8E2FF', '#3B9BFF', '#1A56B8'] },
  rest: { line: '#B3A6FF', fill: '#352C66', tile: '#221D3D', g: ['#E2DBFF', '#9B87FF', '#5341C2'] },
  reward: { line: '#FFC23D', fill: '#5A4310', tile: '#2E2410', g: ['#FFF0B0', '#FFC23D', '#D17C00'] },
  family: { line: '#FF8FB0', fill: '#5E2338', tile: '#331824', g: ['#FFD1DE', '#FF6F98', '#C2305C'] },
  progress: { line: '#3FE0D0', fill: '#124B47', tile: '#0F2B29', g: ['#B6FFF6', '#2FD3C2', '#0F7F75'] },
  alert: { line: '#FF7A59', fill: '#5C2416', tile: '#33170F', g: ['#FFC7B3', '#FF6B3D', '#BF3A12'] },
  neutral: { line: '#C9D1DB', fill: '#2E343F', tile: '#232831', g: ['#F4F7FA', '#B8C2CE', '#66717F'] },
};
const AREA = {
  calendar: 'train', splits: 'train', check: 'train', dumbbell: 'train', home: 'train', plus: 'train', thumb: 'train', battery: 'train',
  sweat: 'cardio', run: 'cardio', walk: 'cardio', bike: 'cardio', swim: 'cardio', row: 'cardio', rope: 'cardio', hike: 'cardio', ball: 'cardio',
  break: 'rest', chair: 'rest', clock: 'rest',
  coin: 'reward', town: 'reward', quests: 'reward', star: 'reward', shop: 'reward', chest: 'reward', badge: 'reward', bolt: 'reward', hammer: 'reward',
  flower: 'reward', bench: 'reward', lamp: 'reward', flag: 'reward', fountain: 'reward', statue: 'reward',
  family: 'family',
  flex: 'progress', camera: 'progress', rings: 'progress',
  flame: 'alert', bell: 'alert', skip: 'alert', batteryLow: 'alert', bandage: 'alert',
};
export const toneOf = (name, tone) => TONES[tone || AREA[name] || 'neutral'];

// Icons drawn mostly with lines: in game style they get a thick dark underlay and coloured lines on top (sticker look).
const LINEY = new Set(['run', 'walk', 'swim', 'rope', 'flower', 'row', 'bike', 'lamp', 'bench', 'hike', 'hammer', 'flag', 'fountain']);

// tone: an area name to override the default; line: a forced outline colour; flat: no gloss (plain duotone).
// 3D game icons (Blender, assets-src/icons3d.py, public/icons3d/): the same look as Home, used everywhere one exists.
// App icon name -> 3D render. Names not listed keep the drawn SVG. flat = force the SVG (small inline uses).
export const ICON3D = {
  sweat: 'drop', coin: 'coin', flame: 'flame', calendar: 'calendar', town: 'city', quests: 'clipboard', star: 'star', reward: 'star',
  family: 'family', bell: 'bell', inbox: 'bell', gear: 'gear', search: 'search', check: 'check', lock: 'lock', chest: 'chest', badge: 'badge',
  camera: 'camera', hammer: 'hammer', bandage: 'bandage', chair: 'chair', edit: 'pencil', shop: 'bag', run: 'shoe', cardio: 'shoe', walk: 'shoe',
  flex: 'kettlebell', train: 'dumbbell', dumbbell: 'dumbbell', thumb: 'check', break: 'cup', rest: 'cup', units: 'ruler', lamp: 'lamp', progress: 'chart',
  alert: 'alert', splits: 'splits', battery: 'battery', bolt: 'bolt', clock: 'stopwatch', home: 'house', rings: 'rings', plus: 'plus',
  bike: 'bike', swim: 'goggles', row: 'oar', rope: 'jumprope', hike: 'mountain', ball: 'ball', backup: 'cloud', import: 'folder', person: 'person',
  voice: 'mic', skip: 'skip', flower: 'flower', bench: 'bench', flag: 'flag', fountain: 'fountain', statue: 'trophy',
};

export function Icon({ name, size = 22, label, className = '', tone, line, flat = false }) {
  const i3 = !flat && !line && ICON3D[name];
  if (i3) return <img className={'icon i3d ' + className} src={import.meta.env.BASE_URL + 'icons3d/' + i3 + '.png'} width={size} height={size} alt={label || ''} aria-hidden={label ? undefined : true} draggable="false" />;
  const body = ICONS[name];
  if (!body) return null;
  const key = tone || AREA[name] || 'neutral';
  const t = TONES[key];
  const gid = 'icg-' + key;
  return (
    <svg className={'icon ' + (flat ? '' : 'glossy ') + className} style={{ color: line || (flat ? t.line : '#0B0C0F'), '--ic-fill': flat ? t.fill : `url(#${gid})` }} viewBox="0 0 24 24" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {!flat && <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.g[0]} /><stop offset="0.45" stopColor={t.g[1]} /><stop offset="1" stopColor={t.g[2]} /></linearGradient></defs>}
      {!flat && LINEY.has(name) ? <><g className="ic-under">{body}</g><g style={{ color: t.g[1] }}>{body}</g></> : body}
    </svg>
  );
}

// An icon on a dark beveled game tile (like mobile-game menu buttons).
export function IconTile({ name, size = 26, tone, className = '' }) {
  return <span className={'itile ' + className} style={{ width: size + 18, height: size + 18 }} aria-hidden="true"><Icon name={name} size={size} tone={tone} /></span>;
}

// A game menu button: big icon on a dark tile with a bold outlined label underneath ("Shop", "Index"...).
export function GameButton({ icon, label, onClick, tone, size = 34, badge }) {
  return (
    <button type="button" className="game-btn" onClick={onClick} aria-label={label}>
      <span className="game-tile"><Icon name={icon} size={size} tone={tone} />{badge ? <i className="game-badge">{badge}</i> : null}</span>
      <b className={'game-label tone-' + (tone || AREA[icon] || 'neutral')}>{label}</b>
    </button>
  );
}

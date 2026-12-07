import React from 'react';
import {
  Fish,
  Anchor,
  Smartphone,
  Monitor,
  Plus,
  Search,
  Check,
  X,
  RotateCcw,
  Download,
  Trash2,
  Sliders,
  Compass,
  Layers,
  ChevronRight,
  Edit3,
  AlertCircle,
  CheckCircle2,
  Navigation,
  Filter,
  Waves,
  Ruler,
  ShieldAlert,
  Minus,
  User,
  Cloud,
  FolderCheck,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDocs,
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// --- SAFE STORAGE WRAPPER (Handles sandboxed / restricted browser contexts) ---
const memoryStorage = {};
const safeStorage = {
  getItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback to in-memory map if localStorage is blocked
    }
    return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
  },
  setItem: (key, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback to in-memory map if localStorage is blocked
    }
    memoryStorage[key] = String(value);
  },
};

// --- PRESET DATABASES (Victorian Surf, Estuary & Bay Fishing with Size & Bag Limits) ---
const MASTER_SPECIES_LIST = [
  {
    id: 'aus-salmon',
    name: 'Australian Salmon',
    category: 'Surf / Bay',
    sizeRule: 'Min 21cm',
    minCm: 21,
    maxCm: null,
    bagLimit: 20,
    ruleNote: '21cm min • 20 bag',
  },
  {
    id: 'kg-whiting',
    name: 'King George Whiting',
    category: 'Estuary / Bay',
    sizeRule: 'Min 27cm',
    minCm: 27,
    maxCm: null,
    bagLimit: 20,
    ruleNote: '27cm min • 20 bag',
  },
  {
    id: 'flathead',
    name: 'Dusky Flathead',
    category: 'Estuary / Bay',
    sizeRule: '30–55cm Slot',
    minCm: 30,
    maxCm: 55,
    bagLimit: 5,
    ruleNote: '30–55cm slot • 5 bag',
  },
  {
    id: 'sand-flathead',
    name: 'Sand / Bluespot Flathead',
    category: 'Bay / Surf',
    sizeRule: 'Min 27cm',
    minCm: 27,
    maxCm: null,
    bagLimit: 20,
    ruleNote: '27cm min • 20 bag',
  },
  {
    id: 'snapper',
    name: 'Snapper (Pinkie)',
    category: 'Bay / Offshore',
    sizeRule: 'Min 28cm',
    minCm: 28,
    maxCm: null,
    bagLimit: 10,
    ruleNote: '28cm min • 10 bag (max 3 ≥40cm)',
  },
  {
    id: 'gummy-shark',
    name: 'Gummy Shark',
    category: 'Surf / Channel',
    sizeRule: 'Min 45cm (Partial)',
    minCm: 45,
    maxCm: null,
    bagLimit: 2,
    ruleNote: '45cm partial • 2 bag',
  },
  {
    id: 'silver-trevally',
    name: 'Silver Trevally',
    category: 'Estuary / Pier',
    sizeRule: 'Min 20cm',
    minCm: 20,
    maxCm: null,
    bagLimit: 20,
    ruleNote: '20cm min • 20 bag',
  },
  {
    id: 'tailor',
    name: 'Tailor',
    category: 'Surf / Estuary',
    sizeRule: 'Min 23cm',
    minCm: 23,
    maxCm: null,
    bagLimit: 20,
    ruleNote: '23cm min • 20 bag',
  },
  {
    id: 'black-bream',
    name: 'Black Bream',
    category: 'Estuary / River',
    sizeRule: 'Min 28cm',
    minCm: 28,
    maxCm: null,
    bagLimit: 10,
    ruleNote: '28cm min • 10 bag',
  },
  {
    id: 'estuary-perch',
    name: 'Estuary Perch',
    category: 'Estuary / River',
    sizeRule: 'Min 27cm',
    minCm: 27,
    maxCm: null,
    bagLimit: 5,
    ruleNote: '27cm min • 5 bag',
  },
  {
    id: 'calamari',
    name: 'Southern Calamari',
    category: 'Bay / Weedbeds',
    sizeRule: 'No Min Size',
    minCm: null,
    maxCm: null,
    bagLimit: 10,
    ruleNote: 'No min • 10 bag',
  },
  {
    id: 'mullet',
    name: 'Yellow-eye Mullet',
    category: 'Estuary / Surf',
    sizeRule: 'No Min Size',
    minCm: null,
    maxCm: null,
    bagLimit: 40,
    ruleNote: 'No min • 40 bag',
  },
  {
    id: 'elephant-fish',
    name: 'Elephant Fish',
    category: 'Bay / Channel',
    sizeRule: 'No Min Size',
    minCm: null,
    maxCm: null,
    bagLimit: 1,
    ruleNote: 'No min • 1 bag',
  },
  {
    id: 'garfish',
    name: 'Southern Garfish',
    category: 'Bay / Pier',
    sizeRule: 'No Min Size',
    minCm: null,
    maxCm: null,
    bagLimit: 40,
    ruleNote: 'No min • 40 bag',
  },
  {
    id: 'banjo-shark',
    name: 'Banjo Shark (Fiddler)',
    category: 'Surf / Bay',
    sizeRule: 'No Min Size',
    minCm: null,
    maxCm: null,
    bagLimit: 5,
    ruleNote: 'No min • 5 combined rays/skates',
  },
  {
    id: 'toadfish',
    name: 'Toadfish (Bycatch)',
    category: 'Estuary / Surf',
    sizeRule: 'Do Not Keep',
    minCm: null,
    maxCm: null,
    bagLimit: 0,
    ruleNote: 'Toxic • Release immediately',
  },
];

const TIDE_STATES = [
  {
    id: 'Rising (Incoming)',
    shortLabel: 'Rising',
    detail: 'Incoming',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    activeBtnClass: 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-cyan-500/25',
  },
  {
    id: 'High Slack',
    shortLabel: 'High Slack',
    detail: 'Top of Tide',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    activeBtnClass: 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-emerald-500/25',
  },
  {
    id: 'Falling (Outgoing)',
    shortLabel: 'Falling',
    detail: 'Outgoing',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    activeBtnClass: 'bg-amber-400 text-slate-950 border-amber-200 shadow-amber-500/25',
  },
  {
    id: 'Low Slack',
    shortLabel: 'Low Slack',
    detail: 'Bottom Turn',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    activeBtnClass: 'bg-indigo-400 text-slate-950 border-indigo-200 shadow-indigo-500/25',
  },
];

const getTideMeta = (tideId) =>
  TIDE_STATES.find((t) => t.id === tideId) || {
    id: tideId || 'Unspecified',
    shortLabel: tideId || 'Unspecified',
    detail: '',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
    activeBtnClass: 'bg-slate-700 text-white border-slate-500',
  };

const MASTER_BAIT_LIST = [
  { id: 'whitebait', name: 'Whitebait', type: 'Natural Bait' },
  { id: 'pilchards', name: 'Pilchards', type: 'Natural Bait' },
  { id: 'squid', name: 'Squid', type: 'Natural Bait' },
  { id: 'chicken', name: 'Chicken', type: 'Natural Bait' },
  { id: 'lure', name: 'Lure', type: 'Lure' },
  { id: 'soft-plastic', name: 'Soft Plastic', type: 'Lure' },
  { id: 'yabbies', name: 'Yabbies', type: 'Live Bait' },
  { id: 'fresh-bait', name: 'Fresh Bait', type: 'Natural Bait' },
];

const VENUS_BAY_SPOTS = [
  { name: 'Venus Bay Beach #1 (Surf)', lat: -38.6782, lng: 145.8024, x: 34, y: 66 },
  { name: 'Venus Bay Beach #3 (Gutter)', lat: -38.6945, lng: 145.821, x: 52, y: 76 },
  { name: 'Anderson Inlet (Point Smythe)', lat: -38.6431, lng: 145.7745, x: 24, y: 36 },
  { name: 'Tarwin Lower River Mouth', lat: -38.6512, lng: 145.8192, x: 64, y: 32 },
  { name: 'Inverloch Jetty / Channel', lat: -38.6365, lng: 145.731, x: 14, y: 24 },
];

const STORAGE_KEYS = {
  ACTIVE_SPECIES: 'fishlog_active_species_v2',
  PAST_SPECIES: 'fishlog_past_species_v2',
  ACTIVE_BAITS: 'fishlog_active_baits_v2',
  CUSTOM_BAITS: 'fishlog_custom_baits_v2',
  SELECTED_BAIT: 'fishlog_selected_bait_v2',
  CATCH_LOGS: 'fishlog_catches_v2',
  CURRENT_SPOT: 'fishlog_spot_v2',
  CUSTOM_SPECIES_RULES: 'fishlog_custom_rules_v2',
  ACTIVE_TIDE: 'fishlog_active_tide_v2',
  ANGLER_NAME: 'fishlog_angler_name_v2',
  NAME_PROMPTED_ON_OPEN: 'fishlog_name_prompted_on_open_v1',
};

const FIRESTORE_PROJECT_ID = 'fishinglog-55e27';
const FIRESTORE_COLLECTION = 'fishinglog_snapshots';

const getFishingLogFirestore = () => {
  try {
    const firebaseConfig = {
      apiKey:
        (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_API_KEY) ||
        (typeof window !== 'undefined' && window.__FISHINGLOG_FIREBASE_API_KEY) ||
        'demo-key',
      authDomain: `${FIRESTORE_PROJECT_ID}.firebaseapp.com`,
      projectId: FIRESTORE_PROJECT_ID,
      storageBucket: `${FIRESTORE_PROJECT_ID}.appspot.com`,
      messagingSenderId: '344645333536',
      appId: `1:344645333536:web:${FIRESTORE_PROJECT_ID.replace(/[^a-zA-Z0-9]/g, '')}`,
    };

    const existingApps = getApps();
    const app =
      existingApps.find((a) => a.name === 'FishingLogApp') ||
      initializeApp(firebaseConfig, 'FishingLogApp');
    const auth = getAuth(app);
    let db;
    try {
      db = getFirestore(app, '(default)');
    } catch {
      db = getFirestore(app);
    }
    return { app, auth, db };
  } catch {
    return null;
  }
};

const THINGSPEAK_CHANNEL_ID = '2538588';
const THINGSPEAK_CHANNEL_URL = `https://thingspeak.mathworks.com/channels/${THINGSPEAK_CHANNEL_ID}`;
const THINGSPEAK_FEED_API_URL = `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?results=96`;

// BoM Victorian primary ports with published annual high/low tide tables.
// Coordinates and table identifiers are taken from the BoM 2027 Victorian tide-table PDFs.
const BOM_VIC_TIDE_STATIONS = [
  { id: 'geelong', name: 'Geelong', lat: -38.133333, lng: 144.35, tableId: 'TP005' },
  { id: 'lakes-entrance', name: 'Lakes Entrance (Outer)', lat: -37.883333, lng: 147.966667, tableId: 'TP001' },
  { id: 'williamstown', name: 'Melbourne (Williamstown)', lat: -37.85, lng: 144.9, tableId: 'TP003' },
  { id: 'portland', name: 'Portland', lat: -38.333333, lng: 141.6, tableId: 'TP011' },
  { id: 'point-lonsdale', name: 'Port Phillip Heads (Point Lonsdale)', lat: -38.283333, lng: 144.6, tableId: 'TP009' },
  { id: 'port-welshpool', name: 'Port Welshpool Pier', lat: -38.7, lng: 146.45, tableId: 'TP010' },
  { id: 'stony-point', name: 'Western Port (Stony Point)', lat: -38.366667, lng: 145.216667, tableId: 'TP013' },
];

const distanceKm = (lat1, lng1, lat2, lng2) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = radians(lat2 - lat1);
  const dLng = radians(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const getBomTidePdfUrl = (tableId, year) =>
  `https://www.bom.gov.au/ntc/IDO59001/IDO59001_${year}_VIC_${tableId}.pdf`;

const getInterpolatedTide = (events, time) => {
  const target = time instanceof Date ? time.getTime() : Number(time);
  for (let i = 0; i < events.length - 1; i += 1) {
    const a = events[i];
    const b = events[i + 1];
    const t0 = new Date(a.time).getTime();
    const t1 = new Date(b.time).getTime();
    if (target < t0 || target > t1 || t1 <= t0) continue;
    const fraction = (target - t0) / (t1 - t0);
    const height = (a.height + b.height) / 2 + ((a.height - b.height) / 2) * Math.cos(Math.PI * fraction);
    return { height, rising: b.height > a.height, from: a, to: b };
  }
  return null;
};

function BomTidePanel({ station, forecast, now }) {
  const events = forecast?.stationId === station?.id ? forecast.events || [] : [];
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const todayEvents = events.filter((event) => new Date(event.time) >= dayStart && new Date(event.time) < dayEnd);
  const current = getInterpolatedTide(events, now);
  const samples = [];
  for (let i = 0; i <= 48; i += 1) {
    const time = new Date(dayStart.getTime() + i * 30 * 60000);
    const value = getInterpolatedTide(events, time);
    if (value) samples.push({ time, height: value.height });
  }
  const values = samples.map((point) => point.height);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = Math.max(0.2, max - min);
  const points = samples.map((point, index) => ({
    x: 12 + (index / Math.max(1, samples.length - 1)) * 376,
    y: 112 - ((point.height - min) / range) * 82,
  }));
  const line = points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const nowX = 12 + Math.max(0, Math.min(1, (now.getTime() - dayStart.getTime()) / 86400000)) * 376;
  const nowYValue = current?.height;
  const nowY = nowYValue == null || !values.length ? 0 : 112 - ((nowYValue - min) / range) * 82;
  const timeLabel = (value) => new Date(value).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  const updatedLabel = forecast?.fetchedAt ? new Date(forecast.fetchedAt).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Not yet updated';
  return (
    <div className="mt-3 rounded-xl border border-cyan-800/60 bg-slate-950 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-bold text-white">Today's predicted tide</div>
        <span className="text-[10px] text-slate-400">{forecast?.loading ? 'Updating…' : forecast?.error && !events.length ? 'Unavailable' : 'BoM prediction'}</span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-slate-400">Current predicted height</div>
          <div className="text-2xl font-black text-cyan-300">{current ? `${current.height.toFixed(2)} m` : '—'}</div>
          <div className="text-[10px] text-slate-400">{current ? (current.rising ? 'Rising' : 'Falling') : 'Waiting for tide data'}</div>
        </div>
        <div className="text-right text-[10px] text-slate-400">{station.name}<br />Updated: {updatedLabel}</div>
      </div>
      {samples.length > 2 ? (
        <svg viewBox="0 0 400 132" className="mt-2 w-full" role="img" aria-label="Predicted tide height curve for today">
          {[30, 71, 112].map((y) => <line key={y} x1="12" y1={y} x2="388" y2={y} stroke="#334155" strokeDasharray="3 4" />)}
          <path d={line} fill="none" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {current && <><line x1={nowX} y1="16" x2={nowX} y2="116" stroke="#fbbf24" strokeDasharray="4 3" /><circle cx={nowX} cy={nowY} r="4.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" /></>}
          <text x="12" y="128" fill="#94a3b8" fontSize="9">12 am</text><text x="200" y="128" fill="#94a3b8" fontSize="9" textAnchor="middle">12 pm</text><text x="388" y="128" fill="#94a3b8" fontSize="9" textAnchor="end">12 am</text>
        </svg>
      ) : <div className="mt-3 rounded-lg bg-slate-900 p-3 text-xs text-slate-400">Tide curve will appear when the BoM prediction data is available.</div>}
      <div className="mt-2 grid grid-cols-2 gap-2">
        {todayEvents.map((event, index) => <div key={`${event.time}-${index}`} className="rounded-lg bg-slate-900 px-2 py-1.5 text-[11px]">
          <span className={event.type === 'high' ? 'text-amber-300' : 'text-cyan-300'}>{event.type === 'high' ? 'HIGH' : 'LOW'}</span>
          <span className="ml-2 text-white">{timeLabel(event.time)}</span>
          <span className="float-right text-slate-300">{event.height.toFixed(2)} m</span>
        </div>)}
      </div>
      {forecast?.error && <p className="mt-2 text-[10px] text-amber-300">{events.length ? 'Offline: showing the last saved tide prediction.' : 'Could not retrieve BoM tide data. Check the internet connection and try again.'}</p>}
      <p className="mt-2 text-[9px] leading-relaxed text-slate-500">Curve is a smooth approximation between BoM high and low predictions. Predicted heights are referred to Lowest Astronomical Tide and can differ from actual water levels.</p>
    </div>
  );
}

const osmTileXY = (lat, lng, zoom) => {
  const n = 2 ** zoom;
  const safeLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const x = ((lng + 180) / 360) * n;
  const latRad = (safeLat * Math.PI) / 180;
  const y = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n;
  return { x, y };
};

function CatchGeoMap({ logs, selectedId, onSelect, zoom, onZoomChange, formatTime, heightClass = 'h-[420px] sm:h-[480px] xl:h-[520px]' }) {
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  // Selecting a catch recentres the map on that catch while preserving zoom.
  React.useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [selectedId]);
  const mapRef = React.useRef(null);
  const [viewport, setViewport] = React.useState({ width: 800, height: 520 });
  React.useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const measure = () => setViewport({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const dragRef = React.useRef(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const located = logs.filter((entry) => entry.lat !== null && entry.lat !== undefined && entry.lng !== null && entry.lng !== undefined && Number.isFinite(Number(entry.lat)) && Number.isFinite(Number(entry.lng)) && Math.abs(Number(entry.lat)) <= 90 && Math.abs(Number(entry.lng)) <= 180);
  const bounds = located.reduce((acc, entry) => ({
    minLat: Math.min(acc.minLat, Number(entry.lat)), maxLat: Math.max(acc.maxLat, Number(entry.lat)),
    minLng: Math.min(acc.minLng, Number(entry.lng)), maxLng: Math.max(acc.maxLng, Number(entry.lng)),
  }), { minLat: 90, maxLat: -90, minLng: 180, maxLng: -180 });
  const hasPoints = located.length > 0;
  const selectedIndex = logs.findIndex((entry) => entry._resolvedId === selectedId || entry._pinKey === selectedId || entry.id === selectedId);
  const selected = selectedIndex >= 0 ? logs[selectedIndex] : null;
  const selectedHasGps = selected && Number.isFinite(Number(selected.lat)) && Number.isFinite(Number(selected.lng)) && Math.abs(Number(selected.lat)) <= 90 && Math.abs(Number(selected.lng)) <= 180;
  // With a selected catch, use its own GPS position as the map centre. With no
  // selection, retain the overview of all matching catch locations.
  const centerLat = selectedHasGps ? Number(selected.lat) : hasPoints ? (bounds.minLat + bounds.maxLat) / 2 : -38.6782;
  const centerLng = selectedHasGps ? Number(selected.lng) : hasPoints ? (bounds.minLng + bounds.maxLng) / 2 : 145.8024;
  const span = hasPoints ? Math.max(bounds.maxLng - bounds.minLng, (bounds.maxLat - bounds.minLat) * 1.5, 0.015) : 0.05;
  // A selected catch is shown as a useful local close-up. The overview still
  // automatically fits the spread of all matching GPS records.
  const overviewBaseZoom = Math.max(4, Math.min(14, Math.floor(Math.log2(360 / span)) - 1));
  const baseZoom = selectedHasGps ? 14 : overviewBaseZoom;
  // OSM tiles are available at integer zoom levels. Keep the tile level close
  // to the requested scale, then apply the remaining fractional scale in CSS.
  // This makes every slider movement visibly change the map, not just occasional
  // steps when the integer tile zoom changes.
  const zoomLevelDelta = Math.round(Math.log2(zoom));
  const tileZoom = Math.max(3, Math.min(17, baseZoom + zoomLevelDelta));
  const visualScale = zoom / (2 ** (tileZoom - baseZoom));
  const centerTile = osmTileXY(centerLat, centerLng, tileZoom);
  const centerPixelX = centerTile.x * 256;
  const centerPixelY = centerTile.y * 256;
  const tiles = [];
  // Convert the screen-space drag offset back to tile-world pixels before
  // choosing the tile buffer. The grid therefore follows the viewport during
  // long drags and remains large enough at the zoomed-out end of the scale.
  const viewWorldX = centerPixelX - pan.x * zoom / visualScale;
  const viewWorldY = centerPixelY - pan.y * zoom / visualScale;
  const centerX = Math.floor(viewWorldX / 256);
  const centerY = Math.floor(viewWorldY / 256);
  const tileCount = 2 ** tileZoom;
  const radiusX = Math.ceil(viewport.width / (512 * visualScale)) + 1;
  const radiusY = Math.ceil(viewport.height / (512 * visualScale)) + 1;
  for (let dy = -radiusY; dy <= radiusY; dy += 1) {
    for (let dx = -radiusX; dx <= radiusX; dx += 1) {
      const worldX = centerX + dx;
      const x = ((worldX % tileCount) + tileCount) % tileCount;
      const y = centerY + dy;
      if (y < 0 || y >= tileCount) continue;
      tiles.push({
        key: `${tileZoom}-${worldX}-${y}`,
        url: `https://tile.openstreetmap.org/${tileZoom}/${x}/${y}.png`,
        left: (worldX * 256 - centerPixelX) * visualScale + pan.x * zoom,
        top: (y * 256 - centerPixelY) * visualScale + pan.y * zoom,
      });
    }
  }
  const project = (entry) => {
    const point = osmTileXY(Number(entry.lat), Number(entry.lng), tileZoom);
    return {
      left: (point.x * 256 - centerPixelX) * visualScale + pan.x * zoom,
      top: (point.y * 256 - centerPixelY) * visualScale + pan.y * zoom,
    };
  };
  React.useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const handleWheel = (event) => {
        event.preventDefault();
        event.stopPropagation();
        // Zoom towards the pointer rather than always towards the map centre.
        const rect = el.getBoundingClientRect();
        const pointerX = event.clientX - rect.left - rect.width / 2;
        const pointerY = event.clientY - rect.top - rect.height / 2;
        const next = Math.max(0.5, Math.min(4, Number((zoom * (event.deltaY < 0 ? 1.15 : 1 / 1.15)).toFixed(3))));
        if (next !== zoom) {
          setPan((current) => ({
            x: current.x + pointerX * (1 / next - 1 / zoom),
            y: current.y + pointerY * (1 / next - 1 / zoom),
          }));
          onZoomChange?.(next);
        }
          };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [zoom, onZoomChange]);
  return (
    <div
      ref={mapRef}
      className={`relative ${heightClass} overflow-hidden rounded-xl border border-slate-800 bg-[#071926] select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ touchAction: 'none' }}
      onPointerDown={(event) => {
        if (event.target.closest('button')) return;
        dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, panX: pan.x, panY: pan.y };
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsDragging(true);
      }}
      onPointerMove={(event) => {
        if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
        setPan({ x: dragRef.current.panX + (event.clientX - dragRef.current.startX) / zoom, y: dragRef.current.panY + (event.clientY - dragRef.current.startY) / zoom });
      }}
      onPointerUp={(event) => {
        if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
        setIsDragging(false);
      }}
      onPointerCancel={() => { dragRef.current = null; setIsDragging(false); }}
      onLostPointerCapture={() => { dragRef.current = null; setIsDragging(false); }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {tiles.map((tile) => <img key={tile.key} src={tile.url} alt="" draggable="false" className="absolute max-w-none" style={{ width: 256 * visualScale, height: 256 * visualScale, left: `calc(50% + ${tile.left}px)`, top: `calc(50% + ${tile.top}px)` }} />)}
        {located.map((entry, idx) => {
          const point = project(entry);
          const isSelected = selectedId === entry._resolvedId || selectedId === entry._pinKey;
          const identifier = entry._resolvedId || entry._pinKey;
          return <button key={entry._pinKey || identifier || idx} type="button" onClick={() => onSelect(identifier)} title={`#${idx + 1} ${entry.species} • ${formatTime(entry.timestamp)}`} className={`pointer-events-auto absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950 px-1.5 py-0.5 text-[10px] font-black shadow-lg ${isSelected ? 'bg-cyan-300 text-slate-950 ring-2 ring-white' : 'bg-amber-400 text-slate-950'}`} style={{ left: `calc(50% + ${point.left}px)`, top: `calc(50% + ${point.top}px)` }}>#{idx + 1}</button>;
        })}
      </div>
      <div className="absolute left-2 top-2 z-30 rounded bg-slate-950/85 px-2 py-1 text-[10px] text-slate-200 pointer-events-none">{located.length} GPS locations • Drag to pan • Scroll to zoom • OpenStreetMap</div>
      {selected && <div className="absolute bottom-2 left-2 right-2 z-30 rounded-xl border border-cyan-500/40 bg-slate-950/95 p-2 text-xs">
        <div className="font-bold text-white">#{selectedIndex + 1} {selected.species}</div>
        <div className="mt-0.5 text-[11px] text-slate-300">{selected.spotName || 'Recorded location'} • {selected.bait || 'No bait'} • {selected.lat}, {selected.lng}</div>
      </div>}
      <div className="absolute bottom-1 right-2 z-20 rounded bg-white/85 px-1 text-[9px] text-slate-800">© OpenStreetMap contributors</div>
    </div>
  );
}

const getInitialSampleLogs = () => {
  const now = new Date();
  const formatTimeAgo = (minsAgo) => new Date(now.getTime() - minsAgo * 60000).toISOString();

  return [
    {
      id: 'c-101',
      timestamp: formatTimeAgo(85),
      angler: 'Angler 1',
      species: 'Australian Salmon',
      bait: 'Fresh Bait',
      tideState: 'Rising (Incoming)',
      lengthCm: 42,
      kept: true,
      spotName: 'Venus Bay Beach #1 (Surf)',
      lat: -38.6784,
      lng: 145.8021,
      mapX: 33,
      mapY: 65,
      notes: 'Hit right in the close gutter on incoming tide',
    },
    {
      id: 'c-102',
      timestamp: formatTimeAgo(52),
      angler: 'Angler 1',
      species: 'Australian Salmon',
      bait: 'Lure',
      tideState: 'Rising (Incoming)',
      lengthCm: 39,
      kept: false,
      spotName: 'Venus Bay Beach #1 (Surf)',
      lat: -38.6789,
      lng: 145.803,
      mapX: 38,
      mapY: 69,
      notes: 'Double header on top dropper',
    },
    {
      id: 'c-103',
      timestamp: formatTimeAgo(24),
      angler: 'Angler 2',
      species: 'Dusky Flathead',
      bait: 'Squid',
      tideState: 'High Slack',
      lengthCm: 44,
      kept: true,
      spotName: 'Anderson Inlet (Point Smythe)',
      lat: -38.6435,
      lng: 145.7751,
      mapX: 25,
      mapY: 37,
      notes: 'Prime slot fish on sandy edge near channel drop',
    },
  ];
};

const toSafeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toSafeText = (value, fallback = '') => {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return fallback;
  return String(value);
};

// Resolve an IANA time zone (which automatically accounts for local daylight saving rules) from GPS coordinates
const resolveTimeZoneFromCoords = (lat, lng) => {
  const safeLat = toSafeNumber(lat, -38.6782);
  const safeLng = toSafeNumber(lng, 145.8024);

  try {
    if (safeLat <= -10 && safeLat >= -45 && safeLng >= 112 && safeLng <= 159.5) {
      if (safeLng < 129) return 'Australia/Perth';
      if (safeLng >= 129 && safeLng < 138) return 'Australia/Darwin';
      if (safeLng >= 138 && safeLng < 141 && safeLat < -25.5) return 'Australia/Adelaide';
      if (safeLat >= -29.5 && safeLng < 141) return 'Australia/Brisbane';
      if (safeLat < -39.5 && safeLng >= 144 && safeLng <= 149) return 'Australia/Hobart';
      if (safeLat <= -28.15 && safeLng >= 152.5) return 'Australia/Sydney';
      return 'Australia/Melbourne';
    }

    if (safeLat <= -34 && safeLat >= -48 && safeLng >= 166 && safeLng <= 179) {
      return 'Pacific/Auckland';
    }

    if (safeLat >= 24 && safeLat <= 71 && safeLng >= -170 && safeLng <= -52) {
      if (safeLng < -150) return 'America/Anchorage';
      if (safeLng < -115) return 'America/Los_Angeles';
      if (safeLng < -102) return 'America/Denver';
      if (safeLng < -87) return 'America/Chicago';
      return 'America/New_York';
    }

    if (safeLat >= 49 && safeLat <= 61 && safeLng >= -11 && safeLng <= 2.5) {
      return 'Europe/London';
    }
    if (safeLat >= 36 && safeLat <= 58 && safeLng > 2.5 && safeLng <= 18) {
      return 'Europe/Berlin';
    }

    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      const sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (sysTz) return sysTz;
    }
  } catch {
    // Fallback below
  }

  return 'Australia/Melbourne';
};

// Format a date/timestamp in the resolved GPS local time zone (handles DST automatically)
const formatInTimeZone = (input, timeZone, options = {}) => {
  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) return '';
  const tz = timeZone || 'Australia/Melbourne';
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      return new Intl.DateTimeFormat('en-AU', {
        timeZone: tz,
        ...options,
      }).format(dateObj);
    }
  } catch {
    try {
      return new Intl.DateTimeFormat('en-AU', options).format(dateObj);
    } catch {
      // Fallback below
    }
  }
  return options.second ? dateObj.toTimeString().slice(0, 8) : dateObj.toTimeString().slice(0, 5);
};

// Compute a calendar day key in the GPS local time zone so "today" aligns with local GPS time
const getLocalDayKey = (input, timeZone) => {
  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) return '';
  const tz = timeZone || 'Australia/Melbourne';
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(dateObj);
    }
  } catch {
    // Fallback below
  }
  return dateObj.toDateString();
};

// Format a date/timestamp as an ISO-like local timestamp string (with offset & DST) in the GPS time zone
const formatLocalIsoWithOffset = (input, timeZone) => {
  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) return '';
  const tz = timeZone || 'Australia/Melbourne';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
      hour12: false,
    }).formatToParts(dateObj);
    const getPart = (type) => parts.find((p) => p.type === type)?.value || '00';
    const year = getPart('year');
    const month = getPart('month');
    const day = getPart('day');
    const hour = getPart('hour');
    const minute = getPart('minute');
    const second = getPart('second');
    const millis = getPart('fractionalSecond');
    const utcEquivalentMs = Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
      Number(millis)
    );
    const offsetMinutes = Math.round((utcEquivalentMs - dateObj.getTime()) / 60000);
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const absMins = Math.abs(offsetMinutes);
    const offH = String(Math.floor(absMins / 60)).padStart(2, '0');
    const offM = String(absMins % 60).padStart(2, '0');

    return `${year}-${month}-${day}T${hour}:${minute}:${second}.${millis}${sign}${offH}:${offM}`;
  } catch {
    return dateObj.toISOString();
  }
};

export default function App() {
  const [viewMode, setViewMode] = React.useState('split');
  const [iosTab, setIosTab] = React.useState('fishing');
  const [mapZoom, setMapZoom] = React.useState(1.25);

  const [jettyTideData, setJettyTideData] = React.useState({
    loading: true,
    error: null,
    channelName: 'Jetty Tide Sensor',
    field3Label: 'Tide Height in Centimetres',
    latestCm: null,
    latestTimestamp: null,
    points: [],
    lastFetchedAt: null,
  });

  const [expectedSpecies, setExpectedSpecies] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.ACTIVE_SPECIES);
      return saved
        ? JSON.parse(saved)
        : ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    } catch {
      return ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    }
  });

  const [previouslySelectedSpecies, setPreviouslySelectedSpecies] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.PAST_SPECIES);
      return saved
        ? JSON.parse(saved)
        : ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    } catch {
      return ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    }
  });

  const [customSpeciesRules, setCustomSpeciesRules] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.CUSTOM_SPECIES_RULES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTideState, setActiveTideState] = React.useState(() => {
    try {
      return safeStorage.getItem(STORAGE_KEYS.ACTIVE_TIDE) || 'Rising (Incoming)';
    } catch {
      return 'Rising (Incoming)';
    }
  });

  const [anglerName, setAnglerName] = React.useState(() => {
    try {
      const savedName = safeStorage.getItem(STORAGE_KEYS.ANGLER_NAME);
      return savedName !== null && savedName.trim() !== '' ? savedName : 'Angler 1';
    } catch {
      return 'Angler 1';
    }
  });

  const [isNamePromptOpen, setIsNamePromptOpen] = React.useState(() => {
    try {
      return safeStorage.getItem(STORAGE_KEYS.NAME_PROMPTED_ON_OPEN) !== 'true';
    } catch {
      return true;
    }
  });

  const [namePromptValue, setNamePromptValue] = React.useState(() => {
    try {
      const savedName = safeStorage.getItem(STORAGE_KEYS.ANGLER_NAME);
      return savedName && savedName !== 'Angler 1' ? savedName : '';
    } catch {
      return '';
    }
  });

  const [namePromptError, setNamePromptError] = React.useState('');

  const [catchLogs, setCatchLogs] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.CATCH_LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentSpot, setCurrentSpot] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.CURRENT_SPOT);
      return saved ? JSON.parse(saved) : VENUS_BAY_SPOTS[0];
    } catch {
      return VENUS_BAY_SPOTS[0];
    }
  });

  const [gpsStatus, setGpsStatus] = React.useState(() => ({
    mode: 'fallback',
    coords: null,
    accuracy: null,
  }));

  const [gpsUpdatedAt, setGpsUpdatedAt] = React.useState(() => new Date());
  const [nowClock, setNowClock] = React.useState(() => new Date());
  const [bomTideForecast, setBomTideForecast] = React.useState({ stationId: null, events: [], fetchedAt: null, loading: false, error: null });

  const [customBaits, setCustomBaits] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.CUSTOM_BAITS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [expectedBaits, setExpectedBaits] = React.useState(() => {
    try {
      const saved = safeStorage.getItem(STORAGE_KEYS.ACTIVE_BAITS);
      return saved
        ? JSON.parse(saved)
        : [
            'Whitebait',
            'Pilchards',
            'Squid',
            'Chicken',
            'Lure',
            'Soft Plastic',
            'Yabbies',
            'Fresh Bait',
          ];
    } catch {
      return [
        'Whitebait',
        'Pilchards',
        'Squid',
        'Chicken',
        'Lure',
        'Soft Plastic',
        'Yabbies',
        'Fresh Bait',
      ];
    }
  });

  const [selectedBait, setSelectedBait] = React.useState(() => {
    try {
      return safeStorage.getItem(STORAGE_KEYS.SELECTED_BAIT) || 'Pilchards';
    } catch {
      return 'Pilchards';
    }
  });

  const [lastLoggedToast, setLastLoggedToast] = React.useState(null);
  const [justTappedSpecies, setJustTappedSpecies] = React.useState(null);
  const [isSpeciesSearchOpen, setIsSpeciesSearchOpen] = React.useState(false);
  const [isBaitSearchOpen, setIsBaitSearchOpen] = React.useState(false);
  const [speciesSearchQuery, setSpeciesSearchQuery] = React.useState('');
  const [baitSearchQuery, setBaitSearchQuery] = React.useState('');
  const [pinSearchedItem, setPinSearchedItem] = React.useState(true);

  const [newSpeciesInput, setNewSpeciesInput] = React.useState('');
  const [newSpeciesSizeInput, setNewSpeciesSizeInput] = React.useState('');
  const [newSpeciesBagInput, setNewSpeciesBagInput] = React.useState('');
  const [newBaitInput, setNewBaitInput] = React.useState('');

  const [editingCatch, setEditingCatch] = React.useState(null);
  const [inspectingSpecies, setInspectingSpecies] = React.useState(null);

  const [pcSpeciesFilter, setPcSpeciesFilter] = React.useState('ALL');
  const [pcBaitFilter, setPcBaitFilter] = React.useState('ALL');
  const [pcTideFilter, setPcTideFilter] = React.useState('ALL');
  const [pcAnglerFilter, setPcAnglerFilter] = React.useState('ALL');
  const [pcDateFrom, setPcDateFrom] = React.useState('');
  const [pcDateTo, setPcDateTo] = React.useState('');
  const [selectedMapCatchId, setSelectedMapCatchId] = React.useState(null);
  const [isCatchMapFullscreen, setIsCatchMapFullscreen] = React.useState(false);
  const [showIndividualRowsInPc, setShowIndividualRowsInPc] = React.useState(false);
  const mapSectionRef = React.useRef(null);

  const [activeTripId, setActiveTripId] = React.useState(() => {
    const nowIso = new Date().toISOString();
    return `trip_${nowIso.replace(/[:.]/g, '-')}`;
  });
  const [tripStartedAt, setTripStartedAt] = React.useState(() => new Date().toISOString());
  const [firestoreSyncStatus, setFirestoreSyncStatus] = React.useState('Recording enabled — catches will be saved to the current trip');
  const [firestoreDocCount, setFirestoreDocCount] = React.useState(0);
  const [firestoreUserId, setFirestoreUserId] = React.useState(null);
  const [isRetrieveModalOpen, setIsRetrieveModalOpen] = React.useState(false);
  const [retrieveStartDate, setRetrieveStartDate] = React.useState('');
  const [retrieveEndDate, setRetrieveEndDate] = React.useState('');
  const [isRetrievingFirestore, setIsRetrievingFirestore] = React.useState(false);
  const [retrieveNotice, setRetrieveNotice] = React.useState(null);
  const [isViewingRetrievedData, setIsViewingRetrievedData] = React.useState(false);
  const [retrievedCatchLogs, setRetrievedCatchLogs] = React.useState([]);
  // Recording is enabled when TideLog opens; a successful historical retrieval locks it.
  const [isTripActive, setIsTripActive] = React.useState(true);
  const lastSavedSignatureRef = React.useRef('');
  const syncPausedRef = React.useRef(false);
  const isInitialFirestoreMountRef = React.useRef(true);

  const gpsTimeZone = React.useMemo(() => {
    const lat = toSafeNumber(gpsStatus?.mode === 'live' ? gpsStatus?.coords?.lat : currentSpot?.lat, -38.6782);
    const lng = toSafeNumber(gpsStatus?.mode === 'live' ? gpsStatus?.coords?.lng : currentSpot?.lng, 145.8024);
    return resolveTimeZoneFromCoords(lat, lng);
  }, [gpsStatus?.coords?.lat, gpsStatus?.coords?.lng, currentSpot?.lat, currentSpot?.lng]);

  const formatLocalTime = React.useCallback(
    (input, options = { hour: '2-digit', minute: '2-digit' }) =>
      formatInTimeZone(input, gpsTimeZone, options),
    [gpsTimeZone]
  );

  const formatLocalDate = React.useCallback(
    (input, options = { year: 'numeric', month: '2-digit', day: '2-digit' }) =>
      formatInTimeZone(input, gpsTimeZone, options),
    [gpsTimeZone]
  );

  const formatLocalDateTime = React.useCallback(
    (input) =>
      formatInTimeZone(input, gpsTimeZone, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    [gpsTimeZone]
  );

  const sessionElapsedLabel = React.useMemo(() => {
    const startMs = new Date(tripStartedAt).getTime();
    const nowMs = nowClock.getTime();
    if (Number.isNaN(startMs) || nowMs <= startMs) return '0m';
    const totalMins = Math.floor((nowMs - startMs) / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }, [tripStartedAt, nowClock]);

  const fetchJettyTide = React.useCallback(async () => {
    setJettyTideData((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;
      const response = await fetch(THINGSPEAK_FEED_API_URL, {
        cache: 'no-store',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (timeoutId) clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error(`ThingSpeak request failed (${response.status})`);
      }
      const data = await response.json();
      const rawFeeds = Array.isArray(data?.feeds) ? data.feeds : [];
      const sixHoursAgoMs = Date.now() - 6 * 60 * 60 * 1000;

      const parsedAll = rawFeeds
        .map((entry) => {
          const val =
            entry?.field3 !== null && entry?.field3 !== undefined && entry?.field3 !== ''
              ? Number(entry.field3)
              : null;
          const timeMs = entry?.created_at ? new Date(entry.created_at).getTime() : NaN;
          if (val === null || Number.isNaN(val) || Number.isNaN(timeMs)) return null;
          return {
            entryId: entry.entry_id,
            cm: val,
            timestamp: entry.created_at,
            timeMs,
          };
        })
        .filter(Boolean);

      const recentSixHours = parsedAll.filter((pt) => pt.timeMs >= sixHoursAgoMs);
      const chartPoints = recentSixHours.length > 0 ? recentSixHours : parsedAll.slice(-48);
      const latestPoint = parsedAll.length > 0 ? parsedAll[parsedAll.length - 1] : null;

      setJettyTideData({
        loading: false,
        error: null,
        channelName: data?.channel?.name || `Channel ${THINGSPEAK_CHANNEL_ID}`,
        field3Label: data?.channel?.field3 || 'Tide Height in Centimetres',
        latestCm: latestPoint ? latestPoint.cm : null,
        latestTimestamp: latestPoint ? latestPoint.timestamp : null,
        points: chartPoints,
        lastFetchedAt: new Date().toISOString(),
      });
    } catch (err) {
      setJettyTideData((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || 'Unable to load ThingSpeak jetty tide feed',
      }));
    }
  }, []);

  const handleSaveInitialName = React.useCallback(
    (e) => {
      if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      const trimmed = namePromptValue.trim();
      if (!trimmed) {
        setNamePromptError('Please enter your name or choose Skip.');
        return;
      }
      setAnglerName(trimmed);
      safeStorage.setItem(STORAGE_KEYS.ANGLER_NAME, trimmed);
      safeStorage.setItem(STORAGE_KEYS.NAME_PROMPTED_ON_OPEN, 'true');
      setNamePromptError('');
      setIsNamePromptOpen(false);
    },
    [namePromptValue]
  );

  const handleSkipInitialName = React.useCallback(() => {
    safeStorage.setItem(STORAGE_KEYS.NAME_PROMPTED_ON_OPEN, 'true');
    setNamePromptError('');
    setIsNamePromptOpen(false);
  }, []);

  React.useEffect(() => {
    fetchJettyTide();
    const pollInterval = setInterval(fetchJettyTide, 60000);
    return () => clearInterval(pollInterval);
  }, [fetchJettyTide]);

  React.useEffect(() => {
    const clockTimer = setInterval(() => {
      setNowClock(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const handleRefreshGpsFix = React.useCallback(() => {
    setGpsUpdatedAt(new Date());
    if (typeof navigator !== 'undefined' && navigator.geolocation?.getCurrentPosition) {
      try {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;
            setGpsStatus({
              mode: 'live',
              coords: {
                lat: Number(latitude.toFixed(5)),
                lng: Number(longitude.toFixed(5)),
              },
              accuracy: Math.round(accuracy),
            });
            setGpsUpdatedAt(new Date());
          },
          () => {
            setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
            setGpsUpdatedAt(new Date());
          },
          { enableHighAccuracy: true, maximumAge: 0, timeout: 8000 }
        );
      } catch {
        setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
      }
    }
  }, []);

  const getSpeciesRule = (speciesName) => {
    const preset = MASTER_SPECIES_LIST.find(
      (s) => s.name.toLowerCase() === speciesName.toLowerCase()
    );
    if (preset) return preset;

    const custom = customSpeciesRules[speciesName];
    if (custom) return custom;

    return {
      name: speciesName,
      sizeRule: 'Check VIC Regs',
      minCm: null,
      maxCm: null,
      bagLimit: null,
      ruleNote: 'Custom species',
    };
  };

  const evaluateLegalLength = (speciesName, lengthCm) => {
    if (!lengthCm || isNaN(lengthCm)) return null;
    const rule = getSpeciesRule(speciesName);
    if (rule.bagLimit === 0) {
      return { status: 'illegal', label: 'Protected / Toxic — Release' };
    }
    if (rule.minCm && lengthCm < rule.minCm) {
      return {
        status: 'undersize',
        label: `Undersize (Min ${rule.minCm}cm)`,
      };
    }
    if (rule.maxCm && lengthCm > rule.maxCm) {
      return {
        status: 'oversize',
        label: `Oversize Slot (Max ${rule.maxCm}cm)`,
      };
    }
    return { status: 'legal', label: 'Legal Size' };
  };

  React.useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
      return;
    }
    let watchId;
    try {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          setGpsStatus({
            mode: 'live',
            coords: {
              lat: Number(latitude.toFixed(5)),
              lng: Number(longitude.toFixed(5)),
            },
            accuracy: Math.round(accuracy),
          });
          setGpsUpdatedAt(new Date());
        },
        () => {
          setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 8000 }
      );
    } catch {
      setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
    }
    return () => {
      if (watchId !== undefined && navigator.geolocation?.clearWatch) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.ACTIVE_SPECIES, JSON.stringify(expectedSpecies));
    setPreviouslySelectedSpecies((prev) => {
      const merged = Array.from(new Set([...expectedSpecies, ...prev]));
      safeStorage.setItem(STORAGE_KEYS.PAST_SPECIES, JSON.stringify(merged));
      return merged;
    });
  }, [expectedSpecies]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.CUSTOM_SPECIES_RULES, JSON.stringify(customSpeciesRules));
  }, [customSpeciesRules]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.ACTIVE_TIDE, activeTideState);
  }, [activeTideState]);

  React.useEffect(() => {
    const trimmed = anglerName.trim();
    const valueToPersist = trimmed || 'Angler 1';
    safeStorage.setItem(STORAGE_KEYS.ANGLER_NAME, valueToPersist);
    if (trimmed) {
      safeStorage.setItem(STORAGE_KEYS.NAME_PROMPT_SHOWN, 'true');
      safeStorage.setItem(STORAGE_KEYS.NAME_PROMPTED_ON_OPEN, 'true');
    }
  }, [anglerName]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.CUSTOM_BAITS, JSON.stringify(customBaits));
  }, [customBaits]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.ACTIVE_BAITS, JSON.stringify(expectedBaits));
  }, [expectedBaits]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.SELECTED_BAIT, selectedBait);
  }, [selectedBait]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.CATCH_LOGS, JSON.stringify(catchLogs));
  }, [catchLogs]);

  React.useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.CURRENT_SPOT, JSON.stringify(currentSpot));
  }, [currentSpot]);

  React.useEffect(() => {
    const ctx = getFishingLogFirestore();
    if (!ctx?.db || !ctx?.auth) {
      setFirestoreSyncStatus('Firestore unavailable in current environment');
      return;
    }

    let unsubscribeSnapshot = () => {};
    try {
      const colRef = collection(ctx.db, FIRESTORE_COLLECTION);
      unsubscribeSnapshot = onSnapshot(
        colRef,
        (snap) => {
          setFirestoreDocCount(snap.size);
        },
        (err) => {
          if (!isViewingRetrievedData) {
            setFirestoreSyncStatus(`Firestore watch: ${err?.message || 'waiting'}`);
          }
        }
      );
    } catch {
      // Ignore watch error if offline
    }

    const unsubscribeAuth = onAuthStateChanged(ctx.auth, (user) => {
      if (user?.uid) {
        setFirestoreUserId(user.uid);
      }
    });

    signInAnonymously(ctx.auth)
      .then((cred) => {
        if (cred?.user?.uid) {
          setFirestoreUserId(cred.user.uid);
        }
      })
      .catch(() => {
        // Proceed with write attempt even if anonymous auth is disabled
      });

    return () => {
      try {
        unsubscribeSnapshot();
      } catch {
        // Ignore cleanup errors
      }
      try {
        unsubscribeAuth();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [isViewingRetrievedData]);

  const syncSnapshotToFirestore = React.useCallback(
    async (forceWrite = false) => {
      if (syncPausedRef.current) return;
      if (!isTripActive) {
        setFirestoreSyncStatus('Recording and Firestore auto-save are locked — select "Current Trip" or "Start New Trip" first');
        return;
      }
      if (isViewingRetrievedData) {
        setFirestoreSyncStatus('Historical records are view-only — select "Current Trip" to resume recording');
        return;
      }

      const ctx = getFishingLogFirestore();
      if (!ctx?.db) {
        setFirestoreSyncStatus('Firestore client not initialized');
        return;
      }

      const todayIso = getLocalDayKey(new Date(), gpsTimeZone) || new Date().toISOString().slice(0, 10);
      const nowObj = new Date();
      const localTimeStr = formatLocalTime(nowObj, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const localIsoTimestamp = formatLocalIsoWithOffset(nowObj, gpsTimeZone);
      const safeTripId =
        activeTripId || `trip_${nowObj.toISOString().replace(/[:.]/g, '-')}`;
      const tripDocId = `snapshot_${todayIso}_${safeTripId}`;
      const localCatchLogs = catchLogs.map((entry) => ({
        ...entry,
        tripId: safeTripId,
        timestamp: entry?.timestamp
          ? formatLocalIsoWithOffset(entry.timestamp, gpsTimeZone)
          : entry?.timestamp,
        localTimestamp: entry?.timestamp
          ? formatLocalIsoWithOffset(entry.timestamp, gpsTimeZone)
          : entry?.localTimestamp,
        localTimeZone: gpsTimeZone,
      }));
      const payload = {
        projectId: FIRESTORE_PROJECT_ID,
        tripId: safeTripId,
        tripStartedAt,
        angler: anglerName.trim() || 'Angler 1',
        activeTideState,
        currentSpot,
        expectedSpecies,
        expectedBaits,
        customBaits,
        customSpeciesRules,
        selectedBait,
        catchLogs: localCatchLogs,
        totalCatches: catchLogs.length,
        timeZone: gpsTimeZone,
        localTime: localTimeStr,
        localDate: todayIso,
        timestamp: localIsoTimestamp,
        updatedAtLocal: localIsoTimestamp,
        updatedAtIso: localIsoTimestamp,
        updatedAt: serverTimestamp(),
      };

      const signature = JSON.stringify({
        tripId: payload.tripId,
        angler: payload.angler,
        activeTideState: payload.activeTideState,
        currentSpot: payload.currentSpot,
        expectedSpecies: payload.expectedSpecies,
        expectedBaits: payload.expectedBaits,
        selectedBait: payload.selectedBait,
        catchLogs: payload.catchLogs,
        timeZone: payload.timeZone,
      });

      if (!forceWrite && signature === lastSavedSignatureRef.current) {
        return;
      }

      try {
        setFirestoreSyncStatus(`Auto-saving trip (${safeTripId}) to Firestore...`);
        const latestDocRef = doc(ctx.db, FIRESTORE_COLLECTION, 'latest_snapshot');
        const tripDocRef = doc(ctx.db, FIRESTORE_COLLECTION, tripDocId);

        await Promise.all([
          setDoc(latestDocRef, payload, { merge: true }),
          setDoc(tripDocRef, payload, { merge: true }),
        ]);

        lastSavedSignatureRef.current = signature;
        setFirestoreSyncStatus(
          `Auto-saved trip to Firestore (${FIRESTORE_PROJECT_ID}) at ${localTimeStr}`
        );
      } catch (err) {
        setFirestoreSyncStatus(
          `Firestore sync error: ${err?.message || 'permission or network error'}`
        );
      }
    },
    [
      isViewingRetrievedData,
      isTripActive,
      activeTripId,
      tripStartedAt,
      anglerName,
      activeTideState,
      currentSpot,
      expectedSpecies,
      expectedBaits,
      customBaits,
      customSpeciesRules,
      selectedBait,
      catchLogs,
      gpsTimeZone,
      formatLocalTime,
    ]
  );

  React.useEffect(() => {
    if (isRetrievingFirestore || syncPausedRef.current) return;
    if (!isTripActive) {
      setFirestoreSyncStatus('Recording is locked — select "Current Trip" to resume catch logging');
      return;
    }
    if (isViewingRetrievedData) {
      setFirestoreSyncStatus('Historical records are view-only — select Current Trip to resume recording');
      return;
    }

    // Do not write an empty/restored local snapshot to Firestore just because
    // the app has opened. The first actual change (such as a logged catch) saves it.
    if (isInitialFirestoreMountRef.current) {
      isInitialFirestoreMountRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      syncSnapshotToFirestore(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [syncSnapshotToFirestore, isViewingRetrievedData, isTripActive, isRetrievingFirestore]);

  const handleRetrieveFirestoreRange = React.useCallback(async () => {
    const startKey = (retrieveStartDate || '').trim();
    const endKey = (retrieveEndDate || retrieveStartDate || '').trim();
    if (!startKey && !endKey) {
      setRetrieveNotice('Select a start day or day range to retrieve.');
      return;
    }

    const fromKey = startKey || endKey;
    const toKey = endKey || startKey;
    const minKey = fromKey <= toKey ? fromKey : toKey;
    const maxKey = fromKey <= toKey ? toKey : fromKey;

    const ctx = getFishingLogFirestore();
    if (!ctx?.db) {
      setRetrieveNotice('Firestore client is not initialized.');
      return;
    }

    syncPausedRef.current = true;
    setIsRetrievingFirestore(true);
    setRetrieveNotice(null);

    try {
      const colRef = collection(ctx.db, FIRESTORE_COLLECTION);
      const querySnapshot = await getDocs(colRef);

      const currentAnglerTrimmed = (anglerName || '').trim();
      const canRetrieveAllAnglers = currentAnglerTrimmed === 'PhilipL';

      const matchedDocs = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const docId = docSnap.id || '';
        const stripSnapshotPrefix = docId.startsWith('snapshot_')
          ? docId.slice('snapshot_'.length)
          : '';
        const dateFromDocId =
          stripSnapshotPrefix.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(stripSnapshotPrefix)
            ? stripSnapshotPrefix.slice(0, 10)
            : '';
        const rawDate =
          data.localDate ||
          dateFromDocId ||
          (data.timestamp ? getLocalDayKey(data.timestamp, gpsTimeZone) : '') ||
          (data.updatedAtIso ? getLocalDayKey(data.updatedAtIso, gpsTimeZone) : '');

        const normalizedDate = String(rawDate || '').slice(0, 10);
        if (normalizedDate && normalizedDate >= minKey && normalizedDate <= maxKey) {
          const docAngler = String(data.angler || 'Angler 1').trim();
          const rawList = Array.isArray(data.catchLogs) ? data.catchLogs : [];
          const filteredList = canRetrieveAllAnglers
            ? rawList
            : rawList.filter(
                (entry) =>
                  entry &&
                  typeof entry === 'object' &&
                  String(entry.angler || docAngler).trim() === currentAnglerTrimmed
              );

          if (canRetrieveAllAnglers || docAngler === currentAnglerTrimmed || filteredList.length > 0) {
            const resolvedTripId =
              data.tripId ||
              (dateFromDocId && stripSnapshotPrefix.length > 11
                ? stripSnapshotPrefix.slice(11)
                : docId);
            matchedDocs.push({
              id: docId,
              tripId: resolvedTripId,
              date: normalizedDate,
              data: {
                ...data,
                catchLogs: filteredList,
              },
            });
          }
        }
      });

      matchedDocs.sort((a, b) => a.date.localeCompare(b.date));

      if (matchedDocs.length === 0) {
        setRetrieveNotice(
          canRetrieveAllAnglers
            ? `No Firestore records found between ${minKey} and ${maxKey}.`
            : `No Firestore records found for angler "${currentAnglerTrimmed || 'Angler 1'}" between ${minKey} and ${maxKey}.`
        );
        setIsRetrievingFirestore(false);
        return;
      }

      const mergedCatchesMap = new Map();
      matchedDocs.forEach(({ tripId: docTripId, data }) => {
        const list = Array.isArray(data.catchLogs) ? data.catchLogs : [];
        const entryTripId = data.tripId || docTripId;
        list.forEach((entry, idx) => {
          if (!entry || typeof entry !== 'object') return;
          const uniqueKey =
            `${entryTripId || 'trip'}-` +
            (entry.id ||
              `${entry.timestamp || data.timestamp || ''}-${entry.species || ''}-${
                entry.bait || ''
              }-${idx}`);
          mergedCatchesMap.set(uniqueKey, {
            ...entry,
            tripId: entry.tripId || entryTripId,
            id: entry.id || `retrieved-${uniqueKey}`,
            timestamp:
              entry.timestamp ||
              entry.localTimestamp ||
              data.timestamp ||
              data.updatedAtLocal ||
              new Date().toISOString(),
            angler: entry.angler || data.angler || 'Angler 1',
            species: entry.species || 'Australian Salmon',
            bait: entry.bait || data.selectedBait || 'Unspecified',
            tideState: entry.tideState || data.activeTideState || 'Rising (Incoming)',
            kept: entry.kept !== undefined ? Boolean(entry.kept) : true,
            spotName: entry.spotName || data.currentSpot?.name || 'Venus Bay Beach #1 (Surf)',
            lat: toSafeNumber(entry.lat ?? data.currentSpot?.lat, -38.6782),
            lng: toSafeNumber(entry.lng ?? data.currentSpot?.lng, 145.8024),
          });
        });
      });

      const restoredLogs = Array.from(mergedCatchesMap.values()).sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        if (Number.isNaN(timeA) || Number.isNaN(timeB)) return 0;
        return timeB - timeA;
      });

      // Historical Firestore records are held separately from the current trip.
      // Retrieval must never modify the live trip catch list or its settings.
      setRetrievedCatchLogs(restoredLogs);
      setIsViewingRetrievedData(true);
      // Once historical data has been retrieved, lock catch recording and auto-save.
      // Current Trip resumes the existing trip; Start New Trip creates a fresh trip.
      setIsTripActive(false);

      setPcSpeciesFilter('ALL');
      setPcBaitFilter('ALL');
      setPcTideFilter('ALL');
      setPcAnglerFilter('ALL');
      setPcDateFrom('');
      setPcDateTo('');
      setSelectedMapCatchId(null);
      setShowIndividualRowsInPc(true);
      setViewMode('pc');

      setFirestoreSyncStatus(
        `Viewing ${restoredLogs.length} historical catches (${minKey} to ${maxKey}) • Read-only; current trip remains separate`
      );
      setIsRetrievingFirestore(false);
      setIsRetrieveModalOpen(false);
    } catch (err) {
      syncPausedRef.current = isViewingRetrievedData || !isTripActive;
      setRetrieveNotice(
        `Firestore retrieval error: ${err?.message || 'unable to query collection'}`
      );
      setIsRetrievingFirestore(false);
    }
  }, [retrieveStartDate, retrieveEndDate, anglerName, gpsTimeZone, isViewingRetrievedData, isTripActive]);

  React.useEffect(() => {
    if (!lastLoggedToast) return;
    const timer = setTimeout(() => {
      setLastLoggedToast(null);
    }, 5500);
    return () => clearTimeout(timer);
  }, [lastLoggedToast]);

  const todayLogs = React.useMemo(() => {
    const todayKey = getLocalDayKey(new Date(), gpsTimeZone);
    return catchLogs.filter((c) => getLocalDayKey(c.timestamp, gpsTimeZone) === todayKey);
  }, [catchLogs, gpsTimeZone]);

  const pcSourceLogs = isViewingRetrievedData ? retrievedCatchLogs : catchLogs;

  const pcFilteredLogs = React.useMemo(() => {
    return pcSourceLogs
      .map((entry, originalIndex) => ({
        ...entry,
        _pinKey: `${entry.tripId || 'trip'}-${entry.id || 'catch'}-${originalIndex}`,
        _resolvedId: entry.id || `${entry.tripId || 'trip'}-${entry.species || 'catch'}-${originalIndex}`,
      }))
      .filter((c) => {
        const matchesSpecies = pcSpeciesFilter === 'ALL' || c.species === pcSpeciesFilter;
        const matchesBait = pcBaitFilter === 'ALL' || c.bait === pcBaitFilter;
        const matchesTide =
          pcTideFilter === 'ALL' || (c.tideState || 'Unspecified') === pcTideFilter;
        const matchesAngler =
          pcAnglerFilter === 'ALL' || (c.angler || 'Angler 1') === pcAnglerFilter;
        const catchDate = getLocalDayKey(c.timestamp, gpsTimeZone);
        const matchesFromDate = !pcDateFrom || (catchDate && catchDate >= pcDateFrom);
        const matchesToDate = !pcDateTo || (catchDate && catchDate <= pcDateTo);
        return matchesSpecies && matchesBait && matchesTide && matchesAngler && matchesFromDate && matchesToDate;
      });
  }, [pcSourceLogs, pcSpeciesFilter, pcBaitFilter, pcTideFilter, pcAnglerFilter, pcDateFrom, pcDateTo, gpsTimeZone]);

  const hasActivePcFilter =
    pcSpeciesFilter !== 'ALL' ||
    pcBaitFilter !== 'ALL' ||
    pcTideFilter !== 'ALL' ||
    pcAnglerFilter !== 'ALL' ||
    Boolean(pcDateFrom || pcDateTo);

  const analyticsLogs = isViewingRetrievedData || hasActivePcFilter ? pcFilteredLogs : todayLogs;
  const analyticsScopeLabel = isViewingRetrievedData
    ? 'Retrieved Range'
    : hasActivePcFilter
    ? 'Filtered'
    : 'Today';

  const handleSelectPinOnMap = React.useCallback(
    (catchId, options = {}) => {
      const { scrollIntoView = false, forceSelect = false } = options;
      const targetEntry = pcFilteredLogs.find((item, idx) => {
        const fallbackKey = `${item.tripId || 'trip'}-${item.id || 'catch'}-${idx}`;
        return (
          item._resolvedId === catchId ||
          item._pinKey === catchId ||
          item.id === catchId ||
          fallbackKey === catchId
        );
      });
      const resolvedId = targetEntry ? targetEntry._resolvedId || targetEntry._pinKey : catchId;

      setSelectedMapCatchId((prev) => {
        if (forceSelect) return resolvedId;
        return prev === resolvedId ? null : resolvedId;
      });

      if (scrollIntoView && mapSectionRef.current) {
        mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    [pcFilteredLogs]
  );

  React.useEffect(() => {
    if (!selectedMapCatchId) return;
    const stillVisible = pcFilteredLogs.some(
      (item) => item._resolvedId === selectedMapCatchId || item._pinKey === selectedMapCatchId
    );
    if (!stillVisible) {
      setSelectedMapCatchId(null);
    }
  }, [pcFilteredLogs, selectedMapCatchId]);

  const speciesRunningTotals = React.useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      counts[c.species] = (counts[c.species] || 0) + 1;
    });
    return counts;
  }, [todayLogs]);

  const pcSpeciesTotals = React.useMemo(() => {
    const counts = {};
    analyticsLogs.forEach((c) => {
      counts[c.species] = (counts[c.species] || 0) + 1;
    });
    return counts;
  }, [analyticsLogs]);

  const speciesKeptTotals = React.useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      if (c.kept) {
        counts[c.species] = (counts[c.species] || 0) + 1;
      }
    });
    return counts;
  }, [todayLogs]);

  const baitRunningTotals = React.useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      counts[c.bait] = (counts[c.bait] || 0) + 1;
    });
    return counts;
  }, [todayLogs]);

  const pcBaitTotals = React.useMemo(() => {
    const counts = {};
    analyticsLogs.forEach((c) => {
      counts[c.bait] = (counts[c.bait] || 0) + 1;
    });
    return counts;
  }, [analyticsLogs]);

  const tideDistinctSpecies = React.useMemo(() => {
    const map = {};
    const sourceLogs = isViewingRetrievedData || hasActivePcFilter ? pcFilteredLogs : catchLogs;
    sourceLogs.forEach((c) => {
      const key = c.tideState || 'Unspecified';
      if (!map[key]) {
        map[key] = new Set();
      }
      map[key].add(c.species);
    });
    return map;
  }, [isViewingRetrievedData, hasActivePcFilter, pcFilteredLogs, catchLogs]);

  const tideAggregatedSpeciesRows = React.useMemo(() => {
    const rows = TIDE_STATES.map((tide) => {
      const matchingLogs = pcFilteredLogs.filter(
        (c) => (c.tideState || 'Unspecified') === tide.id
      );
      const distinctSpecies = Array.from(new Set(matchingLogs.map((c) => c.species)));
      const baitsUsed = Array.from(new Set(matchingLogs.map((c) => c.bait)));
      const spotsVisited = Array.from(new Set(matchingLogs.map((c) => c.spotName)));
      return {
        tideId: tide.id,
        shortLabel: tide.shortLabel,
        detail: tide.detail,
        badgeClass: tide.badgeClass,
        speciesCount: distinctSpecies.length,
        speciesList: distinctSpecies,
        totalFishCount: matchingLogs.length,
        baitsUsed,
        spotsVisited,
      };
    });

    const unspecifiedLogs = pcFilteredLogs.filter(
      (c) => !c.tideState || !TIDE_STATES.some((t) => t.id === c.tideState)
    );
    if (unspecifiedLogs.length > 0) {
      const distinctUnspecified = Array.from(new Set(unspecifiedLogs.map((c) => c.species)));
      rows.push({
        tideId: 'Unspecified',
        shortLabel: 'Unspecified',
        detail: '',
        badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
        speciesCount: distinctUnspecified.length,
        speciesList: distinctUnspecified,
        totalFishCount: unspecifiedLogs.length,
        baitsUsed: Array.from(new Set(unspecifiedLogs.map((c) => c.bait))),
        spotsVisited: Array.from(new Set(unspecifiedLogs.map((c) => c.spotName))),
      });
    }

    return rows.filter((r) => pcTideFilter === 'ALL' || r.tideId === pcTideFilter);
  }, [pcFilteredLogs, pcTideFilter]);

  const extraCaughtSpeciesToday = React.useMemo(() => {
    const caughtNames = Object.keys(speciesRunningTotals);
    return caughtNames.filter((name) => !expectedSpecies.includes(name));
  }, [speciesRunningTotals, expectedSpecies]);

  const handleLogCatch = (speciesName, overrideBait = null) => {
    if (!isTripActive || isViewingRetrievedData) return;
    const activeBaitToUse = overrideBait || selectedBait || 'Unspecified';
    const isLiveGps = gpsStatus.mode === 'live';

    const baseLat = isLiveGps ? gpsStatus.coords.lat : currentSpot.lat;
    const baseLng = isLiveGps ? gpsStatus.coords.lng : currentSpot.lng;

    const newCatch = {
      id: `catch-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      angler: anglerName.trim() || 'Angler 1',
      species: speciesName,
      bait: activeBaitToUse,
      tideState: activeTideState,
      lengthCm: null,
      kept: getSpeciesRule(speciesName).bagLimit !== 0,
      spotName: isLiveGps ? 'Live GPS Fix' : currentSpot.name,
      lat: Number(baseLat.toFixed(5)),
      lng: Number(baseLng.toFixed(5)),
      notes: '',
    };

    setCatchLogs((prev) => [newCatch, ...prev]);
    setJustTappedSpecies(speciesName);
    setTimeout(() => setJustTappedSpecies(null), 450);

    setLastLoggedToast(newCatch);
  };

  const handleDecrementSpecies = (e, speciesName) => {
    e.stopPropagation();
    if (!isTripActive || isViewingRetrievedData) return;
    const todayKey = getLocalDayKey(new Date(), gpsTimeZone);
    const latestMatch = catchLogs.find(
      (c) =>
        c.species === speciesName && getLocalDayKey(c.timestamp, gpsTimeZone) === todayKey
    );
    if (!latestMatch) return;

    setCatchLogs((prev) => prev.filter((item) => item.id !== latestMatch.id));
    if (lastLoggedToast?.id === latestMatch.id) {
      setLastLoggedToast(null);
    }
  };

  const handleUndoCatch = (catchId) => {
    if (!isTripActive || isViewingRetrievedData) return;
    setCatchLogs((prev) => prev.filter((item) => item.id !== catchId));
    if (lastLoggedToast?.id === catchId) {
      setLastLoggedToast(null);
    }
  };

  const handleUpdateCatch = (updated) => {
    if (!isTripActive || isViewingRetrievedData) return;
    setCatchLogs((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setEditingCatch(null);
  };

  const handleStartNewTrip = () => {
    const nowIso = new Date().toISOString();
    const nextTripId = `trip_${nowIso.replace(/[:.]/g, '-')}_${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    syncPausedRef.current = false;
    setIsViewingRetrievedData(false);
    setIsTripActive(true);
    lastSavedSignatureRef.current = '';
    setActiveTripId(nextTripId);
    setTripStartedAt(nowIso);
    setCatchLogs([]);
    setSelectedMapCatchId(null);
    setLastLoggedToast(null);
    setEditingCatch(null);
    setInspectingSpecies(null);
    setFirestoreSyncStatus(`New trip started (${nextTripId}) — recording and Firestore auto-save enabled`);
  };

  const toggleExpectedSpecies = (name) => {
    setPreviouslySelectedSpecies((prev) => Array.from(new Set([name, ...prev])));
    setExpectedSpecies((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const addCustomExpectedSpecies = (e) => {
    e.preventDefault();
    const trimmed = newSpeciesInput.trim();
    if (!trimmed) return;

    const parsedMin = newSpeciesSizeInput ? parseInt(newSpeciesSizeInput, 10) : null;
    const parsedBag = newSpeciesBagInput ? parseInt(newSpeciesBagInput, 10) : null;

    const sizeLabel =
      parsedMin && !isNaN(parsedMin)
        ? `Min ${parsedMin}cm`
        : newSpeciesSizeInput.trim() || 'No Min Size';

    setCustomSpeciesRules((prev) => ({
      ...prev,
      [trimmed]: {
        name: trimmed,
        sizeRule: sizeLabel,
        minCm: !isNaN(parsedMin) ? parsedMin : null,
        maxCm: null,
        bagLimit: !isNaN(parsedBag) ? parsedBag : null,
        ruleNote: `${sizeLabel}${
          !isNaN(parsedBag) && parsedBag !== null ? ` • ${parsedBag} bag` : ''
        }`,
      },
    }));

    setPreviouslySelectedSpecies((prev) => Array.from(new Set([trimmed, ...prev])));
    if (!expectedSpecies.includes(trimmed)) {
      setExpectedSpecies((prev) => [...prev, trimmed]);
    }
    setNewSpeciesInput('');
    setNewSpeciesSizeInput('');
    setNewSpeciesBagInput('');
  };

  const toggleExpectedBait = (name) => {
    setExpectedBaits((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const addCustomExpectedBait = (e) => {
    e.preventDefault();
    const trimmed = newBaitInput.trim();
    if (!trimmed) return;
    setCustomBaits((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    if (!expectedBaits.includes(trimmed)) {
      setExpectedBaits((prev) => [...prev, trimmed]);
    }
    setSelectedBait(trimmed);
    setNewBaitInput('');
  };

  const exportToCSV = () => {
    const headers = [
      'Pin #',
      'ID',
      'Angler',
      'Date',
      'Time',
      'Species',
      'VIC Size & Bag Rule',
      'Bait/Lure',
      'Tide Status',
      'Length (cm)',
      'Status',
      'Spot',
      'Latitude',
      'Longitude',
      'Notes',
    ];
    const rows = pcFilteredLogs.map((c, idx) => {
      const dt = new Date(c.timestamp);
      const rule = getSpeciesRule(c.species);
      return [
        idx + 1,
        c.id,
        `"${c.angler || 'Angler 1'}"`,
        formatLocalDate(dt),
        formatLocalTime(dt, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        `"${c.species}"`,
        `"${rule.ruleNote}"`,
        `"${c.bait}"`,
        `"${c.tideState || 'Unspecified'}"`,
        c.lengthCm || '',
        c.kept ? 'Kept' : 'Released',
        `"${c.spotName}"`,
        c.lat,
        c.lng,
        `"${(c.notes || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `fishing_log_${getLocalDayKey(new Date(), gpsTimeZone) || new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const orderedSpeciesForSettings = React.useMemo(() => {
    const allNames = Array.from(
      new Set([
        ...previouslySelectedSpecies,
        ...expectedSpecies,
        ...MASTER_SPECIES_LIST.map((s) => s.name),
      ])
    );
    return allNames.sort((a, b) => {
      const aPast = previouslySelectedSpecies.includes(a);
      const bPast = previouslySelectedSpecies.includes(b);
      if (aPast && !bPast) return -1;
      if (!aPast && bPast) return 1;
      if (aPast && bPast) {
        return previouslySelectedSpecies.indexOf(a) - previouslySelectedSpecies.indexOf(b);
      }
      return 0;
    });
  }, [previouslySelectedSpecies, expectedSpecies]);

  const availableBaitChoices = React.useMemo(() => {
    return Array.from(new Set([...MASTER_BAIT_LIST.map((b) => b.name), ...customBaits]));
  }, [customBaits]);

  const filteredSearchSpecies = React.useMemo(() => {
    const q = speciesSearchQuery.toLowerCase().trim();
    const combined = Array.from(new Set([...orderedSpeciesForSettings, ...expectedSpecies]));
    if (!q) return combined;
    return combined.filter((name) => name.toLowerCase().includes(q));
  }, [speciesSearchQuery, orderedSpeciesForSettings, expectedSpecies]);

  const filteredSearchBaits = React.useMemo(() => {
    const q = baitSearchQuery.toLowerCase().trim();
    const combined = Array.from(new Set([...availableBaitChoices, ...expectedBaits]));
    if (!q) return combined;
    return combined.filter((name) => name.toLowerCase().includes(q));
  }, [baitSearchQuery, availableBaitChoices, expectedBaits]);

  const formatTime = React.useCallback(
    (isoString) =>
      formatLocalTime(isoString, {
        hour: '2-digit',
        minute: '2-digit',
      }),
    [formatLocalTime]
  );

  const topPcSpeciesEntry = React.useMemo(() => {
    return Object.entries(pcSpeciesTotals).sort((a, b) => b[1] - a[1])[0];
  }, [pcSpeciesTotals]);

  const topPcBaitEntry = React.useMemo(() => {
    return Object.entries(pcBaitTotals).sort((a, b) => b[1] - a[1])[0];
  }, [pcBaitTotals]);

  const topTideEntry = React.useMemo(() => {
    return Object.entries(tideDistinctSpecies).sort((a, b) => b[1].size - a[1].size)[0];
  }, [tideDistinctSpecies]);

  const gpsTideModel = React.useMemo(() => {
    const lat = toSafeNumber(gpsStatus?.mode === 'live' ? gpsStatus?.coords?.lat : currentSpot?.lat, -38.6782);
    const lng = toSafeNumber(gpsStatus?.mode === 'live' ? gpsStatus?.coords?.lng : currentSpot?.lng, 145.8024);
    const nearest = BOM_VIC_TIDE_STATIONS.map((station) => ({
      ...station,
      distanceKm: distanceKm(lat, lng, station.lat, station.lng),
    })).sort((a, b) => a.distanceKm - b.distanceKm)[0];
    const spotLabel = gpsStatus?.mode === 'live' ? 'Live GPS position' : (currentSpot?.name || 'Saved fishing spot');
    return { lat, lng, areaLabel: spotLabel, station: nearest };
  }, [gpsStatus?.coords?.lat, gpsStatus?.coords?.lng, gpsStatus?.mode, currentSpot?.lat, currentSpot?.lng, currentSpot?.name]);

  const tideDayKey = `${nowClock.getFullYear()}-${nowClock.getMonth() + 1}-${nowClock.getDate()}`;

  React.useEffect(() => {
    let cancelled = false;
    const station = gpsTideModel.station;
    const now = nowClock;
    const cacheKey = `tidelog_bom_tide_${station.id}`;
    let cached = null;
    try { cached = JSON.parse(safeStorage.getItem(cacheKey) || 'null'); } catch { cached = null; }
    if (cached?.events?.length) setBomTideForecast({ ...cached, stationId: station.id, loading: true, error: null });
    else setBomTideForecast({ stationId: station.id, events: [], fetchedAt: null, loading: true, error: null });

    const tidesUrl = `${import.meta.env.BASE_URL}tides.json?day=${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    fetch(tidesUrl, { cache: 'no-store' })
      .then((response) => { if (!response.ok) throw new Error(`Tide data file returned HTTP ${response.status}`); return response.json(); })
      .then((data) => {
        const stationData = data?.stations?.[station.id];
        const events = stationData?.events || [];
        if (events.length < 4) throw new Error('No current BoM tide predictions are available for this station yet.');
        const saved = { events, fetchedAt: stationData.fetchedAt || data.updatedAt || new Date().toISOString() };
        try { safeStorage.setItem(cacheKey, JSON.stringify(saved)); } catch { /* storage may be full or unavailable */ }
        if (!cancelled) setBomTideForecast({ ...saved, stationId: station.id, loading: false, error: null });
      })
      .catch((error) => {
        if (cancelled) return;
        if (cached?.events?.length) setBomTideForecast({ ...cached, stationId: station.id, loading: false, error: error?.message || 'Offline' });
        else setBomTideForecast({ stationId: station.id, events: [], fetchedAt: null, loading: false, error: error?.message || 'Unable to retrieve BoM tide predictions' });
      });
    return () => { cancelled = true; };
  }, [gpsTideModel.station.id, gpsTideModel.station.tableId, tideDayKey]);

  const jettyChartMetrics = React.useMemo(() => {
    const pts = jettyTideData.points || [];
    if (pts.length === 0) {
      return {
        coords: [],
        polylineCoords: '',
        areaCoords: '',
        minCm: null,
        maxCm: null,
        firstLabel: '',
        lastLabel: '',
        trendCm: null,
      };
    }

    const values = pts.map((p) => p.cm);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const maxCm = rawMax === rawMin ? rawMin + 10 : rawMax;
    const span = maxCm - rawMin;

    const width = 400;
    const height = 160;
    const padX = 12;
    const padTop = 16;
    const padBottom = 18;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const coords = pts.map((pt, index) => {
      const x =
        pts.length === 1
          ? width / 2
          : padX + (index / (pts.length - 1)) * plotW;
      const normalized = (pt.cm - rawMin) / span;
      const y = padTop + (1 - normalized) * plotH;
      return {
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        cm: pt.cm,
        timestamp: pt.timestamp,
      };
    });

    const polylineCoords = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const firstX = coords[0].x;
    const lastX = coords[coords.length - 1].x;
    const baseY = height - padBottom;
    const areaCoords = `${firstX},${baseY} ${polylineCoords} ${lastX},${baseY}`;

    const firstLabel = formatLocalTime(pts[0].timestamp, {
      hour: '2-digit',
      minute: '2-digit',
    });
    const lastLabel = formatLocalTime(pts[pts.length - 1].timestamp, {
      hour: '2-digit',
      minute: '2-digit',
    });
    const trendCm =
      pts.length >= 2
        ? Number((pts[pts.length - 1].cm - pts[0].cm).toFixed(1))
        : 0;

    return {
      coords,
      polylineCoords,
      areaCoords,
      minCm: rawMin,
      maxCm: rawMax,
      firstLabel,
      lastLabel,
      trendCm,
    };
  }, [jettyTideData.points, formatLocalTime]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Anchor className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg tracking-tight text-white">
                TideLog <span className="text-cyan-400 font-normal">Personal</span>
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <span>iOS On-Water Quick Logger + PC Desktop Analysis Viewer</span>
                <span className="text-[11px] font-mono text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                  Ver: 1.0.3
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'split'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Side-by-Side Sync
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ios')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'ios'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              iOS Logger
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pc')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'pc'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              PC Viewer
            </button>
            <button
              type="button"
              onClick={() => setViewMode('jetty')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'jetty'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              Jetty tide
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => syncSnapshotToFirestore(true)}
              disabled={!isTripActive || isViewingRetrievedData || isRetrievingFirestore}
              title={firestoreSyncStatus}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1.5 font-semibold ${
                (!isTripActive || isViewingRetrievedData)
                  ? 'text-slate-400 border-slate-700 bg-slate-900/80 cursor-not-allowed'
                  : 'text-emerald-300 hover:text-white border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20'
              }`}
            >
              <Cloud
                className={`w-3.5 h-3.5 ${
                  (!isTripActive || isViewingRetrievedData) ? 'text-slate-500' : 'text-emerald-400'
                }`}
              />
              <span className="hidden sm:inline">
                {!isTripActive || isViewingRetrievedData ? 'Auto-Save Off' : 'Firestore Auto-Save'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                const todayKey = getLocalDayKey(new Date(), gpsTimeZone);
                setRetrieveStartDate((prev) => prev || todayKey);
                setRetrieveEndDate((prev) => prev || todayKey);
                setRetrieveNotice(null);
                setIsRetrieveModalOpen(true);
              }}
              title="Retrieve Firestore catch records for a single day or day range into the PC Viewer"
              className="text-xs text-cyan-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 transition flex items-center gap-1.5 font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Retrieve Firestore</span>
            </button>
            {(retrievedCatchLogs.length > 0 || isViewingRetrievedData) && (
              <div className="flex gap-1">
                {[true, false].map((historical) => (
                  <button key={String(historical)} type="button"
                    disabled={isRetrievingFirestore}
                    aria-pressed={isViewingRetrievedData === historical}
                    onClick={() => {
                      syncPausedRef.current = historical;
                      setIsTripActive(!historical);
                      setIsViewingRetrievedData(historical);
                      setFirestoreSyncStatus(historical ? "Historical records — read-only; syncing paused" : "Current trip — automatic syncing resumed");
                      setSelectedMapCatchId(null);
                      setViewMode('pc');
                      setPcSpeciesFilter('ALL'); setPcBaitFilter('ALL'); setPcTideFilter('ALL'); setPcAnglerFilter('ALL'); setPcDateFrom(''); setPcDateTo('');
                      setShowIndividualRowsInPc(true);
                    }}
                    className={`text-xs px-2 py-1.5 rounded-lg border font-semibold ${isViewingRetrievedData === historical ? 'bg-violet-600 text-white border-violet-400' : 'bg-slate-900 text-slate-300 border-slate-700'}`}>
                    {historical ? `Historical (${retrievedCatchLogs.length})` : 'Current Trip'}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={handleStartNewTrip}
              disabled={isRetrievingFirestore}
              title="Start a new trip: re-enable Firestore auto-save and zero fish caught while keeping angler name, species & bait selections"
              className={`text-xs text-amber-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 transition flex items-center gap-1.5 font-semibold ${
                isViewingRetrievedData ? 'ring-2 ring-amber-400/70' : ''
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Start New Trip</span>
            </button>
          </div>
        </div>
      </header>

      {isRetrieveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white">
                  Retrieve Firestore Data (Day or Day Range)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsRetrieveModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Select a single day or date range to load saved Firestore entries into the separate historical PC Viewer. Retrieved catches never enter the current trip or change its settings. Select Current Trip to resume recording and syncing, or Start New Trip to begin a fresh trip.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Start Day
                </label>
                <input
                  type="date"
                  value={retrieveStartDate}
                  onChange={(e) => setRetrieveStartDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  End Day
                </label>
                <input
                  type="date"
                  value={retrieveEndDate}
                  onChange={(e) => setRetrieveEndDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const todayKey = getLocalDayKey(new Date(), gpsTimeZone);
                  setRetrieveStartDate(todayKey);
                  setRetrieveEndDate(todayKey);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 font-semibold transition"
              >
                Today Only
              </button>
              <button
                type="button"
                onClick={() => {
                  const endObj = new Date();
                  const startObj = new Date(endObj.getTime() - 6 * 86400000);
                  setRetrieveStartDate(getLocalDayKey(startObj, gpsTimeZone));
                  setRetrieveEndDate(getLocalDayKey(endObj, gpsTimeZone));
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 font-semibold transition"
              >
                Last 7 Days
              </button>
            </div>

            {retrieveNotice && (
              <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-2.5 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{retrieveNotice}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsRetrieveModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRetrieveFirestoreRange}
                disabled={isRetrievingFirestore}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRetrievingFirestore ? 'animate-spin' : ''}`}
                />
                {isRetrievingFirestore ? 'Retrieving...' : 'Load into PC Viewer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isNamePromptOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInitialName}
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white">Welcome to TideLog — Enter Your Name</h2>
              </div>
              <button
                type="button"
                onClick={handleSkipInitialName}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
                aria-label="Close name prompt"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Enter your name to tag your logged catches and sync with your trip profile. You can
              update it anytime under Trip Settings.
            </p>

            <div>
              <label
                htmlFor="initial-angler-name-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Name
              </label>
              <input
                id="initial-angler-name-input"
                type="text"
                autoFocus
                value={namePromptValue}
                onChange={(e) => {
                  setNamePromptValue(e.target.value);
                  if (namePromptError) setNamePromptError('');
                }}
                placeholder="Enter your name..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {namePromptError && (
              <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-2.5 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{namePromptError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleSkipInitialName}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                Skip
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Check className="w-3.5 h-3.5" />
                Continue
              </button>
            </div>
          </form>
        </div>
      )}

      {firestoreSyncStatus && (
        <div className="bg-slate-900/95 border-b border-slate-800 px-4 py-1.5 text-[11px] text-slate-300 flex items-center justify-between max-w-7xl w-full mx-auto">
          <span className="flex items-center gap-2 font-medium truncate">
            <FolderCheck
              className={`w-3.5 h-3.5 shrink-0 ${
                isViewingRetrievedData ? 'text-amber-400' : 'text-emerald-400'
              }`}
            />
            <span className="truncate">{firestoreSyncStatus}</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
            TZ: {gpsTimeZone} •{' '}
            {formatLocalTime(nowClock, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}{' '}
            • Docs: {firestoreDocCount}
            {firestoreUserId ? ` • UID ${firestoreUserId.slice(0, 6)}` : ''}
          </span>
        </div>
      )}

      {!isTripActive && !isViewingRetrievedData && (
        <div className="max-w-7xl w-full mx-auto px-4 pt-3">
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 flex flex-wrap items-center justify-between gap-3">
            <span><strong>Recording is locked.</strong> Select Current Trip to resume logging, editing or deleting catches. Retrieved historical records are kept separately.</span>
            <button type="button" onClick={handleStartNewTrip} className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300">Start New Trip</button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {viewMode === 'jetty' ? (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
              <div>
                <div className="flex items-center gap-2">
                  <Waves className="w-5 h-5 text-cyan-400" />
                  <h2 className="font-bold text-base sm:text-lg text-white">
                    Jetty Tide — ThingSpeak Channel {THINGSPEAK_CHANNEL_ID}
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {jettyTideData.channelName} • {jettyTideData.field3Label} • Source:{' '}
                  <a
                    href={THINGSPEAK_CHANNEL_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 hover:underline"
                  >
                    thingspeak.mathworks.com/channels/{THINGSPEAK_CHANNEL_ID}
                  </a>
                </p>
              </div>

              <button
                type="button"
                onClick={fetchJettyTide}
                disabled={jettyTideData.loading}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-700 text-xs font-semibold text-white flex items-center gap-2 transition"
              >
                <RefreshCw
                  className={`w-4 h-4 text-cyan-400 ${
                    jettyTideData.loading ? 'animate-spin' : ''
                  }`}
                />
                Refresh Feed
              </button>
            </div>

            {jettyTideData.error && (
              <div className="bg-rose-950/50 border border-rose-500/40 rounded-2xl p-4 text-xs text-rose-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{jettyTideData.error}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchJettyTide}
                  className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-100 font-semibold shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Tide Height in Centimetres
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-5xl font-black text-white tabular-nums tracking-tight">
                      {jettyTideData.latestCm !== null ? jettyTideData.latestCm : '—'}
                    </span>
                    <span className="text-lg font-bold text-slate-400">cm</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-2">
                    {jettyTideData.latestTimestamp
                      ? `Sensor reading: ${formatLocalDateTime(jettyTideData.latestTimestamp)}`
                      : jettyTideData.loading
                      ? 'Fetching latest sensor reading...'
                      : 'No recent reading available'}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-950/80 rounded-xl p-2 border border-slate-800/80">
                    <div className="text-[10px] uppercase text-slate-500 font-semibold">Low</div>
                    <div className="text-xs font-bold text-slate-200 mt-0.5 tabular-nums">
                      {jettyChartMetrics.minCm !== null ? `${jettyChartMetrics.minCm} cm` : '—'}
                    </div>
                  </div>
                  <div className="bg-slate-950/80 rounded-xl p-2 border border-slate-800/80">
                    <div className="text-[10px] uppercase text-slate-500 font-semibold">High</div>
                    <div className="text-xs font-bold text-slate-200 mt-0.5 tabular-nums">
                      {jettyChartMetrics.maxCm !== null ? `${jettyChartMetrics.maxCm} cm` : '—'}
                    </div>
                  </div>
                  <div className="bg-slate-950/80 rounded-xl p-2 border border-slate-800/80">
                    <div className="text-[10px] uppercase text-slate-500 font-semibold">
                      Change
                    </div>
                    <div
                      className={`text-xs font-bold mt-0.5 tabular-nums ${
                        (jettyChartMetrics.trendCm || 0) >= 0
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {jettyChartMetrics.trendCm !== null
                        ? `${jettyChartMetrics.trendCm > 0 ? '+' : ''}${
                            jettyChartMetrics.trendCm
                          } cm`
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      Tide Over 6 Hours (Field 3)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {jettyTideData.points.length} data points • Auto-refreshes every 60s
                    </p>
                  </div>
                  {jettyChartMetrics.minCm !== null && jettyChartMetrics.maxCm !== null && (
                    <div className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      Range: {jettyChartMetrics.minCm}cm – {jettyChartMetrics.maxCm}cm
                    </div>
                  )}
                </div>

                <div className="relative w-full h-52 bg-slate-950 rounded-xl border border-slate-800/90 p-2 overflow-hidden">
                  {jettyChartMetrics.coords && jettyChartMetrics.coords.length > 0 ? (
                    <svg
                      viewBox="0 0 400 160"
                      preserveAspectRatio="none"
                      className="w-full h-full"
                    >
                      <defs>
                        <linearGradient id="jettyTideArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      <line
                        x1="12"
                        y1="16"
                        x2="388"
                        y2="16"
                        stroke="#1e293b"
                        strokeWidth="1"
                        strokeDasharray="3,3"
                      />
                      <line
                        x1="12"
                        y1="79"
                        x2="388"
                        y2="79"
                        stroke="#1e293b"
                        strokeWidth="1"
                        strokeDasharray="3,3"
                      />
                      <line
                        x1="12"
                        y1="142"
                        x2="388"
                        y2="142"
                        stroke="#334155"
                        strokeWidth="1"
                      />

                      <polygon points={jettyChartMetrics.areaCoords} fill="url(#jettyTideArea)" />
                      <polyline
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2.2"
                        points={jettyChartMetrics.polylineCoords}
                      />
                      {jettyChartMetrics.coords.map((pt, idx) => (
                        <circle
                          key={`${pt.timestamp}-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r="2.4"
                          fill="#f87171"
                        />
                      ))}
                    </svg>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      {jettyTideData.loading
                        ? 'Loading ThingSpeak tide curve...'
                        : 'No chart samples available yet.'}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>{jettyChartMetrics.firstLabel || '−6h'}</span>
                  <span className="text-slate-500">
                    {jettyTideData.lastFetchedAt
                      ? `Synced ${formatLocalTime(jettyTideData.lastFetchedAt, {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}`
                      : ''}
                  </span>
                  <span>{jettyChartMetrics.lastLabel || 'Now'}</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <div
            className={`grid gap-6 items-start ${
              viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {(viewMode === 'ios' || viewMode === 'split') && (
              <section
                className={`${
                  viewMode === 'split' ? 'lg:col-span-5 xl:col-span-4' : 'max-w-md mx-auto w-full'
                } flex flex-col items-center`}
              >
                <div className="w-full bg-slate-900 rounded-[2.6rem] p-3 border-[4px] border-slate-800 shadow-2xl shadow-black/70 relative overflow-hidden">
                  <div className="w-28 h-5 bg-black rounded-full mx-auto mb-2 flex items-center justify-end px-3">
                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                  </div>

                  <div className="bg-slate-950 rounded-[2rem] overflow-hidden border border-slate-800/80 flex flex-col min-h-[710px] max-h-[780px] relative">
                    <div className="grid grid-cols-2 bg-slate-900 p-1.5 border-b border-slate-800 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIosTab('fishing')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          iosTab === 'fishing'
                            ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                            : 'text-slate-400 hover:text-white bg-slate-950/50'
                        }`}
                      >
                        <Fish className="w-4 h-4" />
                        Fishing Screen
                      </button>
                      <button
                        type="button"
                        onClick={() => setIosTab('settings')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          iosTab === 'settings'
                            ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                            : 'text-slate-400 hover:text-white bg-slate-950/50'
                        }`}
                      >
                        <Sliders className="w-4 h-4" />
                        Trip Settings
                      </button>
                    </div>

                    {iosTab === 'fishing' && (
                      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 pb-20">
                        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/50 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
                          <div>
                            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                              <span>Today&apos;s Running Total</span>
                              <span className="text-[10px] font-mono text-cyan-300 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
                                {sessionElapsedLabel}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2 mt-0.5">
                              <span className="text-3xl font-black text-white tracking-tight">
                                {todayLogs.length}
                              </span>
                              <span className="text-xs text-cyan-400 font-medium">
                                landed ({todayLogs.filter((c) => c.kept).length} kept)
                              </span>
                            </div>
                          </div>

                          <div className="text-right space-y-1">
                            <div className="text-[11px] text-slate-400">
                              Angler:{' '}
                              <span className="text-emerald-300 font-bold">{anglerName}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Bait: <span className="text-amber-300 font-bold">{selectedBait}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                              1. Tap Species to Log Catch
                            </label>
                            <span className="text-[11px] text-slate-400">
                              VIC Limits &amp; Bag Count
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5">
                            {[...expectedSpecies, ...extraCaughtSpeciesToday].map((species) => {
                              const dailyTotalCount = speciesRunningTotals[species] || 0;
                              const dailyKeptCount = speciesKeptTotals[species] || 0;
                              const rule = getSpeciesRule(species);
                              const hasBagLimit =
                                rule.bagLimit !== null && rule.bagLimit !== undefined;
                              const atBagLimit = hasBagLimit && dailyKeptCount >= rule.bagLimit;
                              const nearBagLimit =
                                hasBagLimit &&
                                rule.bagLimit > 0 &&
                                !atBagLimit &&
                                dailyKeptCount >= Math.max(1, rule.bagLimit - 1);

                              const isFlashing = justTappedSpecies === species;
                              const isUnpinnedExtra = extraCaughtSpeciesToday.includes(species);

                              return (
                                <div
                                  key={species}
                                  onClick={() => handleLogCatch(species)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleLogCatch(species);
                                    }
                                  }}
                                  className={`group relative w-full p-3 rounded-2xl border text-left transition-all duration-150 flex items-center justify-between cursor-pointer select-none active:scale-[0.98] ${
                                    isFlashing
                                      ? 'bg-emerald-500 border-emerald-300 text-slate-950 scale-[1.01] shadow-lg shadow-emerald-500/30'
                                      : atBagLimit
                                      ? 'bg-rose-950/35 hover:bg-rose-950/50 border-rose-500/50 text-white'
                                      : 'bg-slate-900 hover:bg-slate-800/90 border-slate-800 hover:border-cyan-500/50 text-white'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="font-bold text-sm truncate flex items-center gap-1.5">
                                      <span>{species}</span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                      <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                          isFlashing
                                            ? 'bg-slate-950/20 text-slate-950'
                                            : 'bg-slate-800 text-cyan-300 border border-slate-700'
                                        }`}
                                      >
                                        <Ruler className="w-2.5 h-2.5" />
                                        {rule.sizeRule}
                                      </span>

                                      {hasBagLimit && (
                                        <span
                                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                            isFlashing
                                              ? 'bg-slate-950/20 text-slate-950'
                                              : atBagLimit
                                              ? 'bg-rose-500/30 text-rose-200 border border-rose-500/50'
                                              : nearBagLimit
                                              ? 'bg-amber-500/25 text-amber-200 border border-amber-500/40'
                                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                                          }`}
                                        >
                                          {atBagLimit && <ShieldAlert className="w-2.5 h-2.5" />}
                                          Bag: {dailyKeptCount}/{rule.bagLimit}
                                        </span>
                                      )}
                                    </div>

                                    <div
                                      className={`text-[10px] truncate mt-1 ${
                                        isFlashing
                                          ? 'text-slate-900 font-semibold'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {isFlashing
                                        ? `✓ Logged (${getTideMeta(activeTideState).shortLabel} tide)`
                                        : atBagLimit
                                        ? 'Bag limit reached — catch & release only'
                                        : isUnpinnedExtra
                                        ? 'Logged via search today'
                                        : `Tap card to log • ${selectedBait}`}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setInspectingSpecies(species);
                                      }}
                                      title={`View & edit all ${species} catch details`}
                                      aria-label={`View & edit all ${species} catch details`}
                                      className={`w-9 h-10 rounded-xl flex items-center justify-center border transition-all active:scale-90 ${
                                        isFlashing
                                          ? 'bg-slate-950/20 border-slate-950/30 text-slate-950 hover:bg-slate-950/30'
                                          : 'bg-slate-800/90 hover:bg-cyan-500/20 border-slate-700 hover:border-cyan-500/40 text-cyan-300'
                                      }`}
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>

                                    {dailyTotalCount > 0 && (
                                      <button
                                        type="button"
                                        onClick={(e) => handleDecrementSpecies(e, species)}
                                        title={`Remove last ${species} entry`}
                                        aria-label={`Remove last ${species} entry`}
                                        className={`w-9 h-10 rounded-xl flex items-center justify-center border transition-all active:scale-90 ${
                                          isFlashing
                                            ? 'bg-slate-950/20 border-slate-950/30 text-slate-950 hover:bg-slate-950/30'
                                            : 'bg-rose-500/15 hover:bg-rose-500/30 border-rose-500/35 text-rose-300'
                                        }`}
                                      >
                                        <Minus className="w-4 h-4 stroke-[2.75]" />
                                      </button>
                                    )}

                                    <div className="flex flex-col items-end">
                                      <div
                                        className={`min-w-[40px] h-10 px-2 rounded-xl flex items-center justify-center text-lg font-black tabular-nums ${
                                          isFlashing
                                            ? 'bg-slate-950 text-emerald-400'
                                            : dailyTotalCount > 0
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                            : 'bg-slate-950 text-slate-500 border border-slate-800'
                                        }`}
                                      >
                                        {dailyTotalCount}
                                      </div>
                                      <span
                                        className={`text-[9px] uppercase tracking-wider mt-0.5 font-semibold ${
                                          isFlashing ? 'text-slate-900' : 'text-slate-500'
                                        }`}
                                      >
                                        Total
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSpeciesSearchQuery('');
                              setIsSpeciesSearchOpen(true);
                            }}
                            className="mt-3 w-full py-3.5 px-4 rounded-2xl bg-slate-900/70 hover:bg-slate-800 border border-dashed border-cyan-500/40 text-cyan-300 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98]"
                          >
                            <Search className="w-4 h-4" />
                            Search &amp; Log Another Species
                          </button>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                              2. Select Active Bait / Lure
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setBaitSearchQuery('');
                                setIsBaitSearchOpen(true);
                              }}
                              className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20"
                            >
                              <Plus className="w-3 h-3" />
                              Other Bait
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {expectedBaits.map((bait) => {
                              const isSelected = selectedBait === bait;
                              const baitDailyCount = baitRunningTotals[bait] || 0;
                              return (
                                <button
                                  key={bait}
                                  type="button"
                                  onClick={() => setSelectedBait(bait)}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 active:scale-[0.98] ${
                                    isSelected
                                      ? 'bg-amber-400 border-amber-300 text-slate-950 font-bold shadow-md shadow-amber-400/20'
                                      : 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-slate-700 font-medium'
                                  }`}
                                >
                                  <span className="text-xs truncate">{bait}</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums shrink-0 ${
                                      isSelected
                                        ? 'bg-slate-950 text-amber-400'
                                        : baitDailyCount > 0
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : 'bg-slate-950 text-slate-500'
                                    }`}
                                  >
                                    {baitDailyCount}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bg-slate-900/90 px-3.5 py-2.5 rounded-2xl border border-slate-800/90 flex items-center justify-between gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={handleRefreshGpsFix}
                            title="Refresh GPS & timestamp"
                            className="font-semibold text-slate-200 hover:text-cyan-300 shrink-0 tabular-nums transition"
                          >
                            {formatLocalTime(gpsUpdatedAt, {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: false,
                            })}
                          </button>
                          <button
                            type="button"
                            onClick={handleRefreshGpsFix}
                            title="Refresh GPS fix"
                            className={`flex items-center gap-1 font-medium truncate hover:underline ${
                              gpsStatus.mode === 'live' ? 'text-emerald-400' : 'text-cyan-400'
                            }`}
                          >
                            <Navigation className="w-3 h-3 fill-current/30 shrink-0" />
                            {gpsStatus.mode === 'live'
                              ? `GPS: ${gpsStatus.coords.lat}, ${gpsStatus.coords.lng} (±${
                                  gpsStatus.accuracy || 5
                                }m)`
                              : `GPS: ${gpsTideModel.lat.toFixed(4)}, ${gpsTideModel.lng.toFixed(4)}`}
                          </button>
                        </div>

                        <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-2.5">
                          <div className="flex items-center justify-between mb-1.5 px-0.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                              <Waves className="w-3.5 h-3.5" />
                              3. Catch Tide Phase (manual)
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {gpsTideModel.areaLabel}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5">
                            {TIDE_STATES.map((tide) => {
                              const isSelected = activeTideState === tide.id;
                              return (
                                <button
                                  key={tide.id}
                                  type="button"
                                  onClick={() => setActiveTideState(tide.id)}
                                  className={`py-2 px-1 rounded-xl border text-center transition-all active:scale-95 ${
                                    isSelected
                                      ? `${tide.activeBtnClass} font-extrabold shadow-md`
                                      : 'bg-slate-950/90 text-slate-300 border-slate-800 hover:border-slate-700 font-semibold'
                                  }`}
                                >
                                  <div className="text-[11px] leading-tight">{tide.shortLabel}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5"><Waves className="w-3.5 h-3.5" />Nearest Victorian BoM Tide Station</span>
                            <span className="text-[10px] text-slate-400">Official predictions</span>
                          </div>
                          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                            <div className="text-base font-bold text-white">{gpsTideModel.station.name}</div>
                            <div className="mt-1 text-xs text-slate-400">{gpsTideModel.station.distanceKm.toFixed(1)} km from your position • {gpsTideModel.lat.toFixed(4)}, {gpsTideModel.lng.toFixed(4)}</div>
                          </div>
                          <BomTidePanel station={gpsTideModel.station} forecast={bomTideForecast} now={nowClock} />
                          <p className="mt-2 text-[10px] leading-relaxed text-slate-400">Predictions are from the nearest supported Victorian BoM primary port with published high and low tide heights. Times are local, including daylight saving where applicable. These are station predictions, not a local measurement at your GPS position.</p>
                          <p className="mt-1 text-[9px] leading-relaxed text-slate-500">Based on Bureau of Meteorology information. The Bureau does not necessarily support or endorse TideLog. <a href="https://www.bom.gov.au/oceanography/projects/ntc/vic_tide_tables.shtml" target="_blank" rel="noreferrer" className="underline text-cyan-400">BoM conditions of use and disclaimer</a>.</p>
                        </div>
                      </div>
                    )}

                    {iosTab === 'settings' && (
                      <div className="flex-1 overflow-y-auto p-3.5 space-y-5 pb-16">
                        <div className="bg-slate-900/90 border border-cyan-700/50 rounded-2xl p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5"><Waves className="w-3.5 h-3.5" />Nearest BoM tide station</h3>
                            <span className="text-[10px] text-slate-400">{gpsStatus.mode === 'live' ? 'Live GPS' : 'Saved fishing spot'}</span>
                          </div>
                          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                            <div className="font-bold text-white">{gpsTideModel.station.name}</div>
                            <div className="text-[11px] text-slate-400 mt-1">{gpsTideModel.station.distanceKm.toFixed(1)} km from {gpsTideModel.areaLabel.toLowerCase()}</div>
                          </div>
                          <BomTidePanel station={gpsTideModel.station} forecast={bomTideForecast} now={nowClock} />
                          <p className="text-[10px] leading-relaxed text-slate-400">Station predictions are not live water-level measurements. The curve is a smooth approximation between the published high and low tide predictions.</p>
                          <p className="text-[9px] leading-relaxed text-slate-500">Based on Bureau of Meteorology information. The Bureau does not necessarily support or endorse TideLog. <a href="https://www.bom.gov.au/oceanography/projects/ntc/vic_tide_tables.shtml" target="_blank" rel="noreferrer" className="underline text-cyan-400">BoM conditions of use</a>.</p>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5" />
                            Angler / Logger Name
                          </label>
                          <input
                            type="text"
                            value={anglerName}
                            onChange={(e) => setAnglerName(e.target.value)}
                            placeholder="Enter angler name (e.g., Sam, Alex)..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                          <p className="text-[11px] text-slate-400">
                            Tags every catch with your name so multiple people can filter logs in the
                            PC Viewer.
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                              Expected Fish Species ({expectedSpecies.length})
                            </h3>
                          </div>

                          <form
                            onSubmit={addCustomExpectedSpecies}
                            className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2"
                          >
                            <input
                              type="text"
                              value={newSpeciesInput}
                              onChange={(e) => setNewSpeciesInput(e.target.value)}
                              placeholder="Custom species name..."
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="number"
                                value={newSpeciesSizeInput}
                                onChange={(e) => setNewSpeciesSizeInput(e.target.value)}
                                placeholder="Min cm (opt)"
                                className="w-1/2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                              />
                              <input
                                type="number"
                                value={newSpeciesBagInput}
                                onChange={(e) => setNewSpeciesBagInput(e.target.value)}
                                placeholder="Bag limit (opt)"
                                className="w-1/2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                              />
                              <button
                                type="submit"
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 shrink-0"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                Add
                              </button>
                            </div>
                          </form>

                          <div className="grid grid-cols-1 gap-1.5 pt-1">
                            {orderedSpeciesForSettings.map((speciesName) => {
                              const isActive = expectedSpecies.includes(speciesName);
                              const isPastSelection = previouslySelectedSpecies.includes(speciesName);
                              const rule = getSpeciesRule(speciesName);
                              return (
                                <button
                                  key={speciesName}
                                  type="button"
                                  onClick={() => toggleExpectedSpecies(speciesName)}
                                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium border transition flex flex-wrap items-start justify-between gap-2 text-left ${
                                    isActive
                                      ? 'bg-emerald-500/15 border-emerald-400/80 text-white'
                                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                                  }`}
                                >
                                  <div className="flex items-start gap-2 flex-1 min-w-[140px]">
                                    {isActive ? (
                                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                    ) : (
                                      <Plus className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                    )}
                                    <span className="font-bold break-words leading-snug">
                                      {speciesName}
                                    </span>
                                    {isPastSelection && (
                                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                                        Selected
                                      </span>
                                    )}
                                  </div>
                                  <span
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md max-w-full leading-tight ${
                                      isActive
                                        ? 'bg-slate-950/70 text-cyan-300 border border-cyan-500/30'
                                        : 'bg-slate-950 text-slate-500'
                                    }`}
                                  >
                                    {rule.ruleNote}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-slate-800">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                              Expected Bait ({expectedBaits.length})
                            </h3>
                          </div>

                          <form onSubmit={addCustomExpectedBait} className="flex gap-1.5">
                            <input
                              type="text"
                              value={newBaitInput}
                              onChange={(e) => setNewBaitInput(e.target.value)}
                              placeholder="Add custom bait..."
                              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                            />
                            <button
                              type="submit"
                              className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1"
                            >
                              <Plus className="w-4 h-4" />
                              Add
                            </button>
                          </form>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {availableBaitChoices.map((baitName) => {
                              const isActive = expectedBaits.includes(baitName);
                              return (
                                <button
                                  key={baitName}
                                  type="button"
                                  onClick={() => toggleExpectedBait(baitName)}
                                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition flex items-center gap-1.5 ${
                                    isActive
                                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                                  }`}
                                >
                                  {isActive ? (
                                    <Check className="w-3.5 h-3.5 text-amber-400" />
                                  ) : (
                                    <Plus className="w-3.5 h-3.5 text-slate-500" />
                                  )}
                                  {baitName}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIosTab('fishing')}
                          className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition"
                        >
                          Done — Return to Fishing Screen
                        </button>
                      </div>
                    )}

                    {lastLoggedToast && iosTab === 'fishing' && (
                      <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 backdrop-blur border border-emerald-500/50 rounded-2xl p-2.5 shadow-2xl flex items-center justify-between gap-2 z-20">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div className="text-xs truncate">
                            <span className="font-bold text-white">+1 {lastLoggedToast.species}</span>
                            <span className="text-slate-400 block text-[10px]">
                              {lastLoggedToast.bait} •{' '}
                              <span className="text-cyan-300">
                                {getTideMeta(lastLoggedToast.tideState).shortLabel} tide
                              </span>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingCatch(lastLoggedToast)}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-cyan-300"
                          >
                            +Size
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoCatch(lastLoggedToast.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold border border-rose-500/30"
                          >
                            Undo
                          </button>
                        </div>
                      </div>
                    )}

                    {inspectingSpecies &&
                      (() => {
                        const speciesCatches = catchLogs.filter(
                          (c) => c.species === inspectingSpecies
                        );
                        const rule = getSpeciesRule(inspectingSpecies);
                        return (
                          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm z-30 flex flex-col p-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                              <div>
                                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                                  <Fish className="w-4 h-4 text-cyan-400" />
                                  {inspectingSpecies} Details ({speciesCatches.length})
                                </h3>
                                <p className="text-[11px] text-cyan-300 mt-0.5">{rule.ruleNote}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setInspectingSpecies(null)}
                                className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="flex-1 overflow-y-auto mt-3 space-y-2 pr-1">
                              {speciesCatches.length === 0 ? (
                                <div className="text-center py-10 text-xs text-slate-400">
                                  No catches logged for {inspectingSpecies} yet. Tap the species card
                                  on the Fishing Screen to log one.
                                </div>
                              ) : (
                                speciesCatches.map((item, idx) => {
                                  const tideInfo = getTideMeta(item.tideState);
                                  const lengthCheck = evaluateLegalLength(
                                    item.species,
                                    item.lengthCm
                                  );
                                  return (
                                    <div
                                      key={item.id}
                                      className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-2"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                                            <span>#{speciesCatches.length - idx}</span>
                                            <span>•</span>
                                            <span>{formatTime(item.timestamp)}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                                              {item.angler || 'Angler 1'}
                                            </span>
                                            {item.lengthCm && (
                                              <span
                                                className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                                  lengthCheck?.status === 'undersize' ||
                                                  lengthCheck?.status === 'oversize' ||
                                                  lengthCheck?.status === 'illegal'
                                                    ? 'bg-rose-500/25 text-rose-300'
                                                    : 'bg-cyan-500/20 text-cyan-300'
                                                }`}
                                              >
                                                {item.lengthCm}cm
                                              </span>
                                            )}
                                            <span
                                              className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                                item.kept
                                                  ? 'bg-emerald-500/20 text-emerald-300'
                                                  : 'bg-slate-800 text-slate-300'
                                              }`}
                                            >
                                              {item.kept ? 'Kept' : 'Released'}
                                            </span>
                                          </div>
                                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1 flex-wrap">
                                            <span className="text-amber-300">{item.bait}</span>
                                            <span>•</span>
                                            <span
                                              className={`px-1.5 py-0 rounded text-[10px] border ${tideInfo.badgeClass}`}
                                            >
                                              {tideInfo.shortLabel}
                                            </span>
                                            <span>•</span>
                                            <span className="font-mono text-[10px]">
                                              {item.lat}, {item.lng}
                                            </span>
                                          </div>
                                          {item.notes && (
                                            <div className="text-[11px] text-slate-300 mt-1.5 bg-slate-950/70 rounded-lg px-2 py-1 border border-slate-800">
                                              &quot;{item.notes}&quot;
                                            </div>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0">
                                          <button
                                            type="button"
                                            onClick={() => setEditingCatch(item)}
                                            title="Edit size, tide, status & comments"
                                            className="px-2 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold flex items-center gap-1"
                                          >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            Edit
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleUndoCatch(item.id)}
                                            title="Delete entry"
                                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setInspectingSpecies(null)}
                              className="mt-3 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                            >
                              Close
                            </button>
                          </div>
                        );
                      })()}

                    {isSpeciesSearchOpen && (
                      <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm z-30 flex flex-col p-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                          <h3 className="font-bold text-sm text-white flex items-center gap-2">
                            <Search className="w-4 h-4 text-cyan-400" />
                            Log Another Species
                          </h3>
                          <button
                            type="button"
                            onClick={() => setIsSpeciesSearchOpen(false)}
                            className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-3">
                          <input
                            type="text"
                            autoFocus
                            value={speciesSearchQuery}
                            onChange={(e) => setSpeciesSearchQuery(e.target.value)}
                            placeholder="Type species name (e.g., Mullet, Tailor)..."
                            className="w-full bg-slate-900 border border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>

                        <label className="flex items-center gap-2 mt-2.5 text-xs text-slate-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={pinSearchedItem}
                            onChange={(e) => setPinSearchedItem(e.target.checked)}
                            className="rounded accent-cyan-500 w-4 h-4"
                          />
                          Pin this species to today&apos;s Fishing Screen buttons
                        </label>

                        <div className="flex-1 overflow-y-auto mt-3 space-y-1.5 pr-1">
                          {speciesSearchQuery.trim() &&
                            !filteredSearchSpecies.some(
                              (s) => s.toLowerCase() === speciesSearchQuery.trim().toLowerCase()
                            ) && (
                              <button
                                type="button"
                                onClick={() => {
                                  const customName = speciesSearchQuery.trim();
                                  setPreviouslySelectedSpecies((prev) =>
                                    Array.from(new Set([customName, ...prev]))
                                  );
                                  if (pinSearchedItem && !expectedSpecies.includes(customName)) {
                                    setExpectedSpecies((prev) => [...prev, customName]);
                                  }
                                  handleLogCatch(customName);
                                  setIsSpeciesSearchOpen(false);
                                }}
                                className="w-full p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-left flex items-center justify-between text-emerald-200 font-semibold text-xs"
                              >
                                <span>Log custom: &quot;{speciesSearchQuery.trim()}&quot;</span>
                                <Plus className="w-4 h-4" />
                              </button>
                            )}

                          {filteredSearchSpecies.map((name) => {
                            const rule = getSpeciesRule(name);
                            return (
                              <button
                                key={name}
                                type="button"
                                onClick={() => {
                                  setPreviouslySelectedSpecies((prev) =>
                                    Array.from(new Set([name, ...prev]))
                                  );
                                  if (pinSearchedItem && !expectedSpecies.includes(name)) {
                                    setExpectedSpecies((prev) => [...prev, name]);
                                  }
                                  handleLogCatch(name);
                                  setIsSpeciesSearchOpen(false);
                                }}
                                className="w-full p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left flex items-center justify-between transition"
                              >
                                <div>
                                  <div className="text-sm font-bold text-white">{name}</div>
                                  <div className="text-[11px] text-cyan-300 mt-0.5">
                                    {rule.ruleNote}
                                  </div>
                                </div>
                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 shrink-0">
                                  Log +1 <ChevronRight className="w-3.5 h-3.5" />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {isBaitSearchOpen && (
                      <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm z-30 flex flex-col p-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                          <h3 className="font-bold text-sm text-white flex items-center gap-2">
                            <Search className="w-4 h-4 text-amber-400" />
                            Select / Add Bait or Lure
                          </h3>
                          <button
                            type="button"
                            onClick={() => setIsBaitSearchOpen(false)}
                            className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-3">
                          <input
                            type="text"
                            autoFocus
                            value={baitSearchQuery}
                            onChange={(e) => setBaitSearchQuery(e.target.value)}
                            placeholder="Search or type bait/lure..."
                            className="w-full bg-slate-900 border border-amber-500/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>

                        <div className="flex-1 overflow-y-auto mt-3 space-y-1.5 pr-1">
                          {baitSearchQuery.trim() &&
                            !filteredSearchBaits.some(
                              (b) => b.toLowerCase() === baitSearchQuery.trim().toLowerCase()
                            ) && (
                              <button
                                type="button"
                                onClick={() => {
                                  const customBait = baitSearchQuery.trim();
                                  setCustomBaits((prev) =>
                                    prev.includes(customBait) ? prev : [...prev, customBait]
                                  );
                                  if (!expectedBaits.includes(customBait)) {
                                    setExpectedBaits((prev) => [...prev, customBait]);
                                  }
                                  setSelectedBait(customBait);
                                  setIsBaitSearchOpen(false);
                                }}
                                className="w-full p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-left flex items-center justify-between text-amber-200 font-semibold text-xs"
                              >
                                <span>Use &amp; Pin: &quot;{baitSearchQuery.trim()}&quot;</span>
                                <Plus className="w-4 h-4" />
                              </button>
                            )}

                          {filteredSearchBaits.map((name) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => {
                                if (!expectedBaits.includes(name)) {
                                  setExpectedBaits((prev) => [...prev, name]);
                                }
                                setSelectedBait(name);
                                setIsBaitSearchOpen(false);
                              }}
                              className="w-full p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left flex items-center justify-between transition"
                            >
                              <span className="text-sm font-medium text-white">{name}</span>
                              <span className="text-xs font-bold text-amber-400">Select</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {editingCatch &&
                      (() => {
                        const rule = getSpeciesRule(editingCatch.species);
                        const legalEvaluation = evaluateLegalLength(
                          editingCatch.species,
                          editingCatch.lengthCm
                        );
                        return (
                          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm z-30 flex flex-col justify-between p-4 overflow-y-auto">
                            <div className="space-y-3.5">
                              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                                <h3 className="font-bold text-sm text-white">Edit Catch Details</h3>
                                <button
                                  type="button"
                                  onClick={() => setEditingCatch(null)}
                                  className="p-1.5 rounded-xl bg-slate-900 text-slate-400"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                                <div className="text-base font-bold text-cyan-400">
                                  {editingCatch.species}
                                </div>
                                <div className="text-[11px] text-slate-300 mt-0.5 flex items-center gap-1.5">
                                  <Ruler className="w-3 h-3 text-amber-400" />
                                  VIC Limit: <span className="font-semibold">{rule.ruleNote}</span>
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1">
                                  Length (cm)
                                </label>
                                <input
                                  type="number"
                                  value={editingCatch.lengthCm || ''}
                                  onChange={(e) => {
                                    const val = e.target.value ? Number(e.target.value) : null;
                                    const evalRes = evaluateLegalLength(editingCatch.species, val);
                                    const autoKept =
                                      evalRes &&
                                      (evalRes.status === 'undersize' ||
                                        evalRes.status === 'oversize' ||
                                        evalRes.status === 'illegal')
                                        ? false
                                        : editingCatch.kept;
                                    setEditingCatch({
                                      ...editingCatch,
                                      lengthCm: val,
                                      kept: autoKept,
                                    });
                                  }}
                                  placeholder="e.g., 42"
                                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                                />

                                {legalEvaluation && (
                                  <div
                                    className={`mt-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                                      legalEvaluation.status === 'legal'
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                    }`}
                                  >
                                    {legalEvaluation.status === 'legal' ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    ) : (
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    )}
                                    {legalEvaluation.label}
                                  </div>
                                )}
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1">
                                  Tide Status at Capture
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {TIDE_STATES.map((t) => (
                                    <button
                                      key={t.id}
                                      type="button"
                                      onClick={() =>
                                        setEditingCatch({ ...editingCatch, tideState: t.id })
                                      }
                                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                                        editingCatch.tideState === t.id
                                          ? t.activeBtnClass
                                          : 'bg-slate-900 text-slate-400 border-slate-800'
                                      }`}
                                    >
                                      {t.shortLabel}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1">
                                  Outcome
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingCatch({ ...editingCatch, kept: true })}
                                    className={`py-2 rounded-xl text-xs font-bold border ${
                                      editingCatch.kept
                                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                        : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                  >
                                    Kept (Esky)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCatch({ ...editingCatch, kept: false })}
                                    className={`py-2 rounded-xl text-xs font-bold border ${
                                      !editingCatch.kept
                                        ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                                        : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                  >
                                    Released
                                  </button>
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1">
                                  Quick Notes
                                </label>
                                <input
                                  type="text"
                                  value={editingCatch.notes || ''}
                                  onChange={(e) =>
                                    setEditingCatch({ ...editingCatch, notes: e.target.value })
                                  }
                                  placeholder="Tide, rig, gutter details..."
                                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleUpdateCatch(editingCatch)}
                              className="mt-3 w-full py-3 rounded-2xl bg-cyan-500 text-slate-950 font-bold text-sm shrink-0"
                            >
                              Save Catch Update
                            </button>
                          </div>
                        );
                      })()}
                  </div>

                  <div className="w-32 h-1 bg-slate-700 rounded-full mx-auto mt-2.5" />
                </div>
              </section>
            )}

            {(viewMode === 'pc' || viewMode === 'split') && (
              <section
                className={`${
                  viewMode === 'split' ? 'lg:col-span-7 xl:col-span-8' : 'w-full'
                } space-y-5`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-cyan-400" />
                      <h2 className="font-bold text-base sm:text-lg text-white">
                        PC Desktop Viewer &amp; Catch Analytics
                      </h2>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Automatically synced from your iOS field logs • Review spots, bait efficiency &amp;
                      export CSV
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-2 transition"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Export CSV ({pcFilteredLogs.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Total Logged
                    </div>
                    <div className="text-2xl font-black text-white mt-1">
                      {isViewingRetrievedData || hasActivePcFilter
                        ? pcFilteredLogs.length
                        : catchLogs.length}
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-0.5">
                      {isViewingRetrievedData
                        ? `${pcFilteredLogs.length} retrieved${
                            hasActivePcFilter ? ` of ${pcSourceLogs.length} total` : ''
                          }`
                        : hasActivePcFilter
                        ? `${pcFilteredLogs.length} matching of ${pcSourceLogs.length} total`
                        : `${todayLogs.length} caught today`}
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Top Species
                    </div>
                    <div className="text-sm font-bold text-cyan-300 mt-1.5 truncate">
                      {topPcSpeciesEntry?.[0] || '—'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {topPcSpeciesEntry?.[1] || 0} landed ({analyticsScopeLabel.toLowerCase()})
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Best Bait / Lure
                    </div>
                    <div className="text-sm font-bold text-amber-300 mt-1.5 truncate">
                      {topPcBaitEntry?.[0] || '—'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {topPcBaitEntry?.[1] || 0} catches
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Top Tide (Species Diversity)
                    </div>
                    <div className="text-sm font-bold text-cyan-300 mt-1.5 truncate">
                      {topTideEntry?.[0] || '—'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {topTideEntry ? topTideEntry[1].size : 0} distinct species
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Waves className="w-3.5 h-3.5 text-cyan-400" />
                          Total Species by Tide Status
                        </span>
                        <span className="text-slate-500 font-normal">Click to filter map</span>
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {TIDE_STATES.map((tide) => {
                          const speciesSet = tideDistinctSpecies[tide.id] || new Set();
                          const distinctCount = speciesSet.size;
                          const speciesNames = Array.from(speciesSet);
                          const isActiveFilter = pcTideFilter === tide.id;
                          return (
                            <button
                              key={tide.id}
                              type="button"
                              onClick={() =>
                                setPcTideFilter(isActiveFilter ? 'ALL' : tide.id)
                              }
                              className={`text-left rounded-xl p-2.5 flex flex-col justify-between gap-1.5 border transition ${
                                isActiveFilter
                                  ? 'bg-cyan-950/60 border-cyan-400 ring-1 ring-cyan-400/50'
                                  : 'bg-slate-950/90 border-slate-800/90 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="text-xs font-bold text-slate-200">
                                  {tide.shortLabel}
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-lg text-xs font-black border ${tide.badgeClass}`}
                                >
                                  {distinctCount} species
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate w-full">
                                {speciesNames.length > 0
                                  ? speciesNames.join(', ')
                                  : 'No species logged'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center justify-between">
                        <span>Bait &amp; Lure Effectiveness</span>
                        <span className="text-slate-500 font-normal">{analyticsScopeLabel}</span>
                      </h3>
                      {Object.keys(pcBaitTotals).length === 0 ? (
                        <p className="text-xs text-slate-500 py-2">No bait data logged yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {Object.entries(pcBaitTotals)
                            .sort((a, b) => b[1] - a[1])
                            .map(([bait, count]) => {
                              const pct = Math.round(
                                (count / Math.max(1, analyticsLogs.length)) * 100
                              );
                              return (
                                <div key={bait} className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="font-medium text-slate-200">{bait}</span>
                                    <span className="font-bold text-amber-400">
                                      {count} ({pct}%)
                                    </span>
                                  </div>
                                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-amber-400 rounded-full transition-all duration-300"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    ref={mapSectionRef}
                    className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-cyan-400" />
                        GPS Catch Map{' '}
                        {pcTideFilter !== 'ALL'
                          ? `(${getTideMeta(pcTideFilter).shortLabel})`
                          : ''}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400">
                          {pcFilteredLogs.length} {pcFilteredLogs.length === 1 ? 'pin' : 'pins'}
                        </span>
                        <button type="button" onClick={() => setIsCatchMapFullscreen(true)} className="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:text-white text-[11px] font-semibold" title="Open a large-screen map of all currently selected catches">Full Screen Map</button>
                        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
                          <button
                            type="button"
                            onClick={() => setMapZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(1))))}
                            className="px-1 text-sm font-bold text-slate-300 hover:text-white"
                            title="Zoom out map"
                            aria-label="Zoom out map"
                          >
                            −
                          </button>
                          <input
                            type="range"
                            min="0.5"
                            max="4"
                            step="0.1"
                            value={mapZoom}
                            onChange={(event) => setMapZoom(Number(event.target.value))}
                            className="w-24 accent-cyan-400"
                            aria-label="Map scale"
                            title="Adjust map scale from 50% to 400%"
                          />
                          <button
                            type="button"
                            onClick={() => setMapZoom((z) => Math.min(4, Number((z + 0.1).toFixed(1))))}
                            className="px-1 text-sm font-bold text-slate-300 hover:text-white"
                            title="Zoom in map"
                            aria-label="Zoom in map"
                          >
                            +
                          </button>
                          <span className="w-10 text-right text-[10px] font-mono text-cyan-300">
                            {Math.round(mapZoom * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <CatchGeoMap
                      logs={pcFilteredLogs}
                      selectedId={selectedMapCatchId}
                      onSelect={handleSelectPinOnMap}
                      zoom={mapZoom}
                      onZoomChange={setMapZoom}
                      formatTime={formatTime}
                    />
                    {isCatchMapFullscreen && (
                      <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col p-3 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                          <div>
                            <h2 className="text-lg font-black text-white">TideLog — Full Screen Catch Map <span className="text-xs font-mono text-cyan-300">Ver: 1.0.3</span></h2>
                            <p className="text-xs text-slate-400">{pcFilteredLogs.length} matching catches with GPS • {isViewingRetrievedData ? 'Historical records (read-only)' : isTripActive ? 'Current trip' : 'Recording locked'}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button type="button" onClick={() => setMapZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(1))))} className="rounded-lg bg-slate-800 px-3 py-2 text-white">−</button>
                            <span className="text-xs font-mono text-cyan-300 w-12 text-center">{Math.round(mapZoom * 100)}%</span>
                            <button type="button" onClick={() => setMapZoom((z) => Math.min(4, Number((z + 0.1).toFixed(1))))} className="rounded-lg bg-slate-800 px-3 py-2 text-white">+</button>
                            <button type="button" onClick={() => setIsCatchMapFullscreen(false)} className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950">Close Map</button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mb-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
                          <select value={pcSpeciesFilter} onChange={(e) => { setPcSpeciesFilter(e.target.value); setSelectedMapCatchId(null); }} className="rounded-lg bg-slate-950 border border-slate-700 px-2 py-2 text-xs text-white"><option value="ALL">All Species</option>{Array.from(new Set(pcSourceLogs.map((c) => c.species))).map((sp) => <option key={sp} value={sp}>{sp}</option>)}</select>
                          <select value={pcAnglerFilter} onChange={(e) => { setPcAnglerFilter(e.target.value); setSelectedMapCatchId(null); }} className="rounded-lg bg-slate-950 border border-slate-700 px-2 py-2 text-xs text-white"><option value="ALL">All Anglers</option>{Array.from(new Set(pcSourceLogs.map((c) => c.angler || 'Angler 1'))).map((ang) => <option key={ang} value={ang}>{ang}</option>)}</select>
                          <label className="text-[11px] text-slate-400">From <input type="date" value={pcDateFrom} onChange={(e) => { setPcDateFrom(e.target.value); setSelectedMapCatchId(null); }} className="ml-1 rounded-lg bg-slate-950 border border-slate-700 px-2 py-2 text-xs text-white" /></label>
                          <label className="text-[11px] text-slate-400">To <input type="date" value={pcDateTo} onChange={(e) => { setPcDateTo(e.target.value); setSelectedMapCatchId(null); }} className="ml-1 rounded-lg bg-slate-950 border border-slate-700 px-2 py-2 text-xs text-white" /></label>
                          <select value={pcTideFilter} onChange={(e) => { setPcTideFilter(e.target.value); setSelectedMapCatchId(null); }} className="rounded-lg bg-slate-950 border border-slate-700 px-2 py-2 text-xs text-white"><option value="ALL">All Tide States</option>{TIDE_STATES.map((t) => <option key={t.id} value={t.id}>{t.id}</option>)}</select>
                          <button type="button" onClick={() => { setPcSpeciesFilter('ALL'); setPcAnglerFilter('ALL'); setPcDateFrom(''); setPcDateTo(''); setPcTideFilter('ALL'); setSelectedMapCatchId(null); }} className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800">Clear filters</button>
                        </div>
                        <div className="flex-1 min-h-0">
                          <CatchGeoMap logs={pcFilteredLogs} selectedId={selectedMapCatchId} onSelect={handleSelectPinOnMap} zoom={mapZoom} onZoomChange={setMapZoom} formatTime={formatTime} heightClass="h-full" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        {showIndividualRowsInPc || pcTideFilter !== 'ALL'
                          ? `Pin-Matched Location & Catch Records (${pcFilteredLogs.length})`
                          : `Total Species by Tide Status (${tideAggregatedSpeciesRows.length} Tide States)`}
                      </h3>
                      {pcTideFilter === 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setShowIndividualRowsInPc((prev) => !prev)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
                        >
                          {showIndividualRowsInPc
                            ? 'Show Tide Species Summary'
                            : `Show Pin-Matched Records (${pcFilteredLogs.length})`}
                        </button>
                      )}
                      {pcTideFilter !== 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setPcTideFilter('ALL')}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition"
                        >
                          Clear Tide Filter ({getTideMeta(pcTideFilter).shortLabel})
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <User className="w-3 h-3 text-emerald-400" />
                        <select
                          value={pcAnglerFilter}
                          onChange={(e) => {
                            setPcAnglerFilter(e.target.value);
                            setSelectedMapCatchId(null);
                          }}
                          className="bg-transparent text-xs text-slate-200 focus:outline-none"
                        >
                          <option value="ALL" className="bg-slate-900">
                            All Anglers
                          </option>
                          {Array.from(
                            new Set(pcSourceLogs.map((c) => c.angler || 'Angler 1'))
                          ).map((ang) => (
                            <option key={ang} value={ang} className="bg-slate-900">
                              {ang}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <label className="text-[10px] text-slate-400" htmlFor="pc-date-from">From</label>
                        <input id="pc-date-from" type="date" value={pcDateFrom} onChange={(e) => { setPcDateFrom(e.target.value); setSelectedMapCatchId(null); }} className="bg-transparent text-xs text-slate-200 focus:outline-none w-[120px]" />
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <label className="text-[10px] text-slate-400" htmlFor="pc-date-to">To</label>
                        <input id="pc-date-to" type="date" value={pcDateTo} onChange={(e) => { setPcDateTo(e.target.value); setSelectedMapCatchId(null); }} className="bg-transparent text-xs text-slate-200 focus:outline-none w-[120px]" />
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <Filter className="w-3 h-3 text-slate-400" />
                        <select
                          value={pcSpeciesFilter}
                          onChange={(e) => setPcSpeciesFilter(e.target.value)}
                          className="bg-transparent text-xs text-slate-200 focus:outline-none"
                        >
                          <option value="ALL" className="bg-slate-900">
                            All Species
                          </option>
                          {Array.from(new Set(pcSourceLogs.map((c) => c.species))).map((sp) => (
                            <option key={sp} value={sp} className="bg-slate-900">
                              {sp}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <select
                          value={pcBaitFilter}
                          onChange={(e) => setPcBaitFilter(e.target.value)}
                          className="bg-transparent text-xs text-slate-200 focus:outline-none"
                        >
                          <option value="ALL" className="bg-slate-900">
                            All Baits / Lures
                          </option>
                          {Array.from(new Set(pcSourceLogs.map((c) => c.bait))).map((bt) => (
                            <option key={bt} value={bt} className="bg-slate-900">
                              {bt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <Waves className="w-3 h-3 text-cyan-400" />
                        <select
                          value={pcTideFilter}
                          onChange={(e) => {
                            setPcTideFilter(e.target.value);
                            setSelectedMapCatchId(null);
                          }}
                          className="bg-transparent text-xs text-slate-200 focus:outline-none"
                        >
                          <option value="ALL" className="bg-slate-900">
                            All Tide States
                          </option>
                          {TIDE_STATES.map((t) => (
                            <option key={t.id} value={t.id} className="bg-slate-900">
                              {t.id}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    {!showIndividualRowsInPc && pcTideFilter === 'ALL' ? (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                            <th className="py-3 px-4">Tide Status</th>
                            <th className="py-3 px-4">Total Distinct Species</th>
                            <th className="py-3 px-4">Species Recorded on Tide</th>
                            <th className="py-3 px-4">Baits / Lures Used</th>
                            <th className="py-3 px-4">Pin # &amp; Locations</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 text-xs">
                          {tideAggregatedSpeciesRows.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-slate-500">
                                No tide records match the current filter.
                              </td>
                            </tr>
                          ) : (
                            tideAggregatedSpeciesRows.map((row) => {
                              const matchingPins = pcFilteredLogs
                                .map((log, idx) =>
                                  (log.tideState || 'Unspecified') === row.tideId
                                    ? { pinNum: idx + 1, log }
                                    : null
                                )
                                .filter(Boolean);
                              return (
                                <tr
                                  key={row.tideId}
                                  className="hover:bg-slate-800/40 transition-colors"
                                >
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPcTideFilter(row.tideId);
                                        setSelectedMapCatchId(null);
                                      }}
                                      title={`Filter map & location records exclusively to ${row.shortLabel}`}
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold hover:opacity-90 transition ${row.badgeClass}`}
                                    >
                                      <Waves className="w-3.5 h-3.5" />
                                      {row.shortLabel}
                                    </button>
                                    {row.detail && (
                                      <div className="text-[10px] text-slate-400 mt-0.5">
                                        {row.detail}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 font-black text-sm tabular-nums">
                                      {row.speciesCount}{' '}
                                      <span className="text-xs font-semibold">species</span>
                                    </span>
                                  </td>
                                  <td className="py-3 px-4">
                                    {row.speciesList.length === 0 ? (
                                      <span className="text-slate-500">No species logged</span>
                                    ) : (
                                      <div className="flex flex-wrap gap-1.5">
                                        {row.speciesList.map((sp) => (
                                          <span
                                            key={sp}
                                            className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-100 border border-slate-700 font-semibold text-[11px]"
                                          >
                                            {sp}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4">
                                    {row.baitsUsed.length === 0 ? (
                                      <span className="text-slate-500">—</span>
                                    ) : (
                                      <div className="flex flex-wrap gap-1">
                                        {row.baitsUsed.map((b) => (
                                          <span
                                            key={b}
                                            className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-medium"
                                          >
                                            {b}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-slate-300">
                                    {matchingPins.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 mb-1.5">
                                        {matchingPins.map(({ pinNum, log }) => {
                                          const isSelectedPin = selectedMapCatchId === log.id;
                                          return (
                                            <button
                                              key={log._pinKey || `${log.id}-${pinNum}`}
                                              type="button"
                                              onClick={() =>
                                                handleSelectPinOnMap(
                                                  log._resolvedId || log._pinKey,
                                                  { scrollIntoView: true, forceSelect: true }
                                                )
                                              }
                                              title={`Locate Pin #${pinNum} (${log.species} • ${log.lat}, ${log.lng}) on map`}
                                              className={`px-2 py-0.5 rounded font-black text-[10px] transition flex items-center gap-1 cursor-pointer ${
                                                isSelectedPin
                                                  ? 'bg-cyan-400 text-slate-950 ring-2 ring-white scale-105'
                                                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                              }`}
                                            >
                                              Pin #{pinNum}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}
                                    <div>
                                      {row.spotsVisited.length > 0
                                        ? row.spotsVisited.join(', ')
                                        : '—'}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                            <th className="py-3 px-4">Pin #</th>
                            <th className="py-3 px-4">Time &amp; Angler</th>
                            <th className="py-3 px-4">Species &amp; VIC Limit</th>
                            <th className="py-3 px-4">Tide Status</th>
                            <th className="py-3 px-4">Bait / Lure</th>
                            <th className="py-3 px-4">Size / Status</th>
                            <th className="py-3 px-4">Location &amp; GPS</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 text-xs">
                          {pcFilteredLogs.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-slate-500">
                                No location records match the selected category.
                              </td>
                            </tr>
                          ) : (
                            pcFilteredLogs.map((log, idx) => {
                              const pinNumber = idx + 1;
                              const pinIdentifier = log._resolvedId || log._pinKey;
                              const rule = getSpeciesRule(log.species);
                              const tideMeta = getTideMeta(log.tideState);
                              const lengthEval = evaluateLegalLength(log.species, log.lengthCm);
                              const isPinSelected =
                                selectedMapCatchId === log._resolvedId ||
                                selectedMapCatchId === log._pinKey;
                              const rowKey = log._pinKey || `${log.tripId || 'trip'}-${log.id || 'catch'}-${idx}`;
                              return (
                                <tr
                                  key={rowKey}
                                  onClick={() => handleSelectPinOnMap(pinIdentifier)}
                                  className={`cursor-pointer transition-colors ${
                                    isPinSelected ? 'bg-cyan-950/40' : 'hover:bg-slate-800/40'
                                  }`}
                                >
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelectPinOnMap(pinIdentifier, {
                                          scrollIntoView: true,
                                          forceSelect: true,
                                        });
                                      }}
                                      title={`Highlight Pin #${pinNumber} on map`}
                                      className={`inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-full font-black text-xs transition ${
                                        isPinSelected
                                          ? 'bg-cyan-400 text-slate-950 ring-2 ring-white scale-110'
                                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                      }`}
                                    >
                                      #{pinNumber}
                                    </button>
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap text-slate-300 font-medium">
                                    <div>{formatTime(log.timestamp)}</div>
                                    <div className="text-[10px] text-emerald-300 font-semibold">
                                      {log.angler || 'Angler 1'}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="font-bold text-white">{log.species}</div>
                                    <div className="text-[10px] text-cyan-300">{rule.ruleNote}</div>
                                    {log.notes && (
                                      <div className="text-[10px] text-slate-400 italic mt-0.5">
                                        &quot;{log.notes}&quot;
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${tideMeta.badgeClass}`}
                                    >
                                      <Waves className="w-3 h-3" />
                                      {tideMeta.shortLabel}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                                      {log.bait}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-slate-200">
                                        {log.lengthCm ? `${log.lengthCm} cm` : '—'}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                          log.kept
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : 'bg-slate-800 text-slate-400'
                                        }`}
                                      >
                                        {log.kept ? 'Kept' : 'Released'}
                                      </span>
                                    </div>
                                    {lengthEval && lengthEval.status !== 'legal' && (
                                      <div className="text-[10px] text-rose-400 font-semibold mt-0.5">
                                        {lengthEval.label}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="text-slate-200">{log.spotName}</div>
                                    <div className="text-[11px] text-slate-500 font-mono">
                                      {log.lat}, {log.lng}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleUndoCatch(log.id);
                                      }}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 transition"
                                      title="Delete log entry"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
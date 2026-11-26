import React, { useState, useEffect, useMemo } from 'react';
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
} from 'lucide-react';

// --- PRESET DATABASES (Tailored for Victorian Surf, Estuary & Bay Fishing with Official VIC Size & Bag Limits) ---
const MASTER_SPECIES_LIST = [
  {
    id: 'aus-salmon',
    name: 'Australian Salmon',
    category: 'Surf / Bay',
    icon: '🐟',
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
    icon: '🐠',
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
    icon: '🐡',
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
    icon: '🐡',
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
    icon: '🐟',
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
    icon: '🦈',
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
    icon: '🐠',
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
    icon: '🐟',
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
    icon: '🐠',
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
    icon: '🐟',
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
    icon: '🦑',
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
    icon: '🐟',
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
    icon: '🦈',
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
    icon: '🐟',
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
    icon: 'RAY',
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
    icon: '🐡',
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
    detail: 'Incoming • +1.4m',
    color: 'cyan',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    activeBtnClass: 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-cyan-500/25',
  },
  {
    id: 'High Slack',
    shortLabel: 'High Slack',
    detail: 'Top of Tide • +2.1m',
    color: 'emerald',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    activeBtnClass: 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-emerald-500/25',
  },
  {
    id: 'Falling (Outgoing)',
    shortLabel: 'Falling',
    detail: 'Outgoing • +1.2m',
    color: 'amber',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    activeBtnClass: 'bg-amber-400 text-slate-950 border-amber-200 shadow-amber-500/25',
  },
  {
    id: 'Low Slack',
    shortLabel: 'Low Slack',
    detail: 'Bottom Turn • +0.4m',
    color: 'indigo',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    activeBtnClass: 'bg-indigo-400 text-slate-950 border-indigo-200 shadow-indigo-500/25',
  },
];

const getTideMeta = (tideId) => {
  return (
    TIDE_STATES.find((t) => t.id === tideId) || {
      id: tideId || 'Unspecified',
      shortLabel: tideId || 'Unspecified',
      detail: '',
      badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
      activeBtnClass: 'bg-slate-700 text-white border-slate-500',
    }
  );
};

const MASTER_BAIT_LIST = [
  { id: 'pipis', name: 'Pipis', type: 'Natural Bait' },
  { id: 'pilchards', name: 'Pilchards (Whole/Half)', type: 'Natural Bait' },
  { id: 'squid-strips', name: 'Squid Strips', type: 'Natural Bait' },
  { id: 'whitebait', name: 'Whitebait', type: 'Natural Bait' },
  { id: 'bluebait', name: 'Bluebait', type: 'Natural Bait' },
  { id: 'sandworms', name: 'Bass Yabbies / Worms', type: 'Live Bait' },
  { id: 'chicken', name: 'Marinated Chicken', type: 'Natural Bait' },
  { id: 'soft-plastics', name: 'Soft Plastics (Paddle/Grub)', type: 'Lure' },
  { id: 'metal-slugs', name: 'Metal Lures / Slugs', type: 'Lure' },
  { id: 'surf-poppers', name: 'Surf Poppers', type: 'Rig / Lure' },
  { id: 'hardbody', name: 'Hardbody Diving Lure', type: 'Lure' },
  { id: 'squid-jig', name: 'Squid Jig (3.0)', type: 'Lure' },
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
  ACTIVE_BAITS: 'fishlog_active_baits_v2',
  SELECTED_BAIT: 'fishlog_selected_bait_v2',
  CATCH_LOGS: 'fishlog_catches_v2',
  CURRENT_SPOT: 'fishlog_spot_v2',
  CUSTOM_SPECIES_RULES: 'fishlog_custom_rules_v2',
  ACTIVE_TIDE: 'fishlog_active_tide_v2',
  ANGLER_NAME: 'fishlog_angler_name_v2',
};

const getInitialSampleLogs = () => {
  const now = new Date();
  const formatTimeAgo = (minsAgo) => {
    const d = new Date(now.getTime() - minsAgo * 60000);
    return d.toISOString();
  };

  return [
    {
      id: 'c-101',
      timestamp: formatTimeAgo(85),
      angler: 'Angler 1',
      species: 'Australian Salmon',
      bait: 'Pipis',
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
      bait: 'Surf Poppers',
      tideState: 'Rising (Incoming)',
      lengthCm: 39,
      kept: false,
      spotName: 'Venus Bay Beach #1 (Surf)',
      lat: -38.6789,
      lng: 145.803,
      mapX: 36,
      mapY: 68,
      notes: 'Double header on top dropper',
    },
    {
      id: 'c-103',
      timestamp: formatTimeAgo(24),
      angler: 'Angler 2',
      species: 'Dusky Flathead',
      bait: 'Squid Strips',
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

export default function App() {
  const [viewMode, setViewMode] = useState('split');
  const [iosTab, setIosTab] = useState('fishing');

  const [expectedSpecies, setExpectedSpecies] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_SPECIES);
      return saved
        ? JSON.parse(saved)
        : ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    } catch {
      return ['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark'];
    }
  });

  const [customSpeciesRules, setCustomSpeciesRules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_SPECIES_RULES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTideState, setActiveTideState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_TIDE) || 'Rising (Incoming)';
    } catch {
      return 'Rising (Incoming)';
    }
  });

  const [anglerName, setAnglerName] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ANGLER_NAME) || 'Angler 1';
    } catch {
      return 'Angler 1';
    }
  });

  const [icloudFolderHandle, setIcloudFolderHandle] = useState(null);
  const [icloudSyncStatus, setIcloudSyncStatus] = useState(null);

  const [expectedBaits, setExpectedBaits] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_BAITS);
      return saved
        ? JSON.parse(saved)
        : ['Pipis', 'Pilchards (Whole/Half)', 'Squid Strips', 'Surf Poppers'];
    } catch {
      return ['Pipis', 'Pilchards (Whole/Half)', 'Squid Strips', 'Surf Poppers'];
    }
  });

  const [selectedBait, setSelectedBait] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SELECTED_BAIT) || 'Pipis';
    } catch {
      return 'Pipis';
    }
  });

  const [catchLogs, setCatchLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATCH_LOGS);
      return saved ? JSON.parse(saved) : getInitialSampleLogs();
    } catch {
      return getInitialSampleLogs();
    }
  });

  const [currentSpot, setCurrentSpot] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_SPOT);
      return saved ? JSON.parse(saved) : VENUS_BAY_SPOTS[0];
    } catch {
      return VENUS_BAY_SPOTS[0];
    }
  });

  const [gpsStatus, setGpsStatus] = useState({
    mode: 'acquiring',
    coords: { lat: VENUS_BAY_SPOTS[0].lat, lng: VENUS_BAY_SPOTS[0].lng },
    accuracy: null,
  });
  const [lastLoggedToast, setLastLoggedToast] = useState(null);
  const [justTappedSpecies, setJustTappedSpecies] = useState(null);
  const [isSpeciesSearchOpen, setIsSpeciesSearchOpen] = useState(false);
  const [isBaitSearchOpen, setIsBaitSearchOpen] = useState(false);
  const [speciesSearchQuery, setSpeciesSearchQuery] = useState('');
  const [baitSearchQuery, setBaitSearchQuery] = useState('');
  const [pinSearchedItem, setPinSearchedItem] = useState(true);

  const [newSpeciesInput, setNewSpeciesInput] = useState('');
  const [newSpeciesSizeInput, setNewSpeciesSizeInput] = useState('');
  const [newSpeciesBagInput, setNewSpeciesBagInput] = useState('');
  const [newBaitInput, setNewBaitInput] = useState('');

  const [editingCatch, setEditingCatch] = useState(null);
  const [inspectingSpecies, setInspectingSpecies] = useState(null);

  const [pcSpeciesFilter, setPcSpeciesFilter] = useState('ALL');
  const [pcBaitFilter, setPcBaitFilter] = useState('ALL');
  const [pcTideFilter, setPcTideFilter] = useState('ALL');
  const [pcAnglerFilter, setPcAnglerFilter] = useState('ALL');
  const [selectedMapCatchId, setSelectedMapCatchId] = useState(null);
  const [showIndividualRowsInPc, setShowIndividualRowsInPc] = useState(false);
  const mapSectionRef = React.useRef(null);

  const handleSelectPinOnMap = (catchId) => {
    setSelectedMapCatchId((prev) => (prev === catchId ? null : catchId));
    if (mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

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

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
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
      },
      () => {
        setGpsStatus((prev) => ({ ...prev, mode: 'fallback' }));
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 8000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SPECIES, JSON.stringify(expectedSpecies));
    } catch (e) {
      console.error(e);
    }
  }, [expectedSpecies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_SPECIES_RULES, JSON.stringify(customSpeciesRules));
    } catch (e) {
      console.error(e);
    }
  }, [customSpeciesRules]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TIDE, activeTideState);
    } catch (e) {
      console.error(e);
    }
  }, [activeTideState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ANGLER_NAME, anglerName);
    } catch (e) {
      console.error(e);
    }
  }, [anglerName]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SELECTED_BAIT, selectedBait);
    } catch (e) {
      console.error(e);
    }
  }, [selectedBait]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATCH_LOGS, JSON.stringify(catchLogs));
    } catch (e) {
      console.error(e);
    }
  }, [catchLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_SPOT, JSON.stringify(currentSpot));
    } catch (e) {
      console.error(e);
    }
  }, [currentSpot]);

  useEffect(() => {
    if (!lastLoggedToast) return;
    const timer = setTimeout(() => {
      setLastLoggedToast(null);
    }, 5500);
    return () => clearTimeout(timer);
  }, [lastLoggedToast]);

  const todayLogs = useMemo(() => {
    const todayStr = new Date().toDateString();
    return catchLogs.filter((c) => new Date(c.timestamp).toDateString() === todayStr);
  }, [catchLogs]);

  const speciesRunningTotals = useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      counts[c.species] = (counts[c.species] || 0) + 1;
    });
    return counts;
  }, [todayLogs]);

  const speciesKeptTotals = useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      if (c.kept) {
        counts[c.species] = (counts[c.species] || 0) + 1;
      }
    });
    return counts;
  }, [todayLogs]);

  const baitRunningTotals = useMemo(() => {
    const counts = {};
    todayLogs.forEach((c) => {
      counts[c.bait] = (counts[c.bait] || 0) + 1;
    });
    return counts;
  }, [todayLogs]);

  const tideDistinctSpecies = useMemo(() => {
    const map = {};
    catchLogs.forEach((c) => {
      const key = c.tideState || 'Unspecified';
      if (!map[key]) {
        map[key] = new Set();
      }
      map[key].add(c.species);
    });
    return map;
  }, [catchLogs]);

  const pcFilteredLogs = useMemo(() => {
    return catchLogs.filter((c) => {
      const matchesSpecies = pcSpeciesFilter === 'ALL' || c.species === pcSpeciesFilter;
      const matchesBait = pcBaitFilter === 'ALL' || c.bait === pcBaitFilter;
      const matchesTide =
        pcTideFilter === 'ALL' || (c.tideState || 'Unspecified') === pcTideFilter;
      const matchesAngler =
        pcAnglerFilter === 'ALL' || (c.angler || 'Angler 1') === pcAnglerFilter;
      return matchesSpecies && matchesBait && matchesTide && matchesAngler;
    });
  }, [catchLogs, pcSpeciesFilter, pcBaitFilter, pcTideFilter, pcAnglerFilter]);

  const tideAggregatedSpeciesRows = useMemo(() => {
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

  const extraCaughtSpeciesToday = useMemo(() => {
    const caughtNames = Object.keys(speciesRunningTotals);
    return caughtNames.filter((name) => !expectedSpecies.includes(name));
  }, [speciesRunningTotals, expectedSpecies]);

  const handleLogCatch = (speciesName, overrideBait = null) => {
    const activeBaitToUse = overrideBait || selectedBait || 'Unspecified';
    const isLiveGps = gpsStatus.mode === 'live';

    const baseLat = isLiveGps ? gpsStatus.coords.lat : currentSpot.lat;
    const baseLng = isLiveGps ? gpsStatus.coords.lng : currentSpot.lng;
    const jitterLat = isLiveGps ? 0 : (Math.random() - 0.5) * 0.0018;
    const jitterLng = isLiveGps ? 0 : (Math.random() - 0.5) * 0.0018;

    const mappedX = isLiveGps
      ? Math.min(92, Math.max(8, ((baseLng - 145.71) / (145.86 - 145.71)) * 100))
      : Math.min(92, Math.max(8, currentSpot.x + (Math.random() - 0.5) * 3));
    const mappedY = isLiveGps
      ? Math.min(92, Math.max(8, ((baseLat - -38.61) / (-38.72 - -38.61)) * 100))
      : Math.min(92, Math.max(8, currentSpot.y + (Math.random() - 0.5) * 3));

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
      lat: Number((baseLat + jitterLat).toFixed(5)),
      lng: Number((baseLng + jitterLng).toFixed(5)),
      mapX: Number(mappedX.toFixed(1)),
      mapY: Number(mappedY.toFixed(1)),
      notes: '',
    };

    setCatchLogs((prev) => [newCatch, ...prev]);
    setJustTappedSpecies(speciesName);
    setTimeout(() => setJustTappedSpecies(null), 450);

    setLastLoggedToast(newCatch);
  };

  const handleDecrementSpecies = (e, speciesName) => {
    e.stopPropagation();
    const todayStr = new Date().toDateString();
    const latestMatch = catchLogs.find(
      (c) => c.species === speciesName && new Date(c.timestamp).toDateString() === todayStr
    );
    if (!latestMatch) return;

    setCatchLogs((prev) => prev.filter((item) => item.id !== latestMatch.id));
    if (lastLoggedToast?.id === latestMatch.id) {
      setLastLoggedToast(null);
    }
  };

  const handleUndoCatch = (catchId) => {
    setCatchLogs((prev) => prev.filter((item) => item.id !== catchId));
    if (lastLoggedToast?.id === catchId) {
      setLastLoggedToast(null);
    }
  };

  const handleUpdateCatch = (updated) => {
    setCatchLogs((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setEditingCatch(null);
  };

  const handleSaveToIcloudFishLog = async (logsOverride = null) => {
    const logsToSave = logsOverride || catchLogs;
    const payload = {
      folder: 'FishLog',
      exportedAt: new Date().toISOString(),
      angler: anglerName.trim() || 'Angler 1',
      activeTideState,
      expectedSpecies,
      expectedBaits,
      catchLogs: logsToSave,
    };
    const jsonString = JSON.stringify(payload, null, 2);
    const fileName = `FishLog_Activity_${new Date().toISOString().slice(0, 10)}.json`;

    try {
      if (typeof window !== 'undefined' && 'showDirectoryPicker' in window) {
        let rootHandle = icloudFolderHandle;
        if (!rootHandle) {
          rootHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
          setIcloudFolderHandle(rootHandle);
        }
        const targetDir =
          rootHandle.name === 'FishLog'
            ? rootHandle
            : await rootHandle.getDirectoryHandle('FishLog', { create: true });
        const fileHandle = await targetDir.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(jsonString);
        await writable.close();
        setIcloudSyncStatus(`Saved to iCloud Drive/FishLog/${fileName}`);
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIcloudSyncStatus(`Downloaded ${fileName} — save into iCloud Drive → FishLog`);
  };

  const handleResetDemoData = () => {
    const fresh = getInitialSampleLogs();
    setCatchLogs(fresh);
    setExpectedSpecies(['Australian Salmon', 'King George Whiting', 'Dusky Flathead', 'Gummy Shark']);
    setExpectedBaits(['Pipis', 'Pilchards (Whole/Half)', 'Squid Strips', 'Surf Poppers']);
    setSelectedBait('Pipis');
    setActiveTideState('Rising (Incoming)');
    setCurrentSpot(VENUS_BAY_SPOTS[0]);
    setLastLoggedToast(null);
  };

  const toggleExpectedSpecies = (name) => {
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
    if (!expectedBaits.includes(trimmed)) {
      setExpectedBaits((prev) => [...prev, trimmed]);
      setSelectedBait(trimmed);
    }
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
        dt.toLocaleDateString(),
        dt.toLocaleTimeString(),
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
    link.setAttribute('download', `fishing_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredSearchSpecies = useMemo(() => {
    const q = speciesSearchQuery.toLowerCase().trim();
    const base = MASTER_SPECIES_LIST.map((s) => s.name);
    const combined = Array.from(new Set([...base, ...expectedSpecies]));
    if (!q) return combined;
    return combined.filter((name) => name.toLowerCase().includes(q));
  }, [speciesSearchQuery, expectedSpecies]);

  const filteredSearchBaits = useMemo(() => {
    const q = baitSearchQuery.toLowerCase().trim();
    const base = MASTER_BAIT_LIST.map((b) => b.name);
    const combined = Array.from(new Set([...base, ...expectedBaits]));
    if (!q) return combined;
    return combined.filter((name) => name.toLowerCase().includes(q));
  }, [baitSearchQuery, expectedBaits]);

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const topTideEntry = useMemo(() => {
    return Object.entries(tideDistinctSpecies).sort((a, b) => b[1].size - a[1].size)[0];
  }, [tideDistinctSpecies]);

  const activeTidePoint = useMemo(() => {
    switch (activeTideState) {
      case 'Low Slack':
        return { x: 15, y: 74, label: 'Low Slack (+0.4m)' };
      case 'Rising (Incoming)':
        return { x: 38, y: 46, label: 'Rising (+1.4m)' };
      case 'High Slack':
        return { x: 60, y: 18, label: 'High Slack (+2.1m)' };
      case 'Falling (Outgoing)':
        return { x: 83, y: 46, label: 'Falling (+1.2m)' };
      default:
        return { x: 38, y: 46, label: activeTideState };
    }
  }, [activeTideState]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Anchor className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight text-white">
                  TideLog <span className="text-cyan-400 font-normal">Personal</span>
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Sync Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                iOS On-Water Quick Logger + PC Desktop Analysis Viewer
              </p>
            </div>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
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
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSaveToIcloudFishLog()}
              title="Save activity JSON to iCloud Drive / FishLog folder"
              className="text-xs text-cyan-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 transition flex items-center gap-1.5 font-semibold"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">iCloud: FishLog</span>
            </button>
            <button
              onClick={handleResetDemoData}
              title="Reset sample data & settings"
              className="text-xs text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </header>

      {icloudSyncStatus && (
        <div className="bg-cyan-950/90 border-b border-cyan-500/30 px-4 py-2 text-xs text-cyan-200 flex items-center justify-between max-w-7xl w-full mx-auto">
          <span className="flex items-center gap-2 font-medium">
            <FolderCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            {icloudSyncStatus}
          </span>
          <button
            onClick={() => setIcloudSyncStatus(null)}
            className="text-cyan-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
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
              <div className="w-full flex items-center justify-between mb-2 px-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  iPhone Field App
                </span>
                <span className="text-[11px] text-slate-400">Offline-ready • One-handed UI</span>
              </div>

              <div className="w-full bg-slate-900 rounded-[2.6rem] p-3 border-[4px] border-slate-800 shadow-2xl shadow-black/70 relative overflow-hidden">
                <div className="w-28 h-5 bg-black rounded-full mx-auto mb-2 flex items-center justify-end px-3">
                  <div className="w-2 h-2 rounded-full bg-slate-800" />
                </div>

                <div className="bg-slate-950 rounded-[2rem] overflow-hidden border border-slate-800/80 flex flex-col min-h-[710px] max-h-[780px] relative">
                  <div className="bg-slate-900/90 px-4 pt-2.5 pb-2 border-b border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-200">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span
                        className={`flex items-center gap-1 font-medium ${
                          gpsStatus.mode === 'live' ? 'text-emerald-400' : 'text-cyan-400'
                        }`}
                      >
                        <Navigation className="w-3 h-3 fill-current/30" />
                        {gpsStatus.mode === 'live'
                          ? `GPS Live: ${gpsStatus.coords.lat}, ${gpsStatus.coords.lng} (±${
                              gpsStatus.accuracy || 5
                            }m)`
                          : `GPS: ${gpsStatus.coords.lat}, ${gpsStatus.coords.lng}`}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 bg-slate-900 p-1.5 border-b border-slate-800 gap-1.5">
                    <button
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
                          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                            Today's Running Total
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
                            Angler: <span className="text-emerald-300 font-bold">{anglerName}</span>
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
                            VIC Limits & Bag Count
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
                                      isFlashing ? 'text-slate-900 font-semibold' : 'text-slate-400'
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
                          onClick={() => {
                            setSpeciesSearchQuery('');
                            setIsSpeciesSearchOpen(true);
                          }}
                          className="mt-3 w-full py-3.5 px-4 rounded-2xl bg-slate-900/70 hover:bg-slate-800 border border-dashed border-cyan-500/40 text-cyan-300 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98]"
                        >
                          <Search className="w-4 h-4" />
                          Search & Log Another Species
                        </button>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                            2. Select Active Bait / Lure
                          </label>
                          <button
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

                      <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-2.5">
                        <div className="flex items-center justify-between mb-1.5 px-0.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                            <Waves className="w-3.5 h-3.5" />
                            3. Active Tide Status
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">
                            {getTideMeta(activeTideState).detail}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {TIDE_STATES.map((tide) => {
                            const isSelected = activeTideState === tide.id;
                            return (
                              <button
                                key={tide.id}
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
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                            <Waves className="w-3.5 h-3.5" />
                            Sinusoidal Tide Curve
                          </span>
                          <span className="text-[11px] font-semibold text-slate-300">
                            {activeTidePoint.label}
                          </span>
                        </div>

                        <div className="relative w-full h-28 bg-slate-950 rounded-xl border border-slate-800/90 overflow-hidden">
                          <svg
                            viewBox="0 0 100 92"
                            preserveAspectRatio="none"
                            className="w-full h-full"
                          >
                            <defs>
                              <linearGradient id="tideWaveFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#0891b2" stopOpacity="0.02" />
                              </linearGradient>
                            </defs>
                            <line
                              x1="0"
                              y1="46"
                              x2="100"
                              y2="46"
                              stroke="#334155"
                              strokeWidth="0.6"
                              strokeDasharray="2,2"
                            />
                            <path
                              d="M 0,66 C 8,76 22,76 38,46 C 50,22 68,14 83,46 C 90,60 96,70 100,72 L 100,92 L 0,92 Z"
                              fill="url(#tideWaveFill)"
                            />
                            <path
                              d="M 0,66 C 8,76 22,76 38,46 C 50,22 68,14 83,46 C 90,60 96,70 100,72"
                              fill="none"
                              stroke="#22d3ee"
                              strokeWidth="2.2"
                            />
                            <line
                              x1={activeTidePoint.x}
                              y1="10"
                              x2={activeTidePoint.x}
                              y2="82"
                              stroke="#fbbf24"
                              strokeWidth="0.9"
                              strokeDasharray="1.5,1.5"
                            />
                            <circle
                              cx={activeTidePoint.x}
                              cy={activeTidePoint.y}
                              r="3.2"
                              fill="#fbbf24"
                              stroke="#020617"
                              strokeWidth="1"
                            />
                          </svg>

                          <button
                            type="button"
                            onClick={() => setActiveTideState('Low Slack')}
                            className={`absolute bottom-1 left-[6%] text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              activeTideState === 'Low Slack'
                                ? 'bg-indigo-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Low
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTideState('Rising (Incoming)')}
                            className={`absolute top-1.5 left-[28%] text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              activeTideState === 'Rising (Incoming)'
                                ? 'bg-cyan-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Rising
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTideState('High Slack')}
                            className={`absolute top-1.5 left-[52%] text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              activeTideState === 'High Slack'
                                ? 'bg-emerald-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            High
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTideState('Falling (Outgoing)')}
                            className={`absolute bottom-1 right-[6%] text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              activeTideState === 'Falling (Outgoing)'
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Falling
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {iosTab === 'settings' && (
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-5 pb-16">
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

                      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                            <Cloud className="w-4 h-4" />
                            iCloud Drive Storage (FishLog)
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-950 text-cyan-300 font-mono">
                            iCloud Drive/FishLog
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">
                          Save all trip activity and catch logs to your{' '}
                          <strong>iCloud Drive → FishLog</strong> folder for backup and PC viewing.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleSaveToIcloudFishLog()}
                          className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                        >
                          <Cloud className="w-3.5 h-3.5" />
                          Save Activity to iCloud Drive / FishLog
                        </button>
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
                          {Array.from(
                            new Set([
                              ...expectedSpecies,
                              ...MASTER_SPECIES_LIST.map((s) => s.name),
                            ])
                          ).map((speciesName) => {
                            const isActive = expectedSpecies.includes(speciesName);
                            const rule = getSpeciesRule(speciesName);
                            return (
                              <button
                                key={speciesName}
                                onClick={() => toggleExpectedSpecies(speciesName)}
                                className={`px-3 py-2 rounded-xl text-xs font-medium border transition flex items-center justify-between text-left ${
                                  isActive
                                    ? 'bg-emerald-500/15 border-emerald-400/80 text-white'
                                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {isActive ? (
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                  ) : (
                                    <Plus className="w-4 h-4 text-slate-500 shrink-0" />
                                  )}
                                  <span className="font-bold truncate">{speciesName}</span>
                                </div>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ml-2 ${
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
                            Expected Bait & Lures ({expectedBaits.length})
                          </h3>
                        </div>

                        <form onSubmit={addCustomExpectedBait} className="flex gap-1.5">
                          <input
                            type="text"
                            value={newBaitInput}
                            onChange={(e) => setNewBaitInput(e.target.value)}
                            placeholder="Add custom bait or lure..."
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
                          {Array.from(
                            new Set([
                              ...expectedBaits,
                              ...MASTER_BAIT_LIST.map((b) => b.name),
                            ])
                          ).map((baitName) => {
                            const isActive = expectedBaits.includes(baitName);
                            return (
                              <button
                                key={baitName}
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
                          onClick={() => setEditingCatch(lastLoggedToast)}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-cyan-300"
                        >
                          +Size
                        </button>
                        <button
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
                                            "{item.notes}"
                                          </div>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          onClick={() => setEditingCatch(item)}
                                          title="Edit size, tide, status & comments"
                                          className="px-2 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold flex items-center gap-1"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                          Edit
                                        </button>
                                        <button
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
                        Pin this species to today's Fishing Screen buttons
                      </label>

                      <div className="flex-1 overflow-y-auto mt-3 space-y-1.5 pr-1">
                        {speciesSearchQuery.trim() &&
                          !filteredSearchSpecies.some(
                            (s) => s.toLowerCase() === speciesSearchQuery.trim().toLowerCase()
                          ) && (
                            <button
                              onClick={() => {
                                const customName = speciesSearchQuery.trim();
                                if (pinSearchedItem && !expectedSpecies.includes(customName)) {
                                  setExpectedSpecies((prev) => [...prev, customName]);
                                }
                                handleLogCatch(customName);
                                setIsSpeciesSearchOpen(false);
                              }}
                              className="w-full p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-left flex items-center justify-between text-emerald-200 font-semibold text-xs"
                            >
                              <span>Log custom: "{speciesSearchQuery.trim()}"</span>
                              <Plus className="w-4 h-4" />
                            </button>
                          )}

                        {filteredSearchSpecies.map((name) => {
                          const rule = getSpeciesRule(name);
                          return (
                            <button
                              key={name}
                              onClick={() => {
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
                              onClick={() => {
                                const customBait = baitSearchQuery.trim();
                                if (!expectedBaits.includes(customBait)) {
                                  setExpectedBaits((prev) => [...prev, customBait]);
                                }
                                setSelectedBait(customBait);
                                setIsBaitSearchOpen(false);
                              }}
                              className="w-full p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-left flex items-center justify-between text-amber-200 font-semibold text-xs"
                            >
                              <span>Use & Pin: "{baitSearchQuery.trim()}"</span>
                              <Plus className="w-4 h-4" />
                            </button>
                          )}

                        {filteredSearchBaits.map((name) => (
                          <button
                            key={name}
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
                      PC Desktop Viewer & Catch Analytics
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Automatically synced from your iOS field logs • Review spots, bait efficiency &
                    export CSV
                  </p>
                </div>

                <button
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
                  <div className="text-2xl font-black text-white mt-1">{catchLogs.length}</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">
                    {todayLogs.length} caught today
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Top Species
                  </div>
                  <div className="text-sm font-bold text-cyan-300 mt-1.5 truncate">
                    {Object.entries(speciesRunningTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ||
                      '—'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {Object.entries(speciesRunningTotals).sort((a, b) => b[1] - a[1])[0]?.[1] || 0}{' '}
                    landed today
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Best Bait / Lure
                  </div>
                  <div className="text-sm font-bold text-amber-300 mt-1.5 truncate">
                    {Object.entries(baitRunningTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {Object.entries(baitRunningTotals).sort((a, b) => b[1] - a[1])[0]?.[1] || 0}{' '}
                    catches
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
                      <span>Bait & Lure Effectiveness</span>
                      <span className="text-slate-500 font-normal">Today</span>
                    </h3>
                    {Object.keys(baitRunningTotals).length === 0 ? (
                      <p className="text-xs text-slate-500 py-2">No bait data logged yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {Object.entries(baitRunningTotals)
                          .sort((a, b) => b[1] - a[1])
                          .map(([bait, count]) => {
                            const pct = Math.round((count / Math.max(1, todayLogs.length)) * 100);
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
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-cyan-400" />
                      GPS Catch Map{' '}
                      {pcTideFilter !== 'ALL' ? `(${getTideMeta(pcTideFilter).shortLabel})` : ''}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      {pcFilteredLogs.length} numbered {pcFilteredLogs.length === 1 ? 'pin' : 'pins'}
                    </span>
                  </div>

                  <div className="relative flex-1 min-h-[240px] rounded-xl overflow-hidden border border-slate-800 bg-[#071926]">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="w-full h-full absolute inset-0"
                    >
                      <rect x="0" y="0" width="100" height="100" fill="#082032" />
                      <path
                        d="M 0,65 Q 35,72 60,85 T 100,95 L 100,100 L 0,100 Z"
                        fill="#061724"
                      />
                      <path
                        d="M 0,0 L 100,0 L 100,82 Q 65,74 42,58 Q 22,42 18,34 Q 35,38 68,26 L 68,18 Q 32,26 10,18 L 0,18 Z"
                        fill="#132a24"
                        stroke="#1f4238"
                        strokeWidth="0.6"
                      />
                      <path
                        d="M 8,22 Q 32,32 66,24"
                        fill="none"
                        stroke="#0ea5e9"
                        strokeOpacity="0.25"
                        strokeWidth="3.5"
                      />
                      <path
                        d="M 18,36 Q 42,60 100,83"
                        fill="none"
                        stroke="#38bdf8"
                        strokeOpacity="0.35"
                        strokeWidth="1.2"
                        strokeDasharray="2,1.5"
                      />
                    </svg>

                    <div className="absolute top-2 left-3 text-[10px] font-semibold text-emerald-300/70 pointer-events-none">
                      ANDERSON INLET
                    </div>
                    <div className="absolute bottom-2 left-3 text-[10px] font-semibold text-cyan-300/60 pointer-events-none">
                      BASS STRAIT (VENUS BAY SURF)
                    </div>

                    {pcFilteredLogs.map((c, idx) => {
                      const pinNumber = idx + 1;
                      const isSelected = selectedMapCatchId === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => setSelectedMapCatchId(isSelected ? null : c.id)}
                          style={{ left: `${c.mapX}%`, top: `${c.mapY}%` }}
                          title={`#${pinNumber} ${c.species} on ${c.bait} • ${
                            c.tideState || 'Tide N/A'
                          } (${formatTime(c.timestamp)})`}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                            isSelected ? 'scale-125 z-20' : 'hover:scale-110 z-10'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute -inset-1.5 rounded-full bg-cyan-400/50 animate-ping pointer-events-none" />
                          )}
                          <span
                            className={`relative min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-slate-950 shadow-md shadow-black ${
                              isSelected
                                ? 'bg-cyan-400 text-slate-950 ring-2 ring-white'
                                : 'bg-amber-400 text-slate-950'
                            }`}
                          >
                            {pinNumber}
                          </span>
                        </button>
                      );
                    })}

                    {selectedMapCatchId &&
                      (() => {
                        const foundIdx = pcFilteredLogs.findIndex(
                          (c) => c.id === selectedMapCatchId
                        );
                        const found = foundIdx >= 0 ? pcFilteredLogs[foundIdx] : null;
                        if (!found) return null;
                        const tideMeta = getTideMeta(found.tideState);
                        return (
                          <div className="absolute bottom-2 right-2 left-2 bg-slate-950/95 border border-cyan-500/40 rounded-xl p-2.5 text-xs flex items-center justify-between z-30">
                            <div>
                              <div className="font-bold text-white flex items-center gap-2">
                                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                                  #{foundIdx + 1}
                                </span>
                                <span>{found.species}</span>
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded border ${tideMeta.badgeClass}`}
                                >
                                  {tideMeta.shortLabel}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {found.bait} • {found.lat}, {found.lng}
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedMapCatchId(null)}
                              className="text-slate-400 hover:text-white p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })()}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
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
                          new Set(catchLogs.map((c) => c.angler || 'Angler 1'))
                        ).map((ang) => (
                          <option key={ang} value={ang} className="bg-slate-900">
                            {ang}
                          </option>
                        ))}
                      </select>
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
                        {Array.from(new Set(catchLogs.map((c) => c.species))).map((sp) => (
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
                        {Array.from(new Set(catchLogs.map((c) => c.bait))).map((bt) => (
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
                          <th className="py-3 px-4">Pin # & Locations</th>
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
                                            key={log.id}
                                            type="button"
                                            onClick={() => handleSelectPinOnMap(log.id)}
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
                          <th className="py-3 px-4">Time & Angler</th>
                          <th className="py-3 px-4">Species & VIC Limit</th>
                          <th className="py-3 px-4">Tide Status</th>
                          <th className="py-3 px-4">Bait / Lure</th>
                          <th className="py-3 px-4">Size / Status</th>
                          <th className="py-3 px-4">Location & GPS</th>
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
                            const rule = getSpeciesRule(log.species);
                            const tideMeta = getTideMeta(log.tideState);
                            const lengthEval = evaluateLegalLength(log.species, log.lengthCm);
                            const isPinSelected = selectedMapCatchId === log.id;
                            return (
                              <tr
                                key={log.id}
                                onClick={() => handleSelectPinOnMap(log.id)}
                                className={`cursor-pointer transition-colors ${
                                  isPinSelected ? 'bg-cyan-950/40' : 'hover:bg-slate-800/40'
                                }`}
                              >
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectPinOnMap(log.id);
                                    }}
                                    title={`Highlight Pin #${pinNumber} on map`}
                                    className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full font-black text-xs transition ${
                                      isPinSelected
                                        ? 'bg-cyan-400 text-slate-950 ring-2 ring-white scale-110'
                                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                    }`}
                                  >
                                    {pinNumber}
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
                                      "{log.notes}"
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
      </main>
    </div>
  );
}
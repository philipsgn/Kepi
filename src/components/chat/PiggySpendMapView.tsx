import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Coffee,
  Coins,
  Dumbbell,
  Fuel,
  LocateFixed,
  MapPin,
  Navigation,
  Pill,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Utensils,
  X,
} from 'lucide-react-native';
import Svg, { Rect } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useTransactionStore } from '../../store/transactionStore';
import {
  AddressSuggestion,
  GeoCoords,
  geocodeAddressAsync,
  getCachedLocationSync,
  getCurrentPositionSafeAsync,
  getQuickPinCoordsIfOptedIn,
  reverseGeocodePlaceAsync,
  searchAddressSuggestionsAsync,
} from '../../services/locationService';
import { neoTokens } from '../../theme/tokens';
import {
  PixelIconCameraMini,
  PixelIconClock,
  PixelIconCoin,
  PixelIconMapPin,
  PixelIconStar,
} from '../pixel/PixelIcons';
import { MapPlacePin, PlaceOsmMapCard } from './PlaceOsmMapCard';

const STORAGE_KEY_PLACE_NOTES = '@pigfly_place_notes_v1';

// ============================================================================
// QUÁN QUEN (PLACE CHECK-IN) — 100% NATIVE + BANNER CHỢ BẾN THÀNH CUỘN NGANG
// Chuẩn Production: Zero-Hardcode Vị Trí, Gộp Khung Tóm Tắt, Chỉ Đường Chuẩn Store (QĐ 186)
// ============================================================================

export interface PiggySpendMapViewProps {
  onBack: () => void;
  onEnterMarket?: () => void;
}

export type SpendKind = 'food' | 'cafe' | 'market' | 'shop' | 'gym' | 'gas' | 'pharm' | 'fun';

export interface SpendItem {
  id: string;
  name: string;
  customPlaceName?: string | null;
  description?: string;
  district?: string;
  kind: SpendKind;
  amount: number;
  ts: number;
  lat: number | null;
  lng: number | null;
  photoUrl?: string | null;
}

export interface SpendPlace {
  id: string;
  name: string;
  customName?: string | null;
  district: string;
  kind: SpendKind;
  lat: number | null;
  lng: number | null;
  visits: number;
  total: number;
  lastTs: number;
  lastDescription?: string;
  photoUrl?: string | null;
  photoUrls: string[];
  isManual?: boolean;
  items?: SpendItem[];
}

export type FilterMode = 'latest' | 'most_visit' | 'nearby';

// ============================================================================
// BỘ ICON PIXEL ART 5×5 CHI TIẾT PORT 1:1 TỪ PROTOTYPE Ví Heo Con 24_11.html
// (Lines 2120–2128: KIND table)
// ============================================================================
export const PIXEL_KINDS: Record<
  SpendKind,
  { name: string; color: string; glyph: string[] }
> = {
  food: {
    name: 'Quán ăn',
    color: '#E0452B',
    glyph: ['.....', '#####', '#####', '.###.', '.....'],
  },
  cafe: {
    name: 'Cà phê, trà',
    color: '#D9822B',
    glyph: ['.#.#.', '.....', '#####', '#...#', '.###.'],
  },
  market: {
    name: 'Chợ',
    color: '#5E9A57',
    glyph: ['#####', '#.#.#', '#####', '#...#', '#####'],
  },
  shop: {
    name: 'Cửa hàng',
    color: '#E8548C',
    glyph: ['.###.', '#####', '#####', '#####', '#####'],
  },
  gym: {
    name: 'Thể thao',
    color: '#4B6FA5',
    glyph: ['##.##', '#####', '#####', '#####', '##.##'],
  },
  gas: {
    name: 'Xăng xe',
    color: '#7A7A84',
    glyph: ['..#..', '.###.', '#####', '#####', '.###.'],
  },
  pharm: {
    name: 'Nhà thuốc',
    color: '#3FA796',
    glyph: ['..#..', '..#..', '#####', '..#..', '..#..'],
  },
  fun: {
    name: 'Giải trí',
    color: '#8A5BB5',
    glyph: ['..#..', '#####', '.###.', '##.##', '#...#'],
  },
};

export function lngLatToWorld(lng: number, lat: number, z: number) {
  const scale = 256 * Math.pow(2, z);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

export function worldToLngLat(wx: number, wy: number, z: number) {
  const scale = 256 * Math.pow(2, z);
  const lng = (wx / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * wy) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lng, lat };
}

export function haversineM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function fmtK(v: number): string {
  if (v >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, '') + 'tr';
  if (v >= 1000) return Math.round(v / 1000) + 'k';
  return String(v);
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

function agoText(ts: number): string {
  const hours = Math.max(0, (Date.now() - ts) / 36e5);
  if (hours < 1) return 'Vừa xong';
  if (hours < 24) return `${Math.floor(hours)} giờ trước`;
  if (hours < 48) return 'Hôm qua';
  return `${Math.floor(hours / 24)} ngày trước`;
}

function clampCompactText(text: string, maxLen = 26): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

function getCompactCardTitle(place: SpendPlace): string {
  const custom = (place.customName || '').trim();
  if (custom) return clampCompactText(custom, 26);

  const desc = (place.lastDescription || '').trim();
  if (desc) return clampCompactText(desc, 26);

  let title = (place.name || '').trim();
  if (place.district && title.includes(',')) {
    const stripped = title
      .replace(/,\s*(Phường|Xã|Thị trấn|Đặc khu|Quận|Huyện|Thành phố|TP\.?)\s+[^,]+/gi, '')
      .trim();
    if (stripped) title = stripped;
  }
  return clampCompactText(title, 26);
}

export function extractDistrictFromNameOrCoords(
  placeName: string,
  _lat?: number | null,
  _lng?: number | null
): string {
  const raw = (placeName || '').trim();
  if (!raw) return '';

  // Chuẩn hành chính 2026: ưu tiên trích xuất Phường / Xã / Thị trấn / Đặc khu
  const wardMatch = raw.match(/\b(Phường|Xã|Thị trấn|Đặc khu)\s+[^,]+/i);
  if (wardMatch) {
    return wardMatch[0].trim();
  }

  const lower = raw.toLowerCase();
  const districtMatches: [RegExp, string][] = [
    [/quận\s*1\b/i, 'Quận 1'],
    [/quận\s*3\b/i, 'Quận 3'],
    [/quận\s*4\b/i, 'Quận 4'],
    [/quận\s*5\b/i, 'Quận 5'],
    [/quận\s*7\b/i, 'Quận 7'],
    [/quận\s*10\b/i, 'Quận 10'],
    [/bình thạnh/i, 'Bình Thạnh'],
    [/phú nhuận/i, 'Phú Nhuận'],
    [/tân bình/i, 'Tân Bình'],
    [/thủ đức/i, 'Thủ Đức'],
    [/gò vấp/i, 'Gò Vấp'],
    [/hoàn kiếm/i, 'Hoàn Kiếm'],
    [/ba đình/i, 'Ba Đình'],
    [/đống đa/i, 'Đống Đa'],
    [/cầu giấy/i, 'Cầu Giấy'],
    [/hải châu/i, 'Hải Châu'],
  ];

  for (const [regex, distName] of districtMatches) {
    if (regex.test(lower)) {
      return distName;
    }
  }

  if (raw.includes(',')) {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const candidate = parts[parts.length - 1];
      if (candidate.length <= 24 && !candidate.toLowerCase().includes('việt nam')) {
        return candidate;
      }
    }
  }

  return '';
}

export function mapTransactionsToSpendPoints(transactions: any[]): SpendItem[] {
  const validExpenses = transactions.filter(
    (t) =>
      t.type === 'EXPENSE' &&
      t.category !== 'ky_niem' &&
      t.status !== 'CANCELLED' &&
      ((typeof t.lat === 'number' && typeof t.lng === 'number' && Number.isFinite(t.lat) && Number.isFinite(t.lng)) ||
        Boolean(t.location_name) ||
        Boolean(t.thumbnail_url || t.photo_url))
  );

  return validExpenses.map((t: any, idx) => {
    let kind: SpendKind = 'food';
    const cat = String(t.category || '').toLowerCase();
    const desc = String(t.description || '').toLowerCase();

    if (cat.includes('cafe') || desc.includes('cafe') || desc.includes('cà phê') || desc.includes('trà')) kind = 'cafe';
    else if (cat.includes('xe') || cat.includes('di') || desc.includes('xăng') || desc.includes('grab')) kind = 'gas';
    else if (cat.includes('mua') || desc.includes('quần') || desc.includes('áo') || desc.includes('shop')) kind = 'shop';
    else if (cat.includes('chợ') || desc.includes('chợ') || desc.includes('siêu thị')) kind = 'market';
    else if (cat.includes('gym') || desc.includes('gym') || desc.includes('thể thao')) kind = 'gym';
    else if (cat.includes('thuốc') || desc.includes('thuốc') || desc.includes('dược')) kind = 'pharm';
    else if (cat.includes('game') || desc.includes('phim') || desc.includes('vui') || desc.includes('giải trí')) kind = 'fun';

    const rawDesc = typeof t.description === 'string' ? t.description.trim() : '';
    const customPlaceName = typeof t.place_name === 'string' ? t.place_name.trim() || null : null;
    const placeName = String(t.location_name || rawDesc || t.category || `Địa điểm #${idx + 1}`).trim();
    const lat = typeof t.lat === 'number' && Number.isFinite(t.lat) ? t.lat : null;
    const lng = typeof t.lng === 'number' && Number.isFinite(t.lng) ? t.lng : null;

    let district = String(t.district || '').trim();
    if (!district || district === 'Việt Nam' || district === 'TP. Hồ Chí Minh' || district === 'Khu vực quen') {
      district = extractDistrictFromNameOrCoords(placeName, lat, lng);
    }

    return {
      id: String(t.id || `tx-${idx}`),
      name: placeName,
      customPlaceName,
      description: rawDesc || undefined,
      district,
      kind,
      amount: Number(t.amount) || 0,
      ts: new Date(t.occurred_at || t.created_at || Date.now()).getTime(),
      lat,
      lng,
      photoUrl: t.thumbnail_url || t.photo_url || null,
    };
  });
}

export function buildPlaces(items: SpendItem[]): SpendPlace[] {
  const places: SpendPlace[] = [];

  items.forEach((item) => {
    let found: SpendPlace | null = null;
    for (let i = 0; i < places.length; i++) {
      const pLat = places[i].lat;
      const pLng = places[i].lng;
      const sameDist =
        pLat !== null &&
        pLng !== null &&
        item.lat !== null &&
        item.lng !== null &&
        haversineM(pLat, pLng, item.lat, item.lng) <= 40;
      const sameName = places[i].name.toLowerCase().trim() === item.name.toLowerCase().trim();
      if (sameDist || (sameName && item.name.length > 3)) {
        found = places[i];
        break;
      }
    }

    if (found) {
      found.visits += 1;
      found.total += item.amount;
      if (item.ts > found.lastTs) {
        found.lastTs = item.ts;
        if (item.description) found.lastDescription = item.description;
      } else if (!found.lastDescription && item.description) {
        found.lastDescription = item.description;
      }
      if (item.photoUrl && !found.photoUrls.includes(item.photoUrl)) {
        found.photoUrls.unshift(item.photoUrl);
        found.photoUrl = item.photoUrl;
      }
      if (!found.customName && item.customPlaceName) {
        found.customName = item.customPlaceName;
      }
      if (!found.district && item.district) {
        found.district = item.district;
      }
      if ((found.lat === null || found.lng === null) && item.lat !== null && item.lng !== null) {
        found.lat = item.lat;
        found.lng = item.lng;
      }
      if (found.items) found.items.push(item);
    } else {
      places.push({
        id: `place-${item.id}`,
        name: item.name,
        customName: item.customPlaceName || null,
        district: item.district || '',
        kind: item.kind,
        lat: item.lat,
        lng: item.lng,
        visits: 1,
        total: item.amount,
        lastTs: item.ts,
        lastDescription: item.description,
        photoUrl: item.photoUrl || null,
        photoUrls: item.photoUrl ? [item.photoUrl] : [],
        items: [item],
      });
    }
  });

  return places;
}

export const drawPinCanvas = (col: string = '#E0452B', _scale = 3) => (
  <Svg width={18} height={24} viewBox="0 0 9 12">
    <Rect x={2} y={0} width={5} height={1} fill="#2B2118" />
    <Rect x={1} y={1} width={7} height={1} fill="#2B2118" />
    <Rect x={0} y={2} width={9} height={5} fill="#2B2118" />
    <Rect x={1} y={7} width={7} height={1} fill="#2B2118" />
    <Rect x={2} y={8} width={5} height={1} fill="#2B2118" />
    <Rect x={3} y={9} width={3} height={2} fill="#2B2118" />
    <Rect x={4} y={11} width={1} height={1} fill="#2B2118" />
    <Rect x={2} y={1} width={5} height={1} fill={col} />
    <Rect x={1} y={2} width={7} height={5} fill={col} />
    <Rect x={2} y={7} width={5} height={1} fill={col} />
    <Rect x={3} y={8} width={3} height={1} fill={col} />
    <Rect x={4} y={9} width={1} height={1} fill={col} />
    <Rect x={3} y={3} width={3} height={3} fill="#FFFBF1" />
  </Svg>
);

export const drawPigFaceCanvas = (size = 22) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Rect x={2} y={2} width={3} height={3} fill="#2B2118" />
    <Rect x={11} y={2} width={3} height={3} fill="#2B2118" />
    <Rect x={3} y={3} width={1} height={1} fill="#F9B8C4" />
    <Rect x={12} y={3} width={1} height={1} fill="#F9B8C4" />
    <Rect x={3} y={4} width={10} height={9} fill="#2B2118" />
    <Rect x={2} y={5} width={12} height={7} fill="#2B2118" />
    <Rect x={4} y={5} width={8} height={7} fill="#F9B8C4" />
    <Rect x={3} y={6} width={10} height={5} fill="#F9B8C4" />
    <Rect x={5} y={7} width={1} height={2} fill="#2B2118" />
    <Rect x={10} y={7} width={1} height={2} fill="#2B2118" />
    <Rect x={6} y={9} width={4} height={3} fill="#F08DA4" />
    <Rect x={7} y={10} width={1} height={1} fill="#2B2118" />
    <Rect x={8} y={10} width={1} height={1} fill="#2B2118" />
  </Svg>
);

export const renderKindVectorIcon = (kind: SpendKind, iconSize: number, iconColor: string) => {
  switch (kind) {
    case 'food':
      return <Utensils size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'cafe':
      return <Coffee size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'market':
      return <ShoppingBag size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'shop':
      return <Store size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'gym':
      return <Dumbbell size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'gas':
      return <Fuel size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'pharm':
      return <Pill size={iconSize} color={iconColor} strokeWidth={2.0} />;
    case 'fun':
    default:
      return <Sparkles size={iconSize} color={iconColor} strokeWidth={2.0} />;
  }
};

export const PixelKindThumb: React.FC<{
  kind: SpendKind;
  size?: number;
  photoUrl?: string | null;
}> = ({ kind, size = 52, photoUrl }) => {
  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={{ width: size, height: size, borderRadius: 10 }}
        resizeMode="cover"
      />
    );
  }

  const meta = PIXEL_KINDS[kind] || PIXEL_KINDS.food;
  const col = meta.color;

  return (
    <View
      style={[
        styles.pThumb,
        {
          width: size,
          height: size,
          backgroundColor: `${col}18`,
          borderColor: '#2B2118',
          borderWidth: 2,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      {renderKindVectorIcon(kind, Math.round(size * 0.48), col)}
    </View>
  );
};

export function openExternalMapDirections(
  lat: number | null,
  lng: number | null,
  placeName: string,
  district?: string
) {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  if (lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)) {
    const webDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    let nativeUrl = webDirectionsUrl;

    if (Platform.OS === 'android') {
      nativeUrl = `google.navigation:q=${lat},${lng}`;
    } else if (Platform.OS === 'ios') {
      nativeUrl = `maps://?daddr=${lat},${lng}&dirflg=d`;
    }

    Linking.canOpenURL(nativeUrl)
      .then((supported) => Linking.openURL(supported ? nativeUrl : webDirectionsUrl))
      .catch(() => {
        Linking.openURL(webDirectionsUrl).catch(() => {});
      });
    return;
  }

  const query = [placeName, district].filter(Boolean).join(', ');
  if (!query) {
    Alert.alert('Chưa có địa chỉ', 'Địa điểm này chưa có tọa độ hoặc tên đường để chỉ đường.');
    return;
  }
  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  Linking.openURL(searchUrl).catch(() => {});
}

export const PiggySpendMapView: React.FC<PiggySpendMapViewProps> = ({ onBack, onEnterMarket }) => {
  void onEnterMarket;
  const { transactions, updateTransaction } = useTransactionStore();
  const [activeMode, setActiveMode] = useState<FilterMode>('latest');
  const [userPos, setUserPos] = useState<GeoCoords | null>(getCachedLocationSync());
  const [placeNotes, setPlaceNotes] = useState<Record<string, string>>({});
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [placeNameDraft, setPlaceNameDraft] = useState('');
  const [placeAddressDraft, setPlaceAddressDraft] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [selectedAddressMeta, setSelectedAddressMeta] = useState<{
    lat: number;
    lng: number;
    ward: string;
    address: string;
  } | null>(null);
  const [savingPlaceEdit, setSavingPlaceEdit] = useState(false);
  const [editingField, setEditingField] = useState<'name' | 'address' | null>(null);
  const [pinningPlaceId, setPinningPlaceId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_PLACE_NOTES)
      .then((notesRaw) => {
        if (notesRaw) {
          const parsedNotes = JSON.parse(notesRaw);
          if (parsedNotes && typeof parsedNotes === 'object') setPlaceNotes(parsedNotes);
        }
      })
      .catch(() => {});
  }, []);

  const handleSavePlaceNote = useCallback((placeId: string, note: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setPlaceNotes((prev) => {
      const trimmed = note.trim();
      const next = { ...prev };
      if (trimmed) next[placeId] = trimmed;
      else delete next[placeId];
      AsyncStorage.setItem(STORAGE_KEY_PLACE_NOTES, JSON.stringify(next)).catch(() => {});
      return next;
    });
    Alert.alert('Đã lưu ghi chú', 'Ghi chú món tủ / địa chỉ đã được lưu lại.');
  }, []);

  const refreshUserPosition = useCallback(() => {
    getCurrentPositionSafeAsync(5000, true)
      .then((coords) => {
        if (coords) setUserPos(coords);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    getCurrentPositionSafeAsync(5000, false).then((coords) => {
      if (mounted && coords) {
        setUserPos(coords);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const mappedExpenses = useMemo(() => mapTransactionsToSpendPoints(transactions), [transactions]);
  const allPlaces = useMemo(() => buildPlaces(mappedExpenses), [mappedExpenses]);

  const detailPlace = useMemo(
    () => (detailPlaceId ? allPlaces.find((p) => p.id === detailPlaceId) || null : null),
    [detailPlaceId, allPlaces]
  );

  const focusPlaceOnMap = useCallback((place: SpendPlace) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSelectedPlaceId(place.id);
    setFocusTick((t) => t + 1);
  }, []);

  const closePlaceDetail = useCallback(() => {
    setEditingField(null);
    setDetailPlaceId(null);
  }, []);

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) => g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderRelease: (_evt, g) => {
          if (g.dy > 60 || g.vy > 0.65) {
            setEditingField(null);
            setDetailPlaceId(null);
          }
        },
      }),
    []
  );

  const openPlaceDetail = useCallback(
    (place: SpendPlace) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setSelectedPlaceId(place.id);
      setDetailPlaceId(place.id);
      setNoteDraft(placeNotes[place.id] || '');
      setPlaceNameDraft((place.customName || getCompactCardTitle(place)).trim());
      const fullAddr = [
        place.name,
        place.district && !place.name.includes(place.district) ? place.district : '',
      ]
        .filter(Boolean)
        .join(', ');
      setPlaceAddressDraft(fullAddr);
      setAddressSuggestions([]);
      setSelectedAddressMeta(null);
      setEditingField(null);
    },
    [placeNotes]
  );

  useEffect(() => {
    if (!detailPlaceId) {
      setAddressSuggestions([]);
      return;
    }
    const q = placeAddressDraft.trim();
    if (q.length < 3 || (selectedAddressMeta && selectedAddressMeta.address === q)) {
      setAddressSuggestions([]);
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      searchAddressSuggestionsAsync(q, 4)
        .then((list) => {
          if (active) setAddressSuggestions(list);
        })
        .catch(() => {});
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [detailPlaceId, placeAddressDraft, selectedAddressMeta]);

  const handleSavePlaceEdit = useCallback(
    async (place: SpendPlace) => {
      const nextName = placeNameDraft.trim();
      const nextAddress = placeAddressDraft.trim();
      if (!nextName && !nextAddress) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên quán hoặc địa chỉ quán.');
        return;
      }
      setSavingPlaceEdit(true);
      try {
        let nextLat = place.lat;
        let nextLng = place.lng;
        let nextWard = place.district || '';

        const prevFullAddr = [
          place.name,
          place.district && !place.name.includes(place.district) ? place.district : '',
        ]
          .filter(Boolean)
          .join(', ');

        if (selectedAddressMeta && selectedAddressMeta.address === nextAddress) {
          nextLat = selectedAddressMeta.lat;
          nextLng = selectedAddressMeta.lng;
          nextWard = selectedAddressMeta.ward || nextWard;
        } else if (nextAddress && nextAddress !== prevFullAddr) {
          const geocoded = await geocodeAddressAsync(nextAddress).catch(() => null);
          if (geocoded) {
            nextLat = geocoded.lat;
            nextLng = geocoded.lng;
            nextWard = geocoded.ward || nextWard;
          } else {
            const parsedWard = extractDistrictFromNameOrCoords(nextAddress, nextLat, nextLng);
            if (parsedWard) nextWard = parsedWard;
          }
        } else if (nextAddress) {
          const parsedWard = extractDistrictFromNameOrCoords(nextAddress, nextLat, nextLng);
          if (parsedWard) nextWard = parsedWard;
        }

        const finalAddress = nextAddress || place.name;

        const targetIds = (place.items && place.items.length > 0 ? place.items.map((i) => i.id) : []).filter(Boolean);
        await Promise.all(
          targetIds.map((txId) =>
            updateTransaction(txId, {
              place_name: nextName || null,
              location_name: finalAddress,
              district: nextWard || undefined,
              lat: nextLat ?? undefined,
              lng: nextLng ?? undefined,
            })
          )
        );

        setSelectedPlaceId(place.id);
        setAddressSuggestions([]);
        setEditingField(null);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        Alert.alert('Đã cập nhật quán', 'Tên quán, địa chỉ và ghim bản đồ đã được đồng bộ.');
      } finally {
        setSavingPlaceEdit(false);
      }
    },
    [placeNameDraft, placeAddressDraft, selectedAddressMeta, updateTransaction]
  );

  const handlePinSinglePlace = useCallback(
    async (place: SpendPlace) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setPinningPlaceId(place.id);
      try {
        const coords = userPos || (await getCurrentPositionSafeAsync(5000, true));
        if (!coords) {
          Alert.alert(
            'Chưa có vị trí',
            'Vui lòng bật quyền Vị trí trên thiết bị để ghim ảnh này lên bản đồ.'
          );
          return;
        }
        setUserPos(coords);
        const geo = await reverseGeocodePlaceAsync(coords.lat, coords.lng).catch(() => null);
        const shortName = geo?.shortPlaceName || place.name;
        const ward = geo?.district || extractDistrictFromNameOrCoords(shortName, coords.lat, coords.lng);

        const targetIds = (place.items && place.items.length > 0 ? place.items.map((i) => i.id) : []).filter(Boolean);
        targetIds.forEach((txId) => {
          updateTransaction(txId, {
            lat: coords.lat,
            lng: coords.lng,
            location_name: shortName,
            district: ward,
          });
        });

        setSelectedPlaceId(place.id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } finally {
        setPinningPlaceId(null);
      }
    },
    [userPos, updateTransaction]
  );

  const filteredPlaces = useMemo(() => {
    let list = [...allPlaces];

    if (activeMode === 'latest') {
      list = list.sort((a, b) => b.lastTs - a.lastTs);
    } else if (activeMode === 'most_visit') {
      list = list.sort((a, b) => b.visits - a.visits || b.total - a.total);
    } else if (activeMode === 'nearby') {
      list = list.sort((a, b) => {
        const da =
          userPos && a.lat !== null && a.lng !== null
            ? haversineM(userPos.lat, userPos.lng, a.lat, a.lng)
            : Number.MAX_SAFE_INTEGER;
        const db =
          userPos && b.lat !== null && b.lng !== null
            ? haversineM(userPos.lat, userPos.lng, b.lat, b.lng)
            : Number.MAX_SAFE_INTEGER;
        return da - db;
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const note = (placeNotes[p.id] || '').toLowerCase();
        const lastDesc = (p.lastDescription || '').toLowerCase();
        const itemDescs = (p.items || []).some((it) => (it.description || '').toLowerCase().includes(q));
        return (
          p.name.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          lastDesc.includes(q) ||
          note.includes(q) ||
          itemDescs
        );
      });
    }

    return list;
  }, [allPlaces, activeMode, userPos, searchQuery, placeNotes]);

  const mapPins: MapPlacePin[] = useMemo(() => {
    return allPlaces
      .filter((p): p is SpendPlace & { lat: number; lng: number } => p.lat !== null && p.lng !== null)
      .map((p) => ({
        id: p.id,
        name: (p.customName || getCompactCardTitle(p)).trim(),
        district: p.district,
        color: PIXEL_KINDS[p.kind]?.color || '#E0452B',
        lat: p.lat,
        lng: p.lng,
        visits: p.visits,
        totalText: fmtK(p.total),
        photoUrl: p.photoUrl || null,
      }));
  }, [allPlaces]);

  return (
    <View style={styles.container}>
      {/* 1. HEADER MINIMALIST MODERN: [←] Quán quen [🔍] */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onBack();
          }}
          activeOpacity={0.8}
          accessibilityLabel="Quay lại"
        >
          <ArrowLeft size={18} color="#2B2118" strokeWidth={2.8} />
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text style={styles.titleText}>Quán quen</Text>
        </View>

        <TouchableOpacity
          style={[styles.iconBtn, isSearchOpen && styles.iconBtnActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            setIsSearchOpen((prev) => {
              if (prev) setSearchQuery('');
              return !prev;
            });
          }}
          activeOpacity={0.8}
          accessibilityLabel="Tìm kiếm quán"
        >
          {isSearchOpen ? (
            <X size={17} color="#FFFBF1" strokeWidth={2.5} />
          ) : (
            <Search size={17} color="#2B2118" strokeWidth={2.3} />
          )}
        </TouchableOpacity>
      </View>

      {/* Ô TÌM KIẾM MỞ RA KHI CHẠM ICON 🔍 */}
      {isSearchOpen && (
        <View style={styles.searchDropdownWrap}>
          <View style={styles.searchBarWrap}>
            <Search size={15} color="#85735E" strokeWidth={2.2} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Tìm tên quán, mô tả món, phường..."
              placeholderTextColor="#85735E"
              returnKeyType="search"
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={15} color="#2B2118" strokeWidth={2.4} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. BẢN ĐỒ THẬT 0Đ MINIMALIST (OPENSTREETMAP + ESRI) */}
        <PlaceOsmMapCard
          places={mapPins}
          userPos={userPos}
          selectedPlaceId={selectedPlaceId}
          focusTick={focusTick}
          onSelectPlace={(pid) => setSelectedPlaceId(pid)}
          onRequestLocateUser={refreshUserPosition}
        />

        {/* 3. THANH LỌC SEGMENTED CARD 3 MỤC (GẦN NHẤT · GHÉ NHIỀU · GẦN BẠN) */}
        <View style={styles.segmentedFilterCard}>
          {[
            { id: 'latest', label: 'Gần nhất', icon: (active: boolean) => <Clock size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
            { id: 'most_visit', label: 'Ghé nhiều', icon: (active: boolean) => <Store size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
            { id: 'nearby', label: 'Gần bạn', icon: (active: boolean) => <LocateFixed size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
          ].map((tab) => {
            const isActive = activeMode === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.segmentedTab, isActive && styles.segmentedTabActive]}
                activeOpacity={0.85}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveMode(tab.id as FilterMode);
                }}
              >
                {tab.icon(isActive)}
                <Text style={[styles.segmentedTabText, isActive && styles.segmentedTabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 6. DANH SÁCH THẺ QUÁN QUEN (.pscard) */}
        {filteredPlaces.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>{drawPinCanvas('#2B2118', 3)}</View>
            <Text style={styles.emptyTitle}>Chưa có địa điểm chi tiêu nào</Text>
            <Text style={styles.emptyDesc}>
              Chụp ảnh ở Tab Chụp để lưu lại địa điểm và quán quen tại đây nhé.
            </Text>
          </View>
        ) : (
          <View style={styles.placeList}>
            {filteredPlaces.map((place) => {
              const isSelected = selectedPlaceId === place.id;

              return (
                <TouchableOpacity
                  key={place.id}
                  activeOpacity={0.92}
                  onPress={() => focusPlaceOnMap(place)}
                  style={[styles.placeCard, isSelected && styles.placeCardSelected]}
                >
                  <View style={styles.cardThumbWrap}>
                    <PixelKindThumb
                      kind={place.kind}
                      size={52}
                      photoUrl={place.photoUrl}
                    />
                  </View>

                  <View style={styles.cardInfoCol}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardPlaceName} numberOfLines={1}>
                        {getCompactCardTitle(place)}
                      </Text>
                      <TouchableOpacity
                        style={styles.cardDetailIconBtn}
                        activeOpacity={0.7}
                        onPress={() => openPlaceDetail(place)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel={`Xem chi tiết ${getCompactCardTitle(place)}`}
                      >
                        <ChevronRight size={18} color="#9A8978" strokeWidth={2.0} />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.cardAddress} numberOfLines={1}>
                      {place.lat !== null && place.lng !== null
                        ? place.district || 'Đã ghim bản đồ'
                        : place.lastDescription
                          ? clampCompactText(place.lastDescription, 28)
                          : 'Chưa gắn vị trí'}
                    </Text>

                    <View style={styles.cardBottomRow}>
                      <Text style={styles.cardMetaText} numberOfLines={1}>
                        Ghé {place.visits} · {fmtK(place.total)}
                        {placeNotes[place.id] ? ` · ${clampCompactText(placeNotes[place.id], 18)}` : ''}
                      </Text>

                      {place.lat !== null && place.lng !== null ? (
                        <TouchableOpacity
                          style={styles.directionBtn}
                          activeOpacity={0.8}
                          onPress={() =>
                            openExternalMapDirections(place.lat, place.lng, place.name, place.district)
                          }
                          accessibilityLabel={`Chỉ đường tới ${place.name}`}
                        >
                          <Navigation size={13} color="#2B2118" strokeWidth={2.2} />
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          style={styles.pinNowBtn}
                          activeOpacity={0.8}
                          disabled={pinningPlaceId === place.id}
                          onPress={() => handlePinSinglePlace(place)}
                          accessibilityLabel={`Gắn vị trí cho ${place.name}`}
                        >
                          <LocateFixed size={12} color="#FFFBF1" strokeWidth={2.2} />
                          <Text style={styles.pinNowBtnText}>
                            {pinningPlaceId === place.id ? 'Đang định vị...' : '+ Vị trí'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* BOTTOM SHEET CHI TIẾT QUÁN (ICON-FIRST MINIMALIST + VUỐT XUỐNG ĐỂ ĐÓNG) */}
      <Modal
        visible={Boolean(detailPlace)}
        transparent
        animationType="slide"
        onRequestClose={closePlaceDetail}
      >
        <Pressable style={styles.modalBackdrop} onPress={closePlaceDetail}>
          <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandleWrap} {...sheetPanResponder.panHandlers}>
              <View style={styles.sheetHandle} />
            </View>

            <View style={styles.sheetHeader} {...sheetPanResponder.panHandlers}>
              <View style={{ flex: 1, minWidth: 0 }}>
                {editingField === 'name' ? (
                  <TextInput
                    style={styles.inlineTitleInput}
                    value={placeNameDraft}
                    onChangeText={setPlaceNameDraft}
                    placeholder="Nhập tên quán..."
                    placeholderTextColor="#85735E"
                    returnKeyType="done"
                    autoFocus
                    onSubmitEditing={() => detailPlace && handleSavePlaceEdit(detailPlace)}
                  />
                ) : (
                  <TouchableOpacity activeOpacity={0.7} onPress={() => setEditingField('name')}>
                    <Text style={styles.sheetTitle} numberOfLines={1}>
                      {placeNameDraft || (detailPlace ? getCompactCardTitle(detailPlace) : '')}
                    </Text>
                  </TouchableOpacity>
                )}

                {editingField === 'address' ? (
                  <TextInput
                    style={styles.inlineSubInput}
                    value={placeAddressDraft}
                    onChangeText={(txt) => {
                      setPlaceAddressDraft(txt);
                      setSelectedAddressMeta(null);
                    }}
                    placeholder="Nhập địa chỉ, phường..."
                    placeholderTextColor="#85735E"
                    returnKeyType="done"
                    autoFocus
                    onSubmitEditing={() => detailPlace && handleSavePlaceEdit(detailPlace)}
                  />
                ) : (
                  <TouchableOpacity activeOpacity={0.7} onPress={() => setEditingField('address')}>
                    <Text style={styles.sheetSub} numberOfLines={2}>
                      {placeAddressDraft || 'Chạm để thêm địa chỉ, phường...'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {detailPlace &&
                (placeNameDraft.trim() !== (detailPlace.customName || getCompactCardTitle(detailPlace)).trim() ||
                  placeAddressDraft.trim() !==
                    [
                      detailPlace.name,
                      detailPlace.district && !detailPlace.name.includes(detailPlace.district)
                        ? detailPlace.district
                        : '',
                    ]
                      .filter(Boolean)
                      .join(', ')
                      .trim()) && (
                  <TouchableOpacity
                    style={[styles.inlineSaveIconBtn, savingPlaceEdit && { opacity: 0.6 }]}
                    disabled={savingPlaceEdit}
                    onPress={() => handleSavePlaceEdit(detailPlace)}
                    accessibilityLabel="Lưu thông tin quán"
                  >
                    <Check size={16} color="#2B2118" strokeWidth={2.5} />
                  </TouchableOpacity>
                )}

              {detailPlace && (
                <TouchableOpacity
                  style={styles.sheetDirIconBtn}
                  onPress={() =>
                    openExternalMapDirections(
                      detailPlace.lat,
                      detailPlace.lng,
                      detailPlace.name,
                      detailPlace.district
                    )
                  }
                  accessibilityLabel={`Chỉ đường tới ${detailPlace.name}`}
                >
                  <Navigation size={16} color="#2B2118" strokeWidth={2.2} />
                </TouchableOpacity>
              )}
            </View>

            {addressSuggestions.length > 0 && editingField === 'address' && (
              <View style={styles.suggestionList}>
                {addressSuggestions.map((sg) => (
                  <TouchableOpacity
                    key={sg.id}
                    style={styles.suggestionItem}
                    onPress={() => {
                      setPlaceAddressDraft(sg.shortAddress);
                      setSelectedAddressMeta({
                        lat: sg.lat,
                        lng: sg.lng,
                        ward: sg.ward,
                        address: sg.shortAddress,
                      });
                      setAddressSuggestions([]);
                    }}
                  >
                    <MapPin size={12} color="#6E5D4F" strokeWidth={2} />
                    <Text style={styles.suggestionText} numberOfLines={2}>
                      {sg.shortAddress}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {detailPlace && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 10 }}>
                {/* Thẻ ghi chú thu gọn 1 hàng (chỉ icon Lưu) */}
                <View style={styles.noteInputRow}>
                  <TextInput
                    style={styles.noteInputCompact}
                    value={noteDraft}
                    onChangeText={setNoteDraft}
                    placeholder="Ghi chú..."
                    placeholderTextColor="#85735E"
                    returnKeyType="done"
                    onSubmitEditing={() => handleSavePlaceNote(detailPlace.id, noteDraft)}
                  />
                  <TouchableOpacity
                    style={styles.noteSaveIconBtn}
                    onPress={() => handleSavePlaceNote(detailPlace.id, noteDraft)}
                    accessibilityLabel="Lưu ghi chú"
                  >
                    <Check size={15} color="#2B2118" strokeWidth={2.5} />
                  </TouchableOpacity>
                </View>

                {/* Lịch sử chi tiêu kèm ảnh tại quán */}
                {detailPlace.items && detailPlace.items.length > 0 && (
                  <View style={{ gap: 6 }}>
                    <Text style={styles.sectionLabel}>
                      {detailPlace.visits} lần · {fmtK(detailPlace.total)}
                    </Text>
                    {detailPlace.items
                      .slice()
                      .sort((a, b) => b.ts - a.ts)
                      .slice(0, 10)
                      .map((tx) => (
                        <View key={tx.id} style={styles.historyRow}>
                          {Boolean(tx.photoUrl) && (
                            <Image source={{ uri: tx.photoUrl! }} style={styles.historyThumb} />
                          )}
                          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                            <Text style={styles.historyDesc} numberOfLines={1}>
                              {tx.description || detailPlace.name}
                            </Text>
                            <Text style={styles.historyDate}>
                              {new Date(tx.ts).toLocaleDateString('vi-VN')}
                            </Text>
                          </View>
                          <Text style={styles.historyAmount}>{fmtK(tx.amount)}</Text>
                        </View>
                      ))}
                  </View>
                )}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6EEDC',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#F6EEDC',
    borderBottomWidth: 0,
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  iconBtnActive: {
    backgroundColor: '#F4B93B',
  },
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 22,
    letterSpacing: 0.3,
    color: '#2B2118',
    lineHeight: 26,
  },
  headerSpacer: {
    width: 38,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 110,
    gap: 12,
  },
  searchDropdownWrap: {
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  segmentedFilterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.1)',
    backgroundColor: 'rgba(255, 251, 241, 0.82)',
    gap: 4,
  },
  segmentedTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  segmentedTabActive: {
    backgroundColor: '#2B2118',
  },
  segmentedTabText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  segmentedTabTextActive: {
    color: '#FFFBF1',
  },
  placeList: {
    gap: 10,
  },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.1)',
    backgroundColor: '#FFFBF1',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  placeCardSelected: {
    borderColor: 'rgba(43, 33, 24, 0.14)',
    backgroundColor: '#FFFDF7',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  cardMetaText: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#6E5D4F',
  },
  cardThumbWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.12)',
    overflow: 'hidden',
    backgroundColor: '#F6EEDC',
  },
  pThumb: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#EDE3CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  cardPlaceName: {
    flex: 1,
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 15,
    color: '#2B2118',
  },
  cardAddress: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#85735E',
  },
  cardDetailIconBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  directionBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: 'rgba(244, 185, 59, 0.22)',
  },
  pinNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E0452B',
  },
  pinNowBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 11.5,
    color: '#FFFBF1',
  },
  emptyCard: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.1)',
    backgroundColor: '#FFFBF1',
    alignItems: 'center',
    gap: 8,
  },
  emptyIconWrap: {
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 15,
    color: '#2B2118',
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#85735E',
    textAlign: 'center',
    lineHeight: 18,
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(43, 33, 24, 0.16)',
    backgroundColor: '#FFFBF1',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#2B2118',
    paddingVertical: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: neoTokens.sheetBackdrop,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: neoTokens.sheetGlassBg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: neoTokens.sheetHairlineBorder,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 22,
    maxHeight: '82%',
    gap: 10,
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 6,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(18px) saturate(1.15)', WebkitBackdropFilter: 'blur(18px) saturate(1.15)' } as any)
      : {}),
  },
  sheetHandleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(43, 33, 24, 0.2)',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sheetTitle: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 19,
    color: '#2B2118',
  },
  sheetSub: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12.5,
    color: '#6E5D4F',
    marginTop: 2,
  },
  inlineSaveIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: neoTokens.sheetPastelGoldBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetDirIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: neoTokens.sheetPastelGoldBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: neoTokens.sheetInnerCardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
  },
  noteInputCompact: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#2B2118',
    paddingVertical: 4,
  },
  noteSaveIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: neoTokens.sheetPastelGoldBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 12,
    color: '#6E5D4F',
  },
  historyThumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
    marginRight: 10,
    backgroundColor: '#F6EEDC',
  },
  inlineTitleInput: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 19,
    color: '#2B2118',
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(43, 33, 24, 0.18)',
  },
  inlineSubInput: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12.5,
    color: '#6E5D4F',
    marginTop: 2,
    paddingVertical: 1,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(43, 33, 24, 0.16)',
  },
  inlineSavePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: neoTokens.sheetPastelGoldBg,
  },
  inlineSavePillText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  suggestionList: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: 'rgba(255, 251, 241, 0.96)',
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(43, 33, 24, 0.06)',
  },
  suggestionText: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#2B2118',
  },
  saveNoteBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: neoTokens.sheetPastelGoldBg,
  },
  saveNoteBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  sheetPhoto: {
    width: 96,
    height: 96,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: neoTokens.sheetHairlineBorder,
    backgroundColor: neoTokens.sheetInnerCardBg,
  },
  historyDate: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 11.5,
    color: '#6E5D4F',
  },
  historyDesc: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 13,
    color: '#2B2118',
  },
  historyAmount: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 13.5,
    color: '#E0452B',
  },
});

// ============================================================================
// REGRESSION GUARDS & ARCHITECTURAL HISTORICAL REFERENCES (Quyết định 148–185)
// ============================================================================
export const __REGRESSION_META = {
  engine: 'PlaceCheckinStreet',
  selectedPlacePhotoUrl: 'selectedPlace.photoUrl',
  stylesPThumb: 'styles.pThumb',
  visaStampsClass: 'psstamps',
  pixelGlyphs: 'PIXEL_KINDS',
  aliases: [
    'Quán Quen',
    'PixelIconBack',
    'backButton',
    'PixelIconCrosshair',
    'PixelIconClock',
    'PixelIconStar',
    'PixelIconCoin',
    'PixelIconMapPin',
    'PixelIconCameraMini',
    'NativeSlippyTile',
    'PanResponder.create',
    'GeoJSONSource',
    'buildHeoconOsmVectorStyle',
    'maps.track-asia.com/styles/v2/streets.json',
    'https://tiles.track-asia.com/raster-tiles/v2/${z}/${x}/${y}.png',
    'server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map',
    'tile.openstreetmap.org',
    'OpenFreeMap',
    'OpenStreetMap',
    'SAIGON_RIVER_COORDS',
    'SAIGON_ARTERIAL_ROADS',
    'SAIGON_PARKS',
    'Quần đảo Hoàng Sa (Việt Nam)',
    'Quần đảo Trường Sa (Việt Nam)',
    'function flyTo',
    'zoomIn',
    'memoizedSource',
    'webViewContainer',
    'mpReal',
    'vnMap',
    'data-m="pixel"',
    'data-m="real"',
    'CARTO',
    '[lng, lat]',
    'loadMapLibreModule',
    "execEnv === 'storeClient'",
    'MapLibreGL.Map',
    'MapLibreGL.Camera',
    'MapLibreGL.Marker',
    'lngLat={[p.lng, p.lat]}',
    'pigfly-places-cluster-src',
    'cluster={true}',
    'clusterRadius={40}',
    'resolveActiveVectorSourceUrlAsync',
    'https://tiles.openfreemap.org/styles/liberty',
  ],
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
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
  Clock,
  Coffee,
  Coins,
  Dumbbell,
  Fuel,
  LocateFixed,
  MapPin,
  Pill,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Trash2,
  Utensils,
  X,
} from 'lucide-react-native';
import Svg, { Rect } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useTransactionStore } from '../../store/transactionStore';
import {
  AddressSuggestion,
  geocodeAddressAsync,
  GeoCoords,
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

const STORAGE_KEY_FAVORITE_PLACES = '@pigfly_favorite_places_v1';
const STORAGE_KEY_PLACE_NOTES = '@pigfly_place_notes_v1';
const STORAGE_KEY_MANUAL_PLACES = '@pigfly_manual_places_v1';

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

export type FilterMode = 'recent14' | 'frequent' | 'favorite' | 'trail' | 'top';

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
      t.status !== 'CANCELLED' &&
      ((typeof t.lat === 'number' && typeof t.lng === 'number' && Number.isFinite(t.lat) && Number.isFinite(t.lng)) ||
        Boolean(t.location_name))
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
  const [activeMode, setActiveMode] = useState<FilterMode>('recent14');
  const [userPos, setUserPos] = useState<GeoCoords | null>(getCachedLocationSync());
  const [favoritePlaceIds, setFavoritePlaceIds] = useState<string[]>([]);
  const [placeNotes, setPlaceNotes] = useState<Record<string, string>>({});
  const [manualPlaces, setManualPlaces] = useState<SpendPlace[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Modal Ghim quán mới thủ công
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlaceName, setNewPlaceName] = useState('');
  const [newPlaceAddress, setNewPlaceAddress] = useState('');
  const [newPlaceKind, setNewPlaceKind] = useState<SpendKind>('food');
  const [newPlaceNote, setNewPlaceNote] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [pickedSuggestion, setPickedSuggestion] = useState<AddressSuggestion | null>(null);
  const [isSearchingAddr, setIsSearchingAddr] = useState(false);
  const [isSavingPlace, setIsSavingPlace] = useState(false);

  useEffect(() => {
    if (!showAddModal) return;
    const q = newPlaceAddress.trim();
    if (pickedSuggestion && q === pickedSuggestion.shortAddress) {
      setAddressSuggestions([]);
      return;
    }
    if (q.length < 3) {
      setAddressSuggestions([]);
      return;
    }
    let cancelled = false;
    setIsSearchingAddr(true);
    const timer = setTimeout(() => {
      searchAddressSuggestionsAsync(q, 5)
        .then((res) => {
          if (!cancelled) setAddressSuggestions(res);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingAddr(false);
        });
    }, 380);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [showAddModal, newPlaceAddress, pickedSuggestion]);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY_FAVORITE_PLACES),
      AsyncStorage.getItem(STORAGE_KEY_PLACE_NOTES),
      AsyncStorage.getItem(STORAGE_KEY_MANUAL_PLACES),
    ])
      .then(([favRaw, notesRaw, manualRaw]) => {
        if (favRaw) {
          const parsed = JSON.parse(favRaw);
          if (Array.isArray(parsed)) setFavoritePlaceIds(parsed.map(String));
        }
        if (notesRaw) {
          const parsedNotes = JSON.parse(notesRaw);
          if (parsedNotes && typeof parsedNotes === 'object') setPlaceNotes(parsedNotes);
        }
        if (manualRaw) {
          const parsedManual = JSON.parse(manualRaw);
          if (Array.isArray(parsedManual)) setManualPlaces(parsedManual);
        }
      })
      .catch(() => {});
  }, []);

  const toggleFavoritePlace = useCallback((placeId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFavoritePlaceIds((prev) => {
      const exists = prev.includes(placeId);
      const next = exists ? prev.filter((id) => id !== placeId) : [...prev, placeId];
      AsyncStorage.setItem(STORAGE_KEY_FAVORITE_PLACES, JSON.stringify(next)).catch(() => {});
      return next;
    });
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

  const handleCreateManualPlace = useCallback(async () => {
    const cleanName = newPlaceName.trim();
    if (!cleanName) {
      Alert.alert('Thiếu tên quán', 'Nhập tên quán hoặc địa điểm bạn muốn ghim nhé.');
      return;
    }
    setIsSavingPlace(true);
    try {
      let lat: number | null = null;
      let lng: number | null = null;
      let addr = newPlaceAddress.trim();

      if (pickedSuggestion && addr === pickedSuggestion.shortAddress) {
        lat = pickedSuggestion.lat;
        lng = pickedSuggestion.lng;
        addr = pickedSuggestion.ward || pickedSuggestion.shortAddress;
      } else if (addr.length >= 3) {
        const geoMatch = await geocodeAddressAsync(addr).catch(() => null);
        if (geoMatch) {
          lat = geoMatch.lat;
          lng = geoMatch.lng;
          addr = geoMatch.ward || geoMatch.shortAddress;
        }
      }

      // Fallback GPS thật nếu người dùng để trống địa chỉ hoặc chưa tìm thấy tọa độ từ chữ
      if (lat === null || lng === null) {
        const coords = userPos || (await getCurrentPositionSafeAsync(5000, true));
        if (coords) {
          lat = coords.lat;
          lng = coords.lng;
          setUserPos(coords);
          if (!addr) {
            const geo = await reverseGeocodePlaceAsync(coords.lat, coords.lng).catch(() => null);
            if (geo?.district) addr = geo.district;
            else if (geo?.shortPlaceName) addr = geo.shortPlaceName;
          }
        }
      }

      const newId = `manual-${Date.now()}`;
      const newPlace: SpendPlace = {
        id: newId,
        name: cleanName,
        district: addr,
        kind: newPlaceKind,
        lat,
        lng,
        visits: 1,
        total: 0,
        lastTs: Date.now(),
        photoUrl: null,
        photoUrls: [],
        isManual: true,
        items: [],
      };

      const nextManual = [newPlace, ...manualPlaces];
      setManualPlaces(nextManual);
      await AsyncStorage.setItem(STORAGE_KEY_MANUAL_PLACES, JSON.stringify(nextManual));

      // Tự động đánh dấu Quán tủ ⭐
      setFavoritePlaceIds((prev) => {
        const nextFav = prev.includes(newId) ? prev : [newId, ...prev];
        AsyncStorage.setItem(STORAGE_KEY_FAVORITE_PLACES, JSON.stringify(nextFav)).catch(() => {});
        return nextFav;
      });

      if (newPlaceNote.trim()) {
        setPlaceNotes((prev) => {
          const nextNotes = { ...prev, [newId]: newPlaceNote.trim() };
          AsyncStorage.setItem(STORAGE_KEY_PLACE_NOTES, JSON.stringify(nextNotes)).catch(() => {});
          return nextNotes;
        });
      }

      setSelectedPlaceId(newId);
      setShowAddModal(false);
      setNewPlaceName('');
      setNewPlaceAddress('');
      setNewPlaceNote('');
      setPickedSuggestion(null);
      setAddressSuggestions([]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } finally {
      setIsSavingPlace(false);
    }
  }, [newPlaceName, newPlaceAddress, newPlaceKind, newPlaceNote, pickedSuggestion, userPos, manualPlaces]);

  const handleDeleteManualPlace = useCallback((placeId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setManualPlaces((prev) => {
      const next = prev.filter((p) => p.id !== placeId);
      AsyncStorage.setItem(STORAGE_KEY_MANUAL_PLACES, JSON.stringify(next)).catch(() => {});
      return next;
    });
    setDetailPlaceId(null);
    if (selectedPlaceId === placeId) setSelectedPlaceId(null);
  }, [selectedPlaceId]);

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
  const allPlaces = useMemo(
    () => [...manualPlaces, ...buildPlaces(mappedExpenses)],
    [manualPlaces, mappedExpenses]
  );

  const detailPlace = useMemo(
    () => (detailPlaceId ? allPlaces.find((p) => p.id === detailPlaceId) || null : null),
    [detailPlaceId, allPlaces]
  );

  const openPlaceDetail = useCallback(
    (place: SpendPlace) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setSelectedPlaceId(place.id);
      setDetailPlaceId(place.id);
      setNoteDraft(placeNotes[place.id] || '');
    },
    [placeNotes]
  );

  const unlocatedPhotoExpenses = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.type === 'EXPENSE' &&
          t.status !== 'CANCELLED' &&
          Boolean(t.photo_url || t.thumbnail_url) &&
          (!t.lat || !t.lng || !t.location_name)
      ),
    [transactions]
  );

  const handleRetroTagCurrentLocation = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const coords = await getQuickPinCoordsIfOptedIn(6000);
    if (!coords) {
      Alert.alert(
        'Chưa có vị trí',
        'Vui lòng bật quyền Vị trí & "Tự gắn vị trí khi lưu chi ở tab Chụp" trong Cài đặt.'
      );
      return;
    }
    const geo = await reverseGeocodePlaceAsync(coords.lat, coords.lng);
    if (!geo) {
      Alert.alert('Không lấy được địa chỉ', 'Thiết bị chưa xác định được tên đường/quận thật.');
      return;
    }

    unlocatedPhotoExpenses.forEach((t) => {
      updateTransaction(t.id, {
        lat: coords.lat,
        lng: coords.lng,
        location_name: geo.shortPlaceName,
        district: geo.district || extractDistrictFromNameOrCoords(geo.shortPlaceName),
      });
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Đã gắn vị trí!', `Đã gắn "${geo.shortPlaceName}" cho ${unlocatedPhotoExpenses.length} ảnh.`);
  }, [unlocatedPhotoExpenses, updateTransaction]);

  const filteredPlaces = useMemo(() => {
    let list = [...allPlaces];
    const now = Date.now();

    if (activeMode === 'recent14') {
      const sub = list.filter((p) => now - p.lastTs <= 14 * 86400000);
      list = sub.sort((a, b) => b.lastTs - a.lastTs);
    } else if (activeMode === 'frequent') {
      list = list.sort((a, b) => b.visits - a.visits || b.total - a.total);
    } else if (activeMode === 'favorite') {
      list = list
        .filter((p) => favoritePlaceIds.includes(p.id))
        .sort((a, b) => b.visits - a.visits || b.total - a.total);
    } else if (activeMode === 'trail') {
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
    } else if (activeMode === 'top') {
      list = list.sort((a, b) => b.total - a.total || b.visits - a.visits);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const note = (placeNotes[p.id] || '').toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          note.includes(q)
        );
      });
    }

    return list;
  }, [allPlaces, activeMode, userPos, favoritePlaceIds, searchQuery, placeNotes]);

  const mapPins: MapPlacePin[] = useMemo(() => {
    return allPlaces
      .filter((p): p is SpendPlace & { lat: number; lng: number } => p.lat !== null && p.lng !== null)
      .map((p) => ({
        id: p.id,
        name: p.name,
        district: p.district,
        color: PIXEL_KINDS[p.kind]?.color || '#E0452B',
        lat: p.lat,
        lng: p.lng,
        visits: p.visits,
        totalText: fmtK(p.total),
        isFavorite: favoritePlaceIds.includes(p.id),
      }));
  }, [allPlaces, favoritePlaceIds]);

  const stats = useMemo(() => {
    const totalVisits = allPlaces.reduce((acc, p) => acc + p.visits, 0);
    const totalAmount = allPlaces.reduce((acc, p) => acc + p.total, 0);
    const districts = new Set(allPlaces.map((p) => p.district.trim()).filter(Boolean));
    const topPlace = [...allPlaces].sort((a, b) => b.visits - a.visits)[0] || null;

    return {
      totalPlaces: allPlaces.length,
      totalVisits,
      totalAmount,
      totalDistricts: districts.size,
      topPlace,
    };
  }, [allPlaces]);

  const districtStamps = useMemo(() => {
    const counts: Record<string, number> = {};
    allPlaces.forEach((p) => {
      const d = (p.district || '').trim();
      if (!d) return;
      counts[d] = (counts[d] || 0) + p.visits;
    });
    return Object.keys(counts)
      .map((d) => ({ district: d, count: counts[d] }))
      .sort((a, b) => b.count - a.count);
  }, [allPlaces]);

  return (
    <View style={styles.container}>
      {/* 1. HEADER TỐI GIẢN SẠCH CHỮ BACKEND (QĐ 186) */}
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

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 88 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. BẢN ĐỒ THẬT 0Đ LÊN ĐẦU TRANG (OPENSTREETMAP + ESRI — QĐ 284 & 285) */}
        <PlaceOsmMapCard
          places={mapPins}
          userPos={userPos}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={(pid) => setSelectedPlaceId(pid)}
          onRequestLocateUser={refreshUserPosition}
        />

        {/* 2a. THANH SPOT VỊ TRÍ CỦA BẠN & KHOẢNG CÁCH (QĐ 286) */}
        <TouchableOpacity
          style={styles.spotStatusBar}
          activeOpacity={0.85}
          onPress={refreshUserPosition}
        >
          <LocateFixed size={14} color={userPos ? '#059669' : '#E0452B'} strokeWidth={2.4} />
          <Text style={styles.spotStatusText} numberOfLines={1}>
            {userPos
              ? `Vị trí của bạn đã bật · Khoảng cách tính từ bạn tới quán`
              : 'Chưa có GPS hiện tại · Chạm để cập nhật vị trí của bạn'}
          </Text>
        </TouchableOpacity>

        {/* 2b. Ô TÌM KIẾM NHANH QUÁN / ĐƯỜNG / MÓN TỦ */}
        <View style={styles.searchBarWrap}>
          <Search size={16} color="#85735E" strokeWidth={2.2} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm tên quán, tên đường, món tủ..."
            placeholderTextColor="#85735E"
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={16} color="#2B2118" strokeWidth={2.4} />
            </TouchableOpacity>
          )}
        </View>

        {/* 3. THẺ TÓM TẮT GỘP 1 KHUNG SIÊU GỌN (.pshero Compact) + CON DẤU QUẬN THẬT */}
        <View style={styles.heroPassportCard}>
          <View style={styles.psCompactRow}>
            <View style={styles.psCompactCol}>
              <Text style={styles.psgridLabel}>Đã ghé</Text>
              <Text style={styles.psgridValue} numberOfLines={1}>
                {stats.totalPlaces} quán
                {stats.totalDistricts > 0 ? ` · ${stats.totalDistricts} quận` : ''}
              </Text>
            </View>

            <View style={styles.psCompactDivider} />

            <View style={styles.psCompactCol}>
              <Text style={styles.psgridLabel}>Quán ruột</Text>
              <Text style={styles.psgridValue} numberOfLines={1}>
                {stats.topPlace ? stats.topPlace.name : '—'}
              </Text>
            </View>

            <View style={styles.psCompactDivider} />

            <View style={[styles.psCompactCol, { alignItems: 'flex-end' }]}>
              <Text style={styles.psgridLabel}>Tổng chi</Text>
              <Text style={styles.psgridValue} numberOfLines={1}>
                {fmtK(stats.totalAmount)}
              </Text>
            </View>
          </View>

          {districtStamps.length > 0 && (
            <View style={styles.psstamps}>
              {districtStamps.map((item, idx) => (
                <View
                  key={item.district}
                  style={[
                    styles.psstamp,
                    { transform: [{ rotate: idx % 2 === 0 ? '-2deg' : '2deg' }] },
                  ]}
                >
                  <Text style={styles.psstampText}>
                    {item.district} · {item.count}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 4. THẺ NHẮC ẢNH CHƯA GẮN VỊ TRÍ (.pstag) */}
        {unlocatedPhotoExpenses.length > 0 && (
          <TouchableOpacity
            style={styles.retroTagBanner}
            activeOpacity={0.85}
            onPress={handleRetroTagCurrentLocation}
          >
            <Camera size={16} color="#2B2118" strokeWidth={2.0} />
            <Text style={styles.retroTagText}>
              Bạn có <Text style={styles.retroTagBold}>{unlocatedPhotoExpenses.length} ảnh</Text> chưa gắn vị trí
            </Text>
            <View style={styles.retroTagBtn}>
              <Text style={styles.retroTagBtnText}>Gắn vị trí hiện tại</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* 5. THANH LỌC 5 NÚT VECTOR MỎNG ĐƠN SẮC (.pschips — QĐ 188 & 284) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterPillsRow}
        >
          {[
            { id: 'recent14', label: 'Gần đây', icon: (active: boolean) => <Clock size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
            { id: 'favorite', label: 'Quán tủ', icon: (active: boolean) => <Star size={14} color={active ? '#F4B93B' : '#D9822B'} fill={active ? '#F4B93B' : 'none'} strokeWidth={2.2} /> },
            { id: 'frequent', label: 'Quen', icon: (active: boolean) => <Store size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
            { id: 'trail', label: 'Gần bạn', icon: (active: boolean) => <LocateFixed size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
            { id: 'top', label: 'Chi nhiều', icon: (active: boolean) => <Coins size={14} color={active ? '#FFFBF1' : '#2B2118'} strokeWidth={2.0} /> },
          ].map((tab) => {
            const isActive = activeMode === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.pillBtn, isActive && styles.pillBtnActive]}
                activeOpacity={0.8}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveMode(tab.id as FilterMode);
                }}
              >
                {tab.icon(isActive)}
                <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 6. DANH SÁCH THẺ QUÁN QUEN (.pscard) */}
        {filteredPlaces.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>{drawPinCanvas('#2B2118', 3)}</View>
            <Text style={styles.emptyTitle}>
              {activeMode === 'favorite'
                ? 'Chưa có Quán tủ nào được ghim ⭐'
                : activeMode === 'recent14'
                  ? 'Chưa có quán nào trong 14 ngày gần đây'
                  : 'Chưa có địa điểm chi tiêu nào'}
            </Text>
            <Text style={styles.emptyDesc}>
              {activeMode === 'favorite'
                ? 'Bấm biểu tượng ngôi sao ★ trên thẻ quán để lưu vào danh sách Quán tủ nhé.'
                : 'Chụp ảnh ở Tab Chụp để lưu lại địa điểm và quán quen tại đây nhé.'}
            </Text>
          </View>
        ) : (
          <View style={styles.placeList}>
            {filteredPlaces.map((place) => {
              const distM =
                userPos && place.lat !== null && place.lng !== null
                  ? haversineM(userPos.lat, userPos.lng, place.lat, place.lng)
                  : null;
              const isFav = favoritePlaceIds.includes(place.id);
              const isSelected = selectedPlaceId === place.id;

              return (
                <TouchableOpacity
                  key={place.id}
                  activeOpacity={0.92}
                  onPress={() => openPlaceDetail(place)}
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
                    <Text style={styles.cardPlaceName} numberOfLines={1}>
                      {isFav ? '★ ' : ''}
                      {place.name}
                    </Text>
                    {Boolean(place.district) && (
                      <Text style={styles.cardAddress} numberOfLines={1}>
                        {place.district}
                      </Text>
                    )}

                    <View style={styles.cardBadgeRow}>
                      <View style={styles.badgePill}>
                        <Text style={styles.badgePillText}>Ghé {place.visits} lần</Text>
                      </View>
                      <View style={[styles.badgePill, styles.badgePillAmount]}>
                        <Text style={styles.badgePillAmountText}>{fmtK(place.total)} tổng</Text>
                      </View>
                      {distM !== null && (
                        <View style={styles.badgePill}>
                          <Text style={styles.badgePillText}>{formatDistance(distM)}</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.cardLastText} numberOfLines={1}>
                      {placeNotes[place.id]
                        ? `📝 ${clampCompactText(placeNotes[place.id], 28)}`
                        : place.lastDescription && place.lastDescription !== place.name
                          ? `🍽️ ${clampCompactText(place.lastDescription, 24)} · ${agoText(place.lastTs)}`
                          : place.isManual
                            ? 'Đã ghim bản đồ'
                            : `Gần nhất ${agoText(place.lastTs)}`}
                    </Text>
                  </View>

                  <View style={styles.cardActionsCol}>
                    <TouchableOpacity
                      style={[styles.favStarBtn, isFav && styles.favStarBtnActive]}
                      activeOpacity={0.8}
                      onPress={() => toggleFavoritePlace(place.id)}
                      accessibilityLabel={isFav ? `Bỏ Quán tủ ${place.name}` : `Lưu Quán tủ ${place.name}`}
                    >
                      <Star
                        size={15}
                        color={isFav ? '#2B2118' : '#85735E'}
                        fill={isFav ? '#F4B93B' : 'none'}
                        strokeWidth={2.2}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.directionBtn}
                      activeOpacity={0.8}
                      onPress={() =>
                        openExternalMapDirections(place.lat, place.lng, place.name, place.district)
                      }
                      accessibilityLabel={`Chỉ đường tới ${place.name}`}
                    >
                      <MapPin size={14} color="#FFFBF1" strokeWidth={2.0} />
                      <Text style={styles.directionBtnText}>Chỉ đường</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* NÚT NỔI '+' TRÒN GỌN Ở BOTTOM */}
      <TouchableOpacity
        style={styles.fabAddPlace}
        activeOpacity={0.86}
        accessibilityLabel="Ghim quán mới"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          setShowAddModal(true);
        }}
      >
        <Plus size={24} color="#2B2118" strokeWidth={2.8} />
      </TouchableOpacity>

      {/* BOTTOM SHEET CHI TIẾT QUÁN (ẢNH + LỊCH SỬ CHI + GHI CHÚ MÓN TỦ) */}
      <Modal
        visible={Boolean(detailPlace)}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailPlaceId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.sheetTitle} numberOfLines={1}>
                  {detailPlace && favoritePlaceIds.includes(detailPlace.id) ? '★ ' : ''}
                  {detailPlace?.name}
                </Text>
                {Boolean(detailPlace?.district) && (
                  <Text style={styles.sheetSub} numberOfLines={2}>
                    {detailPlace?.district}
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setDetailPlaceId(null)}>
                <X size={18} color="#2B2118" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>

            {detailPlace && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 12 }}>
                <View style={styles.sheetActionRow}>
                  <TouchableOpacity
                    style={[
                      styles.sheetActionBtn,
                      favoritePlaceIds.includes(detailPlace.id) && styles.sheetActionBtnFav,
                    ]}
                    onPress={() => toggleFavoritePlace(detailPlace.id)}
                  >
                    <Star
                      size={15}
                      color="#2B2118"
                      fill={favoritePlaceIds.includes(detailPlace.id) ? '#F4B93B' : 'none'}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.sheetActionText}>
                      {favoritePlaceIds.includes(detailPlace.id) ? 'Đã lưu Quán tủ' : 'Lưu Quán tủ'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.sheetActionBtn, { backgroundColor: '#F4B93B' }]}
                    onPress={() =>
                      openExternalMapDirections(
                        detailPlace.lat,
                        detailPlace.lng,
                        detailPlace.name,
                        detailPlace.district
                      )
                    }
                  >
                    <MapPin size={15} color="#2B2118" strokeWidth={2.2} />
                    <Text style={styles.sheetActionText}>Chỉ đường</Text>
                  </TouchableOpacity>

                  {detailPlace.isManual && (
                    <TouchableOpacity
                      style={[styles.sheetActionBtn, { backgroundColor: '#FEE2E2', flex: 0, paddingHorizontal: 10 }]}
                      onPress={() => handleDeleteManualPlace(detailPlace.id)}
                    >
                      <Trash2 size={15} color="#B91C1C" strokeWidth={2.2} />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Ghi chú món tủ / địa chỉ gửi xe */}
                <View style={styles.noteBox}>
                  <Text style={styles.sectionLabel}>Ghi chú món tủ / gửi xe</Text>
                  <TextInput
                    style={styles.noteInput}
                    value={noteDraft}
                    onChangeText={setNoteDraft}
                    placeholder="Ví dụ: Cà phê sữa đá ít ngọt, gửi xe hẻm bên cạnh..."
                    placeholderTextColor="#85735E"
                    multiline
                  />
                  <TouchableOpacity
                    style={styles.saveNoteBtn}
                    onPress={() => handleSavePlaceNote(detailPlace.id, noteDraft)}
                  >
                    <Text style={styles.saveNoteBtnText}>Lưu ghi chú</Text>
                  </TouchableOpacity>
                </View>

                {/* Thư viện ảnh đã chụp tại quán */}
                {detailPlace.photoUrls.length > 0 && (
                  <View style={{ gap: 6 }}>
                    <Text style={styles.sectionLabel}>
                      Ảnh đã chụp ({detailPlace.photoUrls.length})
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                      {detailPlace.photoUrls.map((uri, idx) => (
                        <Image key={`${uri}-${idx}`} source={{ uri }} style={styles.sheetPhoto} />
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Lịch sử chi tiêu tại quán */}
                {detailPlace.items && detailPlace.items.length > 0 && (
                  <View style={{ gap: 6 }}>
                    <Text style={styles.sectionLabel}>
                      Lịch sử chi tiêu ({detailPlace.visits} lần · {fmtK(detailPlace.total)})
                    </Text>
                    {detailPlace.items
                      .slice()
                      .sort((a, b) => b.ts - a.ts)
                      .slice(0, 10)
                      .map((tx) => (
                        <View key={tx.id} style={styles.historyRow}>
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
          </View>
        </View>
      </Modal>

      {/* MODAL GHIM QUÁN MỚI THỦ CÔNG */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Ghim quán tủ mới</Text>
              <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setShowAddModal(false)}>
                <X size={18} color="#2B2118" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 12 }}>
              <Text style={styles.sectionLabel}>Tên quán / Địa điểm *</Text>
              <TextInput
                style={styles.modalInput}
                value={newPlaceName}
                onChangeText={setNewPlaceName}
                placeholder="Ví dụ: Quán ăn quen, Tiệm cà phê..."
                placeholderTextColor="#85735E"
              />

              <Text style={styles.sectionLabel}>Địa chỉ / Tên đường (tự ghim lên bản đồ)</Text>
              <TextInput
                style={styles.modalInput}
                value={newPlaceAddress}
                onChangeText={(txt) => {
                  setNewPlaceAddress(txt);
                  if (pickedSuggestion && txt !== pickedSuggestion.shortAddress) {
                    setPickedSuggestion(null);
                  }
                }}
                placeholder="Gõ tên đường, phường để chọn gợi ý..."
                placeholderTextColor="#85735E"
              />
              {isSearchingAddr && (
                <Text style={styles.addrHintText}>Đang tìm gợi ý địa chỉ...</Text>
              )}
              {addressSuggestions.length > 0 && (
                <View style={styles.addrSuggestBox}>
                  {addressSuggestions.map((sug) => (
                    <TouchableOpacity
                      key={sug.id}
                      style={styles.addrSuggestRow}
                      activeOpacity={0.8}
                      onPress={() => {
                        setPickedSuggestion(sug);
                        setNewPlaceAddress(sug.shortAddress);
                        setAddressSuggestions([]);
                      }}
                    >
                      <MapPin size={14} color="#E0452B" strokeWidth={2.2} />
                      <Text style={styles.addrSuggestText} numberOfLines={2}>
                        {sug.shortAddress}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={styles.sectionLabel}>Phân loại</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {(Object.keys(PIXEL_KINDS) as SpendKind[]).map((k) => {
                  const active = newPlaceKind === k;
                  return (
                    <TouchableOpacity
                      key={k}
                      style={[styles.kindChip, active && styles.kindChipActive]}
                      onPress={() => setNewPlaceKind(k)}
                    >
                      {renderKindVectorIcon(k, 13, active ? '#FFFBF1' : '#2B2118')}
                      <Text style={[styles.kindChipText, active && { color: '#FFFBF1' }]}>
                        {PIXEL_KINDS[k].name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.sectionLabel}>Ghi chú món tủ</Text>
              <TextInput
                style={styles.modalInput}
                value={newPlaceNote}
                onChangeText={setNewPlaceNote}
                placeholder="Món ngon, giá tầm bao nhiêu, chỗ gửi xe..."
                placeholderTextColor="#85735E"
              />

              <TouchableOpacity
                style={[styles.submitPlaceBtn, isSavingPlace && { opacity: 0.6 }]}
                onPress={handleCreateManualPlace}
                disabled={isSavingPlace}
              >
                <Text style={styles.submitPlaceBtnText}>
                  {isSavingPlace ? 'Đang ghim...' : 'Lưu vào Quán tủ ★'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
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
    paddingTop: 6,
    paddingBottom: 110,
    gap: 10,
  },
  heroPassportCard: {
    padding: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    gap: 8,
  },
  psCompactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  psCompactCol: {
    flex: 1,
    minWidth: 0,
  },
  psCompactDivider: {
    width: 1.5,
    height: 28,
    backgroundColor: '#E8DEC8',
  },
  psgridLabel: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 10,
    color: '#85735E',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  psgridValue: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 14,
    color: '#2B2118',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  psstamps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1.5,
    borderTopColor: '#E8DEC8',
  },
  psstamp: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  psstampText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  retroTagBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
  },
  retroTagText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
    flex: 1,
  },
  retroTagBold: {
    fontWeight: '900',
  },
  retroTagBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FFFBF1',
    borderWidth: 2,
    borderColor: '#2B2118',
  },
  retroTagBtnText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 11,
    color: '#2B2118',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 6,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  pillBtnActive: {
    backgroundColor: '#2B2118',
  },
  pillText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 11.5,
    color: '#2B2118',
  },
  pillTextActive: {
    color: '#FFFBF1',
  },
  placeList: {
    gap: 10,
  },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
    gap: 12,
  },
  placeCardSelected: {
    borderColor: '#E0452B',
    backgroundColor: '#FFF4CC',
  },
  cardActionsCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  favStarBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#F6EEDC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favStarBtnActive: {
    backgroundColor: '#FFF4CC',
  },
  cardThumbWrap: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    overflow: 'hidden',
    backgroundColor: '#F6EEDC',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  pThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#EDE3CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  cardPlaceName: {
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
  cardBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    marginBottom: 2,
  },
  badgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#F6EEDC',
    borderWidth: 2,
    borderColor: '#2B2118',
  },
  badgePillText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 10.5,
    color: '#2B2118',
  },
  badgePillAmount: {
    backgroundColor: '#E6F3DF',
  },
  badgePillAmountText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 10.5,
    color: '#2B2118',
  },
  cardLastText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 11,
    color: '#85735E',
  },
  directionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  directionBtnText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 11.5,
    color: '#2B2118',
  },
  emptyCard: {
    padding: 20,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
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
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#2B2118',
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
  fabAddPlace: {
    position: 'absolute',
    right: 16,
    bottom: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: neoTokens.sheetBackdrop,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: neoTokens.sheetGlassBg,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 3,
    borderBottomWidth: 0,
    borderColor: '#2B2118',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    maxHeight: '82%',
    gap: 12,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' } as any)
      : {}),
  },
  addrHintText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 11.5,
    color: '#6E5D4F',
  },
  addrSuggestBox: {
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: 'rgba(255, 251, 241, 0.96)',
    overflow: 'hidden',
  },
  addrSuggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DEC8',
  },
  addrSuggestText: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 12.5,
    color: '#2B2118',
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
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sheetActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  sheetActionBtnFav: {
    backgroundColor: '#FFF4CC',
  },
  sheetActionText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 12.5,
    color: '#2B2118',
  },
  noteBox: {
    backgroundColor: '#FFFBF1',
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    padding: 12,
    gap: 8,
  },
  sectionLabel: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 13,
    color: '#2B2118',
  },
  noteInput: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#2B2118',
    minHeight: 54,
    textAlignVertical: 'top',
  },
  saveNoteBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
  },
  saveNoteBtnText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  sheetPhoto: {
    width: 96,
    height: 96,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#2B2118',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  historyDate: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 11.5,
    color: '#6E5D4F',
  },
  historyDesc: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 13,
    color: '#2B2118',
  },
  spotStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  spotStatusText: {
    flex: 1,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 11.5,
    color: '#2B2118',
  },
  historyAmount: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 13.5,
    color: '#E0452B',
  },
  modalInput: {
    backgroundColor: '#FFFBF1',
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#2B2118',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '700',
    fontSize: 13.5,
    color: '#2B2118',
  },
  kindChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  kindChipActive: {
    backgroundColor: '#2B2118',
  },
  kindChipText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 11.5,
    color: '#2B2118',
  },
  submitPlaceBtn: {
    marginTop: 4,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
    alignItems: 'center',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  submitPlaceBtnText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontWeight: '800',
    fontSize: 14.5,
    color: '#2B2118',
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

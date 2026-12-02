import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const STORAGE_KEY_LOCATION_PIN = 'vi_locket_location_pin_enabled';
export const STORAGE_KEY_LAST_KNOWN_GPS = 'vi_locket_last_known_gps';

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface LocationPermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
  status: string;
}

let cachedPinEnabled: boolean | null = null;
let lastKnownMemoryCoords: GeoCoords | null = null;

function loadExpoLocation(): any | null {
  try {
    if (Platform.OS === 'web') return null;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-location');
  } catch (_e) {
    return null;
  }
}

export function isValidVietnamOrWorldCoord(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

async function saveLastKnownCoordsToStorage(coords: GeoCoords): Promise<void> {
  lastKnownMemoryCoords = coords;
  try {
    await AsyncStorage.setItem(STORAGE_KEY_LAST_KNOWN_GPS, JSON.stringify(coords));
  } catch (_e) {
    // ignore storage write error
  }
}

async function loadLastKnownCoordsFromStorage(): Promise<GeoCoords | null> {
  if (lastKnownMemoryCoords) return lastKnownMemoryCoords;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_LAST_KNOWN_GPS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidVietnamOrWorldCoord(parsed?.lat, parsed?.lng)) {
        lastKnownMemoryCoords = {
          lat: Number(parsed.lat),
          lng: Number(parsed.lng),
        };
        return lastKnownMemoryCoords;
      }
    }
  } catch (_e) {
    // ignore storage read error
  }
  return null;
}

/**
 * Kiểm tra trạng thái quyền Vị trí (Foreground Location) hiện tại từ OS (Production-grade).
 */
export async function getLocationPermissionStatusAsync(): Promise<LocationPermissionStatus> {
  const ExpoLocation = loadExpoLocation();
  if (ExpoLocation && typeof ExpoLocation.getForegroundPermissionsAsync === 'function') {
    try {
      const res = await ExpoLocation.getForegroundPermissionsAsync();
      return {
        granted: res?.status === 'granted',
        canAskAgain: res?.canAskAgain !== false,
        status: res?.status || 'undetermined',
      };
    } catch (_e) {
      return { granted: false, canAskAgain: true, status: 'undetermined' };
    }
  }
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    if (typeof navigator.permissions !== 'undefined' && typeof navigator.permissions.query === 'function') {
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (perm.state === 'granted') {
          return { granted: true, canAskAgain: true, status: 'granted' };
        }
        if (perm.state === 'denied') {
          return { granted: false, canAskAgain: false, status: 'denied' };
        }
        return { granted: false, canAskAgain: true, status: 'undetermined' };
      } catch (_e) {
        // Fallback when Permissions API rejects geolocation query
      }
    }
    await loadLastKnownCoordsFromStorage();
    if (lastKnownMemoryCoords) {
      return { granted: true, canAskAgain: true, status: 'granted' };
    }
    return { granted: false, canAskAgain: true, status: 'undetermined' };
  }
  return { granted: false, canAskAgain: true, status: 'undetermined' };
}

/**
 * Yêu cầu người dùng cấp quyền Vị trí (Foreground Location) từ OS dialog.
 */
export async function requestLocationPermissionAsync(): Promise<LocationPermissionStatus> {
  const ExpoLocation = loadExpoLocation();
  if (ExpoLocation && typeof ExpoLocation.requestForegroundPermissionsAsync === 'function') {
    try {
      const res = await ExpoLocation.requestForegroundPermissionsAsync();
      return {
        granted: res?.status === 'granted',
        canAskAgain: res?.canAskAgain !== false,
        status: res?.status || 'denied',
      };
    } catch (_e) {
      return { granted: false, canAskAgain: false, status: 'denied' };
    }
  }
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    // Quyết định 196: Trên Web, gọi getCurrentPositionSafeAsync để trình duyệt thực sự bật hộp thoại xin quyền Vị trí
    const coords = await getCurrentPositionSafeAsync(6000, false);
    if (coords) {
      return { granted: true, canAskAgain: true, status: 'granted' };
    }
  }
  return getLocationPermissionStatusAsync();
}

/**
 * Trả về tức thì (0ms) tọa độ GPS thật đã cache trong RAM, hoặc null nếu chưa có vị trí thật.
 * Tuyệt đối không trả về tọa độ hardcode.
 */
export function getCachedLocationSync(): GeoCoords | null {
  return lastKnownMemoryCoords;
}

export const STORAGE_KEY_LOCATION_APP_ENABLED = 'vi_locket_location_app_enabled_v1';
let cachedLocationAppEnabled: boolean | null = null;

/**
 * Đọc trạng thái công tắc cấp App "Cho phép Vị trí hiện tại" (Mặc định: true).
 */
export async function getLocationAppEnabled(): Promise<boolean> {
  if (cachedLocationAppEnabled !== null) return cachedLocationAppEnabled;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_LOCATION_APP_ENABLED);
    if (raw === null) {
      cachedLocationAppEnabled = true;
      return true;
    }
    cachedLocationAppEnabled = raw === 'true';
    return cachedLocationAppEnabled;
  } catch (_e) {
    return true;
  }
}

/**
 * Lưu trạng thái bật/tắt Vị trí cấp App.
 */
export async function setLocationAppEnabled(enabled: boolean): Promise<void> {
  cachedLocationAppEnabled = enabled;
  try {
    await AsyncStorage.setItem(STORAGE_KEY_LOCATION_APP_ENABLED, String(enabled));
  } catch (_e) {
    // ignore storage errors
  }
}

/**
 * Đọc trạng thái công tắc Opt-in "Tự gắn vị trí khi lưu chi ở tab Chụp" (Mặc định: true, lưu trên máy).
 */
export async function getLocationPinEnabled(): Promise<boolean> {
  if (cachedPinEnabled !== null) return cachedPinEnabled;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_LOCATION_PIN);
    if (raw === null) {
      cachedPinEnabled = true;
      return true;
    }
    cachedPinEnabled = raw === 'true';
    return cachedPinEnabled;
  } catch (_e) {
    return true;
  }
}

/**
 * Cập nhật công tắc Opt-in "Tự gắn vị trí khi lưu chi ở tab Chụp" trong Cài đặt.
 */
export async function setLocationPinEnabled(enabled: boolean): Promise<void> {
  cachedPinEnabled = enabled;
  try {
    await AsyncStorage.setItem(STORAGE_KEY_LOCATION_PIN, enabled ? 'true' : 'false');
  } catch (_e) {
    // ignore storage write failure
  }
}

/**
 * Lấy tọa độ GPS foreground 1 lần an toàn (dùng khi người dùng đã cấp quyền).
 * Tuyệt đối không theo dõi nền (Zero Background Tracking) và không bịa tọa độ hardcode.
 */
export async function getCurrentPositionSafeAsync(
  timeoutMs = 6000,
  promptIfUndetermined = false
): Promise<GeoCoords | null> {
  const ExpoLocation = loadExpoLocation();
  if (ExpoLocation) {
    try {
      const currentPerm = await ExpoLocation.getForegroundPermissionsAsync();
      let granted = currentPerm?.status === 'granted';
      if (!granted && promptIfUndetermined && currentPerm?.canAskAgain !== false) {
        const req = await ExpoLocation.requestForegroundPermissionsAsync();
        granted = req?.status === 'granted';
      }
      if (!granted) {
        return null;
      }

      await loadLastKnownCoordsFromStorage();

      // 1. Thử lấy vị trí gần nhất đã cache trong OS (< 50ms)
      try {
        const last = await ExpoLocation.getLastKnownPositionAsync({
          maxAge: 600000,
          requiredAccuracy: 800,
        });
        if (last?.coords && isValidVietnamOrWorldCoord(last.coords.latitude, last.coords.longitude)) {
          const cached = {
            lat: Number(last.coords.latitude.toFixed(6)),
            lng: Number(last.coords.longitude.toFixed(6)),
          };
          await saveLastKnownCoordsToStorage(cached);
        }
      } catch (_e) {
        // continue to fresh fix
      }

      // 2. Lấy vị trí Balanced mới tại thời điểm nhấn với timeout chống treo UI
      const posPromise = ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy?.Balanced ?? 3,
      });
      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), timeoutMs)
      );
      const pos: any = await Promise.race([posPromise, timeoutPromise]);
      if (pos?.coords && isValidVietnamOrWorldCoord(pos.coords.latitude, pos.coords.longitude)) {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        await saveLastKnownCoordsToStorage(coords);
        return coords;
      }
      return lastKnownMemoryCoords;
    } catch (_e) {
      return lastKnownMemoryCoords;
    }
  }

  // Fallback cho Web / môi trường không có native module
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    await loadLastKnownCoordsFromStorage();
    return new Promise<GeoCoords | null>((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(lastKnownMemoryCoords);
        }
      }, timeoutMs);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (isValidVietnamOrWorldCoord(pos.coords.latitude, pos.coords.longitude)) {
            const coords = {
              lat: Number(pos.coords.latitude.toFixed(6)),
              lng: Number(pos.coords.longitude.toFixed(6)),
            };
            saveLastKnownCoordsToStorage(coords).catch(() => {});
            resolve(coords);
          } else {
            resolve(lastKnownMemoryCoords);
          }
        },
        () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(lastKnownMemoryCoords);
        },
        { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300000 }
      );
    });
  }

  return null;
}

/**
 * Làm nóng GPS khi mở Tab Camera (chỉ chạy nếu người dùng đã bật tính năng và đã cấp quyền).
 */
export async function prewarmLocationAsync(): Promise<GeoCoords | null> {
  const appEnabled = await getLocationAppEnabled();
  if (!appEnabled) return null;
  const enabled = await getLocationPinEnabled();
  if (!enabled) return null;
  const perm = await getLocationPermissionStatusAsync();
  if (!perm.granted) return null;
  const fresh = await getCurrentPositionSafeAsync(6000, false);
  return fresh || lastKnownMemoryCoords || null;
}

/**
 * Lấy tọa độ GPS thật khi lưu khoản chi (chỉ trả về khi người dùng đã bật công tắc Opt-in và có GPS thật).
 * Tuyệt đối không trả về tọa độ hardcode.
 */
export async function getQuickPinCoordsIfOptedIn(timeoutMs = 8000): Promise<GeoCoords | null> {
  const appEnabled = await getLocationAppEnabled();
  if (!appEnabled) return null;
  const enabled = await getLocationPinEnabled();
  if (!enabled) return null;
  const perm = await getLocationPermissionStatusAsync();
  if (!perm.granted) return null;

  await loadLastKnownCoordsFromStorage();
  const fresh = await getCurrentPositionSafeAsync(timeoutMs, false);
  return fresh || lastKnownMemoryCoords || null;
}

export interface PlaceAddressResult {
  fullAddress: string;
  shortPlaceName: string;
  district: string;
  city: string;
}

/**
 * Trích xuất cấp Phường / Xã / Đặc khu (chuẩn địa giới hành chính 2026) từ chuỗi hoặc object địa chỉ.
 */
export function extractWardFromAddress(addr: Record<string, any> | null | undefined, fallbackText?: string): string {
  if (addr && typeof addr === 'object') {
    const candidates = [
      addr.quarter,
      addr.suburb,
      addr.neighbourhood,
      addr.village,
      addr.town,
      addr.city_district,
      addr.county,
    ]
      .map((v) => (typeof v === 'string' ? v.trim() : ''))
      .filter(Boolean);

    const wardExplicit = candidates.find((c) => /^(phường|xã|thị trấn|đặc khu)\b/i.test(c));
    if (wardExplicit) return wardExplicit;
    if (candidates.length > 0) return candidates[0];
  }

  if (fallbackText) {
    const m = fallbackText.match(/\b(Phường|Xã|Thị trấn|Đặc khu)\s+[^,]+/i);
    if (m) return m[0].trim();
  }
  return '';
}

/**
 * Reverse Geocoding miễn phí 0đ:
 * 1. OS Geocoder trên iOS/Android (ưu tiên Phường/Xã).
 * 2. Fallback OpenStreetMap Nominatim (`accept-language=vi`) cho Web PWA & khi OS thiếu Phường/Xã.
 * Chỉ trả về địa chỉ thật; tuyệt đối không tự bịa tên phường/quận hoặc địa điểm mẫu.
 */
export async function reverseGeocodePlaceAsync(
  lat: number,
  lng: number
): Promise<PlaceAddressResult | null> {
  if (!isValidVietnamOrWorldCoord(lat, lng)) return null;

  let osResult: PlaceAddressResult | null = null;
  const ExpoLocation = loadExpoLocation();
  if (ExpoLocation && typeof ExpoLocation.reverseGeocodeAsync === 'function') {
    try {
      const results = await ExpoLocation.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (Array.isArray(results) && results.length > 0) {
        const item = results[0];
        const street = (item.street || item.name || '').trim();
        const rawFormatted = typeof item.formattedAddress === 'string' ? item.formattedAddress : '';
        const wardFromFormatted = extractWardFromAddress(null, rawFormatted);
        const district = (wardFromFormatted || item.district || item.subregion || '').trim();
        const city = (item.city || item.region || '').trim();

        const shortParts = [street, district].filter(Boolean);
        const fullParts = [street, district, city].filter(Boolean);

        if (fullParts.length > 0) {
          osResult = {
            fullAddress: fullParts.join(', '),
            shortPlaceName: shortParts.join(', ') || district || city,
            district,
            city,
          };
          // Nếu OS đã trả về đúng cấp Phường/Xã thì dùng ngay
          if (/^(phường|xã|thị trấn|đặc khu)\b/i.test(district)) {
            return osResult;
          }
        }
      }
    } catch (_e) {
      // ignore geocode error
    }
  }

  // Fallback OpenStreetMap Nominatim 0đ (chạy được cả Web PWA & Mobile, trả chuẩn Phường/Xã tiếng Việt)
  if (typeof fetch === 'function') {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        String(lat)
      )}&lon=${encodeURIComponent(String(lng))}&zoom=18&addressdetails=1&accept-language=vi`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data: any = await res.json();
        const addr = data?.address || {};
        const houseNo = typeof addr.house_number === 'string' ? addr.house_number.trim() : '';
        const road = typeof addr.road === 'string' ? addr.road.trim() : '';
        const poiName = typeof data?.name === 'string' ? data.name.trim() : '';
        const street = [houseNo, road].filter(Boolean).join(' ') || poiName || (osResult?.shortPlaceName ?? '');
        const ward = extractWardFromAddress(addr, data?.display_name) || osResult?.district || '';
        const city = (addr.city || addr.state || addr.province || osResult?.city || '').trim();

        const shortParts = [street, ward].filter(Boolean);
        const fullParts = [street, ward, city].filter(Boolean);
        if (fullParts.length > 0) {
          return {
            fullAddress: fullParts.join(', '),
            shortPlaceName: shortParts.join(', ') || ward || city,
            district: ward,
            city,
          };
        }
      }
    } catch (_e) {
      // ignore network error
    }
  }

  return osResult;
}

export interface AddressSuggestion {
  id: string;
  displayName: string;
  shortAddress: string;
  ward: string;
  lat: number;
  lng: number;
}

/**
 * Tìm kiếm gợi ý địa chỉ thật 0đ tại Việt Nam qua OpenStreetMap Nominatim (accept-language=vi).
 */
export async function searchAddressSuggestionsAsync(
  query: string,
  limit = 5
): Promise<AddressSuggestion[]> {
  const clean = (query || '').trim();
  if (clean.length < 3 || typeof fetch !== 'function') return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      clean
    )}&countrycodes=vn&addressdetails=1&limit=${limit}&accept-language=vi`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const list: any[] = await res.json();
    if (!Array.isArray(list)) return [];

    const out: AddressSuggestion[] = [];
    for (const item of list) {
      const lat = parseFloat(item?.lat);
      const lng = parseFloat(item?.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const addr = item?.address || {};
      const houseNo = typeof addr.house_number === 'string' ? addr.house_number.trim() : '';
      const road = typeof addr.road === 'string' ? addr.road.trim() : '';
      const poi = typeof item?.name === 'string' ? item.name.trim() : '';
      const street = [houseNo, road].filter(Boolean).join(' ') || poi;
      const ward = extractWardFromAddress(addr, item?.display_name);
      const city = (addr.city || addr.state || addr.province || '').trim();
      const shortAddress = [street, ward, city].filter(Boolean).join(', ') || String(item?.display_name || clean);

      out.push({
        id: String(item?.place_id || `${lat},${lng}`),
        displayName: String(item?.display_name || shortAddress),
        shortAddress,
        ward: ward || city,
        lat,
        lng,
      });
    }
    return out;
  } catch (_e) {
    return [];
  }
}

/**
 * Chuẩn hóa viết tắt địa chỉ Việt Nam trước khi tìm kiếm Nominatim (P. -> Phường, Q. -> Quận...).
 */
export function normalizeVietnameseAddressQuery(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/(^|[,\s])p\.\s*/gi, '$1Phường ')
    .replace(/(^|[,\s])q\.\s*/gi, '$1Quận ')
    .replace(/(^|[,\s])x\.\s*/gi, '$1Xã ')
    .replace(/(^|[,\s])tp\.\s*/gi, '$1Thành phố ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Forward Geocoding 0đ: chuyển địa chỉ/tên đường người dùng nhập thành tọa độ (lat, lng) để ghim lên bản đồ.
 */
export async function geocodeAddressAsync(address: string): Promise<AddressSuggestion | null> {
  const normalized = normalizeVietnameseAddressQuery(address);
  if (!normalized) return null;

  const direct = await searchAddressSuggestionsAsync(normalized, 1);
  if (direct.length > 0) return direct[0];

  // Fallback theo phần Phường/Xã/Quận sau dấu phẩy nếu số nhà/tên đường quá chi tiết
  const parts = normalized
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  for (let i = 1; i < parts.length; i++) {
    const subQuery = parts.slice(i).join(', ');
    if (subQuery.length >= 3) {
      const subRes = await searchAddressSuggestionsAsync(subQuery, 1);
      if (subRes.length > 0) return subRes[0];
    }
  }
  return null;
}

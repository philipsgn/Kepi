import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Haptics from 'expo-haptics';
import { LocateFixed, Maximize2, Minimize2 } from 'lucide-react-native';

const SafeWebView = WebView as unknown as React.ComponentType<any>;

export interface MapPlacePin {
  id: string;
  name: string;
  district: string;
  color: string;
  lat: number;
  lng: number;
  visits: number;
  totalText: string;
  photoUrl?: string | null;
}

export interface PlaceOsmMapCardProps {
  places: MapPlacePin[];
  userPos: { lat: number; lng: number } | null;
  selectedPlaceId?: string | null;
  focusTick?: number;
  onSelectPlace?: (placeId: string) => void;
  onRequestLocateUser?: () => void;
}

/**
 * Bản Đồ Thật 0đ Đa Nền Tảng (Quyết định 284)
 * - Dùng Leaflet + OpenStreetMap / Esri World Street Map 0đ (không dùng CARTO, không cần API key).
 * - Chạy 100% trên Web PWA (<iframe srcDoc>), Expo Go và Android .apk (<SafeWebView source={{ html }}>).
 * - Tuân thủ Luật 4 Fabric iOS: không truyền baseUrl chuỗi rỗng, flex: 1 tự nhiên, cầu nối window.onerror.
 * - Tuân thủ Luật 5 Zero-Hardcode Location: không tự chế tọa độ quán mẫu.
 */
export const PlaceOsmMapCard: React.FC<PlaceOsmMapCardProps> = ({
  places,
  userPos,
  selectedPlaceId,
  focusTick = 0,
  onSelectPlace,
  onRequestLocateUser,
}) => {
  const webViewRef = useRef<any>(null);
  const iframeRef = useRef<any>(null);
  const onSelectRef = useRef(onSelectPlace);
  onSelectRef.current = onSelectPlace;
  const [expanded, setExpanded] = useState(false);

  const mapDataJson = useMemo(() => {
    return JSON.stringify({
      places,
      userPos,
      selectedPlaceId: selectedPlaceId || null,
    }).replace(/</g, '\\u003c');
  }, [places, userPos, selectedPlaceId, focusTick]);

  const mapHtml = useMemo(
    () => `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" onerror="this.onerror=null;this.href='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #map { width: 100%; height: 100%; background: #E9DEC9; font-family: system-ui, -apple-system, sans-serif; overflow: hidden; }
  .leaflet-control-attribution { display: none !important; }
  .heo-pin {
    position: relative;
    width: 34px; height: 34px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 999px; border: 2px solid #FFFFFF;
    box-shadow: 0 4px 10px rgba(43, 33, 24, 0.24);
    overflow: visible;
    transition: transform 0.16s ease, box-shadow 0.16s ease;
  }
  .heo-pin::after {
    content: '';
    position: absolute;
    left: 50%; bottom: -6px;
    transform: translateX(-50%);
    width: 0; height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 6px solid #FFFFFF;
  }
  .heo-pin-img {
    width: 100%; height: 100%;
    object-fit: cover;
    border-radius: 999px;
    display: block;
    position: relative;
    z-index: 2;
  }
  .heo-pin-dot {
    position: absolute;
    width: 10px; height: 10px;
    border-radius: 999px;
    background: rgba(255, 251, 241, 0.92);
    z-index: 1;
  }
  .heo-pin.sel {
    transform: scale(1.16);
    box-shadow: 0 6px 14px rgba(43, 33, 24, 0.32);
  }
  .heo-popup .leaflet-popup-content-wrapper {
    background: #FFFBF1; color: #2B2118; border: 2.5px solid #2B2118;
    border-radius: 14px; box-shadow: 0 3px 0 #2B2118; padding: 2px;
  }
  .heo-popup .leaflet-popup-tip { background: #2B2118; }
  .heo-pop-title { font-weight: 800; font-size: 12.5px; color: #2B2118; margin-bottom: 2px; }
  .heo-pop-sub { font-size: 11px; color: #6E5D4F; font-weight: 700; }
  .offline-fallback {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; padding: 16px; text-align: center;
    background: #F6EEDC; color: #2B2118; font-weight: 700; font-size: 12px; z-index: 900;
  }
</style>
</head>
<body>
<div id="map"></div>
<div id="fallbackBox" class="offline-fallback" style="display:none;">
  Không tải được lớp bản đồ lúc này. Kiểm tra mạng để xem bản đồ OpenStreetMap.
</div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" onerror="var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';s.onload=function(){window.__bootHeoMap&&window.__bootHeoMap();};document.head.appendChild(s);"></script>
<script>
(function() {
  function postRN(obj) {
    var msg = JSON.stringify(obj);
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent && window.parent !== window) {
        window.parent.postMessage(msg, '*');
      }
    } catch (_e) {}
  }

  window.onerror = function(message, _src, line) {
    postRN({ type: 'JS_ERROR', message: String(message), line: line });
  };

  var booted = false;
  function bootMap() {
    if (booted) return;
    if (typeof L === 'undefined') {
      setTimeout(function() {
        if (typeof L === 'undefined') {
          document.getElementById('fallbackBox').style.display = 'flex';
        } else {
          bootMap();
        }
      }, 1200);
      return;
    }
    booted = true;
    document.getElementById('fallbackBox').style.display = 'none';

  var initial = ${mapDataJson};
  var map = L.map('map', { zoomControl: false, attributionControl: false });
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  var osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  });
  var esriLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: '© Esri · OpenStreetMap'
  });

  var tileTier = 0;
  osmLayer.on('tileerror', function() {
    if (tileTier === 0) {
      tileTier = 1;
      try { map.removeLayer(osmLayer); } catch (_e) {}
      esriLayer.addTo(map);
    }
  });
  osmLayer.addTo(map);

  var markersLayer = L.layerGroup().addTo(map);
  var markerById = {};
  var hasFittedOnce = false;

  function renderData(data, shouldFocusSelected) {
    markersLayer.clearLayers();
    markerById = {};
    var pts = [];

    if (data.userPos && typeof data.userPos.lat === 'number' && typeof data.userPos.lng === 'number') {
      var uLatLng = [data.userPos.lat, data.userPos.lng];
      pts.push(uLatLng);
      L.circleMarker(uLatLng, {
        radius: 7,
        color: '#2B2118',
        weight: 2.5,
        fillColor: '#2563EB',
        fillOpacity: 1
      }).bindTooltip('Bạn đang ở đây', { direction: 'top' }).addTo(markersLayer);
    }

    var list = Array.isArray(data.places) ? data.places : [];
    for (var i = 0; i < list.length; i++) {
      (function(p) {
        if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
        var ll = [p.lat, p.lng];
        pts.push(ll);
        var isSel = data.selectedPlaceId && data.selectedPlaceId === p.id;
        var cls = 'heo-pin' + (isSel ? ' sel' : '');
        var safePhoto = p.photoUrl
          ? String(p.photoUrl).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
          : '';
        var imgHtml = safePhoto
          ? '<img class="heo-pin-img" src="' + safePhoto + '" onerror="this.remove()" />'
          : '';
        var icon = L.divIcon({
          className: '',
          html: '<div class="' + cls + '" style="background:' + (p.color || '#E0452B') + ';"><span class="heo-pin-dot"></span>' + imgHtml + '</div>',
          iconSize: [34, 40],
          iconAnchor: [17, 38],
          popupAnchor: [0, -36]
        });
        var mk = L.marker(ll, { icon: icon }).addTo(markersLayer);
        var sub = (p.district ? p.district + ' · ' : '') + 'Ghé ' + p.visits + ' lần · ' + p.totalText;
        mk.bindPopup(
          '<div class="heo-pop-title">' + p.name.replace(/</g, '&lt;') + '</div>' +
          '<div class="heo-pop-sub">' + sub.replace(/</g, '&lt;') + '</div>',
          { className: 'heo-popup', closeButton: false }
        );
        mk.on('click', function() {
          postRN({ type: 'SELECT_PLACE', placeId: p.id });
        });
        markerById[p.id] = { marker: mk, ll: ll };
      })(list[i]);
    }

    if (shouldFocusSelected && data.selectedPlaceId && markerById[data.selectedPlaceId]) {
      var target = markerById[data.selectedPlaceId];
      map.setView(target.ll, Math.max(map.getZoom() || 15, 16), { animate: true });
      target.marker.openPopup();
    } else if (!hasFittedOnce) {
      if (pts.length >= 2) {
        hasFittedOnce = true;
        map.fitBounds(pts, { padding: [28, 28], maxZoom: 16 });
      } else if (pts.length === 1) {
        hasFittedOnce = true;
        map.setView(pts[0], 15);
      } else {
        map.setView([16.0, 107.5], 5);
      }
    }
  }

  renderData(initial, false);
  setTimeout(function() { map.invalidateSize(); }, 120);
  setTimeout(function() { map.invalidateSize(); }, 450);

  window.__updateMapData = function(nextData, focusSelected) {
    renderData(nextData, !!focusSelected);
  };

  window.__centerOnUser = function(uPos) {
    if (uPos && typeof uPos.lat === 'number' && typeof uPos.lng === 'number') {
      map.setView([uPos.lat, uPos.lng], 16, { animate: true });
    }
  };

  window.__invalidateMapSize = function() {
    map.invalidateSize();
    setTimeout(function() { map.invalidateSize(); }, 150);
  };

  window.addEventListener('resize', function() { map.invalidateSize(); });
  window.addEventListener('message', function(ev) {
    try {
      var d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
      if (!d) return;
      if (d.type === 'UPDATE_DATA') window.__updateMapData(d.payload, d.focusSelected);
      if (d.type === 'CENTER_USER') window.__centerOnUser(d.userPos);
      if (d.type === 'INVALIDATE_SIZE') window.__invalidateMapSize();
    } catch (_e) {}
  });
  }

  window.__bootHeoMap = bootMap;
  bootMap();
})();
</script>
</body>
</html>`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Sync updated places / selection without remounting WebView
  useEffect(() => {
    const payload = { places, userPos, selectedPlaceId: selectedPlaceId || null };
    const focusSelected = Boolean(selectedPlaceId);
    if (Platform.OS === 'web') {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ type: 'UPDATE_DATA', payload, focusSelected }),
          '*'
        );
      } catch (_e) {}
      return;
    }
    try {
      const serialized = JSON.stringify(payload).replace(/</g, '\\u003c');
      webViewRef.current?.injectJavaScript(
        `window.__updateMapData && window.__updateMapData(${serialized}, ${focusSelected}); true;`
      );
    } catch (_e) {}
  }, [places, userPos, selectedPlaceId, focusTick]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onWebMsg = (ev: MessageEvent) => {
      try {
        const d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        if (d?.type === 'SELECT_PLACE' && d.placeId) {
          onSelectRef.current?.(String(d.placeId));
        }
      } catch (_e) {}
    };
    window.addEventListener('message', onWebMsg);
    return () => window.removeEventListener('message', onWebMsg);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (Platform.OS === 'web') {
        try {
          iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ type: 'INVALIDATE_SIZE' }), '*');
        } catch (_e) {}
      } else {
        try {
          webViewRef.current?.injectJavaScript('window.__invalidateMapSize && window.__invalidateMapSize(); true;');
        } catch (_e) {}
      }
    }, 100);
    return () => clearTimeout(t);
  }, [expanded]);

  const handleLocateMe = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (userPos) {
      if (Platform.OS === 'web') {
        try {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ type: 'CENTER_USER', userPos }),
            '*'
          );
        } catch (_e) {}
      } else {
        try {
          webViewRef.current?.injectJavaScript(
            `window.__centerOnUser && window.__centerOnUser(${JSON.stringify(userPos)}); true;`
          );
        } catch (_e) {}
      }
    }
    onRequestLocateUser?.();
  };

  return (
    <View style={[styles.card, { height: expanded ? 360 : 230 }]}>
      <View style={styles.mapSurface}>
        {Platform.OS === 'web' ? (
          <iframe
            ref={iframeRef}
            title="Bản đồ Quán Quen OpenStreetMap"
            srcDoc={mapHtml}
            style={{ width: '100%', height: '100%', border: 'none', display: 'block' } as any}
          />
        ) : (
          <SafeWebView
            ref={webViewRef}
            source={{ html: mapHtml }}
            style={styles.webView}
            containerStyle={styles.webViewContainer}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="compatibility"
            scrollEnabled={false}
            onMessage={(e: any) => {
              try {
                const d = JSON.parse(e?.nativeEvent?.data || '{}');
                if (d?.type === 'SELECT_PLACE' && d.placeId) {
                  onSelectRef.current?.(String(d.placeId));
                }
              } catch (_err) {}
            }}
          />
        )}
      </View>

      {/* Nút điều khiển nổi góc trên phải */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={styles.mapCtrlBtn}
          activeOpacity={0.85}
          onPress={handleLocateMe}
          accessibilityLabel="Về vị trí của bạn"
        >
          <LocateFixed size={15} color="#2B2118" strokeWidth={2.2} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.mapCtrlBtn}
          activeOpacity={0.85}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            setExpanded((prev) => !prev);
          }}
          accessibilityLabel={expanded ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'}
        >
          {expanded ? (
            <Minimize2 size={15} color="#2B2118" strokeWidth={2.2} />
          ) : (
            <Maximize2 size={15} color="#2B2118" strokeWidth={2.2} />
          )}
        </TouchableOpacity>
      </View>

      {places.length === 0 && (
        <View style={styles.emptyOverlayPill} pointerEvents="none">
          <Text style={styles.emptyOverlayText}>
            Chụp ảnh kèm vị trí để ghim quán thật lên bản đồ
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(43, 33, 24, 0.14)',
    backgroundColor: '#E9DEC9',
    overflow: 'hidden',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    position: 'relative',
  },
  mapSurface: {
    flex: 1,
    width: '100%',
  },
  webViewContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#E9DEC9',
  },
  webView: {
    flex: 1,
    width: '100%',
    backgroundColor: '#E9DEC9',
  },
  topControls: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 6,
  },
  mapCtrlBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.14)',
    backgroundColor: 'rgba(255, 251, 241, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyOverlayPill: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: 'rgba(255, 251, 241, 0.94)',
    borderWidth: 2,
    borderColor: '#2B2118',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: '75%',
  },
  emptyOverlayText: {
    fontFamily: 'Nunito_700Bold',
    fontWeight: '800',
    fontSize: 11,
    color: '#2B2118',
  },
});

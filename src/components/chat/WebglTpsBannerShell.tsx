import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Haptics from 'expo-haptics';
import { Bug, Volume2, VolumeX } from 'lucide-react-native';
import { usePreferencesStore } from '../../store/preferencesStore';
import { buildTps3dEngineScript } from '../pixel/pixelTps3dEngine';
import { buildPixelWebgl3dEngineScript } from '../pixel/pixelWebgl3dEngine';
import { buildPixelTpsBillboardsScript } from '../pixel/pixelTpsBillboards';
import { buildPixelNavGraph3dScript } from '../pixel/pixelNavGraph3d';
import { buildSaigonStreetBackdrop3dScript } from '../pixel/saigonStreetBackdrop3d';
import { buildPixelVenueAudioEngineScript } from '../pixel/pixelVenueAudioEngine';

const SafeWebView = WebView as unknown as React.ComponentType<any>;
// Quyết định 310: Đã ổn định di chuyển 3D (QĐ 306-309) -> Tắt nút Bug Debug khỏi UI người dùng
const SHOW_PHYSICS_DEBUG_BUTTON = false;

export type VenueAudioId = 'pho' | 'cafe' | 'market' | 'adidas' | 'pagoda' | 'cathedral' | 'stadium';

export interface WebglTpsBannerShellProps {
  title: string;
  backgroundHex?: string;
  active?: boolean;
  venueAudioId?: VenueAudioId;
  wallArtScript: string;
  sceneScript: string;
  initScript: string;
  commandPayload?: Record<string, any> | null;
  onPayload?: (payload: any) => void;
}

/**
 * Khung WebGL 3D TPS Dùng Chung 0-CDN Cho Toàn Bộ 7 Địa Danh (Quyết định 248–250)
 * - Tuân thủ Luật 4 Fabric iOS: không truyền baseUrl: '', flex: 1 tự nhiên, cầu nối window.onerror.
 * - Hỗ trợ đồng thời SafeWebView (iOS/Android) và <iframe srcDoc> (Web PWA).
 * - Giao diện sạch chuẩn TPS 3D: 0% .room-switcher / 0% roomFade / tối đa 1 Context Action Pill.
 */
export const WebglTpsBannerShell: React.FC<WebglTpsBannerShellProps> = ({
  title,
  backgroundHex = '#2B2118',
  active = true,
  venueAudioId,
  wallArtScript,
  sceneScript,
  initScript,
  commandPayload,
  onPayload,
}) => {
  const webViewRef = useRef<any>(null);
  const iframeRef = useRef<any>(null);
  const onPayloadRef = useRef(onPayload);
  onPayloadRef.current = onPayload;
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const setSoundEnabled = usePreferencesStore((s) => s.setSoundEnabled);
  const audioMuted = !soundEnabled;
  const [debugPhysics, setDebugPhysics] = useState(false);
  const [debugTelemetry, setDebugTelemetry] = useState<{
    fps: number;
    substeps: number;
    vx: number;
    vz: number;
    penetration: number;
    normal: { x: number; z: number } | null;
  } | null>(null);

  const dispatchCommand = (cmd: Record<string, any>) => {
    const serialized = JSON.stringify(cmd);
    if (Platform.OS === 'web') {
      try {
        iframeRef.current?.contentWindow?.postMessage(serialized, '*');
      } catch (_e) {}
      return;
    }
    try {
      webViewRef.current?.injectJavaScript(
        `window.__onHostCmd && window.__onHostCmd(${serialized}); true;`
      );
    } catch (_e) {}
  };

  useEffect(() => {
    dispatchCommand({ type: 'SET_ACTIVE', active });
  }, [active]);

  useEffect(() => {
    dispatchCommand({ type: 'SET_AUDIO_MUTED', muted: audioMuted });
  }, [audioMuted]);

  useEffect(() => {
    if (commandPayload) dispatchCommand(commandPayload);
  }, [commandPayload]);

  const handleRoomPayload = (d: any) => {
    if (!d) return;
    if (d.type === 'HAPTIC_LIGHT') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (d.type === 'HAPTIC_MEDIUM') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else if (d.type === 'JS_ERROR') {
      console.warn('[WebglTpsBannerShell]', title, d.message, d.line);
    } else if (d.type === 'PHYSICS_DEBUG') {
      setDebugTelemetry({
        fps: d.fps || 60,
        substeps: d.substeps || 1,
        vx: d.vx || 0,
        vz: d.vz || 0,
        penetration: d.penetration || 0,
        normal: d.normal || null,
      });
    }
    onPayloadRef.current?.(d);
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onWebMsg = (ev: MessageEvent) => {
      try {
        const d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        handleRoomPayload(d);
      } catch (_e) {}
    };
    window.addEventListener('message', onWebMsg);
    return () => window.removeEventListener('message', onWebMsg);
  }, []);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      handleRoomPayload(data);
    } catch (_e) {}
  };

  const tpsEngineScript = useMemo(() => buildTps3dEngineScript(), []);
  const webglEngineScript = useMemo(() => buildPixelWebgl3dEngineScript(), []);
  const billboardsScript = useMemo(() => buildPixelTpsBillboardsScript(), []);
  const navGraphScript = useMemo(() => buildPixelNavGraph3dScript(), []);
  const streetBackdropScript = useMemo(() => buildSaigonStreetBackdrop3dScript(), []);
  const venueAudioScript = useMemo(() => buildPixelVenueAudioEngineScript(), []);

  const htmlContent = useMemo(
    () => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: ${backgroundHex}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  canvas {
    display: block; width: 100%; height: 100%;
    touch-action: none; cursor: grab;
  }
  canvas:active { cursor: grabbing; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<canvas id="tpsCv"></canvas>
<script>
window.onerror = function(msg, src, line, col) {
  try {
    var payload = JSON.stringify({ type: 'JS_ERROR', message: String(msg), line: line, col: col });
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(payload);
    else if (window.parent && window.parent !== window) window.parent.postMessage(payload, '*');
  } catch(e) {}
};
function postRN(obj) {
  try {
    var s = JSON.stringify(obj);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent && window.parent !== window) window.parent.postMessage(s, '*');
  } catch(e) {}
}
window.__isActive = ${active ? 'true' : 'false'};
window.__tpsDebugPhysics = false;
window.__venueAudio = null;
window.__onHostCmd = function(cmd) {
  if (!cmd) return;
  if (cmd.type === 'SET_ACTIVE') window.__isActive = !!cmd.active;
  if (cmd.type === 'SET_AUDIO_MUTED' && window.__venueAudio) window.__venueAudio.setMuted(!!cmd.muted);
  if (cmd.type === 'SET_PHYSICS_DEBUG') window.__tpsDebugPhysics = !!cmd.enabled;
  if (typeof window.__handleVenueCmd === 'function') window.__handleVenueCmd(cmd);
};
if (typeof window !== 'undefined') {
  window.addEventListener('message', function(ev) {
    try {
      var d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
      window.__onHostCmd(d);
    } catch(e) {}
  });
}
${tpsEngineScript}
${webglEngineScript}
${billboardsScript}
${navGraphScript}
${streetBackdropScript}
${venueAudioScript}
${venueAudioId ? `window.__venueAudio = createVenueAudioEngine('${venueAudioId}'); window.__venueAudio.setMuted(${audioMuted ? 'true' : 'false'});` : ''}
${wallArtScript}
${sceneScript}
${initScript}
</script>
</body>
</html>`,
    [title, backgroundHex, active, venueAudioId, tpsEngineScript, webglEngineScript, billboardsScript, navGraphScript, streetBackdropScript, venueAudioScript, wallArtScript, sceneScript, initScript]
  );

  const memoizedSource = useMemo(() => ({ html: htmlContent }), [htmlContent]);

  const toggleMute = () => {
    const nextMuted = !audioMuted;
    setSoundEnabled(!nextMuted);
    dispatchCommand({ type: 'SET_AUDIO_MUTED', muted: nextMuted });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const toggleDebug = () => {
    const next = !debugPhysics;
    setDebugPhysics(next);
    if (!next) setDebugTelemetry(null);
    dispatchCommand({ type: 'SET_PHYSICS_DEBUG', enabled: next });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const debugButton = SHOW_PHYSICS_DEBUG_BUTTON ? (
    <TouchableOpacity
      style={[styles.debugPill, !venueAudioId && { right: 16 }, debugPhysics && styles.debugPillActive]}
      onPress={toggleDebug}
      activeOpacity={0.85}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityLabel="Bật/tắt Debug Collider"
    >
      <Bug size={16} color={debugPhysics ? '#FFFFFF' : '#2B2118'} strokeWidth={2.3} />
    </TouchableOpacity>
  ) : null;

  const debugHud = SHOW_PHYSICS_DEBUG_BUTTON && debugPhysics ? (
    <View style={styles.debugHud} pointerEvents="none">
      <Text style={styles.debugText}>
        {debugTelemetry
          ? `FPS:${debugTelemetry.fps} | Sub:${debugTelemetry.substeps} | Vel:(${debugTelemetry.vx},${debugTelemetry.vz}) | Pen:${debugTelemetry.penetration} | N:${debugTelemetry.normal ? `(${debugTelemetry.normal.x},${debugTelemetry.normal.z})` : 'none'}`
          : 'Physics Debug ON (Chạm sàn để di chuyển)'}
      </Text>
    </View>
  ) : null;

  const audioButton = venueAudioId ? (
    <TouchableOpacity
      style={styles.audioPill}
      onPress={toggleMute}
      activeOpacity={0.85}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityLabel={audioMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
    >
      {audioMuted ? <VolumeX size={18} color="#2B2118" strokeWidth={2.4} /> : <Volume2 size={18} color="#2B2118" strokeWidth={2.4} />}
    </TouchableOpacity>
  ) : null;

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor: backgroundHex }]}>
        <iframe
          ref={iframeRef}
          title={title}
          srcDoc={htmlContent}
          allow="autoplay"
          style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        />
        {debugButton}
        {audioButton}
        {debugHud}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: backgroundHex }]}>
      <SafeWebView
        ref={webViewRef}
        source={memoizedSource}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        containerStyle={[styles.webView, { backgroundColor: backgroundHex }]}
        style={[styles.webView, { backgroundColor: backgroundHex }]}
        onMessage={handleMessage}
      />
      {debugButton}
      {audioButton}
      {debugHud}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  webView: {
    flex: 1,
    width: '100%',
  },
  debugPill: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 16,
    right: 62,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 251, 241, 0.86)',
    borderWidth: 2,
    borderColor: '#2B2118',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 19,
  },
  debugPillActive: {
    backgroundColor: '#16A34A',
  },
  debugHud: {
    position: 'absolute',
    left: 12,
    bottom: Platform.OS === 'ios' ? 28 : 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(18, 22, 28, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.7)',
    zIndex: 19,
  },
  debugText: {
    color: '#DCFCE7',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  audioPill: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 16,
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 251, 241, 0.86)',
    borderWidth: 2,
    borderColor: '#2B2118',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 19,
  },
});

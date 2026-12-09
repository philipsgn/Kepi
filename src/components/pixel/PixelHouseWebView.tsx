import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Platform, Pressable, Text, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../theme/ThemeContext';

const SafeWebView = WebView as unknown as React.ComponentType<any>;

export interface PixelHouseWebViewRef {
  selectRoom: (roomId: string) => void;
  toggleTour: () => void;
}

export interface RoomInfo {
  id: string;
  name: string;
  category: string;
  subtitle: string;
}

export interface RealPhotoItem {
  id: string;
  url: string;
  name: string;
  amount: number;
  date: string;
}

export interface HouseMonthItem {
  id: string;
  day: number;
  cat: 'an' | 'di' | 'mua' | 'ngu' | 'thu';
  rawCategory?: string;
  txType?: 'EXPENSE' | 'INCOME';
  name: string;
  amount: number;
  kind?: string;
  photoUrl?: string;
}

interface PixelHouseWebViewProps {
  currentMonth?: number;
  selectedYear?: number;
  totalSpent?: number;
  monthlyIncome?: number;
  dailyLimit?: number;
  categorySpent?: { an: number; di: number; mua: number; ngu?: number };
  savedAmount?: number;
  streak?: number;
  photos?: RealPhotoItem[];
  monthItems?: HouseMonthItem[];
  isMasked?: boolean;
  isActive?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
  onSelectRoom?: (room: RoomInfo) => void;
  onExitToGarden?: () => void;
  onOpenMagazine?: () => void;
  onToggleMask?: () => void;
  onOpenCamera?: () => void;
  onPortal?: (target: 'me' | 'fly' | 'map' | 'chat') => void;
  style?: StyleProp<ViewStyle>;
}

export const PixelHouseWebView = forwardRef<
  PixelHouseWebViewRef,
  PixelHouseWebViewProps
>(({
  currentMonth = new Date().getMonth() + 1,
  selectedYear = new Date().getFullYear(),
  totalSpent = 74000,
  monthlyIncome = 20000000,
  dailyLimit = 300000,
  categorySpent = { an: 45000, di: 38000, mua: 0, ngu: 0 },
  savedAmount = 18100000,
  streak = 24,
  photos = [],
  monthItems = [],
  isMasked = false,
  isActive = true,
  viewportWidth,
  viewportHeight,
  onSelectRoom,
  onExitToGarden,
  onOpenMagazine,
  onToggleMask,
  onOpenCamera,
  onPortal,
  style
}, ref) => {
  const { tokens, mode } = useTheme();
  const isPink = mode === 'pink';
  const webViewRef = useRef<any>(null);
  const iframeRef = useRef<any>(null);
  const [hasMountedOnce, setHasMountedOnce] = useState(Boolean(isActive));
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const { width: winW, height: winH } = useWindowDimensions();
  const boxWidth = viewportWidth ?? winW;
  const boxHeight = viewportHeight ?? Math.max(420, winH);

  // Lazy-mount: chỉ khởi tạo WebKit khi Tab 1 đã từng active
  useEffect(() => {
    if (isActive && !hasMountedOnce) {
      setHasMountedOnce(true);
    }
  }, [isActive, hasMountedOnce]);

  // Đồng bộ số liệu và trạng thái ẩn tiền mượt mà không reload WebView
  const syncDataToWebView = () => {
    const dataObj = {
      currentMonth,
      selectedYear,
      totalSpent,
      monthlyIncome,
      dailyLimit,
      categorySpent,
      savedAmount,
      streak,
      photos,
      monthItems,
      isMasked,
    };
    if (Platform.OS === 'web') {
      try {
        iframeRef.current?.contentWindow?.syncData?.(dataObj);
      } catch {}
      return;
    }
    if (!webViewRef.current) return;
    const payload = JSON.stringify(dataObj);
    const code = `if (window.syncData) { window.syncData(${payload}); }`;
    webViewRef.current.injectJavaScript(code);
  };

  useEffect(() => {
    if (isLoaded) {
      syncDataToWebView();
    }
  }, [currentMonth, selectedYear, totalSpent, monthlyIncome, dailyLimit, categorySpent, savedAmount, streak, photos, monthItems, isMasked, isLoaded]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleWebMsg = (e: any) => {
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (data?.type === 'ROOM_SELECTED' && data.room && onSelectRoom) {
          onSelectRoom({
            id: data.room.id,
            name: data.room.name,
            category: data.room.id === 'bep' ? 'an_uong' : data.room.id === 'khach' ? 'mua_sam' : data.room.id === 'lamviec' ? 'di_chuyen' : 'all',
            subtitle: data.room.subtitle,
          });
        } else if (data?.type === 'OPEN_CAMERA' && onOpenCamera) {
          onOpenCamera();
        } else if (data?.type === 'EXIT_TO_GARDEN' && onExitToGarden) {
          onExitToGarden();
        } else if (data?.type === 'OPEN_MAGAZINE' && onOpenMagazine) {
          onOpenMagazine();
        } else if (data?.type === 'TOGGLE_MASK' && onToggleMask) {
          onToggleMask();
        }
      } catch (err) {}
    };
    window.addEventListener('message', handleWebMsg);
    return () => window.removeEventListener('message', handleWebMsg);
  }, [onSelectRoom, onOpenCamera, onExitToGarden, onOpenMagazine, onToggleMask]);

  useImperativeHandle(ref, () => ({
    selectRoom: (roomId: string) => {
      const code = `if (window.selectRoom) { window.selectRoom('${roomId}'); }`;
      webViewRef.current?.injectJavaScript(code);
    },
    toggleTour: () => {
      const code = `if (window.toggleTour) { window.toggleTour(); }`;
      webViewRef.current?.injectJavaScript(code);
    },
  }));

  const initialHtml = useMemo(() => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  <!-- System fonts: SF Pro Rounded (iOS) / Nunito / System — 100% Offline-First -->
  <style>
    :root {
      --page:${isPink ? '#FFF5F7' : '#F6EEDC'}; --screen:${isPink ? '#FFF0F3' : '#F6EEDC'}; --card:${isPink ? '#FFFFFF' : '#FFFBF1'}; --ink:${isPink ? '#3B0713' : '#2B2118'}; --muted:${isPink ? '#881337' : '#85735E'};
      --pig:#F9B8C4; --green:#5E9A57; --red:#E0452B; --gold:#F4B93B; --line:${isPink ? '#F4D3DA' : '#D9C9A4'};
      --f-display:'SF Pro Rounded','Nunito','Avenir Next',-apple-system,BlinkMacSystemFont,sans-serif;
      --f-body:'SF Pro Rounded',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
      color-scheme:light;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
    [hidden] { display: none !important; }
    html, body {
      width: 100%;
      height: 100%;
      background: var(--screen);
      color: var(--ink);
      font: 600 15px/1.5 var(--f-body);
      overflow: hidden;
      touch-action: manipulation;
    }
    .house-app {
      width: 100%;
      max-width: 430px;
      height: 100%;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 2px 10px 4px;
      gap: 7px;
    }
    .house-fixed-top {
      flex: none;
      display: flex;
      flex-direction: column;
      background: var(--screen);
      z-index: 5;
    }
    .house-scroll-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      display: flex;
      flex-direction: column;
      padding-bottom: 12px;
    }
    .house-scroll-body::-webkit-scrollbar { display: none; }
    .scene.house canvas, .scene.room canvas {
      width: 100%;
      height: auto;
      max-height: 38vh;
      object-fit: contain;
      display: block;
    }
    .top {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }
    .avatar {
      width: 44px;
      height: 44px;
      flex: none;
      border: 3px solid var(--ink);
      border-radius: 50%;
      background: ${isPink ? '#FCE3E8' : '#F9B8C4'};
      display: grid;
      place-items: center;
      box-shadow: 0 3px 0 var(--ink);
    }
    .avatar canvas {
      width: 36px;
      height: 36px;
      image-rendering: pixelated;
    }
    .who {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }
    .who b {
      font: 800 18px/1.1 var(--f-display);
    }
    .who span {
      color: var(--muted);
      font-weight: 700;
      font-size: 12px;
    }
    .btn {
      font: 800 13px/1.2 var(--f-body);
      color: var(--ink);
      background: var(--card);
      border: 3px solid var(--ink);
      border-radius: 999px;
      padding: 6px 12px;
      box-shadow: 0 3px 0 var(--ink);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform .08s, box-shadow .08s;
    }
    .btn.icon {
      padding: 6px 9px;
      font-size: 14px;
    }
    .btn:active {
      transform: translateY(2px);
      box-shadow: 0 1px 0 var(--ink);
    }
    .btn.small {
      padding: 6px 12px;
      font-size: 13px;
    }
    .btn.dark {
      background: var(--ink);
      color: var(--screen);
    }
    .btn.wide {
      width: 100%;
      justify-content: center;
      margin-top: 16px;
    }
    .btn.round {
      width: 32px;
      height: 32px;
      padding: 0;
      justify-content: center;
      border-radius: 50%;
    }
    .btn.shoot {
      position: absolute;
      right: 10px;
      bottom: 10px;
      line-height: 1.2;
      z-index: 6;
      background: var(--ink);
      color: var(--screen);
      box-shadow: 0 3px 0 #1A130E;
    }
    .btn[aria-pressed="true"] {
      background: var(--ink);
      color: var(--screen);
    }

    .months {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .scene {
      position: relative;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(43, 33, 24, 0.05);
      background: #86B866;
      line-height: 0;
    }
    .scene canvas {
      display: block;
      width: 100%;
      height: auto;
      image-rendering: pixelated;
      cursor: pointer;
    }
    .scene.house {
      margin-top: 12px;
      background: #CFE8D8;
    }
    .mapbtns {
      position: absolute;
      inset: 0;
    }
    .mapbtns button {
      position: absolute;
      background: transparent;
      border: 0;
      border-radius: 6px;
      cursor: pointer;
      padding: 0;
    }
    .rooms {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 12px 2px 6px;
      scrollbar-width: none;
    }
    .rooms::-webkit-scrollbar { display: none; }
    .rooms .btn {
      flex: none;
    }
    .scene.room {
      margin-top: 4px;
      background: #F2DFA8;
    }
    .roomtag {
      position: absolute;
      left: 10px;
      top: 10px;
      line-height: 1.2;
      background: var(--card);
      border: 3px solid var(--ink);
      border-radius: 999px;
      padding: 4px 12px;
      font: 800 13px var(--f-body);
      pointer-events: none;
      box-shadow: 0 2px 0 var(--ink);
      z-index: 5;
    }
    .bubble {
      position: absolute;
      transform: translate(-50%, -100%);
      background: var(--card);
      border: 3px solid var(--ink);
      border-radius: 14px;
      padding: 6px 12px;
      font: 800 13px/1.25 var(--f-body);
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity .15s;
      color: var(--ink);
      box-shadow: 0 3px 0 var(--ink);
      z-index: 10;
    }
    .bubble.wrap {
      white-space: normal;
      width: max-content;
      max-width: 220px;
      text-align: center;
    }
    .bubble.on { opacity: 1; }
    .bubble::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: -8px;
      width: 10px;
      height: 10px;
      background: var(--card);
      border-right: 3px solid var(--ink);
      border-bottom: 3px solid var(--ink);
      transform: translateX(-50%) rotate(45deg);
    }
    .label {
      font: 800 12px/1.2 var(--f-body);
      letter-spacing: .16em;
      text-transform: uppercase;
      color: var(--muted);
    }

    /* ---- DATA ANALYST FLOW THỐNG NHẤT (1 LUỒNG, ICON-FIRST, DONUT + BAR + SAO KÊ & ẢNH — QĐ 346) ---- */
    .panel {
      display: flex;
      flex-direction: column;
      margin-top: 0;
    }
    .da-flow {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .da-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 2px 2px 0;
    }
    .da-room-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font: 800 16px/1.2 var(--f-display);
      color: var(--ink);
    }
    .da-room-badge svg, .da-card-head svg, .da-kpi-lbl svg {
      flex: none;
      display: block;
    }
    .da-flow-toggle {
      display: inline-flex;
      gap: 3px;
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.14)'};
      border-radius: 999px;
      padding: 2px;
    }
    .flow-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 700 12.5px/1.15 var(--f-body);
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
    }
    .flow-btn[aria-pressed="true"] {
      background: var(--ink);
      color: var(--screen);
    }
    .subcat-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .subcat-chip {
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      background: var(--card);
      color: var(--muted);
      border-radius: 999px;
      padding: 5px 11px;
      font: 700 12.5px/1.15 var(--f-body);
      cursor: pointer;
    }
    .subcat-chip[aria-pressed="true"] {
      background: var(--ink);
      color: var(--screen);
      border-color: var(--ink);
    }
    .da-kpis {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
    }
    .da-kpi {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.12)'};
      border-radius: 13px;
      padding: 9px 10px;
    }
    .da-kpi-lbl {
      display: flex;
      align-items: center;
      gap: 4px;
      font: 700 12px/1.15 var(--f-body);
      color: var(--muted);
    }
    .da-kpi b {
      display: block;
      font: 800 16px/1.25 var(--f-display);
      font-variant-numeric: tabular-nums;
      margin-top: 4px;
      white-space: nowrap;
      color: var(--ink);
    }
    .da-kpi.ok b { color: var(--green); }
    .da-kpi.bad b { color: var(--red); }
    .da-card {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.12)'};
      border-radius: 14px;
      padding: 12px 13px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .da-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .da-card-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font: 800 14.5px/1.2 var(--f-display);
      color: var(--ink);
    }
    .da-chip-row {
      display: inline-flex;
      gap: 4px;
      background: var(--screen);
      border-radius: 999px;
      padding: 2px;
    }
    .da-chip {
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 700 12px/1.15 var(--f-body);
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
    }
    .da-chip[aria-pressed="true"] {
      background: var(--ink);
      color: var(--screen);
    }
    .da-donut-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .da-donut-svg {
      width: 102px;
      height: 102px;
      flex: none;
    }
    .dn-seg { cursor: pointer; transition: stroke-width .12s; }
    .da-donut-leg {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .da-leg-row {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .da-leg-btn {
      flex: 1;
      min-width: 0;
      border: 1px solid transparent;
      background: var(--screen);
      border-radius: 9px;
      padding: 5px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font: 700 13px/1.2 var(--f-body);
      color: var(--ink);
      cursor: pointer;
    }
    .da-leg-btn[aria-pressed="true"] {
      border-color: var(--ink);
    }
    .da-leg-lbl {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }
    .da-leg-dot {
      width: 9px;
      height: 9px;
      border-radius: 2px;
      flex: none;
    }
    .da-leg-val {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      color: var(--muted);
      font-size: 12px;
    }
    .da-jump-btn {
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.12)'};
      background: var(--screen);
      color: var(--ink);
      border-radius: 8px;
      width: 26px;
      height: 26px;
      display: grid;
      place-items: center;
      font: 800 14px/1 var(--f-body);
      cursor: pointer;
      flex: none;
    }
    .hud-chart-bar-read {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font: 700 12.5px/1.25 var(--f-body);
      color: var(--muted);
    }
    .hud-chart-bar-read b { color: var(--ink); font-variant-numeric: tabular-nums; }
    .da-card .chart svg {
      width: 100%;
      max-height: 104px;
      display: block;
    }
    .room-photo-strip {
      display: flex;
      gap: 7px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 0;
    }
    .room-photo-strip::-webkit-scrollbar { display: none; }
    .room-photo-chip {
      width: 44px;
      height: 44px;
      border-radius: 9px;
      object-fit: cover;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.16)'};
      flex: none;
    }
    .da-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .da-list li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 0;
      border-top: 1px dashed ${isPink ? 'rgba(136, 19, 55, 0.12)' : 'rgba(43, 33, 24, 0.10)'};
      font: 600 13.5px/1.25 var(--f-body);
      color: var(--ink);
    }
    .da-list li:first-child { border-top: 0; }
    .hud-tx-main {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1;
    }
    .hud-tx-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .hud-tx-name {
      line-height: 1.25;
      color: var(--ink);
    }
    .hud-tx-name small { color: var(--muted); font-weight: 600; font-size: 12px; }
    .da-bar-mini {
      height: 3px;
      border-radius: 999px;
      background: var(--screen);
      overflow: hidden;
    }
    .da-bar-mini i {
      display: block;
      height: 100%;
      border-radius: 999px;
    }
    .tx-thumb {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      flex: none;
      object-fit: cover;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.16)'};
      background: var(--screen);
      image-rendering: pixelated;
    }
    .hud-btn {
      width: 100%;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      background: var(--card);
      color: var(--ink);
      border-radius: 12px;
      padding: 8px 12px;
      font: 700 12px/1.2 var(--f-body);
      cursor: pointer;
      text-align: center;
    }
    .hud-btn.primary {
      background: var(--ink);
      color: var(--screen);
      border-color: var(--ink);
    }
    .chart .b { cursor: pointer; transition: opacity .12s; }
    .chart .b.sel { stroke: var(--ink); stroke-width: 2.5; }
    .portal {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      margin-top: 10px;
      padding: 11px 14px;
      text-align: left;
      background: #F4B93B;
      color: #2B2118;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(43, 33, 24, 0.06);
      font: inherit;
      cursor: pointer;
    }
    .portal:active {
      transform: translateY(1px);
    }
    .portal-tx {
      flex: 1;
      min-width: 0;
    }
    .portal-tx b {
      display: block;
      font: 800 14.5px/1.2 var(--f-display);
    }
    .portal-tx small {
      font-size: 12px;
      font-weight: 600;
      opacity: 0.85;
    }
    .portal i {
      font: 800 20px/1 var(--f-display);
      font-style: normal;
    }
    .rhead {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin: 14px 2px 10px;
    }
    .rhead h2 {
      font: 800 22px/1.1 var(--f-display);
      margin: 0;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .kpis.two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kpi {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      border-radius: 14px;
      padding: 9px 11px 10px;
      box-shadow: 0 2px 8px rgba(43, 33, 24, 0.04);
      min-width: 0;
    }
    .kpi b {
      display: block;
      font: 800 18px/1.2 var(--f-display);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      margin-top: 2px;
    }
    .kpi.ok b { color: var(--green); }
    .card {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.16)' : 'rgba(43, 33, 24, 0.14)'};
      border-radius: 16px;
      padding: 14px;
      box-shadow: 0 2px 10px rgba(43, 33, 24, 0.05);
      margin-top: 12px;
      min-width: 0;
    }
    .card .sub {
      margin: 4px 0 8px;
      color: var(--muted);
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .toggle {
      display: inline-flex;
      gap: 6px;
    }
    .toggle .btn {
      padding: 4px 12px;
      font-size: 13px;
      box-shadow: 0 2px 0 var(--ink);
    }
    .chart svg {
      width: 100%;
      height: auto;
      display: block;
      margin-top: 6px;
    }
    .chart .b {
      stroke: var(--ink);
      stroke-width: 2;
    }
    .chart .b.ok { fill: var(--green); }
    .chart .b.bad { fill: var(--red); }
    .chart .lim {
      stroke: var(--muted);
      stroke-width: 1.6;
      stroke-dasharray: 5 4;
    }
    .chart .ax {
      fill: var(--muted);
      font: 700 10px var(--f-body);
    }
    .chart .halo {
      paint-order: stroke;
      stroke: var(--card);
      stroke-width: 3px;
    }
    .chart .area {
      fill: #F9B8C4;
      opacity: .4;
    }
    .chart .ln {
      fill: none;
      stroke: var(--ink);
      stroke-width: 3;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .chart .dot {
      fill: var(--card);
      stroke: var(--ink);
      stroke-width: 2.5;
    }
    .chart .dot.end { fill: var(--red); }
    .stack {
      display: flex;
      height: 24px;
      border: 3px solid var(--ink);
      border-radius: 14px;
      overflow: hidden;
      margin-top: 10px;
    }
    .stack i {
      display: block;
      min-width: 2px;
      border-right: 2px solid var(--ink);
    }
    .stack i:last-child { border-right: 0; }
    .leg {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      margin-top: 10px;
      font-size: 13px;
    }
    .leg i {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 4px;
      border: 2px solid var(--ink);
      margin-right: 6px;
      vertical-align: -1px;
    }
    .read {
      display: flex;
      gap: 12px;
      align-items: center;
      background: var(--ink);
      color: var(--screen);
      border-radius: 24px;
      padding: 12px 16px;
      margin-top: 16px;
      box-shadow: 0 4px 0 #6B5A47;
    }
    .read canvas {
      width: 60px;
      height: 50px;
      flex: none;
      image-rendering: pixelated;
    }
    .read .label { color: #CDBBA0; }
    .read p {
      margin: 2px 0 0;
      font: 700 15px/1.35 var(--f-body);
    }
    .pgrid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      margin-top: 10px;
    }
    .ph {
      position: relative;
      aspect-ratio: 1;
      border: 3px solid var(--ink);
      border-radius: 18px;
      overflow: hidden;
      padding: 0;
      background: var(--card);
      cursor: pointer;
    }
    .ph canvas {
      width: 100%;
      height: 100%;
      display: block;
      image-rendering: pixelated;
    }
    .ph .tag {
      position: absolute;
      left: 6px;
      bottom: 6px;
      background: rgba(43,33,24,.85);
      color: var(--screen);
      font: 800 11px/1.2 var(--f-body);
      border-radius: 999px;
      padding: 2px 8px;
    }
    .wk { margin-top: 16px; }
    .dcard {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-top: 10px;
      padding: 10px;
      border: 3px solid var(--ink);
      border-radius: 20px;
      background: var(--screen);
    }
    .dcard canvas {
      width: 72px;
      height: 72px;
      flex: none;
      border: 3px solid var(--ink);
      border-radius: 14px;
      image-rendering: pixelated;
    }
    .dcard div {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .dcard span { font-size: 13px; color: var(--muted); }
    .dcard p { margin: 2px 0 0; font-size: 14px; }
    .list {
      list-style: none;
      margin: 8px 0 0;
      padding: 0;
    }
    .list li {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 0;
      border-top: 2px dashed var(--line);
    }
    .list li:first-child { border-top: 0; }
    .list b { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .list small { color: var(--muted); font-weight: 700; }
    .goal + .goal { margin-top: 14px; }
    .grow {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 6px;
      font-size: 14px;
    }
    .grow span { color: var(--muted); font-variant-numeric: tabular-nums; }
    .bar {
      height: 18px;
      border: 3px solid var(--ink);
      border-radius: 10px;
      background: var(--screen);
      overflow: hidden;
    }
    .bar i {
      display: block;
      height: 100%;
      background: var(--green);
      border-right: 3px solid var(--ink);
    }
  </style>
</head>
<body>
  <div class="house-app">
    <!-- 1. BANNER 2.5D LỚN DUY NHẤT (~44vh): CHUYỂN MƯỢT GIỮA TOÀN NHÀ 2.5D VÀ CẬN CẢNH PHÒNG 2.5D (QĐ 340) -->
    <div class="house-fixed-top">
      <div class="scene house" id="sceneHouse" style="margin-top:0">
        <canvas id="map" width="176" height="108" role="img" aria-label="Ngôi nhà 2.5D hai tầng sáu phòng"></canvas>
        <div class="mapbtns" id="mapbtns"></div>
      </div>

      <div class="scene room" id="sceneRoom" style="margin-top:0" hidden>
        <canvas id="room" width="176" height="96" role="img" aria-label="Cận cảnh 2.5D phòng đang chọn"></canvas>
        <button class="btn dark shoot" type="button" id="boothBtn" hidden>Chụp ảnh</button>
        <div class="bubble wrap" id="bubble2" role="status" aria-live="polite"></div>
      </div>
    </div>

    <!-- 2. BẢNG PHÂN TÍCH DASHBOARD INTERACTIVE + PIXEL 2.5D (QĐ 345 — 0 SCROLL, 0 CẮT CHỮ) -->
    <div class="house-scroll-body">
      <div class="panel" id="panel" aria-live="polite"></div>
    </div>
  </div>

<script>
(function(){
'use strict';
const W_MAP = 176, H_MAP = 108;
const W_ROOM = 176, H_ROOM = 96;
const W=176, H=108;
let SELECTED_YEAR = ${selectedYear || new Date().getFullYear()};
let LIMIT = ${dailyLimit || 300000};
let REAL_TOTAL = ${totalSpent || 0};
let REAL_INCOME = ${monthlyIncome || 20000000};
let REAL_SAVED = ${savedAmount || 0};
let REAL_CATS = ${JSON.stringify(categorySpent)};
let STREAK = ${streak || 0};
let IS_MASKED = ${isMasked ? 'true' : 'false'};
let REAL_PHOTOS = ${JSON.stringify(photos || [])};
let REAL_ITEMS = ${JSON.stringify(monthItems || [])};
let pendingBooth = false;
const bs = { closed: false, flash: 0, pigIn: false };

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const C={grass1:'#86B866',grass2:'#74A659',grass3:'#9CCB78',wall:'#F2DFA8',wallShade:'#E2C984',roof:'#C4603A',roofDark:'#9E4528',roofLight:'#DC7A4E',
  wood:'#8A5A34',woodDark:'#5E3A20',woodLight:'#B07A48',tileA:'#3F8F95',tileB:'#F7EFDA',tileC:'#E0A93B',water:'#6DB7C9',waterDark:'#4E97AE',
  pad:'#4F9A4F',stone:'#CFC6B0',stoneDark:'#A99F87',trunk:'#6B4426',leaf1:'#4E9A47',leaf2:'#3E8139',leafLight:'#72B95B',
  bamboo:'#D6B66A',bambooDark:'#A98A45',red:'#E0452B',gold:'#F4B93B'};
const PAL={o:'#4B2B21',p:'#F9B8C4',s:'#EE90A6',n:'#F08DA4',h:'#FFE3E8',k:'#2B2118',g:'#F4B93B',G:'#B97A14',w:'#FFFFFF'};

const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const E=(c,cx,cy,rx,ry,col)=>{c.fillStyle=col;for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if(x*x/(rx*rx)+y*y/(ry*ry)<=1)c.fillRect(cx+x,cy+y,1,1)};
function shape(c,rows,fill,ox,oy,outline=true){
  if(outline){c.fillStyle=PAL.o;for(const [ax,ay] of [[-1,0],[1,0],[0,-1],[0,1]])for(const [y,x0,x1] of rows)c.fillRect(ox+x0+ax,oy+y+ay,x1-x0+1,1)}
  c.fillStyle=fill;for(const [y,x0,x1] of rows)c.fillRect(ox+x0,oy+y,x1-x0+1,1);
}
function mk(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'));return cv}

/* Sprite heo 24x20 */
function drawPigSprite(c,o){
  const ox=1,oy=3,sleep=o.pose==='sleep',eat=o.pose==='eat',walk=o.pose==='walk',sad=o.mood==='sad'&&!o.happy;
  const bob=(walk&&o.frame===1)?-1:0;
  const bodyDy=sleep?3:bob,headDy=sleep?5:eat?4:sad?1:bob,headDx=sleep?-1:eat?1:0;
  if(!sleep){
    const raised=i=>walk&&(o.frame===0?(i===1||i===2):(i===0||i===3));
    const legs=[[3,PAL.p],[9,PAL.p],[6,PAL.s],[12,PAL.s]];
    [2,3,0,1].forEach(i=>{const x=legs[i][0];
      const rows=[[11,x,x+1],[12,x,x+1],[13,x,x+1]];if(!raised(i))rows.push([14,x,x+1]);
      shape(c,rows,legs[i][1],ox,oy)});
  }
  shape(c,[[4,0,1],[5,0,0],[6,0,1]],PAL.p,ox,oy+bodyDy+(o.tail?1:0));
  shape(c,[[4,4,12],[5,3,13],[6,2,14],[7,2,14],[8,2,14],[9,2,14],[10,2,14],[11,3,13]],PAL.p,ox,oy+bodyDy);
  R(c,ox+5,oy+bodyDy+5,3,1,PAL.h);
  const hx=ox+headDx,hy=oy+headDy,hp=(x,y,col)=>R(c,hx+x,hy+y,1,1,col);
  shape(c,[[6,20,21],[7,20,21],[8,20,21]],PAL.n,hx,hy);
  shape(c,[[3,14,18],[4,13,19],[5,13,19],[6,13,19],[7,13,19],[8,13,19],[9,14,18]],PAL.p,hx,hy);
  shape(c,[[1,15,16],[2,14,17]],PAL.p,hx,hy);R(c,hx+14,hy+3,5,1,PAL.p);hp(16,2,PAL.s);
  R(c,hx+14,hy+4,2,1,PAL.h);
  hp(21,6,PAL.k);hp(21,8,PAL.k);
  if(o.happy){hp(16,6,PAL.k);hp(17,5,PAL.k);hp(18,6,PAL.k)}
  else if(o.blink||sleep||eat){hp(16,6,PAL.k);hp(17,6,PAL.k)}
  else{R(c,hx+16,hy+5,2,2,PAL.k);hp(16,5,PAL.w)}
  if(sad){hp(16,4,PAL.k);hp(17,3,PAL.k);hp(18,7,'#7EC8F0');hp(18,8,'#7EC8F0')}
  else{hp(17,8,PAL.s);hp(18,8,PAL.s)}
  R(c,ox+11,oy+bodyDy+9,2,1,PAL.g);R(c,ox+11,oy+bodyDy+10,2,1,PAL.G);
}
function drawFace(c){
  const o=0;
  shape(c,[[1,2,4],[2,2,5]],PAL.p,o,o);shape(c,[[1,11,13],[2,10,13]],PAL.p,o,o);
  shape(c,[[3,3,12],[4,2,13],[5,2,13],[6,2,13],[7,2,13],[8,2,13],[9,2,13],[10,3,12],[11,4,11],[12,5,10]],PAL.p,o,o);
  R(c,3,2,3,1,PAL.p);R(c,10,2,3,1,PAL.p);
  shape(c,[[8,5,10],[9,5,10],[10,5,10],[11,6,9]],PAL.n,o,o);
  R(c,6,9,1,1,PAL.k);R(c,9,9,1,1,PAL.k);
  R(c,4,5,2,2,PAL.k);R(c,10,5,2,2,PAL.k);R(c,4,5,1,1,PAL.w);R(c,10,5,1,1,PAL.w);
  R(c,3,8,1,1,PAL.s);R(c,12,8,1,1,PAL.s);
}
const HEART=[[0,1,0,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]];
function heart(c,x,y,col){c.fillStyle=col;HEART.forEach((r,j)=>r.forEach((v,i)=>{if(v)c.fillRect(x+i,y+j,1,1)}))}

/* ====== 6 PHÒNG & MẶT CẮT NGÔI NHÀ ====== */
const HR={
  sanh:{n:'Sảnh',sub:'Cả nhà',col:1,row:1,wall:'#FFF6E5'},
  bep:{n:'Bếp',sub:'Ăn uống',col:0,row:1,wall:'#FFEBD9'},
  khach:{n:'Khách',sub:'Mua sắm & Điện tử',col:2,row:1,wall:'#E4F4DC'},
  lamviec:{n:'Làm việc',sub:'Đi lại & Học tập',col:0,row:0,wall:'#E3F2FD'},
  anh:{n:'Phòng ảnh',sub:'Nhật ký ảnh',col:1,row:0,wall:'#F2E7FA'},
  ngu:{n:'Phòng ngủ',sub:'Cá nhân & Gia đình',col:2,row:0,wall:'#FCE4EC'}
};
const ROOM_ORDER=['sanh','bep','khach','ngu','anh','lamviec'];
Object.values(HR).forEach(r=>{r.x=8+r.col*54;r.y=r.row?60:16;r.w=52;r.h=40;r.cx=r.x+26});
const FLOOR_Y=[54,98];
const STAIR={x0:76,y0:98,x1:108,y1:54};
const ob=(c,x,y,w,h,col)=>{R(c,x,y,w,h,'#2B2118');R(c,x+1,y+1,w-2,h-2,col)};

/* Vẽ ảnh pixel 24x24 */
const K={
  pho:(c,x,y)=>{R(c,x,y,24,24,'#D8CFBE');R(c,x,y,24,7,'#EADFC6');E(c,x+12,y+14,10,8,'#FFFFFF');E(c,x+12,y+14,8,6,'#D9A45B');
    [[7,12],[10,15],[14,12],[16,16],[9,17]].forEach(([a,b])=>R(c,x+a,y+b,3,1,'#F3E3B0'));
    [[8,13],[13,16],[15,13]].forEach(([a,b])=>R(c,x+a,y+b,3,2,'#8A4B2D'));R(c,x+11,y+11,3,1,'#5EA04C');R(c,x+17,y+9,6,1,'#E0452B')},
  coffee:(c,x,y)=>{R(c,x,y,24,24,'#A9B5A2');R(c,x,y+16,24,8,'#7C7F78');R(c,x+8,y+5,9,17,'#F4EBDD');R(c,x+9,y+10,7,11,'#6B3F26');
    R(c,x+9,y+10,7,3,'#E7C9A0');R(c,x+10,y+7,2,2,'#fff');R(c,x+13,y+8,2,2,'#fff');R(c,x+14,y+2,1,9,'#E0452B');R(c,x+7,y+4,11,1,'#CFC6B6')},
  lau:(c,x,y)=>{R(c,x,y,24,24,'#7A5238');R(c,x,y,24,4,'#9B6B47');E(c,x+12,y+14,11,7,'#B8B2A5');E(c,x+12,y+13,9,5,'#C0502B');
    E(c,x+8,y+13,2,2,'#5EA04C');E(c,x+14,y+12,2,2,'#78B65C');R(c,x+11,y+15,3,1,'#F3E3B0');R(c,x+3,y+4,14,1,'#E8D6A8');R(c,x+5,y+6,14,1,'#E8D6A8')},
  grab:(c,x,y)=>{R(c,x,y,24,24,'#8B5BB0');E(c,x+7,y+16,4,4,'#fff');E(c,x+7,y+16,2,2,'#8B5BB0');E(c,x+17,y+16,4,4,'#fff');
    E(c,x+17,y+16,2,2,'#8B5BB0');R(c,x+7,y+11,11,3,'#fff');R(c,x+14,y+7,2,5,'#fff');R(c,x+14,y+6,5,1,'#fff')},
  veg:(c,x,y)=>{R(c,x,y,24,24,'#D8C9A3');R(c,x+3,y+9,18,13,'#B8935A');R(c,x+3,y+9,18,2,'#D0AA6E');E(c,x+8,y+8,5,4,'#5EA04C');
    E(c,x+15,y+7,4,4,'#78B65C');R(c,x+5,y+11,2,5,'#E8782B');E(c,x+8,y+18,2,3,'#F4E8D0');E(c,x+12,y+19,2,3,'#F4E8D0');R(c,x+15,y+16,5,2,'#F4C93B')},
  banhmi:(c,x,y)=>{R(c,x,y,24,24,'#BFC9A8');R(c,x,y+17,24,7,'#9AA582');E(c,x+12,y+13,10,5,'#D9A55B');E(c,x+12,y+12,9,3,'#E8B96E');
    R(c,x+5,y+12,14,2,'#6DB85A');R(c,x+6,y+14,12,1,'#B05A3A');R(c,x+8,y+11,2,1,'#F28C28');R(c,x+14,y+11,2,1,'#F28C28')},
  shirt:(c,x,y)=>{R(c,x,y,24,24,'#9EC8E8');R(c,x+7,y+7,10,14,'#FFFFFF');R(c,x+3,y+7,4,5,'#FFFFFF');R(c,x+17,y+7,4,5,'#FFFFFF');
    R(c,x+10,y+5,4,2,'#9EC8E8');R(c,x+7,y+13,10,2,'#E0452B')},
  gift:(c,x,y)=>{R(c,x,y,24,24,'#F9C9D4');R(c,x+5,y+11,14,11,'#E0452B');R(c,x+4,y+9,16,3,'#F27A63');R(c,x+11,y+9,2,13,'#F4B93B');
    E(c,x+9,y+7,3,2,'#F4B93B');E(c,x+15,y+7,3,2,'#F4B93B')},
  head:(c,x,y)=>{R(c,x,y,24,24,'#7FB5A6');E(c,x+12,y+13,8,8,'#2B2118');E(c,x+12,y+13,6,6,'#7FB5A6');R(c,x+3,y+15,18,9,'#7FB5A6');
    R(c,x+3,y+12,4,8,'#F9B8C4');R(c,x+17,y+12,4,8,'#F9B8C4');R(c,x+3,y+12,4,1,'#2B2118');R(c,x+17,y+12,4,1,'#2B2118')},
  fuel:(c,x,y)=>{R(c,x,y,24,24,'#F6C27A');R(c,x+6,y+4,10,17,'#E0452B');R(c,x+8,y+6,6,5,'#BFE3E8');R(c,x+16,y+8,3,1,'#2B2118');
    R(c,x+18,y+8,1,9,'#2B2118');R(c,x+4,y+21,14,2,'#4B2B21')},
  coin:(c,x,y)=>{R(c,x,y,24,24,'#F9C9D4');E(c,x+12,y+12,8,8,'#B97A14');E(c,x+12,y+12,7,7,'#F4B93B');R(c,x+11,y+8,2,8,'#B97A14');
    R(c,x+9,y+8,6,1,'#B97A14');R(c,x+9,y+15,6,1,'#B97A14')}
};
function photo(c,k,x,y){(K[k]||K.pho)(c,x||0,y||0)}

/* ====== THUẬT TOÁN DỰNG HÌNH OBLIQUE DIORAMA 2.5D (PIXEL ART 3 MẶT + BÓNG + ÁNH SÁNG — QĐ 340) ====== */
const shadow25=(c,x,y,w,h,a=.18)=>R(c,x,y,w,h,'rgba(43,33,24,'+a+')');
function glow25(c,cx,cy,rx,ry,col){
  c.fillStyle=col;
  for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if(x*x/(rx*rx)+y*y/(ry*ry)<=1)c.fillRect(cx+x,cy+y,1,1);
}
function box25(c,x,y,w,h,d,topCol,frontCol,sideCol,outCol='#2B2118'){
  if(d<=0){R(c,x,y,w,h,outCol);R(c,x+1,y+1,Math.max(1,w-2),Math.max(1,h-2),frontCol);return}
  for(let k=1;k<=d;k++){
    R(c,x+k,y-k,w,1,topCol);
    R(c,x+w+k-1,y-k,1,h,sideCol);
  }
  R(c,x,y,w,h,frontCol);
  if(outCol){
    R(c,x,y,1,h,outCol);
    R(c,x,y+h-1,w,1,outCol);
    R(c,x+d,y-d,w+1,1,outCol);
    R(c,x+w+d,y-d,1,h,outCol);
    for(let k=0;k<=d;k++){
      R(c,x+k,y-k,1,1,outCol);
      R(c,x+w+k,y+h-1-k,1,1,outCol);
    }
    R(c,x+1,y,w-1,1,'rgba(43,33,24,0.32)');
    R(c,x+w-1,y+1,1,Math.max(1,h-2),'rgba(43,33,24,0.32)');
  }
}
function roomDoors(id){
  const col=HR[id]?HR[id].col:1;
  return {left:col===1||col===2,right:col===0||col===1};
}
function roomShellTopDown(c,id,wallCol,t){
  const W=176,H=96,wt=32,inset=6,doors=roomDoors(id);
  // Tường hậu trên cao (y=0..32) + phào chỉ tinh tế & gờ chân tường
  R(c,inset,0,W-inset*2,wt,wallCol);
  for(let x=inset+8;x<W-inset;x+=14)R(c,x,0,1,wt,'rgba(255,255,255,0.20)');
  R(c,inset,20,W-inset*2,12,'rgba(43,33,24,0.045)');
  R(c,inset,20,W-inset*2,1,'rgba(255,255,255,0.35)');
  R(c,inset,wt,W-inset*2,3,'#8A5A34');R(c,inset,wt,W-inset*2,1,'#B07A48');
  R(c,inset,wt+3,W-inset*2,2,'rgba(43,33,24,0.14)');
  // Mặt sàn tinh tế phân tách theo tính chất từng phòng (y=35..92)
  const fy=wt+3;
  const pal={
    bep:['#EAE0C8','#D9CCB0'],
    ngu:['#BD8E61','#AA7B4E'],
    anh:['#DFC49B','#CEB184']
  }[id]||['#CCA070','#B98B5A'];
  R(c,inset,fy,W-inset*2,H-fy-4,pal[0]);
  if(id==='bep'){
    for(let y=fy,r=0;y<H-4;y+=8,r++){
      for(let x=inset,cl=0;x<W-inset;x+=8,cl++){
        if((r+cl)%2===1)R(c,x,y,Math.min(8,W-inset-x),Math.min(8,H-4-y),pal[1]);
      }
      R(c,inset,y,W-inset*2,1,'rgba(43,33,24,0.06)');
    }
  } else {
    for(let y=fy+6;y<H-4;y+=7)R(c,inset,y,W-inset*2,1,pal[1]);
    for(let y=fy,row=0;y<H-4;y+=7,row++){
      const off=(row%2)?14:0;
      for(let x=inset+off;x<W-inset;x+=28)R(c,x,y,1,Math.min(7,H-4-y),pal[1]);
    }
  }
  // Tường bao cắt lớp 2.5D hai bên & kín cạnh dưới
  R(c,0,0,inset,H,'#5E3A20');R(c,1,1,inset-2,H-2,'#8A5A34');
  R(c,W-inset,0,inset,H,'#5E3A20');R(c,W-inset+1,1,inset-2,H-2,'#8A5A34');
  R(c,0,H-4,W,4,'#5E3A20');R(c,1,H-3,W-2,2,'#8A5A34');
  R(c,inset,H-6,W-inset*2,2,'rgba(43,33,24,0.12)');
  // Cửa ra bên hông chuẩn kiến trúc (Trái chỉ mở Phải · Giữa mở 2 bên · Phải chỉ mở Trái)
  const dy=52,dh=26,bob=(Math.floor(t*2.6)%2)?0:1;
  if(doors.left){
    R(c,0,dy,inset+2,dh,'#EFE4CC');
    R(c,inset,dy+2,11,dh-4,'rgba(255,250,224,0.22)');
    box25(c,0,dy-4,7,4,1,'#D9A878','#8A5A34','#5E3A20');
    box25(c,0,dy+dh,7,4,1,'#D9A878','#8A5A34','#5E3A20');
    R(c,inset,dy+4,7,dh-8,'#C93A25');R(c,inset+1,dy+6,5,dh-12,'#F4D58A');
    R(c,4-bob,dy+11,1,4,'#2B2118');R(c,3-bob,dy+12,1,2,'#2B2118');R(c,2-bob,dy+12,1,2,'#FFFBF1');
  }
  if(doors.right){
    R(c,W-inset-2,dy,inset+2,dh,'#EFE4CC');
    R(c,W-inset-11,dy+2,11,dh-4,'rgba(255,250,224,0.22)');
    box25(c,W-7,dy-4,7,4,1,'#D9A878','#8A5A34','#5E3A20');
    box25(c,W-7,dy+dh,7,4,1,'#D9A878','#8A5A34','#5E3A20');
    R(c,W-inset-7,dy+4,7,dh-8,'#C93A25');R(c,W-inset-6,dy+6,5,dh-12,'#F4D58A');
    R(c,W-5+bob,dy+11,1,4,'#2B2118');R(c,W-4+bob,dy+12,1,2,'#2B2118');R(c,W-3+bob,dy+12,1,2,'#FFFBF1');
  }
}

function mini(c,id,r){
  const x=r.x,y=r.y,fl=r.y+r.h-4;
  // Tường hông trái & bóng trần 2.5D cho từng phòng thu nhỏ; mọi đồ đạc neo chuẩn đường sàn fl
  R(c,x,y,4,r.h-5,'rgba(43,33,24,0.10)');
  R(c,x,y,r.w,2,'rgba(43,33,24,0.08)');
  R(c,x,fl-1,r.w,1,'rgba(43,33,24,0.22)');
  if(id==='sanh'){
    shadow25(c,x+3,fl-1,13,2,.2);
    box25(c,x+4,fl-22,10,22,2,'#B07A48','#8A5A34','#5E3A20');
    R(c,x+11,fl-11,2,2,'#F4B93B');
    shadow25(c,x+17,fl-1,20,2,.18);
    R(c,x+18,fl-2,18,3,'#C93A25');R(c,x+20,fl-1,14,1,'#F4B93B');
    shadow25(c,x+37,fl-1,12,2,.22);
    box25(c,x+38,fl-8,10,8,2,'#D9A878','#A8754A','#6B4426');
  } else if(id==='bep'){
    shadow25(c,x+3,fl-1,13,2,.22);
    box25(c,x+4,fl-23,11,23,2,'#F2F6FA','#DDE6EE','#B8C7D6');
    R(c,x+5,fl-12,9,1,'#4B2B21');R(c,x+12,fl-18,1,4,'#6B7280');
    shadow25(c,x+21,fl-1,24,2,.22);
    box25(c,x+22,fl-9,22,9,2,'#F2E6CE','#A8754A','#6B4426');
    box25(c,x+29,fl-14,9,5,2,'#D1D5DB','#8B8B93','#52525B');
  } else if(id==='khach'){
    shadow25(c,x+4,fl-1,9,2,.2);
    box25(c,x+5,fl-7,7,7,2,'#D97B48','#B5603A','#7C3F23');
    E(c,x+8,fl-11,5,4,C.leaf1);E(c,x+10,fl-13,3,3,C.leafLight);
    shadow25(c,x+16,fl-1,27,2,.22);
    box25(c,x+17,fl-11,24,11,3,'#F7B1C2','#E86F8B','#C44A68');
    R(c,x+20,fl-10,5,4,'#F4B93B');R(c,x+33,fl-10,5,4,'#8FC1E3');
    box25(c,x+24,fl-3,10,3,2,'#E0B484','#B07A48','#6B4426');
  } else if(id==='lamviec'){
    box25(c,x+5,y+6,10,11,1,'#FFFDF7','#F7EFDA','#D6C7A3');
    shadow25(c,x+15,fl-1,30,2,.22);
    R(c,x+18,fl-5,2,5,'#5E3A20');R(c,x+38,fl-5,2,5,'#5E3A20');
    box25(c,x+16,fl-9,26,4,3,'#D9A878','#B07A48','#6B4426');
    box25(c,x+23,fl-16,12,7,2,'#4B3B2E','#2B2118','#1A130E');
    R(c,x+24,fl-15,10,5,'#7FD4E0');
  } else if(id==='anh'){
    [['#F4B93B'],['#F08DA4'],['#6DA9D9']].forEach((a,i)=>{
      box25(c,x+5+i*8,y+6,6,7,1,'#FFFBF1',a[0],'#8A5A34');
    });
    shadow25(c,x+6,fl-1,19,2,.2);
    box25(c,x+7,fl-9,17,9,2,'#D9A878','#8A5A34','#5E3A20');
    shadow25(c,x+30,fl-1,15,2,.22);
    box25(c,x+31,fl-21,13,21,2,'#F27A63','#E0452B','#A82D19');
    R(c,x+33,fl-17,8,14,'#6DA9D9');
  } else if(id==='ngu'){
    box25(c,x+36,y+6,10,9,1,'#E8F4FA','#CFE8F2','#9FC5D6');
    shadow25(c,x+4,fl-1,27,2,.22);
    box25(c,x+5,fl-8,24,8,3,'#8FC1E3','#6DA9D9','#4A7FA8');
    R(c,x+7,fl-11,7,4,'#F9B8C4');
    shadow25(c,x+35,fl-1,12,2,.22);
    box25(c,x+36,fl-9,10,9,2,'#FFFDF7','#E8D8B8','#B59F76');
    glow25(c,x+41,fl-12,6,4,'rgba(244,185,59,0.28)');
    box25(c,x+38,fl-14,5,5,1,'#FFE082','#F4B93B','#B97A14');
  }
}

function drawMap(c,t,sel){
  const rd=mulberry32(5);
  R(c,0,0,176,108,'#CFE8D8');
  for(let i=0;i<14;i++)R(c,(rd()*176)|0,(rd()*10)|0,8,1,'#E6F5EC');
  // Sân vườn nền cỏ 2.5D & lối lát đá
  R(c,0,101,176,7,'#86B866');
  for(let i=0;i<32;i++)R(c,(rd()*176)|0,102+((rd()*5)|0),2,1,'#74A659');
  R(c,74,101,20,7,'#E4D6B0');R(c,74,101,20,1,'#CBB98A');
  // Mái ngói 2.5D có chiều sâu phải & ống khói nhả khói
  box25(c,18,0,7,4,2,C.roofLight,C.roof,C.roofDark,'#4B2B21');
  const smY=Math.round((t*5)%6);
  R(c,21,Math.max(0,0),2,1,'rgba(255,255,255,0.6)');
  if(smY<4)R(c,23+Math.round(Math.sin(t*2)),1,2,1,'rgba(255,255,255,0.45)');
  box25(c,3,4,167,11,3,C.roofLight,C.roof,C.roofDark,'#4B2B21');
  for(let y=6;y<14;y+=3){R(c,4,y,165,1,C.roofDark);for(let x=(y%2?4:7);x<169;x+=6)R(c,x,y+1,1,2,C.roofDark)}
  // Khung nhà 2.5D hông phải nổi khối
  R(c,170,15,4,87,'#8A5A34');R(c,170,15,1,87,'#5E3A20');
  R(c,6,15,164,87,'#4B2B21');
  Object.entries(HR).forEach(([id,r])=>{
    R(c,r.x,r.y,r.w,r.h,r.wall);
    R(c,r.x,r.y+r.h-5,r.w,5,'#C99A6B');
    R(c,r.x,r.y+r.h-5,r.w,1,'#A87650');
    mini(c,id,r);
  });
  // Dầm gỗ tầng 2 & cầu thang 2.5D
  R(c,6,55,164,5,'#8A5A34');R(c,8,55,160,1,'#D9A878');
  for(let i=0;i<11;i++){
    const x=76+i*3,h=4*(i+1);
    R(c,x,98-h,3,h,'#A87650');R(c,x,98-h,3,1,'#E6C090');R(c,x+2,99-h,1,Math.max(1,h-1),'#6B4426');
  }
  // Viền chọn phòng phát sáng 2.5D
  const s=HR[sel],g=(Math.floor(t*2)%2)?'#F4B93B':'#FFFBF1';
  R(c,s.x-2,s.y-2,s.w+4,2,g);R(c,s.x-2,s.y+s.h,s.w+4,2,g);R(c,s.x-2,s.y-2,2,s.h+4,g);R(c,s.x+s.w,s.y-2,2,s.h+4,g);
}

const FURN={
  sanh:(c,t)=>{
    // Giữa nhà (mở cửa Trái & Phải): hành lang thoáng 2 bên, cây xanh góc sau, ghế đôn gỗ, tủ giày & thảm sảnh trung tâm
    shadow25(c,12,46,16,4,0.22);
    box25(c,14,36,12,11,3,'#D97B48','#B5603A','#7C3F23');
    E(c,20,31,7,5,C.leaf1);E(c,18,29,4,3,C.leafLight);
    shadow25(c,52,54,72,22,0.16);
    R(c,52,54,72,21,'#C93A25');R(c,55,57,66,15,'#F4D58A');R(c,59,61,58,7,'#E0452B');
    shadow25(c,114,47,38,5,0.24);
    box25(c,114,35,34,14,4,'#D9A878','#A8754A','#6B4426');
    R(c,117,38,28,4,'#6B4426');R(c,117,44,28,4,'#6B4426');
    R(c,120,39,7,2,'#F9B8C4');R(c,133,39,8,2,'#6DA9D9');R(c,126,45,9,2,'#F4B93B');
    shadow25(c,32,45,20,4,0.22);
    box25(c,34,37,16,9,3,'#E0B484','#B07A48','#6B4426');
    shadow25(c,124,78,22,5,0.20);
    box25(c,126,70,18,10,3,'#F7B1C2','#E86F8B','#C44A68');
  },
  bep:(c,t)=>{
    // Sát Trái (cửa Phải y=52..78): tủ lạnh + bàn bếp lùi khỏi cửa phải, bàn ăn ấm cúng tiền cảnh
    shadow25(c,10,52,24,6,0.24);
    box25(c,10,20,22,34,4,'#F8FAFC','#DDE6EE','#B8C7D6');
    R(c,11,36,20,1,'#2B2118');R(c,28,25,2,8,'#6B7280');R(c,28,39,2,8,'#6B7280');
    R(c,14,24,4,4,'#E0452B');R(c,19,29,4,4,'#F4B93B');
    shadow25(c,92,48,58,6,0.24);
    box25(c,94,35,52,15,4,'#F2EAD8','#A8754A','#6B4426');
    R(c,119,38,1,11,'#6B4426');R(c,113,41,3,4,'#D9A878');R(c,124,41,3,4,'#D9A878');
    R(c,101,32,14,3,'#2B2118');R(c,104,33,8,1,'#E0452B');
    box25(c,102,24,12,8,3,'#D1D5DB','#8B8B93','#52525B');
    for(let i=0;i<3;i++){const yy=21-((t*6+i*4)%10);R(c,106+i*4,Math.round(yy),1,3,'rgba(255,255,255,.78)')}
    box25(c,130,29,10,6,2,'#E7C9A0','#6B3F26','#4B2B21');
    // Bàn ăn & 2 ghế đẩu trên sàn giữa bếp
    shadow25(c,46,69,42,6,0.22);
    box25(c,38,65,8,7,2,'#D9A878','#A8754A','#6B4426');
    box25(c,90,65,8,7,2,'#D9A878','#A8754A','#6B4426');
    box25(c,50,58,36,12,4,'#E0B484','#B07A48','#6B4426');
    E(c,62,60,5,3,'#FFFFFF');E(c,62,60,4,2,'#D9A45B');
    E(c,76,60,4,2,'#FFFFFF');R(c,74,57,1,3,'#E0452B');
  },
  lamviec:(c,t)=>{
    // Sát Trái (cửa Phải y=52..78): góc đọc sách góc dưới-trái, bàn làm việc + PC đặt giữa-phải lùi khỏi lối cửa
    shadow25(c,12,48,22,5,0.22);
    box25(c,14,36,18,13,4,'#F2EAD8','#C99A6B','#8A5A34');
    E(c,23,33,6,5,'#E0452B');R(c,18,33,10,2,'#BFE3E8');
    shadow25(c,12,77,26,5,0.20);
    box25(c,14,65,20,13,4,'#F7B1C2','#E86F8B','#C44A68');
    shadow25(c,78,51,68,5,0.24);
    box25(c,80,38,62,15,4,'#E0B484','#B07A48','#6B4426');
    glow25(c,112,29,16,10,'rgba(127,212,224,0.20)');
    box25(c,99,22,24,13,3,'#4B3B2E','#2B2118','#1A130E');
    R(c,101,24,20,9,'#7FD4E0');R(c,104,26,10,2,'#FFFFFF');
    box25(c,129,24,10,12,3,'#9CA3AF','#4B5563','#374151');
    box25(c,92,35,16,2,2,'#F3F4F6','#D1D5DB','#9CA3AF');
    box25(c,120,32,6,5,2,'#FFFFFF','#F3F4F6','#D1D5DB');
    shadow25(c,100,66,22,5,0.22);
    box25(c,103,57,16,10,4,'#6B7280','#374151','#1F2937');
  },
  khach:(c,t)=>{
    // Sát Phải (cửa Trái y=52..78): chừa hẳn lối cửa trái, sofa & bàn trà hướng tâm sang phải + đèn đứng góc phải
    shadow25(c,28,48,16,4,0.20);
    box25(c,30,38,12,11,3,'#D97B48','#B5603A','#7C3F23');
    E(c,36,32,7,6,C.leaf1);E(c,34,30,4,3,C.leafLight);R(c,37,28,2,2,'#F59BB0');
    shadow25(c,62,51,72,6,0.24);
    box25(c,64,36,64,17,5,'#F7B1C2','#E86F8B','#C44A68');
    box25(c,60,40,10,13,5,'#F9C8D4','#F08DA4','#C44A68');
    box25(c,122,40,10,13,5,'#F9C8D4','#F08DA4','#C44A68');
    box25(c,76,39,11,7,2,'#FFE082','#F4B93B','#B97A14');
    box25(c,106,39,11,7,2,'#BFE3E8','#8FC1E3','#5B8DB3');
    shadow25(c,74,64,46,20,0.14);
    R(c,74,64,46,19,'#FFE3E8');R(c,77,67,40,13,'#F9B8C4');
    shadow25(c,80,72,34,5,0.22);
    box25(c,82,63,28,9,4,'#E0B484','#B07A48','#6B4426');
    R(c,88,59,5,4,'#6B3F26');R(c,100,59,7,4,'#E0452B');
    shadow25(c,146,52,14,4,0.22);
    R(c,152,31,2,22,'#4B2B21');
    glow25(c,153,26,14,12,'rgba(244,185,59,0.24)');
    box25(c,146,21,14,8,2,'#FFFDF7','#F4B93B','#D9931E');
  },
  ngu:(c,t)=>{
    // Sát Phải (cửa Trái y=52..78): giường gỗ đẩy từ x=28, thảm ngủ ấm áp, tủ kéo + heo vàng bên phải
    shadow25(c,26,64,62,6,0.24);
    box25(c,28,38,8,27,4,'#B07A48','#8A5A34','#5E3A20');
    box25(c,34,44,50,21,6,'#FFFDF7','#8A5A34','#5E3A20');
    box25(c,36,42,14,7,5,'#FFD6DF','#F9B8C4','#EE90A6');
    box25(c,49,42,33,14,5,'#B5DBF2','#8FC1E3','#6DA9D9');
    shadow25(c,92,51,20,5,0.22);
    box25(c,92,40,18,13,4,'#D9A878','#A8754A','#6B4426');
    glow25(c,101,34,10,8,'rgba(244,185,59,0.28)');
    box25(c,96,33,10,7,2,'#FFFDF7','#F4B93B','#B97A14');
    shadow25(c,124,51,36,6,0.24);
    box25(c,126,38,32,15,5,'#D9A878','#8A5A34','#5E3A20');
    R(c,129,42,26,4,'#B07A48');R(c,129,48,26,4,'#B07A48');
    box25(c,136,29,12,8,3,'#FFE082','#F4B93B','#B97A14');
    R(c,140,29,4,1,'#2B2118');
    shadow25(c,92,70,48,14,0.15);
    R(c,92,70,48,13,'#8FC1E3');R(c,95,73,42,7,'#CFE8F2');
  },
  anh:(c,t,v)=>{
    // Giữa tầng 2 (cửa Trái & Phải y=52..78): tủ album lùi từ x=24, thảm hồng giữa phòng, Photobooth lùi khỏi cửa phải
    shadow25(c,22,49,54,5,0.24);
    box25(c,24,36,50,15,4,'#D9A878','#8A5A34','#5E3A20');
    ['#E0452B','#F4B93B','#6DA9D9','#5E9A57'].forEach((col,i)=>{
      R(c,27+i*5,39,4,10,col);
      R(c,51+i*5,39,4,10,col);
    });
    shadow25(c,62,62,44,16,0.16);
    R(c,62,62,44,15,'#F0A8BA');R(c,65,65,38,9,'#FFE3E8');
    for(let k=1;k<=4;k++){
      R(c,116+k,18-k,40,1,'#F27A63');
      R(c,156+k-1,18-k,1,48,'#A82D19');
    }
    shadow25(c,112,64,46,6,0.24);
    c.save();c.translate(-14,0);
    booth(c,t);
    c.restore();
  }
};

/* ---------- photobooth trong phòng ảnh (port 1:1 từ prototype) ---------- */
function booth(c,t){
  ob(c,130,18,40,48,'#E0452B');
  R(c,132,20,36,2,'#F27A63');
  ob(c,134,8,32,11,'#FFFBF1');
  E(c,146,14,3,3,'#2B2118');
  E(c,146,14,1,1,'#7FD4E0');
  R(c,141,10,4,2,'#2B2118');
  R(c,157,11,6,4,(Math.floor(t*2)%2)?'#F4B93B':'#B97A14');
  R(c,136,26,28,36,'#2B1A10');
  if(bs.closed){
    for(let x=136;x<164;x+=5){
      R(c,x,26,5,30,'#6DA9D9');
      R(c,x,26,1,30,'#4F8FC0');
    }
    if(bs.pigIn){
      R(c,144,56,4,5,'#F9B8C4');
      R(c,152,56,4,5,'#F9B8C4');
      R(c,144,60,4,1,'#EE90A6');
      R(c,152,60,4,1,'#EE90A6');
    }
  }else{
    R(c,137,27,26,34,'#FFF4DC');
    R(c,146,48,8,3,'#8A5A34');
    R(c,147,51,2,10,'#6B4426');
    R(c,151,51,2,10,'#6B4426');
    R(c,136,26,6,36,'#6DA9D9');
    R(c,158,26,6,36,'#6DA9D9');
    R(c,140,26,1,36,'#4F8FC0');
    R(c,160,26,1,36,'#4F8FC0');
  }
  if(bs.flash>0){
    R(c,136,26,28,36,'rgba(255,255,255,'+Math.min(1,bs.flash).toFixed(2)+')');
  }
  R(c,166,40,3,6,'#F4B93B');
  R(c,128,66,44,2,'#8A5A34');
}
function frame(c,x,y,k){R(c,x,y,28,28,'#4B2B21');R(c,x+1,y+1,26,26,'#F2DFA8');photo(c,k,x+2,y+2)}
function board(c,x,y,w,h,mn){
  ob(c,x,y,w,h,'#8A5A34');R(c,x+2,y+2,w-4,h-4,'#2F4A3A');
  const n=Math.max(1,mn.length),bw=Math.floor((w-8)/n);
  mn.forEach((m,i)=>{const bh=Math.max(1,Math.round(m.v*(h-10)));R(c,x+4+i*bw,y+h-4-bh,Math.max(1,bw-1),bh,m.over?'#FF8A6B':'#FFFBF1')});
  R(c,x+3,y+h-4,w-6,1,'#9DB8A5');
}
function drawRoom(c,id,t,v){
  const r=HR[id];
  roomShellTopDown(c,id,r.wall,t);
  if(id==='anh'){
    for(let i=0;i<3;i++)frame(c,14+i*30,3,v.frames[i%v.frames.length]);
  } else if(id==='ngu'){
    // Cửa sổ ánh trăng + tia sáng chiếu xiên xuống sàn
    box25(c,124,4,34,24,1,'#E8F4FA','#CFE8F2','#9FC5D6');
    R(c,140,4,2,24,'#2B2118');R(c,124,15,34,2,'#2B2118');E(c,133,10,4,3,'#FFF4B0');
    glow25(c,138,44,24,10,'rgba(255,244,176,0.18)');
    board(c,62,4,46,24,v.mini);frame(c,24,3,v.frames[0]);
  } else if(id==='lamviec'){
    // Bảng ghim lộ trình + bảng chi tiêu treo tường hậu
    box25(c,12,4,24,22,1,'#FFFDF7','#F7EFDA','#D6C7A3');
    R(c,16,20,6,1,'#E0452B');R(c,21,14,1,7,'#E0452B');R(c,21,14,7,1,'#E0452B');R(c,27,9,1,6,'#E0452B');
    board(c,62,4,46,24,v.mini);frame(c,118,3,v.frames[0]);
  } else {
    board(c,62,4,46,24,v.mini);frame(c,26,3,v.frames[0]);frame(c,118,3,v.frames[1%v.frames.length]);
  }
  FURN[id](c,t,v);
}

/* DỮ LIỆU TÀI CHÍNH ĐẦY ĐỦ 9 CHI + 6 THU THEO 6 PHÒNG (QĐ 345) */
const CATS={
  an:{n:'Ăn uống',room:'bep',c:'#F4B93B'},
  mua:{n:'Mua sắm',room:'khach',c:'#F08DA4'},
  di:{n:'Đi lại',room:'lamviec',c:'#6DA9D9'},
  ngu:{n:'Cá nhân',room:'ngu',c:'#7FB5A6'}
};
const TPL={
  an:[['Phở bò',45000,'pho'],['Cà phê sữa',29000,'coffee'],['Bánh mì',25000,'banhmi']],
  di:[['Grab đi làm',38000,'grab'],['Đổ xăng',70000,'fuel']],
  mua:[['Áo thun',199000,'shirt'],['Tai nghe',450000,'head']],
  ngu:[['Quà cho mẹ',350000,'gift'],['Thuốc men',120000,'veg']]
};
const BUDGET={an:1200000,di:500000,mua:600000,ngu:600000};
const fmt=n=>IS_MASKED ? '••••••' : String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');
const fmtK=n=>IS_MASKED ? '••••••' : (n>=1e6?(n/1e6).toFixed(1).replace('.0','')+'M':Math.round(n/1000)+'k');
const money=n=>IS_MASKED ? '••••••' : (fmt(n)+' đ');
const MC={};
function month(m){
  if(MC[m])return MC[m];
  const days = new Date(SELECTED_YEAR || 2026, m, 0).getDate();
  const srcItems = Array.isArray(REAL_ITEMS) ? REAL_ITEMS : [];
  const allMapped = srcItems.map((it, idx) => ({
    id: idx,
    d: Math.max(1, Math.min(days, it.day || 1)),
    cat: (it.cat === 'di' || it.cat === 'mua' || it.cat === 'ngu' || it.cat === 'thu') ? it.cat : 'an',
    rawCat: it.rawCategory || '',
    txType: it.txType === 'INCOME' || it.cat === 'thu' ? 'INCOME' : 'EXPENSE',
    name: it.name || 'Giao dịch',
    kind: it.kind || (it.cat === 'di' ? 'grab' : it.cat === 'mua' ? 'shirt' : it.cat === 'ngu' ? 'gift' : it.cat === 'thu' ? 'coin' : 'pho'),
    amt: Math.max(0, Number(it.amount) || 0),
    photoUrl: it.photoUrl || ''
  }));
  const items = allMapped.filter(i => i.txType === 'EXPENSE');
  const incomeItems = allMapped.filter(i => i.txType === 'INCOME');
  const dayTot=Array(days).fill(0),incomeDayTot=Array(days).fill(0),cat={an:0,di:0,mua:0,ngu:0},wk=[0,0,0,0,0],incWk=[0,0,0,0,0];
  items.forEach(it=>{dayTot[it.d-1]+=it.amt;if(cat[it.cat]!==undefined)cat[it.cat]+=it.amt;wk[Math.min(4,((it.d-1)/7)|0)]+=it.amt});
  incomeItems.forEach(it=>{incomeDayTot[it.d-1]+=it.amt;incWk[Math.min(4,((it.d-1)/7)|0)]+=it.amt});
  const sumItems = dayTot.reduce((a,b)=>a+b,0);
  const sumIncomeItems = incomeDayTot.reduce((a,b)=>a+b,0);
  const total = Math.max(REAL_TOTAL || 0, sumItems);
  if(REAL_CATS) {
    if(typeof REAL_CATS.an === 'number') cat.an = Math.max(cat.an, REAL_CATS.an);
    if(typeof REAL_CATS.di === 'number') cat.di = Math.max(cat.di, REAL_CATS.di);
    if(typeof REAL_CATS.mua === 'number') cat.mua = Math.max(cat.mua, REAL_CATS.mua);
    if(typeof REAL_CATS.ngu === 'number') cat.ngu = Math.max(cat.ngu, REAL_CATS.ngu);
  }
  const income = Math.max(REAL_INCOME || 0, sumIncomeItems);
  return MC[m]={m,days,items,incomeItems,dayTot,incomeDayTot,cat,weeks:wk.slice(0,Math.ceil(days/7)),incomeWeeks:incWk.slice(0,Math.ceil(days/7)),total,income,incomeSum:sumIncomeItems,over:dayTot.filter(v=>v>LIMIT).length};
}
const catWeeks=(M,k)=>{const w=Array(M.weeks.length).fill(0);M.items.forEach(it=>{if(it.cat===k)w[Math.min(w.length-1,((it.d-1)/7)|0)]+=it.amt});return w};
const biggest=(M,k)=>{
  const list = k==='thu' ? M.incomeItems : M.items.filter(i=>!k||i.cat===k);
  return [...list].sort((a,b)=>b.amt-a.amt)[0]||{name:'chưa có',amt:0};
};
const dayLabels=n=>Array.from({length:n},(_,i)=>String(i+1));
const weekLabels=n=>Array.from({length:n},(_,i)=>'T'+(i+1));

/* Biểu đồ SVG Tương Tác (Chạm cột để xem số chi tiết) */
function barsSVG(vals,limit,labels,every,aria,limLabel,selIdx,forceOk){
  const VW=320,VH=90,pt=12,pb=16,pl=6,pr=6,n=vals.length||1;
  const max=Math.max(limit*1.1,...vals,10000)*1.04,bh=VH-pt-pb,bw=(VW-pl-pr)/n,gap=n>12?2:10;
  let s=\`<svg viewBox="0 0 \${VW} \${VH}" role="img" aria-label="\${aria}">\`;
  vals.forEach((v,i)=>{const x=pl+i*bw+gap/2,w=Math.max(3,bw-gap),h=v>0?Math.max(3,v/max*bh):0;
    const isSel = selIdx === i ? ' sel' : '';
    const barCls = forceOk ? 'ok' : (v>limit?'bad':'ok');
    s+=\`<rect class="b \${barCls}\${isSel}" data-bar="\${i}" data-val="\${v}" data-lbl="\${labels[i]||''}" x="\${x.toFixed(1)}" y="\${(pt+bh-h).toFixed(1)}" width="\${w.toFixed(1)}" height="\${h.toFixed(1)}" rx="\${Math.min(4,w/2).toFixed(1)}"/>\`;
    if(i%every===0)s+=\`<text class="ax" x="\${(x+w/2).toFixed(1)}" y="\${VH-3}" text-anchor="middle">\${labels[i]}</text>\`});
  const ly=(pt+bh*(1-limit/max)).toFixed(1);
  return s+\`<line class="lim" x1="\${pl}" x2="\${VW-pr}" y1="\${ly}" y2="\${ly}"/><text class="ax halo" x="\${VW-pr}" y="\${(ly-3)}" text-anchor="end">\${limLabel||'ngưỡng '+fmtK(limit)}</text></svg>\`;
}
function lineSVG(vals,labels,aria,fmtv){
  const VW=320,VH=96,pt=16,pb=16,pl=14,pr=18,n=vals.length;
  const mn=Math.min(...vals)*.8,mx=Math.max(...vals)*1.02;
  const X=i=>pl+i*(VW-pl-pr)/Math.max(1,n-1),Y=v=>pt+(VH-pt-pb)*(1-(v-mn)/(mx-mn||1));
  const pts=vals.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
  let s=\`<svg viewBox="0 0 \${VW} \${VH}" role="img" aria-label="\${aria}"><polygon class="area" points="\${pl},\${VH-pb} \${pts} \${X(n-1).toFixed(1)},\${VH-pb}"/><polyline class="ln" points="\${pts}"/>\`;
  vals.forEach((v,i)=>{const last=i===n-1;
    if(n<=8||last)s+=\`<circle class="dot\${last?' end':''}" cx="\${X(i).toFixed(1)}" cy="\${Y(v).toFixed(1)}" r="\${last?4.5:3}"/>\`;
    if(labels[i])s+=\`<text class="ax" x="\${X(i).toFixed(1)}" y="\${VH-3}" text-anchor="middle">\${labels[i]}</text>\`});
  return s+\`<text class="ax halo" x="\${X(n-1).toFixed(1)}" y="\${(Y(vals[n-1])-8).toFixed(1)}" text-anchor="end">\${fmtv(vals[n-1])}</text></svg>\`;
}
function stackHTML(M){
  const tot = M.total > 0 ? M.total : 1;
  const segs=Object.keys(CATS).map(k=>\`<i style="flex:\${Math.max(M.cat[k]||0,1)};background:\${CATS[k].c}"></i>\`).join('');
  const leg=Object.keys(CATS).map(k=>\`<button type="button" class="leg-btn" data-jump="\${CATS[k].room}"><i style="background:\${CATS[k].c}"></i><span>\${CATS[k].n} \${M.total>0?Math.round((M.cat[k]||0)/tot*100):0}%</span></button>\`).join('');
  return \`<div class="stack" role="img" aria-label="Tỉ lệ chi theo 4 phòng chức năng" style="height:10px;margin-top:2px;border-width:1px">\${segs}</div><div class="leg-wrap">\${leg}</div>\`;
}

const kpi=(l,v,cls='')=>\`<div class="kpi \${cls}"><span class="label">\${l}</span><b>\${v}</b></div>\`;
const read=t=>\`<section class="read"><canvas data-pig width="24" height="20" aria-hidden="true"></canvas><div><span class="label">Heo đọc số</span><p>\${t}</p></div></section>\`;
const card=(title,sub,inner)=>\`<section class="card chart"><div class="label">\${title}</div>\${sub?\`<p class="sub">\${sub}</p>\`:''}\${inner}</section>\`;
function grid(items){
  if(!items.length)return \`<p class="sub">Chưa có khoản chi nào trong tháng này.</p>\`;
  return \`<div class="pgrid">\`+items.map(it=>\`<button class="ph" type="button" data-i="\${it.id}" aria-label="\${it.name} \${fmtK(it.amt)} đ, ngày \${it.d}"><canvas width="24" height="24" data-k="\${it.kind}"></canvas><span class="tag">\${fmtK(it.amt)} đ</span></button>\`).join('')+\`</div>\`;
}
const photosCard=(title,items)=>\`<section class="card"><div class="label">\${title}</div><div id="detail" hidden></div>\${grid(items)}</section>\`;
const topList=(items)=>items.length?\`<ul class="list">\`+items.map(it=>\`<li><span>\${it.name}<small> · ngày \${it.d}</small></span><b>\${money(it.amt)}</b></li>\`).join('')+\`</ul>\`:\`<p class="sub">Chưa có giao dịch nào.</p>\`;

function insight(id,M){
  if(id==='sanh')return 'Chi: '+fmtK(M.total)+' đ · Thu: '+fmtK(M.income)+' đ';
  const r=HR[id],roomCat=id==='bep'?'an':id==='khach'?'mua':id==='lamviec'?'di':id==='ngu'?'ngu':null;
  if(roomCat)return r.n+': '+fmtK(M.cat[roomCat]||0)+' đ';
  return r.n+': '+(Array.isArray(REAL_PHOTOS)?REAL_PHOTOS.length:0)+' ảnh';
}
const ICO={
  sanh:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5L7 2l5 4.5v5.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6.5Z"/></svg>',
  bep:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v4a2 2 0 0 0 4 0V2M5 6v6M10 2v10"/></svg>',
  khach:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5h9l-.7 7H3.2L2.5 5Z"/><path d="M5 5V3.5a2 2 0 0 1 4 0V5"/></svg>',
  lamviec:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="5"/><path d="M8.8 5.2L6.2 6.2 5.2 8.8l2.6-1 1-2.6Z"/></svg>',
  ngu:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11.8s-4.5-2.7-4.5-5.7A2.5 2.5 0 0 1 7 4.4a2.5 2.5 0 0 1 4.5 1.7c0 3-4.5 5.7-4.5 5.7Z"/></svg>',
  anh:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="3.5" width="10.4" height="7.5" rx="1.6"/><circle cx="7" cy="7.3" r="2"/></svg>',
  down:'<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2v9.5M3.5 8 7 11.5 10.5 8"/></svg>',
  up:'<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12V2.5M3.5 6 7 2.5 10.5 6"/></svg>',
  wallet:'<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="3" width="11" height="8" rx="1.8"/><path d="M9.5 7h2"/></svg>',
  pie:'<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 8A5.2 5.2 0 1 1 6 1.8V7h6.2Z"/><path d="M8.5 1.8A5.2 5.2 0 0 1 12.2 5.5H8.5V1.8Z"/></svg>',
  bar:'<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12V7.5M7 12V3M11.5 12V5.5"/></svg>',
  list:'<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 3.5h7.5M4.5 7h7.5M4.5 10.5h7.5M2 3.5h.4M2 7h.4M2 10.5h.4"/></svg>',
  avg:'<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10l3.2-3.2 2.2 2.1L11.8 4"/></svg>',
  clock:'<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="5"/><path d="M7 4.2V7l2 1.3"/></svg>'
};
function donutSVG(slices,centerTop,centerSub,selKey){
  const R=34,C=2*Math.PI*R,tot=slices.reduce((a,s)=>a+s.val,0);
  if(tot<=0){
    return \`<svg class="da-donut-svg" viewBox="0 0 92 92" role="img" aria-label="Biểu đồ tỷ trọng trống"><circle cx="46" cy="46" r="\${R}" fill="none" stroke="var(--line)" stroke-width="12"/><text x="46" y="45" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">0%</text><text x="46" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--muted)">0 đ</text></svg>\`;
  }
  let off=0,segs='';
  slices.forEach(sl=>{
    if(sl.val<=0)return;
    const len=(sl.val/tot)*C,sw=(selKey===sl.k)?15:12;
    segs+=\`<circle class="dn-seg" data-slice="\${sl.k}" cx="46" cy="46" r="\${R}" fill="none" stroke="\${sl.color}" stroke-width="\${sw}" stroke-dasharray="\${len.toFixed(2)} \${(C-len).toFixed(2)}" stroke-dashoffset="\${(-off).toFixed(2)}" transform="rotate(-90 46 46)"/>\`;
    off+=len;
  });
  return \`<svg class="da-donut-svg" viewBox="0 0 92 92" role="img" aria-label="Biểu đồ tỷ trọng">\${segs}<text x="46" y="45" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">\${centerTop}</text><text x="46" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)">\${centerSub}</text></svg>\`;
}
const S={month:${currentMonth || 11},grain:'thang',sel:'sanh',stage:'house',flow:'expense',subCat:'all',selBar:null,selSlice:null,v:null};
const ROOM_SUBCATS={
  bep:[['all','Tất cả'],['an_uong','Ăn uống'],['cafe','Cà phê']],
  khach:[['all','Tất cả'],['mua_sam','Mua sắm'],['nha_cua','Nhà cửa'],['giai_tri','Giải trí']],
  lamviec:[['all','Tất cả'],['di_chuyen','Đi lại'],['hoc_tap','Học tập']],
  ngu:[['all','Tất cả'],['suc_khoe','Sức khỏe'],['gia_dinh','Gia đình'],['thu_cung','Thú cưng'],['khac','Khác']]
};
const itemsWeeks=(M,list)=>{const w=Array(M.weeks.length).fill(0);list.forEach(it=>{w[Math.min(w.length-1,((it.d-1)/7)|0)]+=it.amt});return w};
const SAV={goals:[['Quỹ khẩn cấp',12400000,30000000],['Du lịch Đà Lạt',3200000,10000000],['Mua laptop',2500000,20000000]],trend:[6.2,8.1,9.4,11.9,15.6,18.1],tl:['T6','T7','T8','T9','T10','T11']};
function viewFor(id){
  const M=month(S.month),norm=(a,l)=>a.map(v=>({v:Math.min(1,v/(l*1.15)),over:v>l}));
  const kinds=(cat,n)=>{const pool=M.items.filter(i=>!cat||i.cat===cat).sort((a,b)=>b.amt-a.amt),out=[];
    pool.forEach(i=>{if(!out.includes(i.kind))out.push(i.kind)});M.items.forEach(i=>{if(!out.includes(i.kind))out.push(i.kind)});
    while(out.length<n)out.push('coin');return out.slice(0,n)};
  switch(id){
    case 'sanh':return{mini:norm(M.dayTot.slice(-12),LIMIT),frames:kinds(null,2)};
    case 'bep':return{mini:norm(catWeeks(M,'an'),BUDGET.an),frames:kinds('an',2)};
    case 'khach':return{mini:norm(catWeeks(M,'mua'),BUDGET.mua),frames:kinds('mua',2)};
    case 'lamviec':return{mini:norm(catWeeks(M,'di'),BUDGET.di),frames:kinds('di',2)};
    case 'ngu':return{mini:norm(catWeeks(M,'ngu'),BUDGET.ngu),frames:kinds('ngu',2)};
    default:return{mini:[],frames:kinds(null,5)};
  }
}

const HOUSE_PORTALS={
  ngu:{go:'fly',t:'Cầm tay cầm chơi game',s:'Heo bay · Heo qua đường, mỗi ván 1 vé'},
  lamviec:{go:'map',t:'Mở Quán Quen',s:'Quán đã ghé, chỉ đường 1 chạm'},
  khach:{go:'chat',t:'Trò chuyện cùng Heo AI',s:'Hỏi ngân sách, xin phản biện'}
};
function portalHTML(id){
  const p=HOUSE_PORTALS[id];if(!p)return '';
  return \`<button class="portal" type="button" data-portal="\${p.go}"><span class="portal-tx"><b>\${p.t}</b><small>\${p.s}</small></span><i>›</i></button>\`;
}

function panelHTML(id){
  const M=month(S.month),r=HR[id],isIncome=(id==='sanh'&&S.flow==='income');
  const todayDay = Math.max(1, new Date().getDate());
  const elapsed = (M.m === (new Date().getMonth() + 1)) ? todayDay : M.days;
  const roomCat = id==='bep'?'an':id==='khach'?'mua':id==='lamviec'?'di':id==='ngu'?'ngu':null;
  const roomTotal = isIncome ? M.incomeSum : (roomCat ? (M.cat[roomCat] || 0) : M.total);
  const roomItems = (isIncome ? M.incomeItems : M.items.filter(i => !roomCat || i.cat === roomCat)).sort((a,b)=>b.amt-a.amt);

  // Chip lọc nhiều danh mục con trên từng phòng chuyên biệt (QĐ 347)
  const subList = ROOM_SUBCATS[id] || [];
  const activeSub = subList.some(x => x[0] === S.subCat) ? S.subCat : 'all';
  const subcatStripHTML = subList.length
    ? \`<div class="subcat-strip" role="tablist">\` + subList.map(x => \`<button class="subcat-chip" type="button" data-subcat="\${x[0]}" aria-pressed="\${activeSub===x[0]}">\${x[1]}</button>\`).join('') + \`</div>\`
    : '';
  const matchSub = it => {
    if (activeSub === 'all') return true;
    if (activeSub === 'khac') return it.rawCat !== 'suc_khoe' && it.rawCat !== 'gia_dinh' && it.rawCat !== 'thu_cung';
    return it.rawCat === activeSub;
  };
  const filteredItems = roomItems.filter(matchSub);
  const filteredTotal = (roomCat && activeSub !== 'all')
    ? filteredItems.reduce((a, b) => a + b.amt, 0)
    : roomTotal;

  const burnPerDay = Math.round(filteredTotal / Math.max(1, elapsed));
  const remainingBudget = Math.max(0, (M.income || 0) - M.total);
  const saveRate = (M.income || 0) > 0 ? Math.max(0, Math.round(((M.income - M.total) / M.income) * 100)) : 0;

  // 1. Header phòng + Gạt Chi/Thu (tại Sảnh)
  const flowToggle = id === 'sanh'
    ? \`<div class="da-flow-toggle" role="tablist"><button class="flow-btn" type="button" data-flow="expense" aria-pressed="\${S.flow==='expense'}">\${ICO.up} Chi</button><button class="flow-btn" type="button" data-flow="income" aria-pressed="\${S.flow==='income'}">\${ICO.down} Thu</button></div>\`
    : '';
  const headHTML = \`<div class="da-head"><div class="da-room-badge">\${ICO[id]||ICO.sanh}<span>\${r.n} · \${r.sub}</span></div>\${flowToggle}</div>\`;

  // 2. KPI Strip (Icon-First, cỡ chữ đồng bộ 16px rõ nét)
  const kpisHTML = id === 'sanh'
    ? (isIncome
      ? \`<div class="da-kpis"><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.down} Tổng thu</div><b>\${fmtK(M.income)} đ</b></div><div class="da-kpi bad"><div class="da-kpi-lbl">\${ICO.up} Tổng chi</div><b>\${fmtK(M.total)} đ</b></div><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.wallet} Còn giữ</div><b>\${saveRate}%</b></div></div>\`
      : \`<div class="da-kpis"><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.down} Thu</div><b>\${fmtK(M.income)} đ</b></div><div class="da-kpi bad"><div class="da-kpi-lbl">\${ICO.up} Chi</div><b>\${fmtK(M.total)} đ</b></div><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.wallet} Còn</div><b>\${fmtK(remainingBudget)} đ</b></div></div>\`)
    : id === 'anh'
    ? \`<div class="da-kpis"><div class="da-kpi"><div class="da-kpi-lbl">\${ICO.anh} Số ảnh</div><b>\${Array.isArray(REAL_PHOTOS) ? REAL_PHOTOS.length : 0} ảnh</b></div><div class="da-kpi bad"><div class="da-kpi-lbl">\${ICO.up} Tổng chi</div><b>\${fmtK(M.total)} đ</b></div><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.wallet} Còn</div><b>\${fmtK(remainingBudget)} đ</b></div></div>\`
    : \`<div class="da-kpis"><div class="da-kpi bad"><div class="da-kpi-lbl">\${ICO.up} Đã chi</div><b>\${fmtK(filteredTotal)} đ</b></div><div class="da-kpi"><div class="da-kpi-lbl">\${ICO.avg} TB/ngày</div><b>\${fmtK(burnPerDay)} đ</b></div><div class="da-kpi ok"><div class="da-kpi-lbl">\${ICO.clock} Tỉ trọng</div><b>\${M.total>0?Math.round(filteredTotal/M.total*100):0}%</b></div></div>\`;

  // 3. Cơ cấu chi / thu (Donut Chart) CHỈ hiển thị tại Sảnh (QĐ 347)
  let donutCardHTML = '';
  const esc = v => String(v || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  if (id === 'sanh') {
    const SLICE_PAL=['#F4B93B','#F08DA4','#6DA9D9','#7FB5A6'];
    let slices=[];
    if(!isIncome){
      slices=Object.keys(CATS).map(k=>({k,label:CATS[k].n,val:M.cat[k]||0,color:CATS[k].c,room:CATS[k].room}));
    } else {
      const sorted=[...M.incomeItems.map((it,idx)=>({k:'i'+idx,label:it.name,val:it.amt}))].sort((a,b)=>b.val-a.val);
      const head3=sorted.slice(0,3),restSum=sorted.slice(3).reduce((a,b)=>a+b.val,0);
      slices=head3.map((s,i)=>({k:s.k,label:s.label,val:s.val,color:SLICE_PAL[i]}));
      if(restSum>0)slices.push({k:'rest',label:'Khác',val:restSum,color:SLICE_PAL[3]});
    }
    const sliceTot=slices.reduce((a,s)=>a+s.val,0);
    const activeSlice=slices.find(s=>s.k===S.selSlice)||(slices.find(s=>s.val>0)||null);
    const centerTop=activeSlice&&sliceTot>0 ? (Math.round(activeSlice.val/sliceTot*100)+'%') : '0%';
    const centerSub=activeSlice&&sliceTot>0 ? (fmtK(activeSlice.val)+' đ') : '0 đ';
    const legHTML = slices.length && sliceTot > 0
      ? slices.map(sl=>{
          const pct = Math.round(sl.val/sliceTot*100);
          const pressed = activeSlice && activeSlice.k === sl.k;
          const jumpHTML = sl.room ? \`<button class="da-jump-btn" type="button" data-jump="\${sl.room}" aria-label="Mở \${esc(sl.label)}">›</button>\` : '';
          return \`<div class="da-leg-row"><button class="da-leg-btn" type="button" data-slice="\${sl.k}" aria-pressed="\${pressed}"><span class="da-leg-lbl"><i class="da-leg-dot" style="background:\${sl.color}"></i><span>\${esc(sl.label)}</span></span><span class="da-leg-val">\${pct}% · \${fmtK(sl.val)}</span></button>\${jumpHTML}</div>\`;
        }).join('')
      : \`<span style="font:600 13px var(--f-body);color:var(--muted)">Chưa có số liệu</span>\`;
    donutCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.pie} Cơ cấu \${isIncome?'thu':'chi'}</span><span class="da-leg-val">\${activeSlice&&sliceTot>0?esc(activeSlice.label):''}</span></div><div class="da-donut-row">\${donutSVG(slices,centerTop,centerSub,activeSlice?activeSlice.k:null)}<div class="da-donut-leg">\${legHTML}</div></div></section>\`;
  }

  // 4. Interactive Trend Bar Chart (Nhịp chi / thu theo ngày hoặc 4 tuần của phòng/mục con)
  const vals = isIncome
    ? (S.grain === 'thang' ? M.incomeDayTot : M.incomeWeeks)
    : (roomCat ? itemsWeeks(M, filteredItems) : (S.grain === 'thang' ? M.dayTot : M.weeks));
  const lim = isIncome
    ? Math.max(100000, Math.round((M.income || 0) / (S.grain === 'thang' ? M.days : Math.max(1, M.weeks.length))))
    : (roomCat ? BUDGET[roomCat] : (S.grain === 'thang' ? LIMIT : LIMIT * 7));
  const lbls = roomCat ? weekLabels(vals.length) : (S.grain === 'thang' ? dayLabels(M.days) : weekLabels(vals.length));
  const every = (!roomCat && S.grain === 'thang') ? 5 : 1;
  const selVal = (S.selBar !== null && S.selBar >= 0 && S.selBar < vals.length) ? vals[S.selBar] : null;
  const selLbl = (S.selBar !== null && S.selBar >= 0 && S.selBar < lbls.length) ? lbls[S.selBar] : null;
  const readoutText = selVal !== null
    ? \`\${S.grain==='thang'&&!roomCat?'Ngày ':'Tuần '}\${selLbl}: <b>\${money(selVal)}</b>\`
    : \`Chạm cột để xem số chi tiết\`;
  const grainToggle = !roomCat
    ? \`<div class="da-chip-row"><button class="da-chip" type="button" data-grain="thang" aria-pressed="\${S.grain==='thang'}">Ngày</button><button class="da-chip" type="button" data-grain="tuan" aria-pressed="\${S.grain==='tuan'}">Tuần</button></div>\`
    : \`<span class="da-leg-val">Theo tuần</span>\`;
  const noPhotosYet = id === 'anh' && (!Array.isArray(REAL_PHOTOS) || REAL_PHOTOS.length === 0);
  const barInner = noPhotosYet
    ? \`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0"><span style="font:600 13.5px var(--f-body);color:var(--muted)">Chưa có bức ảnh nào trong tháng này</span><button class="hud-btn primary" style="width:auto;padding:7px 14px" type="button" id="goBooth">Chụp ngay</button></div>\`
    : \`<div class="hud-chart-bar-read"><span>\${readoutText}</span></div><div class="chart">\${barsSVG(vals, lim, lbls, every, r.n, isIncome ? ('tb ' + fmtK(lim)) : fmtK(lim), S.selBar, isIncome)}</div>\`;
  const barCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.bar} Nhịp \${isIncome?'thu':'chi'}</span>\${grainToggle}</div>\${barInner}</section>\`;

  // 5. Detailed Item Breakdown & Room-Isolated Photos
  let previewRows = [];
  if (id === 'anh' && Array.isArray(REAL_PHOTOS) && REAL_PHOTOS.length > 0) {
    previewRows = REAL_PHOTOS.slice(0, 10).map(p => ({
      name: p.name || 'Ảnh chi tiêu',
      sub: p.date ? new Date(p.date).getDate() + '/' + M.m : ('T' + M.m),
      amt: Number(p.amount) || 0,
      kind: 'pho',
      photoUrl: p.url || ''
    }));
  } else {
    previewRows = filteredItems.slice(0, 10).map(it => ({
      name: it.name,
      sub: it.d + '/' + M.m,
      amt: it.amt,
      kind: it.kind || 'pho',
      photoUrl: it.photoUrl || ''
    }));
  }
  const roomPhotosOnly = previewRows.filter(rw => Boolean(rw.photoUrl));
  const photoStripHTML = roomPhotosOnly.length > 0
    ? \`<div class="room-photo-strip">\` + roomPhotosOnly.map(rw => \`<img class="room-photo-chip" src="\${esc(rw.photoUrl)}" alt="\${esc(rw.name)}" />\`).join('') + \`</div>\`
    : '';
  const maxAmt = Math.max(1, ...previewRows.map(rw => rw.amt));
  const fillCol = isIncome ? 'var(--green)' : (roomCat && CATS[roomCat] ? CATS[roomCat].c : 'var(--gold)');
  const rowsHTML = previewRows.length
    ? \`<ul class="da-list hud-top3">\` + previewRows.map(row => {
        const thumbHTML = row.photoUrl
          ? \`<img class="tx-thumb" src="\${esc(row.photoUrl)}" alt="\${esc(row.name)}" />\`
          : \`<canvas class="tx-thumb" width="24" height="24" data-k="\${esc(row.kind)}" aria-hidden="true"></canvas>\`;
        const wPct = Math.max(6, Math.round(row.amt / maxAmt * 100));
        return \`<li><div class="hud-tx-main">\${thumbHTML}<div class="hud-tx-info"><span class="hud-tx-name">\${esc(row.name)} <small>· \${esc(row.sub)}</small></span><div class="da-bar-mini"><i style="width:\${wPct}%;background:\${fillCol}"></i></div></div></div><b>\${money(row.amt)}</b></li>\`;
      }).join('') + \`</ul>\`
    : \`<span style="font:600 13.5px var(--f-body);color:var(--muted)">Chưa có \${isIncome ? 'khoản thu' : 'giao dịch'} nào trong mục này.</span>\`;
  const detailCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.list} Chi tiết (\${previewRows.length})</span><span class="da-leg-val">\${roomPhotosOnly.length ? (roomPhotosOnly.length + ' ảnh') : ''}</span></div>\${photoStripHTML}\${rowsHTML}</section>\`;

  const portalBtn = HOUSE_PORTALS[id]
    ? \`<button class="hud-btn primary" type="button" data-portal="\${HOUSE_PORTALS[id].go}">\${HOUSE_PORTALS[id].t}</button>\`
    : (id === 'anh' ? \`<button class="hud-btn primary" type="button" id="goBooth">Chụp ảnh mới</button>\` : '');

  return \`<div class="da-flow">\${headHTML}\${subcatStripHTML}\${kpisHTML}\${donutCardHTML}\${barCardHTML}\${detailCardHTML}\${portalBtn}</div>\`;
}

/* LOGIC CANVAS & HOẠT HỌA */
const mapC=document.getElementById('map'),mapX=mapC.getContext('2d'),roomC=document.getElementById('room'),roomX=roomC.getContext('2d');
const hp=mk(24,20,()=>{}),hpx=hp.getContext('2d');
let hRun=false,hLast=0,tourOn=false,tourWait=0,b2Until=0;
const mp={x:88,y:98,face:1,frame:0,ft:0,wp:[],room:'sanh',target:null,moving:false};
const rp={x:88,y:76,face:1,mode:'idle',t:0,dur:2,tx:0,ty:0,frame:0,ft:0,present:true,after:null,jump:0,exitArmed:false};

function pigBlit(c,x,y,face,o,jump){
  hpx.clearRect(0,0,24,20);drawPigSprite(hpx,o);
  const sw=Math.round(7-jump*.5);R(c,Math.round(x)-sw,Math.round(y)-1,sw*2,2,'rgba(40,25,10,.22)');
  c.save();
  if(face<0){c.translate(Math.round(x+11),Math.round(y-18-jump));c.scale(-1,1);c.drawImage(hp,0,0)}
  else c.drawImage(hp,Math.round(x-11),Math.round(y-18-jump));
  c.restore();
}

function routeTo(id){
  const r=HR[id],tx=r.cx+((Math.random()*14-7)|0),ty=FLOOR_Y[r.row],lvl=mp.y>=96?1:mp.y<=56?0:-1;
  const A=[STAIR.x0,STAIR.y0],B=[STAIR.x1,STAIR.y1];let wp;
  if(r.row===1)wp=lvl===1?[[tx,ty]]:lvl===0?[B,A,[tx,ty]]:[A,[tx,ty]];
  else wp=lvl===0?[[tx,ty]]:lvl===1?[A,B,[tx,ty]]:[B,[tx,ty]];
  mp.target=id;mp.wp=wp;mp.moving=true;
}
function arrive(){
  mp.room=mp.target;mp.moving=false;
  if(S.sel===mp.room&&S.stage==='room'&&!rp.present)enterRoomView();
  if(tourOn)tourWait=5.5;
}
function updMap(dt){
  if(!mp.wp.length){mp.moving=false;return}
  mp.moving=true;const tx=mp.wp[0][0],ty=mp.wp[0][1],dx=tx-mp.x,dy=ty-mp.y,d=Math.hypot(dx,dy);
  if(d<1){mp.wp.shift();if(!mp.wp.length)arrive();return}
  const st=Math.min(d,36*dt);mp.x+=dx/d*st;mp.y+=dy/d*st;
  if(Math.abs(dx)>.3)mp.face=dx>0?1:-1;
  mp.ft+=dt;if(mp.ft>.18){mp.ft=0;mp.frame^=1}
}

const b2=document.getElementById('bubble2');
function say2(t,ms){b2.textContent=t;b2.classList.add('on');b2Until=performance.now()+(ms||3200)}
function placeB2(){
  if(performance.now()>b2Until||!rp.present){b2.classList.remove('on');return}
  b2.style.left=Math.max(26,Math.min(74,rp.x/176*100))+'%';
  b2.style.top=Math.max(22,(rp.y-24-rp.jump)/96*100)+'%';
}
function enterRoomView(){
  const doors=roomDoors(S.sel);
  rp.present=true;rp.y=65;rp.exitArmed=false;
  rp.x=doors.left?18:158;rp.face=doors.left?1:-1;
  if(pendingBooth && S.sel==='anh'){
    pendingBooth=false;
    rp.x=134;rp.y=78;
    rp.exitArmed=true;rp.mode='idle';rp.t=0;rp.dur=12;
  }else{
    rp.mode='walk';rp.tx=72+Math.random()*32;rp.ty=58+Math.random()*14;
    rp.after=()=>{rp.exitArmed=true;rp.mode='idle';rp.t=0;rp.dur=1.6};
  }
  say2(insight(S.sel,month(S.month)),4200);
}
function exitToHouse(side){
  const r=HR[S.sel];
  mp.wp=[];mp.moving=false;mp.room=S.sel;
  if(r){
    mp.y=FLOOR_Y[r.row];
    mp.x=(side==='left')?(r.x+11):(r.x+r.w-11);
    mp.face=(side==='left')?-1:1;
  }
  rp.exitArmed=false;
  setStage('house');
}
function updRoom(dt){
  if(!rp.present)return;rp.t+=dt;rp.ft+=dt;
  const doors=roomDoors(S.sel);
  if(rp.x>28&&rp.x<148)rp.exitArmed=true;
  if(rp.exitArmed&&S.stage==='room'&&rp.y>=48&&rp.y<=82){
    if(doors.left&&rp.x<=15){exitToHouse('left');return}
    if(doors.right&&rp.x>=161){exitToHouse('right');return}
  }
  if(rp.mode==='happy'){rp.jump=Math.abs(Math.sin(rp.t*9))*5;if(rp.t>rp.dur){rp.jump=0;rp.mode='idle';rp.t=0;rp.dur=1.5}return}
  if(rp.mode==='idle'){
    if(rp.t>rp.dur){rp.mode='walk';rp.tx=34+Math.random()*108;rp.ty=52+Math.random()*24;rp.after=()=>{rp.mode='idle';rp.t=0;rp.dur=1.6+Math.random()*2.2}}
    return;
  }
  const dx=rp.tx-rp.x,dy=rp.ty-rp.y,d=Math.hypot(dx,dy);
  if(d<1.2){const a=rp.after;rp.after=null;if(a)a();else{rp.mode='idle';rp.t=0;rp.dur=2}return}
  const st=Math.min(d,28*dt);rp.x+=dx/d*st;rp.y+=dy/d*st;if(Math.abs(dx)>.5)rp.face=dx>0?1:-1;
  if(rp.ft>.2){rp.ft=0;rp.frame^=1}
}
function tourTick(dt){
  if(!tourOn||mp.moving||!rp.present)return;
  if(tourWait>0){tourWait-=dt;if(tourWait<=0)selectRoom(ROOM_ORDER[(ROOM_ORDER.indexOf(S.sel)+1)%ROOM_ORDER.length])}
}

function hFrame(now){
  const dt=Math.min(.05,(now-hLast)/1000),t=now/1000;hLast=now;
  updMap(dt);updRoom(dt);tourTick(dt);
  if(bs.flash>0)bs.flash=Math.max(0,bs.flash-dt*3);
  const boothBtn=document.getElementById('boothBtn');
  if(boothBtn){
    boothBtn.hidden=!(S.sel==='anh'&&rp.present&&!bs.closed&&Math.hypot(rp.x-134,rp.y-80)<28);
  }
  drawMap(mapX,t,S.sel);
  pigBlit(mapX,mp.x,mp.y,mp.face,{pose:mp.moving?'walk':'stand',frame:mp.frame,mood:'ok',blink:(t%3.2)<.12,tail:Math.floor(t*3)%2===1},0);
  drawRoom(roomX,S.sel,t,S.v);
  if(rp.present)pigBlit(roomX,rp.x,rp.y,rp.face,{pose:rp.mode==='walk'?'walk':'stand',frame:rp.frame,mood:'ok',happy:rp.mode==='happy',blink:(t%3.2)<.12,tail:Math.floor(t*3)%2===1},rp.jump);
  placeB2();
  requestAnimationFrame(hFrame);
}

function paintPanel(){
  const p=document.getElementById('panel');if(!p)return;
  p.innerHTML=panelHTML(S.sel);
  p.querySelectorAll('canvas[data-k]').forEach(cv=>photo(cv.getContext('2d'),cv.dataset.k,0,0));
  p.querySelectorAll('canvas[data-pig]').forEach(cv=>{const x=cv.getContext('2d');drawPigSprite(x,{pose:'stand',frame:0,mood:'ok'})});
}
function refresh(){
  const M=month(S.month);S.v=viewFor(S.sel);paintPanel();
  document.querySelectorAll('#months .btn').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.m===S.month)));
  const rtEl=document.getElementById('roomTag');if(rtEl)rtEl.textContent=HR[S.sel].n+' · '+HR[S.sel].sub;
  const hsubEl=document.getElementById('hsub');if(hsubEl)hsubEl.textContent=\`Tháng \${M.m} · chi \${fmtK(M.total)} đ · \${M.items.length} biên lai\`;
}
function setStage(st){
  S.stage = st;
  const hEl = document.getElementById('sceneHouse'), rEl = document.getElementById('sceneRoom');
  if (hEl) hEl.hidden = (st !== 'house');
  if (rEl) rEl.hidden = (st !== 'room');
  if (st === 'room') {
    enterRoomView();
  }
}

function selectRoom(id){
  if(!HR[id])return;
  S.sel=id;S.selBar=null;S.selSlice=null;S.subCat='all';refresh();
  setStage('room');
  try {
    const payload = JSON.stringify({
      type: 'ROOM_SELECTED',
      room: { id, name: HR[id].n, subtitle: HR[id].sub }
    });
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(payload);
    } else if (window.parent) {
      window.parent.postMessage(payload, '*');
    }
  } catch(e) {}
  routeTo(id);
}
window.selectRoom = selectRoom;

ROOM_ORDER.forEach(id=>{
  const r=HR[id],o=document.createElement('button');o.type='button';o.setAttribute('aria-label',\`\${r.n}, \${r.sub}\`);
  o.style.cssText=\`left:\${r.x/176*100}%;top:\${r.y/108*100}%;width:\${r.w/176*100}%;height:\${r.h/108*100}%\`;
  o.addEventListener('click',()=>selectRoom(id));
  const mbEl=document.getElementById('mapbtns');if(mbEl)mbEl.appendChild(o);
});

function walkRoomTo(x,y,dur){
  rp.mode='walk';rp.t=0;rp.tx=x;rp.ty=y;
  rp.after=()=>{rp.mode='idle';rp.t=0;rp.dur=dur||1.5};
}
function goBooth(){
  if(S.sel!=='anh'||S.stage!=='room'){
    pendingBooth=true;
    selectRoom('anh');
    return;
  }
  if(!rp.present||bs.closed)return;
  walkRoomTo(134,80,12);
  say2('Heo ra máy chụp ảnh nè 📸',2000);
}
function useBooth(){
  if(bs.closed)return;
  bs.closed=true;bs.pigIn=true;rp.present=false;
  const bBtn=document.getElementById('boothBtn');if(bBtn)bBtn.hidden=true;
  say2('1... 2... 3... Cười lên nào! ✨',1200);
  setTimeout(()=>{
    bs.flash=1;
  },600);
  setTimeout(()=>{
    try{
      if(window.ReactNativeWebView){
        window.ReactNativeWebView.postMessage(JSON.stringify({type:'OPEN_CAMERA'}));
      }else if(window.parent){
        window.parent.postMessage(JSON.stringify({type:'OPEN_CAMERA'}),'*');
      }
    }catch(e){}
    setTimeout(()=>{
      bs.closed=false;bs.pigIn=false;bs.flash=0;
      rp.present=true;rp.x=134;rp.y=80;
    },800);
  },1250);
}

const bBtn=document.getElementById('boothBtn');
if(bBtn)bBtn.addEventListener('click',useBooth);

roomC.addEventListener('pointerdown',e=>{
  if(!rp.present||bs.closed)return;
  const r=roomC.getBoundingClientRect(),
        x=(e.clientX-r.left)/r.width*176,
        y=(e.clientY-r.top)/r.height*96,
        doors=roomDoors(S.sel);
  if(S.sel==='anh'&&x>=112&&x<=158&&y<70){
    goBooth();
    return;
  }
  // Đụng cửa bên hông chuẩn kiến trúc (Trái -> Phải, Giữa -> Trái/Phải, Phải -> Trái) để ra Toàn nhà với hướng mặt chuẩn xác
  if(doors.left&&x<=22&&y>=46&&y<=84){
    rp.exitArmed=true;
    rp.mode='walk';rp.t=0;rp.tx=10;rp.ty=65;
    rp.after=()=>{exitToHouse('left');};
    return;
  }
  if(doors.right&&x>=154&&y>=46&&y<=84){
    rp.exitArmed=true;
    rp.mode='walk';rp.t=0;rp.tx=166;rp.ty=65;
    rp.after=()=>{exitToHouse('right');};
    return;
  }
  walkRoomTo(Math.min(158,Math.max(18,x)),Math.min(86,Math.max(48,y)),2);
});

const monthsEl=document.getElementById('months');
if(monthsEl){
  [9,10,11].forEach(m=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.m=m;b.textContent='Tháng '+m;
    b.addEventListener('click',()=>{S.month=m;refresh();if(rp.present)say2(insight(S.sel,month(m)),3200)});monthsEl.appendChild(b)});
}

const panelEl=document.getElementById('panel');
if(panelEl){
  panelEl.addEventListener('click',e=>{
  const subBtn=e.target.closest('[data-subcat]');
  if(subBtn){S.subCat=subBtn.dataset.subcat;S.selBar=null;paintPanel();return}
  const sliceBtn=e.target.closest('[data-slice]');
  if(sliceBtn){S.selSlice=(S.selSlice===sliceBtn.dataset.slice?null:sliceBtn.dataset.slice);paintPanel();return}
  const flowBtn=e.target.closest('[data-flow]');
  if(flowBtn){S.flow=flowBtn.dataset.flow;S.selBar=null;S.selSlice=null;paintPanel();return}
  const jumpBtn=e.target.closest('[data-jump]');
  if(jumpBtn){S.selSlice=null;selectRoom(jumpBtn.dataset.jump);return}
  const barEl=e.target.closest('[data-bar]');
  if(barEl){
    S.selBar=Number(barEl.dataset.bar);
    paintPanel();
    if(rp.present){rp.mode='happy';rp.t=0;rp.dur=0.8}
    return;
  }
  const pt=e.target.closest('[data-portal]');
  if(pt){
    try{
      if(window.ReactNativeWebView){
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'PORTAL', target: pt.dataset.portal }));
      } else if(window.parent){
        window.parent.postMessage(JSON.stringify({ type: 'PORTAL', target: pt.dataset.portal }), '*');
      }
    }catch(err){}
    return;
  }
  const g=e.target.closest('[data-grain]');
  if(g){S.grain=g.dataset.grain;S.selBar=null;paintPanel();return}
  if(e.target.closest('#goBooth')){
    goBooth();
    return;
  }
  if(e.target.closest('[data-close]')){document.getElementById('detail').hidden=true;return}
  const ph=e.target.closest('.ph');
  if(ph){
    const it=month(S.month).items[+ph.dataset.i],d=document.getElementById('detail');
    const line=it.amt<60000?'Nhẹ nhàng. Heo gật đầu một cái.':it.amt<150000?'Cũng vừa phải. Heo ghi vào sổ rồi.':'Khoản này hơi to. Heo liếc hạn mức một chút.';
    d.innerHTML=\`<div class="dcard"><canvas width="24" height="24" data-k="\${it.kind}" aria-hidden="true"></canvas><div><b>\${it.name}</b><span>−\${money(it.amt)} · ngày \${it.d} tháng \${S.month}</span><p>\${line}</p></div><button class="btn round" type="button" data-close aria-label="Đóng chi tiết">×</button></div>\`;
    d.hidden=false;photo(d.querySelector('canvas').getContext('2d'),it.kind,0,0);
    d.scrollIntoView({block:'nearest',behavior:'smooth'});
    if(rp.present){rp.mode='happy';rp.t=0;rp.dur=1}
  }
  });
}

const tourBtn = document.getElementById('tourBtn');
if (tourBtn) {
  tourBtn.addEventListener('click',()=>{
    tourOn=!tourOn;tourBtn.setAttribute('aria-pressed',String(tourOn));tourBtn.textContent=tourOn?'Dừng tham quan':'Tham quan';
    if(tourOn)tourWait=rp.present?1:0;
  });
}
window.toggleTour = () => { if (tourBtn) tourBtn.click(); };

const magBtn = document.getElementById('magBtn');
if (magBtn) {
  magBtn.addEventListener('click', () => {
    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'OPEN_MAGAZINE' }));
      } else if (window.parent) {
        window.parent.postMessage(JSON.stringify({ type: 'OPEN_MAGAZINE' }), '*');
      }
    } catch(e) {}
  });
}

const maskBtn = document.getElementById('maskBtn');
if (maskBtn) {
  maskBtn.addEventListener('click', () => {
    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'TOGGLE_MASK' }));
      } else if (window.parent) {
        window.parent.postMessage(JSON.stringify({ type: 'TOGGLE_MASK' }), '*');
      }
    } catch(e) {}
  });
}

window.syncData = function(data) {
  if (!data) return;
  if (typeof data.dailyLimit === 'number') LIMIT = data.dailyLimit;
  if (typeof data.totalSpent === 'number') REAL_TOTAL = data.totalSpent;
  if (typeof data.monthlyIncome === 'number') REAL_INCOME = data.monthlyIncome;
  if (typeof data.savedAmount === 'number') REAL_SAVED = data.savedAmount;
  if (data.categorySpent) REAL_CATS = data.categorySpent;
  if (typeof data.streak === 'number') {
    STREAK = data.streak;
    const subEl = document.getElementById('topSub');
    if (subEl) subEl.textContent = 'Tháng ' + S.month + ' · Chuỗi ' + STREAK + ' ngày';
  }
  if (typeof data.isMasked === 'boolean') {
    IS_MASKED = data.isMasked;
    if (maskBtn) {
      maskBtn.textContent = IS_MASKED ? '🙈' : '👁️';
      maskBtn.setAttribute('aria-label', IS_MASKED ? 'Hiện số tiền' : 'Ẩn số tiền');
    }
  }
  if (typeof data.selectedYear === 'number') {
    SELECTED_YEAR = data.selectedYear;
  }
  if (typeof data.currentMonth === 'number') {
    S.month = data.currentMonth;
    delete MC[data.currentMonth];
  }
  if (Array.isArray(data.monthItems)) {
    REAL_ITEMS = data.monthItems;
    delete MC[S.month];
  }
  if (Array.isArray(data.photos)) {
    REAL_PHOTOS = data.photos;
  }
  refresh();
};

const hfaceEl = document.getElementById('hface');
if (hfaceEl) drawFace(hfaceEl.getContext('2d'));
refresh();
hLast=performance.now();
requestAnimationFrame(hFrame);

})();
</script>
</body>
</html>
  `, [isPink]);

  const memoizedSource = useMemo(() => ({ html: initialHtml }), [initialHtml]);

  // Chưa từng mở Tab 1: render hộp nền nhẹ (0 tốn tài nguyên WebKit)
  if (!hasMountedOnce) {
    return (
      <View
        style={[
          styles.container,
          { width: boxWidth, height: boxHeight, alignItems: 'center', justifyContent: 'center', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' },
          style,
        ]}
      >
        <Text style={{ fontSize: 24 }}>🐷</Text>
      </View>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { flex: 1, width: '100%', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }, style]}>
        <iframe
          ref={iframeRef}
          onLoad={() => {
            setIsLoaded(true);
            syncDataToWebView();
          }}
          srcDoc={initialHtml}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }}
          title="Pixel House"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { flex: 1, width: '100%', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }, style]}>
      {hasError ? (
        <View style={[styles.errorContainer, { backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }]}>
          <Text style={{ fontSize: 36, marginBottom: 12 }}>🏠</Text>
          <Text style={styles.errorTitle}>Nhà của Heo cần mở lại</Text>
          <Text style={styles.errorSub}>Chạm vào nút bên dưới để tải lại</Text>
          <Pressable
            onPress={() => {
              setHasError(false);
              setReloadKey((k) => k + 1);
            }}
            style={styles.retryBtn}
          >
            <Text style={styles.retryText}>🐷 Mở lại Nhà của Heo</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {!isLoaded && (
            <View style={styles.loadingOverlay}>
              <Text style={{ fontSize: 28, marginBottom: 8 }}>🐷</Text>
              <Text style={styles.loadingText}>Đang mở cửa Nhà của Heo...</Text>
            </View>
          )}
          <SafeWebView
            key={`pig-house-${reloadKey}`}
            ref={webViewRef}
            source={memoizedSource}
            originWhitelist={['*']}
            containerStyle={{ flex: 1, width: '100%', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }}
            style={{ flex: 1, width: '100%', backgroundColor: isPink ? '#FFF0F3' : '#F6EEDC' }}
            scrollEnabled={false}
            bounces={false}
            showsVerticalScrollIndicator={false}
            automaticallyAdjustContentInsets={false}
            contentInsetAdjustmentBehavior="never"
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowsInlineMediaPlayback={true}
            onLoadEnd={() => {
              setIsLoaded(true);
              setHasError(false);
              syncDataToWebView();
            }}
            onError={() => setHasError(true)}
            onHttpError={() => setHasError(true)}
            onContentProcessDidTerminate={() => setReloadKey((k) => k + 1)}
            onMessage={(event: any) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'ROOM_SELECTED' && onSelectRoom) {
                  onSelectRoom({
                    id: data.room.id,
                    name: data.room.name,
                    category: data.room.id === 'bep' ? 'an_uong' : data.room.id === 'khach' ? 'mua_sam' : data.room.id === 'lamviec' ? 'di_chuyen' : 'all',
                    subtitle: data.room.subtitle,
                  });
                } else if (data.type === 'EXIT_TO_GARDEN' && onExitToGarden) {
                  onExitToGarden();
                } else if (data.type === 'OPEN_MAGAZINE' && onOpenMagazine) {
                  onOpenMagazine();
                } else if (data.type === 'TOGGLE_MASK' && onToggleMask) {
                  onToggleMask();
                } else if (data.type === 'OPEN_CAMERA' && onOpenCamera) {
                  onOpenCamera();
                } else if (data.type === 'PORTAL' && onPortal && data.target) {
                  onPortal(data.target);
                }
              } catch (e) {}
            }}
          />
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F6EEDC',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6EEDC',
    zIndex: 2,
  },
  loadingText: {
    fontSize: 14,
    color: '#85735E',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6EEDC',
    padding: 24,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2B2118',
    marginBottom: 6,
  },
  errorSub: {
    fontSize: 13,
    color: '#85735E',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#F4B93B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#2B2118',
  },
  retryText: {
    color: '#2B2118',
    fontWeight: '800',
    fontSize: 15,
  },
});

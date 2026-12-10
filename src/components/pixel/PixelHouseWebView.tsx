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
  onSelectTransaction?: (txId: string) => void;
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
  totalSpent = 0,
  monthlyIncome = 0,
  dailyLimit = 300000,
  categorySpent = { an: 0, di: 0, mua: 0, ngu: 0 },
  savedAmount = 0,
  streak = 0,
  photos = [],
  monthItems = [],
  isMasked = false,
  isActive = true,
  viewportWidth,
  viewportHeight,
  onSelectRoom,
  onSelectTransaction,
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
        } else if (data?.type === 'SELECT_TRANSACTION' && data.txId && onSelectTransaction) {
          onSelectTransaction(String(data.txId));
        } else if (data?.type === 'PORTAL' && onPortal && data.target) {
          onPortal(data.target);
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
  }, [onSelectRoom, onSelectTransaction, onPortal, onOpenCamera, onExitToGarden, onOpenMagazine, onToggleMask]);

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
      --f-display:ui-rounded,-apple-system,BlinkMacSystemFont,'Nunito','Segoe UI',Roboto,sans-serif;
      --f-body:ui-rounded,-apple-system,BlinkMacSystemFont,'Nunito','Segoe UI',Roboto,sans-serif;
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
    svg text { font-family: var(--f-body); }
    .house-app {
      width: 100%;
      max-width: 430px;
      height: 100%;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 0 10px;
    }
    .house-fixed-top {
      flex: none;
      display: flex;
      flex-direction: column;
      background: var(--screen);
      margin-bottom: 8px;
    }
    .house-scroll-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      display: flex;
      flex-direction: column;
      padding: 2px 0 18px;
    }
    .house-scroll-body::-webkit-scrollbar { display: none; }
    .scene.house canvas, .scene.room canvas {
      width: 100%;
      height: auto;
      max-height: 36vh;
      object-fit: contain;
      display: block;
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
    .btn:active {
      transform: translateY(2px);
      box-shadow: 0 1px 0 var(--ink);
    }
    .btn.dark {
      background: var(--ink);
      color: var(--screen);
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
    .scene.room {
      margin-top: 4px;
      background: #F2DFA8;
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

    /* ---- DATA ANALYST FLOW THỐNG NHẤT (1 LUỒNG, ICON-FIRST, DONUT + BAR + SAO KÊ & ẢNH — QĐ 346) ---- */
    .panel {
      display: flex;
      flex-direction: column;
      margin-top: 0;
    }
    .da-flow {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .da-sticky-dock {
      position: sticky;
      top: 0;
      z-index: 12;
      background: var(--screen);
      padding: 6px 0 8px;
      border-bottom: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.08)' : 'rgba(43, 33, 24, 0.06)'};
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .da-dock-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
    }
    .da-month-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font: 800 15px/1.2 var(--f-display);
      color: var(--ink);
    }
    .da-view-tabs {
      display: inline-flex;
      gap: 3px;
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.10)'};
      border-radius: 999px;
      padding: 3px;
    }
    .da-view-tab {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 700 13px/1.2 var(--f-body);
      padding: 6px 13px;
      border-radius: 999px;
      cursor: pointer;
      transition: background .12s, color .12s;
    }
    .da-view-tab[aria-pressed="true"] {
      background: #2B2118;
      color: #FFFBF1;
      font-weight: 800;
    }
    .da-view-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 999px;
      font: 800 11px/1 var(--f-body);
      background: ${isPink ? 'rgba(136, 19, 55, 0.10)' : 'rgba(43, 33, 24, 0.10)'};
      color: var(--ink);
    }
    .da-view-tab[aria-pressed="true"] .da-view-badge {
      background: rgba(255, 251, 241, 0.22);
      color: #FFFBF1;
    }
    .da-balance-card {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.10)' : 'rgba(43, 33, 24, 0.08)'};
      border-radius: 18px;
      padding: 15px 15px;
      box-shadow: 0 5px 14px ${isPink ? 'rgba(136, 19, 55, 0.06)' : 'rgba(43, 33, 24, 0.06)'};
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .da-bal-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .da-bal-col {
      background: var(--screen);
      border-radius: 14px;
      padding: 10px 9px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .da-bal-lbl {
      font: 700 12px/1.2 var(--f-body);
      color: var(--muted);
    }
    .da-bal-val {
      font: 800 17px/1.2 var(--f-display);
      font-variant-numeric: tabular-nums;
      color: var(--ink);
    }
    .da-bal-val.ok { color: var(--green); }
    .da-bal-val.bad { color: var(--red); }
    .da-goal-wrap {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .da-goal-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font: 700 12.5px/1.2 var(--f-body);
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .da-goal-bar {
      height: 8px;
      border-radius: 999px;
      background: ${isPink ? 'rgba(136, 19, 55, 0.08)' : 'rgba(43, 33, 24, 0.08)'};
      overflow: hidden;
    }
    .da-goal-fill {
      display: block;
      height: 100%;
      border-radius: 999px;
      transition: width .25s ease;
    }
    .da-coach-tip {
      display: flex;
      align-items: center;
      gap: 8px;
      background: ${isPink ? 'rgba(249, 184, 196, 0.24)' : 'rgba(244, 185, 59, 0.18)'};
      border-radius: 12px;
      padding: 9px 11px;
      font: 700 13px/1.35 var(--f-body);
      color: var(--ink);
    }
    .da-coach-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      flex: none;
    }
    .da-clear-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 999px;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.12)'};
      background: var(--card);
      color: var(--ink);
      font: 700 14px/1 var(--f-body);
      cursor: pointer;
    }
    .da-flow-toggle {
      display: inline-flex;
      gap: 3px;
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.12)' : 'rgba(43, 33, 24, 0.10)'};
      border-radius: 999px;
      padding: 3px;
    }
    .flow-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 700 12.5px/1.15 var(--f-body);
      padding: 5px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .flow-btn[aria-pressed="true"] {
      background: #2B2118;
      color: #FFFBF1;
    }
    .da-card {
      background: var(--card);
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.10)' : 'rgba(43, 33, 24, 0.08)'};
      border-radius: 18px;
      padding: 15px 15px;
      box-shadow: 0 5px 14px ${isPink ? 'rgba(136, 19, 55, 0.06)' : 'rgba(43, 33, 24, 0.06)'}, 0 2px 0 ${isPink ? 'rgba(136, 19, 55, 0.05)' : 'rgba(43, 33, 24, 0.05)'};
      display: flex;
      flex-direction: column;
      gap: 12px;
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
      gap: 7px;
      font: 800 15.5px/1.25 var(--f-display);
      color: var(--ink);
    }
    .da-ico-head svg, .da-card-head svg, .da-card-title svg {
      flex: none;
      display: block;
    }
    .da-chip-row {
      display: inline-flex;
      gap: 3px;
      background: var(--screen);
      border-radius: 999px;
      padding: 3px;
      align-self: flex-start;
    }
    .da-chip {
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 700 12.5px/1.2 var(--f-body);
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
    }
    .da-chip[aria-pressed="true"] {
      background: #2B2118;
      color: #FFFBF1;
    }
    .da-donut-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 11px;
    }
    .da-donut-svg {
      width: 162px;
      height: 162px;
      display: block;
      overflow: visible;
    }
    .dn-seg { cursor: pointer; transition: transform .15s ease, stroke-width .12s; }
    .da-cat-row {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      gap: 6px;
      width: 100%;
      padding: 1px 2px 2px;
    }
    .da-cat-row::-webkit-scrollbar { display: none; }
    .da-cat-btn {
      flex: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1.5px solid transparent;
      border-radius: 999px;
      padding: 7px 12px;
      font: 700 12.5px/1.1 var(--f-body);
      color: #2B2118;
      background: var(--card);
      box-shadow: 0 2px 0 rgba(43, 33, 24, 0.08);
      cursor: pointer;
      white-space: nowrap;
      transition: transform .08s, border-color .1s, box-shadow .08s;
    }
    .da-cat-btn:active { transform: translateY(1px) scale(0.97); box-shadow: none; }
    .da-cat-btn[aria-pressed="true"] {
      border-color: #2B2118;
      box-shadow: 0 2px 0 #2B2118;
      font-weight: 800;
    }
    .da-rank-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
      width: 100%;
    }
    .da-rank-row {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      background: var(--screen);
      border: 1.5px solid transparent;
      border-radius: 14px;
      padding: 9px 11px;
      cursor: pointer;
      color: var(--ink);
      transition: border-color .1s, transform .08s;
    }
    .da-rank-row:active { transform: scale(0.985); }
    .da-rank-row[aria-pressed="true"] {
      border-color: #2B2118;
      background: var(--card);
    }
    .da-rank-ico {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      flex: none;
      color: #2B2118;
    }
    .da-rank-mid {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
      text-align: left;
    }
    .da-rank-name {
      font: 700 13.5px/1.2 var(--f-body);
      color: var(--ink);
    }
    .da-rank-bar {
      height: 6px;
      border-radius: 999px;
      background: ${isPink ? 'rgba(136, 19, 55, 0.08)' : 'rgba(43, 33, 24, 0.08)'};
      overflow: hidden;
    }
    .da-rank-bar i {
      display: block;
      height: 100%;
      border-radius: 999px;
    }
    .da-rank-amt {
      flex: none;
      text-align: right;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .da-rank-amt b { display: block; font: 800 13.5px var(--f-body); color: var(--ink); }
    .da-rank-amt small { display: block; font: 700 11.5px var(--f-body); color: var(--muted); }
    .da-leg-val {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      color: var(--muted);
      font: 700 13px/1.15 var(--f-body);
    }
    .da-leg-val.ok { color: var(--green); }
    .da-leg-val.bad { color: var(--red); }
    .pace-svg {
      width: 100%;
      max-height: 120px;
      display: block;
    }
    .pace-ideal {
      stroke: var(--muted);
      stroke-width: 1.4;
      stroke-dasharray: 4 4;
      opacity: 0.65;
      fill: none;
    }
    .pace-line {
      fill: none;
      stroke-width: 2.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .pace-hit { fill: transparent; fill-opacity: 0; cursor: pointer; }
    .pace-legend {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font: 600 11.5px/1.15 var(--f-body);
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .pace-leg-items { display: inline-flex; align-items: center; gap: 10px; }
    .pace-leg-it { display: inline-flex; align-items: center; gap: 4px; }
    .pace-leg-sw { width: 12px; height: 2.5px; border-radius: 2px; display: inline-block; }
    .pace-leg-sw.dash { border-top: 2px dashed var(--muted); height: 0; opacity: 0.75; }
    .da-wd-split {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font: 600 11.5px/1.15 var(--f-body);
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .da-wd-leg { display: inline-flex; align-items: center; gap: 8px; }
    .da-wd-dot { width: 8px; height: 8px; border-radius: 999px; display: inline-block; margin-right: 3px; }
    .da-card .chart svg {
      width: 100%;
      max-height: 120px;
      display: block;
    }
    .da-day-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .da-day-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .da-day-lbl {
      font: 700 12px/1.1 var(--f-body);
      font-variant-numeric: tabular-nums;
      color: var(--muted);
      padding-left: 2px;
    }
    .da-wire-shelf {
      position: relative;
      display: flex;
      flex-direction: column;
      padding-top: 2px;
    }
    .da-wire-svg {
      width: 100%;
      height: 11px;
      display: block;
      margin-bottom: -3px;
      pointer-events: none;
    }
    .da-day-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      padding: 0 2px;
    }
    .da-tx-tile.da-stamp-tile {
      position: relative;
      aspect-ratio: 1 / 1.08;
      width: 100%;
      padding: 6px;
      border: 0;
      background:
        linear-gradient(#FFFBF1, #FFFBF1) center / calc(100% - 8px) calc(100% - 8px) no-repeat,
        radial-gradient(circle at 5px 5px, transparent 3px, #FFFBF1 3.3px) -5px -5px / 10px 10px;
      filter: drop-shadow(0 3px 3px rgba(43, 33, 24, 0.14));
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform .12s ease;
    }
    .da-tx-tile.da-stamp-tile:nth-child(3n+1) { transform: rotate(-1.7deg); }
    .da-tx-tile.da-stamp-tile:nth-child(3n+2) { transform: rotate(1.1deg) translateY(1px); }
    .da-tx-tile.da-stamp-tile:nth-child(3n) { transform: rotate(-0.9deg); }
    .da-tx-tile.da-stamp-tile:active { transform: rotate(0deg) scale(0.96); }
    .da-pin {
      position: absolute;
      top: -6px;
      left: 50%;
      transform: translateX(-50%);
      width: 10px;
      height: 13px;
      border-radius: 3px;
      background: linear-gradient(180deg, #E2B882 0%, #B88048 100%);
      border: 1px solid #5E3A20;
      box-shadow: 0 2px 2px rgba(43, 33, 24, 0.22);
      z-index: 3;
      pointer-events: none;
    }
    .da-pin::after {
      content: "";
      position: absolute;
      left: 2px;
      right: 2px;
      top: 4px;
      height: 1.5px;
      background: #5E3A20;
      opacity: 0.7;
    }
    .da-stamp-inner {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid ${isPink ? 'rgba(136, 19, 55, 0.14)' : 'rgba(43, 33, 24, 0.14)'};
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--screen);
    }
    .da-stamp-inner img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .da-tile-ico {
      color: #2B2118;
      opacity: 0.85;
      display: grid;
      place-items: center;
    }
    .da-tile-amt {
      position: absolute;
      right: 4px;
      bottom: 4px;
      background: rgba(43, 33, 24, 0.86);
      color: #FFFBF1;
      border-radius: 999px;
      padding: 2.5px 6px;
      font: 800 11px/1.15 var(--f-body);
      font-variant-numeric: tabular-nums;
    }
    .da-pill-cta {
      border: 0;
      background: #2B2118;
      color: #FFFBF1;
      border-radius: 999px;
      padding: 7px 15px;
      font: 700 13px/1.2 var(--f-body);
      cursor: pointer;
    }
    .da-pill-cta:active { opacity: 0.85; }
    .chart .track {
      fill: ${isPink ? 'rgba(136, 19, 55, 0.06)' : 'rgba(43, 33, 24, 0.06)'};
    }
    .chart .b {
      cursor: pointer;
      transition: opacity .12s;
      stroke: none;
      filter: drop-shadow(0 2px 1px rgba(43, 33, 24, 0.14));
    }
    .chart .b.sel { opacity: 1; filter: brightness(0.95); }
    .chart .b.ok { fill: #84B77C; }
    .chart .b.bad { fill: #EB7A65; }
    .tip-guide, .chart .tip-guide {
      stroke: var(--ink);
      stroke-width: 1.1;
      stroke-dasharray: 2 2;
      opacity: 0.55;
    }
    .tip-pill, .chart .tip-pill { fill: #2B2118; }
    .tip-txt, .chart .tip-txt {
      fill: #FFFBF1;
      font: 800 9.5px/1 var(--f-body);
      font-variant-numeric: tabular-nums;
    }
    .chart .lim {
      stroke: var(--muted);
      stroke-width: 1.4;
      stroke-dasharray: 4 4;
      opacity: 0.7;
    }
    .ax, .chart .ax {
      fill: var(--muted);
      font: 700 10.5px var(--f-body);
    }
    .chart .halo {
      paint-order: stroke;
      stroke: var(--card);
      stroke-width: 3px;
    }
    .chart svg {
      width: 100%;
      height: auto;
      display: block;
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="house-app">
    <div class="house-scroll-body">
      <!-- 1. BANNER 2.5D LỚN DUY NHẤT (CUỘN MƯỢT ĐỂ NHƯỜNG KHÔNG GIAN CHO PHÂN TÍCH & ALBUM — QĐ 355) -->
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

      <!-- 2. BẢNG PHÂN TÍCH HƯỚNG B: TỔNG QUAN CÂN BẰNG & ALBUM ẢNH (QĐ 355) -->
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
let REAL_INCOME = ${monthlyIncome || 0};
let REAL_SAVED = ${savedAmount || 0};
let REAL_CATS = ${JSON.stringify(categorySpent)};
let STREAK = ${streak || 0};
let IS_MASKED = ${isMasked ? 'true' : 'false'};
let REAL_PHOTOS = ${JSON.stringify(photos || [])};
let REAL_ITEMS = ${JSON.stringify(monthItems || [])};
let pendingBooth = false;
const bs = { closed: false, flash: 0, pigIn: false };

function postMsg(obj){
  try{
    const p=JSON.stringify(obj);
    if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(p);
    else if(window.parent)window.parent.postMessage(p,'*');
  }catch(e){}
}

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

/* DỮ LIỆU TÀI CHÍNH ĐẦY ĐỦ 9 CHI + 6 THU THEO 6 PHÒNG (QĐ 345–348) */
const CATS={
  an:{n:'Ăn uống',room:'bep',c:'#F5CE5B'},
  mua:{n:'Mua sắm',room:'khach',c:'#F4A9BC'},
  di:{n:'Đi lại',room:'lamviec',c:'#8EC0E4'},
  ngu:{n:'Cá nhân',room:'ngu',c:'#8FC4AE'}
};
const ROOM_WEIGHT={an:0.40,mua:0.25,di:0.15,ngu:0.20};
function roomWeeklyLimit(M,roomCat){
  const incomeWeek = M.income > 0 ? Math.round(M.income / 4) : 0;
  const baseWeek = Math.max(LIMIT > 0 ? LIMIT * 7 : 0, incomeWeek, 1000000);
  return Math.max(50000, Math.round(baseWeek * (ROOM_WEIGHT[roomCat] || 0.25)));
}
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
    txId: it.id ? String(it.id) : '',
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
  const income = (REAL_INCOME || 0) + sumIncomeItems;
  return MC[m]={m,days,items,incomeItems,dayTot,incomeDayTot,cat,weeks:wk.slice(0,Math.ceil(days/7)),incomeWeeks:incWk.slice(0,Math.ceil(days/7)),total,income,incomeSum:sumIncomeItems,over:dayTot.filter(v=>v>LIMIT).length};
}
const catWeeks=(M,k)=>{const w=Array(M.weeks.length).fill(0);M.items.forEach(it=>{if(it.cat===k)w[Math.min(w.length-1,((it.d-1)/7)|0)]+=it.amt});return w};
const dayLabels=n=>Array.from({length:n},(_,i)=>String(i+1));
const weekLabels=n=>Array.from({length:n},(_,i)=>'T'+(i+1));

/* Capsule Bar Chart + Floating Tooltip Pill (QĐ 349) */
function barsSVG(vals,limit,labels,every,aria,limLabel,selIdx,forceOk){
  const VW=320,VH=104,pt=22,pb=16,pl=6,pr=6,n=vals.length||1;
  const max=Math.max(limit*1.1,...vals,10000)*1.04,bh=VH-pt-pb,bw=(VW-pl-pr)/n,gap=n>12?2.5:10;
  const rawW=Math.max(4,bw-gap),w=n<=6?Math.min(24,rawW):rawW,rad=Math.min(w/2,12);
  let s=\`<svg viewBox="0 0 \${VW} \${VH}" role="img" aria-label="\${aria}">\`,tip='';
  vals.forEach((v,i)=>{
    const x=pl+i*bw+(bw-w)/2,h=v>0?Math.min(bh,Math.max(Math.min(bh,rad*1.1),v/max*bh)):0;
    const y=pt+bh-h,isSel=selIdx===i?' sel':'',barCls=forceOk?'ok':(v>limit?'bad':'ok');
    s+=\`<rect class="track" x="\${x.toFixed(1)}" y="\${pt}" width="\${w.toFixed(1)}" height="\${bh}" rx="\${rad.toFixed(1)}"/>\`;
    s+=\`<rect class="b \${barCls}\${isSel}" data-bar="\${i}" data-val="\${v}" data-lbl="\${labels[i]||''}" x="\${x.toFixed(1)}" y="\${y.toFixed(1)}" width="\${w.toFixed(1)}" height="\${h.toFixed(1)}" rx="\${rad.toFixed(1)}"/>\`;
    if(i%every===0)s+=\`<text class="ax" x="\${(x+w/2).toFixed(1)}" y="\${VH-3}" text-anchor="middle">\${labels[i]}</text>\`;
    if(selIdx===i){
      const cx=x+w/2,txt=fmt(v)+'đ',pw=Math.max(38,txt.length*5.4+12),tx=Math.max(pl+pw/2,Math.min(VW-pr-pw/2,cx));
      const py=Math.max(1,y-19);
      tip=\`<line class="tip-guide" x1="\${cx.toFixed(1)}" x2="\${cx.toFixed(1)}" y1="\${(py+14).toFixed(1)}" y2="\${y.toFixed(1)}"/><rect class="tip-pill" fill="#2B2118" x="\${(tx-pw/2).toFixed(1)}" y="\${py.toFixed(1)}" width="\${pw.toFixed(1)}" height="14" rx="7"/><text class="tip-txt" fill="#FFFBF1" x="\${tx.toFixed(1)}" y="\${(py+10).toFixed(1)}" text-anchor="middle">\${txt}</text>\`;
    }
  });
  const ly=(pt+bh*(1-limit/max)).toFixed(1);
  return s+\`<line class="lim" x1="\${pl}" x2="\${VW-pr}" y1="\${ly}" y2="\${ly}"/><text class="ax halo" x="\${VW-pr}" y="\${(ly-3)}" text-anchor="end">\${limLabel||'ngưỡng '+fmtK(limit)}</text>\${tip}</svg>\`;
}

function insight(id,M){
  if(id==='sanh')return 'Chi: '+fmtK(M.total)+' đ · Thu: '+fmtK(M.income)+' đ';
  const r=HR[id],roomCat=id==='bep'?'an':id==='khach'?'mua':id==='lamviec'?'di':id==='ngu'?'ngu':null;
  if(roomCat)return r.n+': '+fmtK(M.cat[roomCat]||0)+' đ';
  return r.n+': '+(Array.isArray(REAL_PHOTOS)?REAL_PHOTOS.length:0)+' ảnh';
}
const ICO={
  sanh:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5L7 2l5 4.5v5.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6.5Z"/></svg>',
  pie:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 8A5.2 5.2 0 1 1 6 1.8V7h6.2Z"/><path d="M8.5 1.8A5.2 5.2 0 0 1 12.2 5.5H8.5V1.8Z"/></svg>',
  trend:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10.5l3.3-3.3 2.2 2 4.5-4.7M9.2 4.5H12v2.8"/></svg>',
  cal:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.8" width="10" height="9.2" rx="1.6"/><path d="M4.6 1.8v2M9.4 1.8v2M2 5.6h10"/></svg>',
  anh:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="3.5" width="10.4" height="7.5" rx="1.6"/><circle cx="7" cy="7.3" r="2"/></svg>',
  down:'<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2v9.5M3.5 8 7 11.5 10.5 8"/></svg>',
  up:'<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12V2.5M3.5 6 7 2.5 10.5 6"/></svg>',
  bar:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12V7.5M7 12V3M11.5 12V5.5"/></svg>',
  scale:'<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2.2v9.6M4.2 11.8h5.6M2.2 5l4.8-1.4L11.8 5"/><path d="M1.6 8.6a1.8 1.8 0 0 0 3.2 0L3.2 5 1.6 8.6ZM9.2 8.6a1.8 1.8 0 0 0 3.2 0L10.8 5 9.2 8.6Z"/></svg>'
};
const SLICE_PAL=['#F5CE5B','#F4A9BC','#8EC0E4','#A5C484','#C8B6E2','#F4AE7C','#8FC4AE'];
const CAT_META={
  an_uong:{n:'Ăn uống',c:'#F5CE5B',p:'<path d="M3.5 2v4a1.8 1.8 0 0 0 3.6 0V2M5.3 6v6M10.2 2v10"/>'},
  cafe:{n:'Cà phê',c:'#F4AE7C',p:'<path d="M3 5h6.2v3.6a3 3 0 0 1-6.2 0V5ZM9.2 6h1.2a1.4 1.4 0 0 1 0 2.8H9.2M3.5 11.8h5.5"/>'},
  di_chuyen:{n:'Đi lại',c:'#8EC0E4',p:'<path d="M2.4 8.2l1.1-3.1a1.2 1.2 0 0 1 1.1-.8h4.8a1.2 1.2 0 0 1 1.1.8l1.1 3.1"/><rect x="1.8" y="8" width="10.4" height="2.4" rx="1"/><circle cx="4.1" cy="11.2" r="1.1"/><circle cx="9.9" cy="11.2" r="1.1"/>'},
  nha_cua:{n:'Nhà cửa',c:'#C8B6E2',p:'<path d="M2.2 6.8L7 2.5l4.8 4.3v4.7a.8.8 0 0 1-.8.8H3a.8.8 0 0 1-.8-.8V6.8Z"/>'},
  mua_sam:{n:'Mua sắm',c:'#F4A9BC',p:'<path d="M3 5h8l-.6 6.8H3.6L3 5Z"/><path d="M5.2 5V3.6a1.8 1.8 0 0 1 3.6 0V5"/>'},
  giai_tri:{n:'Giải trí',c:'#F4A9BC',p:'<path d="M7 2.2l1.4 2.9 3.2.5-2.3 2.2.5 3.2L7 9.5 4.2 11l.5-3.2-2.3-2.2 3.2-.5L7 2.2Z"/>'},
  suc_khoe:{n:'Sức khỏe',c:'#F29C9C',p:'<path d="M7 11.5s-4.2-2.5-4.2-5.4a2.3 2.3 0 0 1 4.2-1.3 2.3 2.3 0 0 1 4.2 1.3c0 2.9-4.2 5.4-4.2 5.4Z"/>'},
  gia_dinh:{n:'Gia đình',c:'#A5C484',p:'<circle cx="5" cy="5" r="1.6"/><circle cx="9.3" cy="5.5" r="1.3"/><path d="M2.4 11.4a2.6 2.6 0 0 1 5.2 0M8 11.4a2.1 2.1 0 0 1 3.6 0"/>'},
  thu_cung:{n:'Thú cưng',c:'#8FC4AE',p:'<circle cx="4" cy="5" r="1"/><circle cx="7" cy="3.8" r="1"/><circle cx="10" cy="5" r="1"/><path d="M4.2 10.6c0-1.7 1.3-2.9 2.8-2.9s2.8 1.2 2.8 2.9c0 .8-.7 1.3-1.5 1.3H5.7c-.8 0-1.5-.5-1.5-1.3Z"/>'},
  hoc_tap:{n:'Học tập',c:'#9DC7E8',p:'<path d="M2 5.5l5-2.4 5 2.4-5 2.4-5-2.4Z"/><path d="M4.2 6.8v2.8c0 .8 1.3 1.4 2.8 1.4s2.8-.6 2.8-1.4V6.8"/>'},
  khac:{n:'Khác',c:'#C9C1B2',p:'<circle cx="3.8" cy="7" r=".9"/><circle cx="7" cy="7" r=".9"/><circle cx="10.2" cy="7" r=".9"/>'},
  luong:{n:'Lương',c:'#8FC4AE',p:'<rect x="2" y="3.5" width="10" height="7" rx="1.6"/><path d="M8.8 7h1.6"/>'},
  base_inc:{n:'Thu nền',c:'#A5C484',p:'<rect x="2" y="3.5" width="10" height="7" rx="1.6"/><path d="M8.8 7h1.6"/>'},
  thuong:{n:'Thưởng',c:'#F5CE5B',p:'<circle cx="7" cy="5.5" r="2.8"/><path d="M5.2 8v3.6L7 10.4l1.8 1.2V8"/>'},
  duoc_cho:{n:'Biếu tặng',c:'#F4A9BC',p:'<rect x="2.6" y="6" width="8.8" height="5.5" rx=".8"/><path d="M2.2 4.5h9.6v1.5H2.2ZM7 4.5v7"/>'},
  dau_tu:{n:'Đầu tư',c:'#8EC0E4',p:'<path d="M2.2 10l3.1-3.1 2 1.9 4.5-4.6M8.8 4.2h3v3"/>'},
  ban_do:{n:'Bán đồ',c:'#C8B6E2',p:'<path d="M2.5 7.2V3.2h4l5 5-4 4-5-5Z"/><circle cx="4.8" cy="5.4" r=".7"/>'},
  thu_khac:{n:'Thu khác',c:'#9FD6C2',p:'<circle cx="7" cy="7" r="4.6"/><path d="M7 4.6v4.8M5.4 6.2h3.2"/>'}
};
function catInfo(rawKey, idx){
  const k = rawKey || 'khac';
  const m = CAT_META[k];
  return {
    k,
    n: m ? m.n : 'Khác',
    c: m ? m.c : SLICE_PAL[(idx || 0) % SLICE_PAL.length],
    p: m ? m.p : CAT_META.khac.p
  };
}
function catIconSVG(pathStr, size){
  return \`<svg width="\${size}" height="\${size}" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\${pathStr}</svg>\`;
}
/* Biểu đồ 1: 3D Extruded Segmented Donut (QĐ 352) */
function donutSVG(slices,centerTop,centerSub,selKey){
  const CX=72,CY=70,R=49,C=2*Math.PI*R,tot=slices.reduce((a,s)=>a+s.val,0);
  const nonZero=slices.filter(s=>s.val>0);
  if(tot<=0||!nonZero.length){
    return \`<svg class="da-donut-svg" viewBox="0 0 144 148" role="img" aria-label="Biểu đồ tỷ trọng trống"><circle cx="\${CX}" cy="\${CY+4}" r="\${R}" fill="none" stroke="var(--line)" stroke-width="15" opacity="0.35"/><circle cx="\${CX}" cy="\${CY}" r="\${R}" fill="none" stroke="var(--line)" stroke-width="15"/><text x="\${CX}" y="\${CY-1}" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)">0 đ</text><text x="\${CX}" y="\${CY+16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">0%</text></svg>\`;
  }
  const segGap=nonZero.length>1?21:0;
  let off=0,bases='',segs='',icons='';
  nonZero.forEach(sl=>{
    const frac=sl.val/tot,raw=frac*C,draw=Math.max(2,raw-segGap),isSel=selKey===sl.k,sw=isSel?17:15;
    const midA=-Math.PI/2+((off+raw/2)/C)*2*Math.PI;
    const pop=isSel?4.5:0,dx=Math.cos(midA)*pop,dy=Math.sin(midA)*pop;
    bases+=\`<circle cx="\${CX}" cy="\${CY}" r="\${R}" fill="none" stroke="\${sl.color}" stroke-width="\${sw}" stroke-linecap="round" stroke-dasharray="\${draw.toFixed(2)} \${(C-draw).toFixed(2)}" stroke-dashoffset="\${(-(off+segGap/2)).toFixed(2)}" opacity="0.34" transform="translate(\${dx.toFixed(1)},\${(dy+4.5).toFixed(1)}) rotate(-90 \${CX} \${CY})"/>\`;
    segs+=\`<circle class="dn-seg" data-slice="\${sl.k}" cx="\${CX}" cy="\${CY}" r="\${R}" fill="none" stroke="\${sl.color}" stroke-width="\${sw}" stroke-linecap="round" stroke-dasharray="\${draw.toFixed(2)} \${(C-draw).toFixed(2)}" stroke-dashoffset="\${(-(off+segGap/2)).toFixed(2)}" transform="translate(\${dx.toFixed(1)},\${dy.toFixed(1)}) rotate(-90 \${CX} \${CY})"/>\`;
    if(raw>=24 && sl.p){
      const ix=CX+dx+R*Math.cos(midA),iy=CY+dy+R*Math.sin(midA);
      icons+=\`<g data-slice="\${sl.k}" style="cursor:pointer;color:#2B2118" transform="translate(\${(ix-5.5).toFixed(1)},\${(iy-5.5).toFixed(1)}) scale(0.78)" fill="none" stroke="#2B2118" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\${sl.p}</g>\`;
    }
    off+=raw;
  });
  return \`<svg class="da-donut-svg" viewBox="0 0 144 148" role="img" aria-label="Biểu đồ phân bổ">\${bases}\${segs}\${icons}<text x="\${CX}" y="\${CY-1}" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)">\${centerTop}</text><text x="\${CX}" y="\${CY+16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">\${centerSub}</text></svg>\`;
}
/* Biểu đồ 2: Đường Tích Lũy vs Hạn Mức (Burn-Rate Pace Curve — không dùng SVG gradient url(#...) tránh fallback đen WebKit — QĐ 353) */
function paceChartSVG(dayVals,endDay,monthCap,monthDays,isIncome,selIdx){
  const n=Math.max(1,endDay),cum=[];
  let run=0;
  for(let i=0;i<n;i++){run+=(dayVals[i]||0);cum.push(run)}
  const idealEnd=Math.round((monthCap||0)*(n/Math.max(1,monthDays)));
  const lastVal=cum[n-1]||0;
  const maxY=Math.max(idealEnd,lastVal,10000)*1.18;
  const VW=320,VH=112,pt=22,pb=18,pl=8,pr=8,cw=VW-pl-pr,ch=VH-pt-pb;
  const X=i=>n>1?(pl+(i/(n-1))*cw):(pl+cw/2);
  const Y=v=>pt+ch*(1-v/maxY);
  const pts=cum.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
  const areaPts=n>1?\`\${pl},\${pt+ch} \${pts} \${X(n-1).toFixed(1)},\${pt+ch}\`:'';
  const lineCol=isIncome?'#5E9A57':(lastVal>idealEnd?'#EB7A65':'#5E9A57');
  const activeIdx=(selIdx!==null&&selIdx>=0&&selIdx<n)?selIdx:(n-1);
  const ax=X(activeIdx),ay=Y(cum[activeIdx]);
  const tipTxt='N'+(activeIdx+1)+': '+fmtK(cum[activeIdx]);
  const pw=Math.max(46,tipTxt.length*5.6+12),tx=Math.max(pl+pw/2,Math.min(VW-pr-pw/2,ax)),py=Math.max(1,ay-19);
  const hits=cum.map((_,i)=>{
    const hw=cw/n,hx=pl+i*hw;
    return \`<rect class="pace-hit" fill="transparent" fill-opacity="0" data-pace="\${i}" x="\${hx.toFixed(1)}" y="\${pt}" width="\${hw.toFixed(1)}" height="\${ch}"/>\`;
  }).join('');
  const areaHTML=areaPts?\`<polygon fill="\${lineCol}" fill-opacity="0.14" stroke="none" points="\${areaPts}"/>\`:'';
  const idealLine=n>1?\`<line class="pace-ideal" x1="\${X(0).toFixed(1)}" y1="\${Y(0).toFixed(1)}" x2="\${X(n-1).toFixed(1)}" y2="\${Y(idealEnd).toFixed(1)}"/>\`:'';
  const polyLine=n>1?\`<polyline class="pace-line" stroke="\${lineCol}" points="\${pts}"/>\`:'';
  return \`<svg class="pace-svg" viewBox="0 0 \${VW} \${VH}" role="img" aria-label="Tốc độ tích lũy tháng">\${areaHTML}\${idealLine}\${polyLine}<line class="tip-guide" x1="\${ax.toFixed(1)}" x2="\${ax.toFixed(1)}" y1="\${(py+14).toFixed(1)}" y2="\${(pt+ch).toFixed(1)}"/><circle cx="\${ax.toFixed(1)}" cy="\${ay.toFixed(1)}" r="4.5" fill="#FFFBF1" stroke="\${lineCol}" stroke-width="2.5"/><rect class="tip-pill" fill="#2B2118" x="\${(tx-pw/2).toFixed(1)}" y="\${py.toFixed(1)}" width="\${pw.toFixed(1)}" height="14" rx="7"/><text class="tip-txt" fill="#FFFBF1" x="\${tx.toFixed(1)}" y="\${(py+10).toFixed(1)}" text-anchor="middle">\${tipTxt}</text><text class="ax" x="\${pl}" y="\${pt+8}">\${fmtK(Math.round(maxY))}</text><text class="ax" x="\${pl}" y="\${VH-3}">N1</text><text class="ax" x="\${(VW-pr).toFixed(1)}" y="\${VH-3}" text-anchor="end">N\${n}</text>\${hits}</svg>\`;
}
/* Biểu đồ 3: Hành Vi Chi / Thu Theo Thứ Trong Tuần T2–CN (QĐ 354) */
function weekdayChartSVG(wdVals,selWd,isIncome){
  const VW=320,VH=106,pt=22,pb=16,pl=8,pr=8,n=7,cw=VW-pl-pr,bw=cw/n,w=24,rad=12,bh=VH-pt-pb;
  const max=Math.max(...wdVals,10000)*1.14;
  let peakIdx=0;
  for(let i=1;i<n;i++){if(wdVals[i]>wdVals[peakIdx])peakIdx=i}
  const hasPeak=wdVals[peakIdx]>0;
  const lbls=['T2','T3','T4','T5','T6','T7','CN'];
  let s=\`<svg viewBox="0 0 \${VW} \${VH}" role="img" aria-label="Theo thứ trong tuần">\`,tip='';
  wdVals.forEach((v,i)=>{
    const x=pl+i*bw+(bw-w)/2,h=v>0?Math.min(bh,Math.max(Math.min(bh,rad*1.1),v/max*bh)):0,y=pt+bh-h;
    const col=isIncome?((hasPeak&&i===peakIdx)?'#5E9A57':'#84B77C'):((hasPeak&&i===peakIdx)?'#EB7A65':(i>=5?'#F4A9BC':'#F5CE5B'));
    const isSel=selWd===i?' sel':'';
    s+=\`<rect class="track" x="\${x.toFixed(1)}" y="\${pt}" width="\${w}" height="\${bh}" rx="\${rad}"/>\`;
    if(h>0)s+=\`<rect class="b\${isSel}" data-wd="\${i}" x="\${x.toFixed(1)}" y="\${y.toFixed(1)}" width="\${w}" height="\${h.toFixed(1)}" rx="\${rad}" style="fill:\${col}"/>\`;
    else s+=\`<rect class="pace-hit" fill="transparent" fill-opacity="0" data-wd="\${i}" x="\${x.toFixed(1)}" y="\${pt}" width="\${w}" height="\${bh}"/>\`;
    s+=\`<text class="ax" x="\${(x+w/2).toFixed(1)}" y="\${VH-3}" text-anchor="middle">\${lbls[i]}</text>\`;
    if(selWd===i){
      const cx=x+w/2,txt=lbls[i]+': '+fmtK(v),pw=Math.max(42,txt.length*5.5+12),tx=Math.max(pl+pw/2,Math.min(VW-pr-pw/2,cx)),py=Math.max(1,y-19);
      tip=\`<line class="tip-guide" x1="\${cx.toFixed(1)}" x2="\${cx.toFixed(1)}" y1="\${(py+14).toFixed(1)}" y2="\${y.toFixed(1)}"/><rect class="tip-pill" fill="#2B2118" x="\${(tx-pw/2).toFixed(1)}" y="\${py.toFixed(1)}" width="\${pw.toFixed(1)}" height="14" rx="7"/><text class="tip-txt" fill="#FFFBF1" x="\${tx.toFixed(1)}" y="\${(py+10).toFixed(1)}" text-anchor="middle">\${txt}</text>\`;
    }
  });
  return s+tip+'</svg>';
}
const S={month:${currentMonth || 11},grain:'tuan',viewMode:'overview',rhythmTab:'pace',sel:'sanh',stage:'house',flow:'expense',selBar:null,selSlice:null,selPace:null,selWd:null,v:null};
const itemsWeeks=(M,list)=>{const w=Array(M.weeks.length).fill(0);list.forEach(it=>{w[Math.min(w.length-1,((it.d-1)/7)|0)]+=it.amt});return w};
function viewFor(id){
  const M=month(S.month),norm=(a,l)=>a.map(v=>({v:Math.min(1,v/(l*1.15)),over:v>l}));
  const kinds=(cat,n)=>{const pool=M.items.filter(i=>!cat||i.cat===cat).sort((a,b)=>b.amt-a.amt),out=[];
    pool.forEach(i=>{if(!out.includes(i.kind))out.push(i.kind)});M.items.forEach(i=>{if(!out.includes(i.kind))out.push(i.kind)});
    while(out.length<n)out.push('coin');return out.slice(0,n)};
  switch(id){
    case 'sanh':return{mini:norm(M.dayTot.slice(-12),LIMIT),frames:kinds(null,2)};
    case 'bep':return{mini:norm(catWeeks(M,'an'),roomWeeklyLimit(M,'an')),frames:kinds('an',2)};
    case 'khach':return{mini:norm(catWeeks(M,'mua'),roomWeeklyLimit(M,'mua')),frames:kinds('mua',2)};
    case 'lamviec':return{mini:norm(catWeeks(M,'di'),roomWeeklyLimit(M,'di')),frames:kinds('di',2)};
    case 'ngu':return{mini:norm(catWeeks(M,'ngu'),roomWeeklyLimit(M,'ngu')),frames:kinds('ngu',2)};
    default:return{mini:[],frames:kinds(null,5)};
  }
}

function panelHTML(){
  const M=month(S.month),isIncome=(S.flow==='income'),isAlbum=(S.viewMode==='album');
  const esc = v => String(v || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const fallbackKey = it => it.rawCat || (isIncome ? 'thu_khac' : (it.cat === 'di' ? 'di_chuyen' : it.cat === 'mua' ? 'mua_sam' : it.cat === 'ngu' ? 'khac' : 'an_uong'));

  // 1. Gom nhóm theo từng danh mục thật (Chi tách hoàn toàn Thu)
  const baseItems = (isIncome ? M.incomeItems : M.items).map(it => ({
    ...it,
    catKey: fallbackKey(it)
  })).sort((a,b) => b.d - a.d || b.amt - a.amt);

  const byCat = new Map();
  baseItems.forEach(it => {
    byCat.set(it.catKey, (byCat.get(it.catKey) || 0) + it.amt);
  });
  if(isIncome && (REAL_INCOME || 0) > 0){
    byCat.set('base_inc', (byCat.get('base_inc') || 0) + REAL_INCOME);
  }
  const activeCatList = Array.from(byCat.entries())
    .filter(([, val]) => val > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([k, val], idx) => {
      const info = catInfo(k, idx);
      return { k, n: info.n, val, color: info.c, p: info.p };
    });

  const activeCat = (S.selSlice && byCat.has(S.selSlice)) ? S.selSlice : null;
  const filteredItems = activeCat ? baseItems.filter(it => it.catKey === activeCat) : baseItems;
  const totalTxCount = (M.items ? M.items.length : 0) + (M.incomeItems ? M.incomeItems.length : 0);

  // 2. Thanh Chuyển 2 Chế Độ Dính Gọn (Hướng B: Tổng quan | Album ảnh)
  const viewTabsHTML = \`<div class="da-view-tabs" role="tablist"><button class="da-view-tab" type="button" data-viewmode="overview" aria-pressed="\${!isAlbum}">Tổng quan</button><button class="da-view-tab" type="button" data-viewmode="album" aria-pressed="\${isAlbum}">Album ảnh<span class="da-view-badge">\${totalTxCount}</span></button></div>\`;
  const stickyDockHTML = \`<div class="da-sticky-dock"><div class="da-dock-top"><div class="da-month-pill">\${ICO.sanh}<span>Tháng \${M.m}</span></div>\${viewTabsHTML}</div></div>\`;

  const flowToggle = \`<div class="da-flow-toggle" role="tablist"><button class="flow-btn" type="button" data-flow="expense" aria-pressed="\${S.flow==='expense'}">\${ICO.up} Chi</button><button class="flow-btn" type="button" data-flow="income" aria-pressed="\${S.flow==='income'}">\${ICO.down} Thu</button></div>\`;
  const allChip = \`<button class="da-cat-btn" type="button" data-slice="__all__" aria-pressed="\${!activeCat}">Tất cả</button>\`;
  const catFilterChips = activeCatList.map(sl => {
    const pressed = activeCat === sl.k;
    return \`<button class="da-cat-btn" type="button" data-slice="\${esc(sl.k)}" aria-pressed="\${pressed}" style="background:\${pressed?sl.color:sl.color+'55'}">\${catIconSVG(sl.p, 15)}<span>\${esc(sl.n)}</span></button>\`;
  }).join('');
  const catRowHTML = \`<div class="da-cat-row">\${allChip}\${catFilterChips}</div>\`;

  // Mốc ngày cuối trong tháng đang xem
  const nowObj = new Date();
  const endDay = (M.m === (nowObj.getMonth() + 1) && SELECTED_YEAR === nowObj.getFullYear())
    ? Math.max(1, Math.min(M.days, nowObj.getDate()))
    : M.days;

  if(isAlbum){
    // TAB 2 (HƯỚNG B): ALBUM ẢNH & TEM GIAO DỊCH CHUYÊN BIỆT
    const pad2 = n => (n < 10 ? '0' + n : String(n));
    const selWd = (S.selWd !== null && S.selWd >= 0 && S.selWd < 7) ? S.selWd : null;
    const yrNow = SELECTED_YEAR || new Date().getFullYear();
    const gridItems = selWd !== null
      ? filteredItems.filter(it => ((new Date(yrNow, M.m - 1, it.d).getDay() + 6) % 7) === selWd)
      : filteredItems;
    const dayGroups = [];
    const dayMap = new Map();
    gridItems.forEach((it, idx) => {
      if(!dayMap.has(it.d)){
        const g = { d: it.d, items: [] };
        dayMap.set(it.d, g);
        dayGroups.push(g);
      }
      dayMap.get(it.d).items.push({ ...it, _ci: catInfo(it.catKey, idx) });
    });
    const noPhotosHint = (!isIncome && !activeCat && selWd === null && (!Array.isArray(REAL_PHOTOS) || REAL_PHOTOS.length === 0))
      ? \`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0"><span style="font:600 13px var(--f-body);color:var(--muted)">Chưa có bức ảnh nào trong tháng này</span><button class="da-pill-cta" type="button" id="goBooth">Chụp ngay</button></div>\`
      : '';
    const wireLine='<svg class="da-wire-svg" viewBox="0 0 320 11" preserveAspectRatio="none" aria-hidden="true"><path d="M0,2 Q160,10 320,2" fill="none" stroke="rgba(43,33,24,0.22)" stroke-width="1.3"/></svg>';
    const gridBodyHTML = dayGroups.length
      ? \`<div class="da-day-list">\` + dayGroups.map(g => {
          let shelves='';
          for(let i=0;i<g.items.length;i+=3){
            const chunk=g.items.slice(i,i+3);
            const tilesHTML = chunk.map(it => {
              const txAttr = it.txId ? \` data-txid="\${esc(it.txId)}"\` : '';
              const fallbackTile = \`<span class="da-tile-ico" style="\${it.photoUrl?'display:none;':''}width:100%;height:100%;background:\${it._ci.c}44">\${catIconSVG(it._ci.p, 24)}</span>\`;
              const inner = it.photoUrl
                ? \`<img src="\${esc(it.photoUrl)}" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='grid';" />\${fallbackTile}<span class="da-tile-amt">\${fmtK(it.amt)}</span>\`
                : \`\${fallbackTile}<span class="da-tile-amt">\${fmtK(it.amt)}</span>\`;
              return \`<button class="da-tx-tile da-stamp-tile" type="button"\${txAttr}><span class="da-pin" aria-hidden="true"></span><div class="da-stamp-inner">\${inner}</div></button>\`;
            }).join('');
            shelves+=\`<div class="da-wire-shelf">\${wireLine}<div class="da-day-grid">\${tilesHTML}</div></div>\`;
          }
          return \`<div class="da-day-group"><div class="da-day-lbl">\${pad2(g.d)}/\${pad2(M.m)}</div>\${shelves}</div>\`;
        }).join('') + \`</div>\`
      : \`<span style="font:600 13.5px var(--f-body);color:var(--muted)">Không có giao dịch nào</span>\`;

    const albumFilterCard = \`<div style="display:flex;flex-direction:column;gap:8px;padding:2px 0"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px">\${flowToggle}<span class="da-leg-val">\${gridItems.length} mục</span></div>\${catRowHTML}</div>\`;
    const detailCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.anh} Tem ảnh giao dịch</span><span class="da-leg-val">\${gridItems.length} ảnh</span></div>\${noPhotosHint}\${gridBodyHTML}</section>\`;
    return \`<div class="da-flow">\${stickyDockHTML}\${albumFilterCard}\${detailCardHTML}</div>\`;
  }

  // TAB 1 (HƯỚNG B): TỔNG QUAN CÂN BẰNG THU – CHI – MỤC TIÊU (3 SECTION GỌN SẠCH)
  // Section 1: Thẻ Cân bằng Thu – Chi & Mục tiêu
  const netBalance = (M.income || 0) - (M.total || 0);
  const netCls = netBalance >= 0 ? 'ok' : 'bad';
  const netTxt = (netBalance < 0 && !IS_MASKED ? '-' : '') + fmtK(Math.abs(netBalance));
  const monthCapAll = Math.max(LIMIT * M.days, 100000);
  const usedPct = Math.min(100, Math.round((M.total / monthCapAll) * 100));
  const rawUsedPct = Math.round((M.total / monthCapAll) * 100);
  const daysLeft = Math.max(1, M.days - endDay + 1);
  const remainBudget = monthCapAll - M.total;
  const safeDaily = Math.max(0, Math.round(remainBudget / daysLeft));
  const goalFillCol = remainBudget >= 0 ? (usedPct >= 85 ? '#F4B93B' : '#5E9A57') : '#EB7A65';
  const coachMsg = IS_MASKED
    ? 'Đang ẩn số liệu · Chạm biểu tượng kính để mở khóa cân bằng tháng'
    : M.total === 0
      ? ('Tháng mới nhẹ nhàng · Giữ mức ≤ ' + fmtK(LIMIT) + '/ngày để đạt mục tiêu')
      : remainBudget >= 0
        ? ('Còn ' + daysLeft + ' ngày · Giữ mức ≤ ' + fmtK(safeDaily) + '/ngày để đạt mục tiêu')
        : ('Đã vượt hạn mức ' + fmtK(Math.abs(remainBudget)) + ' · Nên tạm hãm khoản chưa cần');
  const balanceBadge = remainBudget >= 0
    ? \`<span class="da-leg-val ok">Trong hạn mức</span>\`
    : \`<span class="da-leg-val bad">Vượt hạn mức</span>\`;
  const balanceCardHTML = \`<section class="da-balance-card"><div class="da-card-head"><span class="da-card-title">\${ICO.scale} Cân bằng tháng \${M.m}</span>\${balanceBadge}</div><div class="da-bal-grid"><div class="da-bal-col"><span class="da-bal-lbl">Đã thu</span><span class="da-bal-val ok">\${fmtK(M.income)}</span></div><div class="da-bal-col"><span class="da-bal-lbl">Đã chi</span><span class="da-bal-val">\${fmtK(M.total)}</span></div><div class="da-bal-col"><span class="da-bal-lbl">Còn lại</span><span class="da-bal-val \${netCls}">\${netTxt}</span></div></div><div class="da-goal-wrap"><div class="da-goal-meta"><span>Hạn mức tháng: \${fmtK(monthCapAll)}</span><span>Đã dùng \${rawUsedPct}%</span></div><div class="da-goal-bar"><i class="da-goal-fill" style="width:\${usedPct}%;background:\${goalFillCol}"></i></div></div><div class="da-coach-tip"><i class="da-coach-dot" style="background:\${goalFillCol}"></i><span>\${coachMsg}</span></div></section>\`;

  // Section 2: Phân bổ danh mục (3D Segmented Donut + Bảng xếp hạng + Gạt Chi/Thu)
  const totalModeVal = isIncome ? M.income : M.total;
  const donutSlices = activeCatList.length <= 6
    ? activeCatList
    : [
        ...activeCatList.slice(0, 5),
        {
          k: '_other_slices',
          n: 'Khác',
          val: activeCatList.slice(5).reduce((a, b) => a + b.val, 0),
          color: CAT_META.khac.c,
          p: CAT_META.khac.p
        }
      ];
  const selSliceObj = activeCat ? activeCatList.find(s => s.k === activeCat) : null;
  const heroVal = selSliceObj ? selSliceObj.val : totalModeVal;
  const selPct = selSliceObj && totalModeVal > 0 ? Math.round(selSliceObj.val / totalModeVal * 100) : 0;
  const heroSub = selSliceObj
    ? (esc(selSliceObj.n) + ' · ' + selPct + '%')
    : (isIncome ? 'Tổng thu' : 'Tổng chi');
  const maxCatVal = Math.max(1, ...(activeCatList.map(s => s.val)));
  const rankListHTML = activeCatList.length
    ? \`<div class="da-rank-list">\` + activeCatList.map(sl => {
        const pct = totalModeVal > 0 ? Math.max(1, Math.round(sl.val / totalModeVal * 100)) : 0;
        const barW = Math.max(6, Math.round(sl.val / maxCatVal * 100));
        const pressed = activeCat === sl.k;
        return \`<button class="da-rank-row" type="button" data-slice="\${esc(sl.k)}" aria-pressed="\${pressed}"><span class="da-rank-ico" style="background:\${sl.color}">\${catIconSVG(sl.p, 17)}</span><div class="da-rank-mid"><span class="da-rank-name">\${esc(sl.n)}</span><div class="da-rank-bar"><i style="width:\${barW}%;background:\${sl.color}"></i></div></div><div class="da-rank-amt"><b>\${fmtK(sl.val)} đ</b><small>\${pct}%</small></div></button>\`;
      }).join('') + \`</div>\`
    : \`<span style="font:600 13.5px var(--f-body);color:var(--muted)">Chưa có số liệu tháng này</span>\`;
  const donutCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.pie} Phân bổ \${isIncome?'thu':'chi'}</span>\${flowToggle}</div>\${catRowHTML}<div class="da-donut-wrap">\${donutSVG(donutSlices, fmtK(heroVal), heroSub, activeCat)}\${rankListHTML}</div></section>\`;

  // Dữ liệu chuỗi ngày của bộ lọc hiện tại
  const itemsDays = (list) => { const d = Array(M.days).fill(0); list.forEach(it => { d[it.d - 1] += it.amt; }); return d; };
  const allDayVals = isIncome
    ? M.incomeDayTot
    : (activeCat ? itemsDays(filteredItems) : M.dayTot);
  const weekVals = isIncome
    ? M.incomeWeeks
    : (activeCat ? itemsWeeks(M, filteredItems) : M.weeks);
  const roomBucket = activeCat && filteredItems[0] ? filteredItems[0].cat : null;

  // Section 3: Xu hướng tháng (1 thẻ duy nhất gộp 4 chế độ: Tốc độ | 4 Tuần | 7 Ngày | Thứ)
  const rTab = S.rhythmTab || 'pace';
  const rhythmTabs = \`<div class="da-chip-row"><button class="da-chip" type="button" data-rhythm="pace" aria-pressed="\${rTab==='pace'}">Tốc độ</button><button class="da-chip" type="button" data-rhythm="tuan" data-grain="tuan" aria-pressed="\${rTab==='tuan'}">4 Tuần</button><button class="da-chip" type="button" data-rhythm="ngay7" data-grain="ngay7" aria-pressed="\${rTab==='ngay7'}">7 Ngày</button><button class="da-chip" type="button" data-rhythm="weekday" aria-pressed="\${rTab==='weekday'}">Thứ</button></div>\`;

  let rhythmBadge = '', rhythmBody = '';
  if(rTab === 'pace'){
    const monthCap = isIncome
      ? Math.max(M.income || 0, 1000000)
      : activeCat
      ? Math.max(100000, Math.round(roomWeeklyLimit(M, roomBucket) * (M.days / 7)))
      : Math.max(LIMIT * M.days, 100000);
    const paceIdx = (S.selPace !== null && S.selPace >= 0 && S.selPace < endDay) ? S.selPace : (endDay - 1);
    let paceCum = 0;
    for(let i = 0; i <= paceIdx; i++) paceCum += (allDayVals[i] || 0);
    const paceAvg = Math.round(paceCum / Math.max(1, paceIdx + 1));
    const paceTarget = Math.round(monthCap * ((paceIdx + 1) / Math.max(1, M.days)));
    const paceDiff = paceTarget - paceCum;
    const paceStatus = isIncome
      ? ('Đạt ' + (monthCap > 0 ? Math.round(paceCum / monthCap * 100) : 0) + '%')
      : (paceDiff >= 0 ? ('Dư ' + fmtK(paceDiff)) : ('Vượt ' + fmtK(Math.abs(paceDiff))));
    const paceStatusCls = isIncome ? 'ok' : (paceDiff >= 0 ? 'ok' : 'bad');
    const paceLineCol = isIncome ? '#5E9A57' : (paceDiff < 0 ? '#EB7A65' : '#5E9A57');
    rhythmBadge = \`<span class="da-leg-val \${paceStatusCls}">\${paceStatus}</span>\`;
    rhythmBody = \`\${paceChartSVG(allDayVals, endDay, monthCap, M.days, isIncome, S.selPace)}<div class="pace-legend"><div class="pace-leg-items"><span class="pace-leg-it"><i class="pace-leg-sw" style="background:\${paceLineCol}"></i>Thực tế</span><span class="pace-leg-it"><i class="pace-leg-sw dash"></i>Hạn mức</span></div><span>TB: \${fmtK(paceAvg)}/ng</span></div>\`;
  } else if(rTab === 'weekday'){
    const yrNow=SELECTED_YEAR||new Date().getFullYear();
    const wdVals=Array(7).fill(0);
    for(let d=1;d<=M.days;d++){
      const dow=(new Date(yrNow,M.m-1,d).getDay()+6)%7;
      wdVals[dow]+=(allDayVals[d-1]||0);
    }
    const wdTot=wdVals.reduce((a,b)=>a+b,0);
    const wkendVal=wdVals[5]+wdVals[6],wkdayVal=wdTot-wkendVal;
    const wkendPct=wdTot>0?Math.round(wkendVal/wdTot*100):0,wkdayPct=wdTot>0?(100-wkendPct):0;
    const selWd=(S.selWd!==null&&S.selWd>=0&&S.selWd<7)?S.selWd:null;
    const wdNames=['T2','T3','T4','T5','T6','T7','CN'];
    rhythmBadge=selWd!==null
      ? \`<button class="da-clear-btn" type="button" data-wd="\${selWd}" style="width:auto;padding:3px 10px;font-size:12px">\${wdNames[selWd]}: \${fmtK(wdVals[selWd])} ×</button>\`
      : \`<span class="da-leg-val">\${wdTot>0?('Đỉnh '+wdNames[wdVals.indexOf(Math.max(...wdVals))]):'Chạm thứ'}</span>\`;
    rhythmBody=\`<div class="chart">\${weekdayChartSVG(wdVals, selWd, isIncome)}</div><div class="da-wd-split"><div class="da-wd-leg"><span><i class="da-wd-dot" style="background:\${isIncome?'#84B77C':'#F5CE5B'}"></i>Thường \${wkdayPct}%</span>\${!isIncome?'<span><i class="da-wd-dot" style="background:#F4A9BC"></i>Cuối tuần '+wkendPct+'%</span>':''}</div><span>Chạm cột để xem</span></div>\`;
  } else {
    const isWeekGrain = (rTab === 'tuan');
    const startDay = Math.max(1, endDay - 6);
    const day7Vals = [], day7Lbls = [];
    for(let d = startDay; d <= endDay; d++){
      day7Vals.push(allDayVals[d - 1] || 0);
      day7Lbls.push(d + '/' + M.m);
    }
    const vals = isWeekGrain ? weekVals : day7Vals;
    const lbls = isWeekGrain ? weekLabels(vals.length) : day7Lbls;
    const lim = isIncome
      ? Math.max(100000, Math.round((M.income || 0) / (isWeekGrain ? Math.max(1, weekVals.length) : M.days)))
      : activeCat
      ? (isWeekGrain ? Math.max(50000, Math.round(roomWeeklyLimit(M, roomBucket) * 0.6)) : Math.max(20000, Math.round(LIMIT * 0.5)))
      : (isWeekGrain ? LIMIT * 7 : LIMIT);
    rhythmBadge = \`<span class="da-leg-val">Ngưỡng \${fmtK(lim)}</span>\`;
    rhythmBody = \`<div class="chart">\${barsSVG(vals, lim, lbls, 1, 'Biểu đồ', fmtK(lim), S.selBar, isIncome)}</div>\`;
  }

  const trendCardHTML = \`<section class="da-card"><div class="da-card-head"><span class="da-card-title">\${ICO.trend} Xu hướng \${isIncome?'thu':'chi'}</span>\${rhythmBadge}</div>\${rhythmTabs}\${rhythmBody}</section>\`;

  return \`<div class="da-flow">\${stickyDockHTML}\${balanceCardHTML}\${donutCardHTML}\${trendCardHTML}</div>\`;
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
  const sb=document.querySelector('.house-scroll-body');
  const oldRow=p.querySelector('.da-cat-row');
  const savedTop=sb?sb.scrollTop:0;
  const savedLeft=oldRow?oldRow.scrollLeft:0;
  p.innerHTML=panelHTML();
  p.querySelectorAll('canvas[data-k]').forEach(cv=>photo(cv.getContext('2d'),cv.dataset.k,0,0));
  const newRow=p.querySelector('.da-cat-row');
  if(sb)sb.scrollTop=savedTop;
  if(newRow)newRow.scrollLeft=savedLeft;
}
function refresh(){
  S.v=viewFor(S.sel);paintPanel();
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
  S.sel=id;S.v=viewFor(id);
  setStage('room');
  postMsg({
    type: 'ROOM_SELECTED',
    room: { id, name: HR[id].n, subtitle: HR[id].sub }
  });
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

const panelEl=document.getElementById('panel');
if(panelEl){
  panelEl.addEventListener('click',e=>{
  const txEl=e.target.closest('[data-txid]');
  if(txEl && txEl.dataset.txid){
    postMsg({ type: 'SELECT_TRANSACTION', txId: txEl.dataset.txid });
    return;
  }
  const vmBtn=e.target.closest('[data-viewmode]');
  if(vmBtn){
    const vm=vmBtn.dataset.viewmode;
    if(vm==='overview'||vm==='album'){S.viewMode=vm;paintPanel();}
    return;
  }
  const rhBtn=e.target.closest('[data-rhythm]');
  if(rhBtn){
    const rt=rhBtn.dataset.rhythm;
    S.rhythmTab=rt;
    if(rt==='tuan'||rt==='ngay7'){S.grain=rt;}
    S.selBar=null;paintPanel();return;
  }
  const paceEl=e.target.closest('[data-pace]');
  if(paceEl){S.selPace=Number(paceEl.dataset.pace);paintPanel();return}
  const wdEl=e.target.closest('[data-wd]');
  if(wdEl){const w=Number(wdEl.dataset.wd);S.selWd=(S.selWd===w?null:w);paintPanel();return}
  const sliceBtn=e.target.closest('[data-slice]');
  if(sliceBtn){
    const k=sliceBtn.dataset.slice;
    S.selSlice=(k==='__all__' || S.selSlice===k)?null:k;
    S.selBar=null;S.selPace=null;S.selWd=null;paintPanel();return;
  }
  const flowBtn=e.target.closest('[data-flow]');
  if(flowBtn){S.flow=flowBtn.dataset.flow;S.selBar=null;S.selSlice=null;S.selPace=null;S.selWd=null;paintPanel();return}
  const barEl=e.target.closest('[data-bar]');
  if(barEl){
    S.selBar=(S.selBar===Number(barEl.dataset.bar)?null:Number(barEl.dataset.bar));
    paintPanel();
    if(rp.present){rp.mode='happy';rp.t=0;rp.dur=0.8}
    return;
  }
  const pt=e.target.closest('[data-portal]');
  if(pt){
    postMsg({ type: 'PORTAL', target: pt.dataset.portal });
    return;
  }
  const g=e.target.closest('[data-grain]');
  if(g){S.grain=g.dataset.grain;S.selBar=null;paintPanel();return}
  if(e.target.closest('#goBooth')){
    goBooth();
    return;
  }
  });
}

window.syncData = function(data) {
  if (!data) return;
  if (typeof data.dailyLimit === 'number') LIMIT = data.dailyLimit;
  if (typeof data.totalSpent === 'number') REAL_TOTAL = data.totalSpent;
  if (typeof data.monthlyIncome === 'number') REAL_INCOME = data.monthlyIncome;
  if (typeof data.savedAmount === 'number') REAL_SAVED = data.savedAmount;
  if (data.categorySpent) REAL_CATS = data.categorySpent;
  if (typeof data.streak === 'number') STREAK = data.streak;
  if (typeof data.isMasked === 'boolean') IS_MASKED = data.isMasked;
  if (typeof data.selectedYear === 'number') SELECTED_YEAR = data.selectedYear;
  if (typeof data.currentMonth === 'number') {
    if(S.month !== data.currentMonth){S.selBar=null;S.selPace=null;S.selWd=null;}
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
                } else if (data.type === 'SELECT_TRANSACTION' && onSelectTransaction && data.txId) {
                  onSelectTransaction(String(data.txId));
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

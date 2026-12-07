import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { BarChart2, BookOpen, Camera, ChevronLeft, ChevronRight, Eye, EyeOff, FileText, Home, Images, Sparkles } from 'lucide-react-native';
import { Strings } from '../../constants/strings';
import { useAuthStore } from '../../store/authStore';
import { useTransactionStore } from '../../store/transactionStore';
import { useBudgetStore } from '../../store/budgetStore';
import { useGamificationStore } from '../../store/gamificationStore';
import { usePreferencesStore } from '../../store/preferencesStore';
import { formatCategoryName } from '../../constants/categoryDefaults';
import { maskMoney } from '../../utils/currency';
import { QuickAuditDocumentView } from '../stats/QuickAuditDocumentView';
import { Transaction } from '../../types/database';
import { formatVND } from '../../utils/currency';
import { PixelHouseWebView, RoomInfo } from '../pixel/PixelHouseWebView';
import {
  MonthSectionData,
  MonthSummary,
  groupTransactionsByMonth,
} from '../../utils/statsUtils';
import { MonthStickyHeader } from '../stats/MonthStickyHeader';
import { MonthQuickJumper } from '../stats/MonthQuickJumper';
import { TransactionPhotoCell } from '../stats/TransactionPhotoCell';
import { MonthDetailBottomSheet } from '../stats/MonthDetailBottomSheet';
import { DayDetailBottomSheet } from '../journal/DayDetailBottomSheet';
import { AnalyticsDashboardView } from '../stats/AnalyticsDashboardView';
import { AnimeMagazineReportSheet, AnimeMagazineView } from '../stats/AnimeMagazineReportSheet';
import { getDaysRemainingInMonth } from '../../utils/calendarUtils';
import { useTheme } from '../../theme/ThemeContext';
import { radii } from '../../theme/tokens';
import { useBottomInset } from '../../hooks/useBottomInset';

const STORAGE_MASK_KEY = 'vi_locket_mask_money';

interface StatsViewProps {
  onNavigateToCamera?: () => void;
  onNavigateHome?: () => void;
  onNavigatePortal?: (target: 'me' | 'fly' | 'map' | 'chat') => void;
  isActive?: boolean;
}

type FilterType = 'ALL' | 'EXPENSE' | 'INCOME' | 'SKIPPED' | 'UNPRICED' | string;

interface RowData {
  id: string;
  items: (Transaction | null)[];
}

/**
 * Trang Thống kê (Tab 2, Index 1) — Cuốn Album Tiền Tách Theo Tháng — Phong cách "Ấm, tĩnh, sang"
 * Tuân thủ mục 8 của PROMPT và docs/screens/STATS.md:
 * - Hỗ trợ Sáng / Tối toàn diện qua useTheme().
 * - Album cuộn dọc tách theo từng tháng, mỗi tháng một khối lưới 3 cột.
 * - Tiêu đề tháng dính đầu khi cuộn.
 * - Danh mục gộp: "Ăn uống".
 * - Khoảng đệm đáy chuẩn xác với useBottomInset().
 */
export const StatsView: React.FC<StatsViewProps> = ({ onNavigateToCamera, onNavigateHome, onNavigatePortal, isActive = true }) => {
  const insets = useSafeAreaInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { tokens, mode } = useTheme();
  const isPink = mode === 'pink';
  const { contentBottomPadding } = useBottomInset();
  const houseHeight = Math.max(420, winHeight - insets.top - contentBottomPadding);
  const [showMagazine, setShowMagazine] = useState(false);
  const [showQuickAudit, setShowQuickAudit] = useState(false);
  const nowDate = useMemo(() => new Date(), []);
  const nowYear = nowDate.getFullYear();
  const nowMonth = nowDate.getMonth() + 1;
  const [selectedYear, setSelectedYear] = useState<number>(nowYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(nowMonth);
  const { user, profile } = useAuthStore();
  const ownerName = (profile?.full_name || user?.full_name || '').trim() || 'Heo';
  const { transactions, updateTransaction } = useTransactionStore();

  const canGoNextMonth = selectedYear < nowYear || (selectedYear === nowYear && selectedMonth < nowMonth);
  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (selectedMonth <= 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };
  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (selectedMonth >= 12) {
      setSelectedMonth(1);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const isMasked = usePreferencesStore((s) => s.isMoneyMasked);
  const setMoneyMasked = usePreferencesStore((s) => s.setMoneyMasked);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('ALL');
  const [activeMonthKey, setActiveMonthKey] = useState<string>('');
  const [viewMode, setViewMode] = useState<'HOUSE' | 'ALBUM' | 'ANALYTICS' | 'MAGAZINE'>('HOUSE');
  const [selectedHouseRoom, setSelectedHouseRoom] = useState<RoomInfo>({
    id: 'sanh',
    name: 'Sảnh',
    category: 'all',
    subtitle: 'Tổng quan',
  });
  const [periodMode, setPeriodMode] = useState<'WEEK' | 'MONTH'>('MONTH');

  const { monthlyIncome, savedMoney, realBalance, baseDailyBudget, todayBudget } = useBudgetStore();
  const streakDays = useGamificationStore((s) => s.streakDays);
  const dailyLimit = todayBudget || baseDailyBudget || 300000;
  const remainingDays = useMemo(() => getDaysRemainingInMonth(), []);

  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (t.status === 'PENDING' || t.status === 'CANCELLED') return false;
      const d = new Date(t.occurred_at || t.created_at);
      if (isNaN(d.getTime())) return false;
      return d.getFullYear() === selectedYear && d.getMonth() + 1 === selectedMonth;
    });
  }, [transactions, selectedYear, selectedMonth]);

  const foodSpent = useMemo(() => {
    return monthTransactions
      .filter((t) => t.type === 'EXPENSE' && (t.category === 'an_uong' || t.category === 'cafe' || t.category === 'giai_tri'))
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [monthTransactions]);

  const shopSpent = useMemo(() => {
    return monthTransactions
      .filter((t) => t.type === 'EXPENSE' && t.category === 'mua_sam')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [monthTransactions]);

  const transportSpent = useMemo(() => {
    return monthTransactions
      .filter((t) => t.type === 'EXPENSE' && t.category === 'di_chuyen')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [monthTransactions]);

  const photoTransactions = useMemo(() => {
    return monthTransactions
      .filter((t) => Boolean(t.photo_url || t.thumbnail_url))
      .map((t) => ({
        id: t.id,
        url: t.thumbnail_url || t.photo_url || '',
        name: t.description || (t.category === 'ky_niem' ? 'Kỷ niệm' : 'Khoản chi'),
        amount: t.amount,
        date: t.created_at || t.occurred_at || new Date().toISOString(),
      }));
  }, [monthTransactions]);

  // Tổng chi tháng đang chọn
  const currentMonthSpent = useMemo(() => {
    return monthTransactions
      .filter((tx) => tx.type === 'EXPENSE' && tx.category !== 'ky_niem' && !(tx as any).is_skipped && tx.category !== 'Cứu ví')
      .reduce((acc, tx) => acc + Math.abs(tx.amount || 0), 0);
  }, [monthTransactions]);

  const selectedRoomSummary = useMemo(() => {
    const rid = selectedHouseRoom.id;
    let items: Transaction[] = [];
    let label = 'Tổng quan chi tiêu';
    let total = currentMonthSpent;

    if (rid === 'bep') {
      label = 'Ăn uống & Cà phê';
      items = monthTransactions.filter((t) => t.type === 'EXPENSE' && (t.category === 'an_uong' || t.category === 'cafe' || t.category === 'giai_tri'));
      total = foodSpent;
    } else if (rid === 'khach') {
      label = 'Mua sắm';
      items = monthTransactions.filter((t) => t.type === 'EXPENSE' && t.category === 'mua_sam');
      total = shopSpent;
    } else if (rid === 'lamviec') {
      label = 'Đi lại & Công việc';
      items = monthTransactions.filter((t) => t.type === 'EXPENSE' && t.category === 'di_chuyen');
      total = transportSpent;
    } else if (rid === 'anh') {
      label = 'Ảnh & Kỷ niệm';
      items = monthTransactions.filter((t) => Boolean(t.photo_url || t.thumbnail_url) || t.category === 'ky_niem');
      total = items.reduce((s, t) => s + (t.category === 'ky_niem' ? 0 : Math.abs(t.amount || 0)), 0);
    } else if (rid === 'ngu') {
      label = 'Tiết kiệm & Cứu ví';
      items = monthTransactions.filter((t) => t.type === 'INCOME' || (t as any).is_skipped || t.category === 'Cứu ví');
      total = items.reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    } else {
      items = monthTransactions.filter((t) => t.type === 'EXPENSE' && t.category !== 'ky_niem');
    }

    const recent = [...items]
      .sort((a, b) => new Date(b.occurred_at || b.created_at).getTime() - new Date(a.occurred_at || a.created_at).getTime())
      .slice(0, 3);
    return { label, total, count: items.length, recent };
  }, [selectedHouseRoom.id, monthTransactions, currentMonthSpent, foodSpent, shopSpent, transportSpent]);

  // Tỷ lệ tiết kiệm thực tế
  const currentSavingsRate = useMemo(() => {
    if (!monthlyIncome || monthlyIncome <= 0) return 0;
    const rate = Math.round(((monthlyIncome - currentMonthSpent) / monthlyIncome) * 100);
    return Math.max(0, Math.min(100, rate));
  }, [monthlyIncome, currentMonthSpent]);


  // Sheet phân tích chi tiết tháng
  const [detailVisible, setDetailVisible] = useState<boolean>(false);
  const [selectedMonthSummary, setSelectedMonthSummary] = useState<MonthSummary | null>(null);
  const [selectedMonthTxs, setSelectedMonthTxs] = useState<Transaction[]>([]);

  // Sheet xem khoảnh khắc giao dịch
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [txDetailVisible, setTxDetailVisible] = useState<boolean>(false);

  // Dialog nhập giá nhanh cho khoản chưa có giá
  const [unpricedModalVisible, setUnpricedModalVisible] = useState<boolean>(false);
  const [targetUnpricedTx, setTargetUnpricedTx] = useState<Transaction | null>(null);
  const [inputPriceStr, setInputPriceStr] = useState<string>('');

  const sectionListRef = useRef<SectionList<RowData>>(null);

  // 1. ĐỒNG BỘ ẨN TIỀN REACTIVE QUA PREFERENCES STORE (QĐ 200 & 311)
  const toggleMaskMoney = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await setMoneyMasked(!isMasked);
  };

  // 2. GOM NHÓM THEO THÁNG
  const rawSections: MonthSectionData[] = useMemo(() => {
    return groupTransactionsByMonth(transactions);
  }, [transactions]);

  // Cập nhật activeMonthKey mặc định là tháng đầu tiên (mới nhất)
  useEffect(() => {
    if (rawSections.length > 0 && !activeMonthKey) {
      setActiveMonthKey(rawSections[0].summary.monthKey);
    }
  }, [rawSections, activeMonthKey]);

  // Danh sách tháng cho QuickJumper
  const monthJumperItems = useMemo(() => {
    return rawSections.map((s) => {
      const [y, m] = s.summary.monthKey.split('-');
      return {
        key: s.summary.monthKey,
        label: s.summary.monthLabel,
        year: parseInt(y, 10),
        month: parseInt(m, 10),
      };
    });
  }, [rawSections]);

  // 3. LỌC GIAO DỊCH
  const filteredSections = useMemo(() => {
    return rawSections
      .map((sec) => {
        let filteredItems = sec.items;

        if (selectedFilter === 'EXPENSE') {
          filteredItems = filteredItems.filter((it) => it.type === 'EXPENSE' && !(it as any).is_skipped);
        } else if (selectedFilter === 'INCOME') {
          filteredItems = filteredItems.filter((it) => it.type === 'INCOME');
        } else if (selectedFilter === 'SKIPPED') {
          filteredItems = filteredItems.filter((it) => (it as any).is_skipped || it.category === 'Cứu ví');
        } else if (selectedFilter === 'UNPRICED') {
          filteredItems = filteredItems.filter(
            (it) => it.category !== 'ky_niem' && ((it as any).is_unpriced || (it.type === 'EXPENSE' && (it.amount === 0 || isNaN(it.amount))))
          );
        } else if (selectedFilter === 'an_uong') {
          // Gộp: Ăn uống
          filteredItems = filteredItems.filter(
            (it) =>
              it.category === 'Ăn uống' ||
              it.category === 'Cà phê' ||
              it.category === 'Ăn uống & Cà phê' ||
              it.category === 'Ăn vặt' ||
              it.category === 'an_uong'
          );
        } else if (selectedFilter !== 'ALL') {
          // Lọc theo danh mục cụ thể khác
          filteredItems = filteredItems.filter((it) => it.category === selectedFilter);
        }

        // Chia items thành các hàng 3 cột để SectionList render chuẩn 60fps
        const rows: RowData[] = [];
        for (let i = 0; i < filteredItems.length; i += 3) {
          const chunk = filteredItems.slice(i, i + 3);
          while (chunk.length < 3) {
            chunk.push(null as any);
          }
          rows.push({
            id: `row-${sec.summary.monthKey}-${i}`,
            items: chunk,
          });
        }

        return {
          summary: sec.summary,
          data: rows,
          rawItems: filteredItems,
        };
      })
      .filter((sec) => sec.data.length > 0 || sec.summary.isCurrentMonth);
  }, [rawSections, selectedFilter]);

  // Section đang chọn cho Analytics Dashboard
  const activeSection = useMemo(() => {
    if (!activeMonthKey) return rawSections[0] || null;
    return rawSections.find((s) => s.summary.monthKey === activeMonthKey) || rawSections[0] || null;
  }, [rawSections, activeMonthKey]);

  // Kiểm tra ngày có thuộc tuần hiện tại (Thứ 2 đến Chủ Nhật)
  const isDateInCurrentWeek = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - dayOfWeek);
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      return d >= monday && d <= sunday;
    } catch {
      return false;
    }
  };

  const displayAnalyticsTransactions = useMemo(() => {
    if (!activeSection) return [];
    if (periodMode === 'WEEK') {
      return activeSection.items.filter((tx) => isDateInCurrentWeek(tx.created_at));
    }
    return activeSection.items;
  }, [activeSection, periodMode]);

  const displayAnalyticsSummary = useMemo(() => {
    if (!activeSection) return null;
    if (periodMode === 'WEEK') {
      const totalSpent = displayAnalyticsTransactions
        .filter((t) => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0);
      const totalIncome = displayAnalyticsTransactions
        .filter((t) => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0);
      return {
        ...activeSection.summary,
        totalSpent,
        totalIncome,
        transactionCount: displayAnalyticsTransactions.length,
        averagePerDay: Math.round(totalSpent / 7),
      };
    }
    return activeSection.summary;
  }, [activeSection, displayAnalyticsTransactions, periodMode]);


  // 4. ĐIỀU HƯỚNG NHANH THEO THÁNG
  const handleSelectMonthJumper = useCallback(
    (monthKey: string) => {
      setActiveMonthKey(monthKey);
      const sectionIndex = filteredSections.findIndex((s) => s.summary.monthKey === monthKey);
      if (sectionIndex >= 0 && sectionListRef.current) {
        try {
          sectionListRef.current.scrollToLocation({
            sectionIndex,
            itemIndex: 0,
            animated: true,
            viewOffset: 50,
          });
        } catch (_) {}
      }
    },
    [filteredSections]
  );

  // Mở màn Chi tiết tháng
  const handleOpenMonthDetail = (summary: MonthSummary, items: Transaction[]) => {
    setSelectedMonthSummary(summary);
    setSelectedMonthTxs(items);
    setDetailVisible(true);
  };

  // Mở modal nhập giá nhanh
  const handleOpenUnpricedModal = (item: Transaction) => {
    setTargetUnpricedTx(item);
    setInputPriceStr('');
    setUnpricedModalVisible(true);
  };

  const handleSaveUnpriced = async () => {
    if (!targetUnpricedTx) return;
    const num = parseInt(inputPriceStr.replace(/\D/g, ''), 10);
    if (isNaN(num) || num <= 0) {
      Alert.alert('Số tiền chưa hợp lệ', 'Vui lòng nhập giá trị lớn hơn 0 đ.');
      return;
    }
    await updateTransaction(targetUnpricedTx.id, {
      amount: num,
      ...({ is_unpriced: false } as any),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setUnpricedModalVisible(false);
    setTargetUnpricedTx(null);
  };

  // Mở chi tiết giao dịch
  const handleOpenItemDetail = (item: Transaction) => {
    setSelectedTx(item);
    setTxDetailVisible(true);
  };

  // BỘ CHIP LỌC (đã gộp Ăn uống & Cà phê)
  const filterChips: { id: FilterType; label: string }[] = [
    { id: 'ALL', label: Strings.stats.filterAll },
    { id: 'EXPENSE', label: Strings.stats.filterExpense },
    { id: 'INCOME', label: Strings.stats.filterIncome },
    { id: 'SKIPPED', label: Strings.stats.filterSkipped },
    { id: 'UNPRICED', label: Strings.stats.filterUnpriced },
    { id: 'an_uong', label: 'Ăn uống' },
    { id: 'mua_sam', label: 'Mua sắm' },
    { id: 'di_chuyen', label: 'Di chuyển' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: viewMode === 'HOUSE' && !showQuickAudit ? (isPink ? '#FFF0F3' : '#F6EEDC') : tokens.bg, paddingTop: insets.top }]}>
      {/* 1. MÀN HÌNH TÀI LIỆU KIỂM TRA NHANH (KHI BẤM ICON GÓC PHẢI HEADER — QĐ 337) */}
      {showQuickAudit ? (
        <QuickAuditDocumentView
          monthTransactions={monthTransactions}
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          canGoNextMonth={canGoNextMonth}
          isMasked={isMasked}
          onClose={() => setShowQuickAudit(false)}
          onSelectTransaction={handleOpenItemDetail}
          bottomPadding={contentBottomPadding + 16}
        />
      ) : (
        <>
          {/* HEADER MINIMALIST THIN CHO TAB NHÀ (QĐ 337): NHÀ CỦA [TÊN] + 1 ICON MỞ TÀI LIỆU KIỂM TRA NHANH */}
          {viewMode === 'HOUSE' ? (
            <View style={[styles.houseHeader, { borderBottomColor: tokens.border || 'rgba(43, 33, 24, 0.12)' }]}>
              <Text style={[styles.headerTitle, { color: tokens.text }]} numberOfLines={1}>
                Nhà của {ownerName}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setShowQuickAudit(true);
                }}
                style={styles.iconBtnBorderless}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Xem tài liệu kiểm tra nhanh theo tháng"
              >
                <FileText size={21} color={tokens.text} strokeWidth={1.75} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.header, { borderBottomColor: tokens.border }]}>
              <Text style={[styles.headerTitle, { color: tokens.text }]}>{Strings.stats.title}</Text>

              <View style={styles.headerActions}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowMagazine(true);
                  }}
                  style={[styles.iconBtnBorderless, { marginRight: 8 }]}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel="Tạp chí Anime"
                >
                  <Sparkles size={20} color={tokens.primary} strokeWidth={2.6} />
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={toggleMaskMoney}
                  style={styles.iconBtnBorderless}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel="Ẩn số tiền"
                >
                  {isMasked ? (
                    <EyeOff size={20} color={tokens.primary} strokeWidth={2.6} />
                  ) : (
                    <Eye size={20} color={tokens.text} strokeWidth={2.6} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 1. CHẾ ĐỘ XEM CHÍNH: NHÀ DESIGN ART + MINIMALIST THIN (QĐ 337 — NATURAL FLEXBOX RULE 4) */}
          {viewMode === 'HOUSE' ? (
            <View style={{ flex: 1, paddingBottom: contentBottomPadding + 6 }}>
              {/* Bộ chọn tháng hiện tại + lùi về các tháng trước */}
              <View style={styles.monthSelectorRow}>
                <View style={[styles.monthSelectorPill, { borderColor: tokens.border || 'rgba(43, 33, 24, 0.14)', backgroundColor: tokens.surface }]}>
                  <TouchableOpacity
                    onPress={handlePrevMonth}
                    style={styles.monthArrowBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 10, right: 10 }}
                    accessibilityLabel="Tháng trước"
                  >
                    <ChevronLeft size={16} color={tokens.text} strokeWidth={1.8} />
                  </TouchableOpacity>
                  <Text style={[styles.monthSelectorLabel, { color: tokens.text }]}>
                    Tháng {selectedMonth} / {selectedYear}
                  </Text>
                  <TouchableOpacity
                    onPress={handleNextMonth}
                    disabled={!canGoNextMonth}
                    style={[styles.monthArrowBtn, !canGoNextMonth && { opacity: 0.25 }]}
                    hitSlop={{ top: 8, bottom: 8, left: 10, right: 10 }}
                    accessibilityLabel="Tháng sau"
                  >
                    <ChevronRight size={16} color={tokens.text} strokeWidth={1.8} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Ngôi nhà Pixel-Art 2D Thuần Nghệ Thuật (Natural flex: 1 — Chạm trực tiếp vào từng phòng) */}
              <View style={{ flex: 1, minHeight: 300 }}>
                <PixelHouseWebView
                  currentMonth={selectedMonth}
                  totalSpent={currentMonthSpent}
                  monthlyIncome={monthlyIncome}
                  dailyLimit={dailyLimit}
                  categorySpent={{ an: foodSpent, di: transportSpent, mua: shopSpent }}
                  savedAmount={savedMoney}
                  streak={streakDays}
                  photos={photoTransactions}
                  isMasked={isMasked}
                  isActive={isActive}
                  viewportWidth={winWidth}
                  viewportHeight={Math.max(320, houseHeight - 170)}
                  onSelectRoom={(r) => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedHouseRoom(r);
                  }}
                  onExitToGarden={onNavigateHome}
                  onOpenCamera={onNavigateToCamera}
                  onPortal={(target) => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onNavigatePortal?.(target);
                  }}
                  onOpenMagazine={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowQuickAudit(true);
                  }}
                  onToggleMask={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    toggleMaskMoney();
                  }}
                  style={{ flex: 1 }}
                />
              </View>

              {/* Thẻ chi tiết phòng đang chạm — viền mảnh 1px siêu gọn */}
              <View style={[styles.roomSummaryCard, { backgroundColor: tokens.surface, borderColor: tokens.border || 'rgba(43, 33, 24, 0.14)' }]}>
                <View style={styles.roomSummaryHead}>
                  <Text style={[styles.roomSummaryTitle, { color: tokens.text }]}>
                    {selectedRoomSummary.label}
                  </Text>
                  <Text style={[styles.roomSummaryTotal, { color: tokens.text }]}>
                    {selectedHouseRoom.id === 'anh'
                      ? `${selectedRoomSummary.count} ảnh`
                      : maskMoney(formatVND(selectedRoomSummary.total), isMasked)}
                  </Text>
                </View>

                {selectedRoomSummary.recent.length === 0 ? (
                  <Text style={[styles.roomSummaryEmpty, { color: tokens.textMuted }]}>
                    Chưa có ghi chép trong tháng {selectedMonth}/{selectedYear}.
                  </Text>
                ) : (
                  selectedRoomSummary.recent.slice(0, 2).map((tx, idx) => {
                    const isMem = tx.category === 'ky_niem' || (tx.type === 'EXPENSE' && tx.amount <= 0);
                    const isInc = tx.type === 'INCOME';
                    return (
                      <TouchableOpacity
                        key={tx.id}
                        activeOpacity={0.7}
                        onPress={() => handleOpenItemDetail(tx)}
                        style={[
                          styles.roomTxRow,
                          idx < Math.min(2, selectedRoomSummary.recent.length) - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: tokens.border || 'rgba(43, 33, 24, 0.10)',
                          },
                        ]}
                      >
                        <Text style={[styles.roomTxName, { color: tokens.textSub }]} numberOfLines={1}>
                          {tx.description || (isMem ? 'Kỷ niệm' : formatCategoryName(tx.category))}
                        </Text>
                        <Text
                          style={[
                            styles.roomTxAmt,
                            { color: isMem ? tokens.textMuted : isInc ? tokens.success : tokens.text },
                          ]}
                        >
                          {isMem ? 'Ảnh' : maskMoney(formatVND(Math.abs(tx.amount)), isMasked)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>
            </View>
          ) : viewMode === 'ALBUM' ? (
        /* CHẾ ĐỘ CUỐN ALBUM ẢNH */
        <View style={{ flex: 1 }}>
          {/* 2. CHIP LỌC CUỘN NGANG */}
          <View style={[styles.filterStripWrapper, { borderBottomColor: tokens.border }]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterStripContent}
            >
              {filterChips.map((item) => {
                const active = selectedFilter === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.8}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedFilter(item.id);
                    }}
                    style={[
                      styles.filterChip,
                      { backgroundColor: tokens.surfaceAlt, borderColor: tokens.border },
                      active && [styles.filterChipActive, { backgroundColor: tokens.primary, borderColor: tokens.border, shadowColor: tokens.shadowColor }],
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        { color: active ? tokens.textOnPrimary : tokens.textMuted },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* 3. THANH NHẢY NHANH QUA CÁC THÁNG */}
          <MonthQuickJumper
            months={monthJumperItems}
            activeMonthKey={activeMonthKey}
            onSelectMonth={handleSelectMonthJumper}
          />

          {/* 4. ALBUM ẢNH CUỘN DỌC THEO THÁNG */}
          {transactions.length === 0 ? (
            // Trạng thái trống toàn app
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBox}>
                <Camera size={36} color={tokens.primary} strokeWidth={2.6} />
              </View>
              <Text style={[styles.emptyTitle, { color: tokens.text }]}>{Strings.stats.emptyTitle}</Text>
              <Text style={[styles.emptyDesc, { color: tokens.textMuted }]}>{Strings.stats.emptyDesc}</Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  if (onNavigateToCamera) onNavigateToCamera();
                }}
                style={[styles.emptyCtaButton, { backgroundColor: tokens.primary, borderColor: tokens.border, shadowColor: tokens.shadowColor }]}
              >
                <Text style={[styles.emptyCtaText, { color: tokens.textOnPrimary }]}>{Strings.stats.emptyCta}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <SectionList<RowData>
              ref={sectionListRef}
              sections={filteredSections}
              keyExtractor={(row) => row.id}
              stickySectionHeadersEnabled={true}
              renderSectionHeader={({ section }) => (
                <MonthStickyHeader
                  summary={section.summary}
                  isMasked={isMasked}
                  onOpenDetail={() => handleOpenMonthDetail(section.summary, section.rawItems)}
                  onUnpricedChipPress={() => setSelectedFilter('UNPRICED')}
                />
              )}
              renderItem={({ item: row }) => (
                <View style={styles.rowGrid}>
                  {row.items.map((tx, idx) => {
                    if (!tx) {
                      return <View key={`placeholder-${idx}`} style={styles.placeholderCell} />;
                    }
                    return (
                      <TransactionPhotoCell
                        key={tx.id}
                        item={tx}
                        isMasked={isMasked}
                        onPress={handleOpenItemDetail}
                        onUnpricedPress={handleOpenUnpricedModal}
                      />
                    );
                  })}
                </View>
              )}
              renderSectionFooter={({ section }) => {
                if (section.data.length === 0) {
                  return (
                    <View style={styles.emptyMonthNote}>
                      <Text style={[styles.emptyMonthNoteText, { color: tokens.textMuted }]}>
                        {Strings.stats.noFilterResult}
                      </Text>
                    </View>
                  );
                }
                return <View style={{ height: 16 }} />;
              }}
              contentContainerStyle={[styles.listContent, { paddingBottom: contentBottomPadding + 20 }]}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      ) : viewMode === 'ANALYTICS' ? (
        /* CHẾ ĐỘ PHÂN TÍCH DATA */
        <View style={{ flex: 1 }}>
          {/* THANH CHỌN THÁNG */}
          <MonthQuickJumper
            months={monthJumperItems}
            activeMonthKey={activeMonthKey}
            onSelectMonth={(key) => setActiveMonthKey(key)}
          />

          {/* BỘ CHUYỂN ĐỔI CHU KỲ: TUẦN NÀY VS CẢ THÁNG */}
          <View style={styles.periodSwitcherRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPeriodMode('WEEK');
              }}
              style={[
                styles.periodPill,
                periodMode === 'WEEK'
                  ? { backgroundColor: tokens.primary, borderColor: tokens.primary }
                  : { backgroundColor: tokens.surfaceAlt, borderColor: tokens.border },
              ]}
            >
              <Text
                style={[
                  styles.periodPillText,
                  {
                    color: periodMode === 'WEEK' ? '#1B2733' : tokens.textMuted,
                    fontWeight: periodMode === 'WEEK' ? '700' : '500',
                  },
                ]}
              >
                Tuần Này
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPeriodMode('MONTH');
              }}
              style={[
                styles.periodPill,
                periodMode === 'MONTH'
                  ? { backgroundColor: tokens.primary, borderColor: tokens.primary }
                  : { backgroundColor: tokens.surfaceAlt, borderColor: tokens.border },
              ]}
            >
              <Text
                style={[
                  styles.periodPillText,
                  {
                    color: periodMode === 'MONTH' ? '#1B2733' : tokens.textMuted,
                    fontWeight: periodMode === 'MONTH' ? '700' : '500',
                  },
                ]}
              >
                Cả Tháng
              </Text>
            </TouchableOpacity>
          </View>

          {activeSection && displayAnalyticsSummary ? (
            <AnalyticsDashboardView
              summary={displayAnalyticsSummary}
              transactions={displayAnalyticsTransactions}
              isMasked={isMasked}
              periodMode={periodMode}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyDesc, { color: tokens.textMuted }]}>
                Chưa có dữ liệu phân tích tháng này
              </Text>
            </View>
          )}
        </View>
      ) : (
        /* CHẾ ĐỘ 3: TẠP CHÍ TÀI CHÍNH ANIME DIGEST */
        <View style={{ flex: 1 }}>
          <AnimeMagazineView
            monthlyIncome={monthlyIncome}
            monthlySpent={currentMonthSpent}
            remainingDays={remainingDays}
            savingsRate={currentSavingsRate}
            isInline
          />
        </View>
      )}
        </>
      )}

      {/* 5. SHEET CHI TIẾT THÁNG */}
      <MonthDetailBottomSheet
        visible={detailVisible}
        summary={selectedMonthSummary}
        transactions={selectedMonthTxs}
        isMasked={isMasked}
        onClose={() => setDetailVisible(false)}
      />

      {/* 6. SHEET CHI TIẾT GIAO DỊCH KHI CHẠM Ô ẢNH */}
      {selectedTx && (
        <DayDetailBottomSheet
          visible={txDetailVisible}
          dateStr={(selectedTx.occurred_at || selectedTx.created_at).split('T')[0]}
          transactions={[selectedTx]}
          isPrivacyHidden={isMasked}
          onClose={() => setTxDetailVisible(false)}
          onSelectTransaction={() => {}}
          onTakePhotoForDay={() => {
            setTxDetailVisible(false);
            if (onNavigateToCamera) onNavigateToCamera();
          }}
        />
      )}

      {/* 7. MODAL NHẬP GIÁ NHANH CHO KHOẢN CHƯA CÓ GIÁ */}
      <Modal
        visible={unpricedModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUnpricedModalVisible(false)}
      >
        <View style={styles.unpricedModalOverlay}>
          <View style={[styles.unpricedModalCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <Text style={[styles.unpricedModalTitle, { color: tokens.text }]}>Bổ sung giá tiền</Text>
            <Text style={[styles.unpricedModalSubtitle, { color: tokens.textMuted }]}>
              {targetUnpricedTx?.description || targetUnpricedTx?.category || 'Món đồ'}
            </Text>

            <TextInput
              value={inputPriceStr}
              onChangeText={setInputPriceStr}
              placeholder="Ví dụ: 45000"
              placeholderTextColor={tokens.textMuted}
              keyboardType="numeric"
              autoFocus
              style={[
                styles.unpricedInput,
                {
                  backgroundColor: tokens.surfaceAlt,
                  borderColor: tokens.border,
                  color: tokens.text,
                },
              ]}
            />

            <View style={styles.unpricedBtnRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setUnpricedModalVisible(false)}
                style={[styles.unpricedCancelBtn, { backgroundColor: tokens.surfaceAlt, borderColor: tokens.border }]}
              >
                <Text style={[styles.unpricedCancelText, { color: tokens.textSub }]}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSaveUnpriced}
                style={[styles.unpricedSaveBtn, { backgroundColor: tokens.primary }]}
              >
                <Text style={[styles.unpricedSaveText, { color: tokens.textOnPrimary }]}>Lưu giá</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* 8. BÁO CÁO TẠP CHÍ ANIME MAGAZINE (3 KPI THẾ HỆ MỚI) */}
      <AnimeMagazineReportSheet
        visible={showMagazine}
        onClose={() => setShowMagazine(false)}
        monthlyIncome={displayAnalyticsSummary?.totalIncome || 15000000}
        monthlySpent={displayAnalyticsSummary?.totalSpent || 0}
        remainingDays={getDaysRemainingInMonth()}
        savingsRate={
          displayAnalyticsSummary && displayAnalyticsSummary.totalIncome > 0
            ? Math.max(
                0,
                Math.round(
                  ((displayAnalyticsSummary.totalIncome - displayAnalyticsSummary.totalSpent) /
                    displayAnalyticsSummary.totalIncome) *
                    100
                )
              )
            : 0
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  houseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  monthSelectorRow: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  monthSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 12,
  },
  monthArrowBtn: {
    padding: 2,
  },
  monthSelectorLabel: {
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  roomSummaryCard: {
    marginHorizontal: 14,
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  roomSummaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  roomSummaryTitle: {
    fontFamily: 'Nunito',
    fontSize: 14,
    fontWeight: '800',
  },
  roomSummaryTotal: {
    fontFamily: 'Baloo2-Bold',
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  roomSummaryEmpty: {
    fontFamily: 'Nunito',
    fontSize: 12.5,
    paddingVertical: 6,
  },
  roomTxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    gap: 12,
  },
  roomTxName: {
    flex: 1,
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '600',
  },
  roomTxAmt: {
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtnBorderless: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    marginLeft: 8,
  },
  segmentContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 6,
    padding: 3,
    borderRadius: radii.full,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  segmentBtnActive: {
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
  },
  segmentText: {
    fontSize: 12.5,
    fontFamily: Platform.select({
      ios: 'Nunito-Bold',
      android: 'Nunito_700Bold',
      default: 'system-ui',
    }),
  },
  filterStripWrapper: {
    paddingVertical: 7,
    borderBottomWidth: 2,
    borderBottomColor: '#2B2118',
  },
  filterStripContent: {
    paddingHorizontal: 16,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: '#2B2118',
    backgroundColor: '#FFFBF1',
  },
  filterChipActive: {
    backgroundColor: '#F4B93B',
    borderColor: '#2B2118',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Platform.select({
      ios: 'Nunito-Bold',
      android: 'Nunito_700Bold',
      default: 'system-ui',
    }),
    color: '#2B2118',
  },
  listContent: {
    paddingTop: 4,
  },
  rowGrid: {
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
  placeholderCell: {
    flex: 1,
    aspectRatio: 3 / 4,
    margin: 2.5,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginTop: 60,
  },
  emptyIconBox: {
    width: 44,
    height: 44,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  emptyCtaButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radii.full,
    borderWidth: 3,
    borderColor: '#2B2118',
    backgroundColor: '#F4B93B',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  emptyCtaText: {
    color: '#2B2118',
    fontSize: 14,
    fontWeight: '800',
    fontFamily: Platform.select({
      ios: 'Nunito-ExtraBold',
      android: 'Nunito_800ExtraBold',
      default: 'system-ui',
    }),
  },
  emptyMonthNote: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyMonthNoteText: {
    fontSize: 12,
    fontWeight: '500',
  },
  unpricedModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  unpricedModalCard: {
    width: '100%',
    borderRadius: radii.lg,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  unpricedModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  unpricedModalSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 16,
  },
  unpricedInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 18,
    fontVariant: ['tabular-nums'],
  },
  unpricedBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  unpricedCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  unpricedCancelText: {
    fontSize: 13,
    fontWeight: '600',
  },
  unpricedSaveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radii.full,
  },
  unpricedSaveText: {
    color: '#1B2733',
    fontSize: 13,
    fontWeight: '700',
  },
  periodSwitcherRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  periodPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  periodPillText: {
    fontSize: 12,
  },
  houseHeroWrapper: {
    marginTop: 10,
    marginBottom: 12,
    borderRadius: 24,
    overflow: 'hidden',
  },
  roomDetailCard: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#2B2118',
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 3 },
  },
  roomDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  roomBadgePill: {
    backgroundColor: '#F4B93B',
    borderWidth: 2,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  roomBadgeText: {
    color: '#2B2118',
    fontWeight: '800',
    fontSize: 13,
  },
  roomSubtitleText: {
    fontSize: 13,
    fontWeight: '700',
  },
  roomContentBox: {
    gap: 6,
  },
  roomMetricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#85735E',
    textTransform: 'uppercase',
  },
  roomMetricValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  roomHintText: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  roomActionBtn: {
    marginTop: 10,
    backgroundColor: '#2B2118',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  roomActionBtnText: {
    color: '#FFFBF1',
    fontWeight: '800',
    fontSize: 13,
  },
});

import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Camera, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Transaction } from '../../types/database';
import { calculateCategoryBreakdown } from '../../utils/statsUtils';
import { formatCompactVND, formatVND, maskMoney } from '../../utils/currency';
import { formatCategoryName } from '../../constants/categoryDefaults';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 6;
const PHOTO_CELL_SIZE = Math.floor((SCREEN_WIDTH - 32 - GRID_GAP * 2) / 3);

interface QuickAuditDocumentViewProps {
  monthTransactions: Transaction[];
  selectedYear: number;
  selectedMonth: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  canGoNextMonth: boolean;
  isMasked?: boolean;
  onClose: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  bottomPadding?: number;
}

/**
 * Màn hình Tài Liệu Kiểm Tra Nhanh (Quick Audit Document View — QĐ 337)
 * - Phong cách bảng sao kê tối giản: nền phẳng, đường kẻ 1px, font số thẳng hàng (tabular-nums)
 * - 2 tab: Phân tích (Thu / Chi / Chênh lệch + Bảng danh mục + Sao kê) & Ảnh theo tháng (Lưới 3 cột)
 */
export const QuickAuditDocumentView: React.FC<QuickAuditDocumentViewProps> = ({
  monthTransactions,
  selectedYear,
  selectedMonth,
  onPrevMonth,
  onNextMonth,
  canGoNextMonth,
  isMasked = false,
  onClose,
  onSelectTransaction,
  bottomPadding = 90,
}) => {
  const { tokens } = useTheme();
  const [activeTab, setActiveTab] = useState<'ANALYSIS' | 'PHOTOS'>('ANALYSIS');

  const validTxs = useMemo(
    () => monthTransactions.filter((t) => t.status !== 'PENDING' && t.status !== 'CANCELLED'),
    [monthTransactions]
  );

  const summary = useMemo(() => {
    let income = 0;
    let spent = 0;
    let count = 0;
    validTxs.forEach((t) => {
      if (t.category === 'ky_niem' || (t as any).is_skipped || t.category === 'Cứu ví') return;
      count += 1;
      if (t.type === 'INCOME') income += Math.abs(t.amount || 0);
      else if (t.type === 'EXPENSE') spent += Math.abs(t.amount || 0);
    });
    return { income, spent, net: income - spent, count };
  }, [validTxs]);

  const categoryRows = useMemo(() => calculateCategoryBreakdown(validTxs), [validTxs]);

  const monthPhotos = useMemo(
    () =>
      [...validTxs]
        .filter((t) => Boolean(t.photo_url || t.thumbnail_url))
        .sort((a, b) => new Date(b.occurred_at || b.created_at).getTime() - new Date(a.occurred_at || a.created_at).getTime()),
    [validTxs]
  );

  const sortedLedger = useMemo(
    () =>
      [...validTxs].sort(
        (a, b) => new Date(b.occurred_at || b.created_at).getTime() - new Date(a.occurred_at || a.created_at).getTime()
      ),
    [validTxs]
  );

  const hairline = tokens.border || 'rgba(43, 33, 24, 0.14)';
  const formatDay = (iso?: string) => {
    if (!iso) return '--/--';
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: tokens.bg }]}>
      {/* Top Bar: Quay lại Nhà + Bộ chọn tháng */}
      <View style={[styles.topBar, { borderBottomColor: hairline }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            onClose();
          }}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Quay lại Nhà"
        >
          <ArrowLeft size={21} color={tokens.text} strokeWidth={1.8} />
        </TouchableOpacity>

        <View style={[styles.monthSelector, { borderColor: hairline, backgroundColor: tokens.surface }]}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onPrevMonth();
            }}
            style={styles.monthArrow}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Tháng trước"
          >
            <ChevronLeft size={16} color={tokens.text} strokeWidth={1.8} />
          </TouchableOpacity>
          <Text style={[styles.monthText, { color: tokens.text }]}>
            Tháng {selectedMonth}/{selectedYear}
          </Text>
          <TouchableOpacity
            onPress={() => {
              if (!canGoNextMonth) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onNextMonth();
            }}
            disabled={!canGoNextMonth}
            style={[styles.monthArrow, !canGoNextMonth && { opacity: 0.25 }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Tháng sau"
          >
            <ChevronRight size={16} color={tokens.text} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>

        <View style={styles.backBtnSpacer} />
      </View>

      {/* 2 Tab tối giản: Phân tích | Ảnh theo tháng */}
      <View style={[styles.tabRow, { borderBottomColor: hairline }]}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setActiveTab('ANALYSIS')}
          style={[
            styles.tabBtn,
            activeTab === 'ANALYSIS' && { borderBottomWidth: 2, borderBottomColor: tokens.text },
          ]}
        >
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'ANALYSIS' ? tokens.text : tokens.textMuted },
            ]}
          >
            Phân tích ({summary.count})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setActiveTab('PHOTOS')}
          style={[
            styles.tabBtn,
            activeTab === 'PHOTOS' && { borderBottomWidth: 2, borderBottomColor: tokens.text },
          ]}
        >
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'PHOTOS' ? tokens.text : tokens.textMuted },
            ]}
          >
            Ảnh theo tháng ({monthPhotos.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollBody, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'ANALYSIS' ? (
          <>
            {/* 1. Bảng tóm tắt 3 cột Thu / Chi / Chênh lệch */}
            <View style={[styles.docBlock, { backgroundColor: tokens.surface, borderColor: hairline }]}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryCol}>
                  <Text style={[styles.docMutedLabel, { color: tokens.textMuted }]}>Thu nhập</Text>
                  <Text style={[styles.summaryNum, { color: tokens.success }]}>
                    {maskMoney(formatVND(summary.income), isMasked)}
                  </Text>
                </View>
                <View style={[styles.vertSep, { backgroundColor: hairline }]} />
                <View style={styles.summaryCol}>
                  <Text style={[styles.docMutedLabel, { color: tokens.textMuted }]}>Chi tiêu</Text>
                  <Text style={[styles.summaryNum, { color: tokens.danger }]}>
                    {maskMoney(formatVND(summary.spent), isMasked)}
                  </Text>
                </View>
                <View style={[styles.vertSep, { backgroundColor: hairline }]} />
                <View style={styles.summaryCol}>
                  <Text style={[styles.docMutedLabel, { color: tokens.textMuted }]}>Chênh lệch</Text>
                  <Text style={[styles.summaryNum, { color: tokens.text }]}>
                    {maskMoney(formatVND(summary.net), isMasked)}
                  </Text>
                </View>
              </View>
            </View>

            {/* 2. Bảng phân bổ từng danh mục */}
            <Text style={[styles.sectionHeading, { color: tokens.textMuted }]}>
              THEO DANH MỤC
            </Text>
            <View style={[styles.docBlock, { backgroundColor: tokens.surface, borderColor: hairline }]}>
              <View style={[styles.tableHeader, { borderBottomColor: hairline }]}>
                <Text style={[styles.thText, { flex: 2.2, color: tokens.textMuted }]}>Danh mục</Text>
                <Text style={[styles.thText, { flex: 0.7, textAlign: 'right', color: tokens.textMuted }]}>SL</Text>
                <Text style={[styles.thText, { flex: 1.5, textAlign: 'right', color: tokens.textMuted }]}>Số tiền</Text>
                <Text style={[styles.thText, { flex: 0.8, textAlign: 'right', color: tokens.textMuted }]}>%</Text>
              </View>
              {categoryRows.length === 0 ? (
                <Text style={[styles.emptyRowText, { color: tokens.textMuted }]}>
                  Chưa có khoản chi trong tháng {selectedMonth}/{selectedYear}.
                </Text>
              ) : (
                categoryRows.map((row, idx) => (
                  <View
                    key={row.category}
                    style={[
                      styles.tableRow,
                      idx < categoryRows.length - 1 && { borderBottomWidth: 1, borderBottomColor: hairline },
                    ]}
                  >
                    <Text style={[styles.tdText, { flex: 2.2, color: tokens.text }]} numberOfLines={1}>
                      {row.category}
                    </Text>
                    <Text style={[styles.tdNum, { flex: 0.7, color: tokens.textSub }]}>
                      {row.count}
                    </Text>
                    <Text style={[styles.tdNum, { flex: 1.5, color: tokens.text }]}>
                      {maskMoney(formatCompactVND(row.total), isMasked)}
                    </Text>
                    <Text style={[styles.tdNum, { flex: 0.8, color: tokens.textMuted }]}>
                      {row.percentage}%
                    </Text>
                  </View>
                ))
              )}
            </View>

            {/* 3. Bảng sao kê giao dịch gọn trong tháng */}
            <Text style={[styles.sectionHeading, { color: tokens.textMuted }]}>
              SAO KÊ THÁNG {selectedMonth}/{selectedYear}
            </Text>
            <View style={[styles.docBlock, { backgroundColor: tokens.surface, borderColor: hairline }]}>
              {sortedLedger.length === 0 ? (
                <Text style={[styles.emptyRowText, { color: tokens.textMuted }]}>
                  Không có bản ghi nào trong tháng này.
                </Text>
              ) : (
                sortedLedger.map((tx, idx) => {
                  const isMemory = tx.category === 'ky_niem' || (tx.type === 'EXPENSE' && tx.amount <= 0);
                  const isInc = tx.type === 'INCOME';
                  return (
                    <TouchableOpacity
                      key={tx.id}
                      activeOpacity={0.7}
                      onPress={() => onSelectTransaction(tx)}
                      style={[
                        styles.tableRow,
                        idx < sortedLedger.length - 1 && { borderBottomWidth: 1, borderBottomColor: hairline },
                      ]}
                    >
                      <Text style={[styles.tdDate, { color: tokens.textMuted }]}>
                        {formatDay(tx.occurred_at || tx.created_at)}
                      </Text>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={[styles.tdText, { color: tokens.text }]} numberOfLines={1}>
                          {isMemory ? 'Kỷ niệm' : formatCategoryName(tx.category)}
                        </Text>
                        {Boolean(tx.description) && (
                          <Text style={[styles.tdSub, { color: tokens.textMuted }]} numberOfLines={1}>
                            {tx.description}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.tdNum,
                          {
                            color: isMemory
                              ? tokens.textMuted
                              : isInc
                              ? tokens.success
                              : tokens.text,
                          },
                        ]}
                      >
                        {isMemory
                          ? 'Ảnh'
                          : maskMoney(`${isInc ? '+' : '-'}${formatVND(Math.abs(tx.amount))}`, isMasked)}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </>
        ) : (
          /* TAB 2: LƯỚI ẢNH 3 CỘT SẠCH SẼ THEO THÁNG */
          <>
            {monthPhotos.length === 0 ? (
              <View style={[styles.docBlock, { backgroundColor: tokens.surface, borderColor: hairline }]}>
                <Text style={[styles.emptyRowText, { color: tokens.textMuted }]}>
                  Chưa có ảnh chụp nào trong tháng {selectedMonth}/{selectedYear}.
                </Text>
              </View>
            ) : (
              <View style={styles.photoGrid}>
                {monthPhotos.map((tx) => {
                  const uri = tx.thumbnail_url || tx.photo_url || '';
                  const isMemory = tx.category === 'ky_niem' || (tx.type === 'EXPENSE' && tx.amount <= 0);
                  const isInc = tx.type === 'INCOME';
                  return (
                    <TouchableOpacity
                      key={tx.id}
                      activeOpacity={0.85}
                      onPress={() => onSelectTransaction(tx)}
                      style={[styles.photoCell, { borderColor: hairline, backgroundColor: tokens.surface }]}
                    >
                      <Image source={{ uri }} style={styles.photoImg} contentFit="cover" cachePolicy="disk" />
                      <View style={styles.photoBadge}>
                        {isMemory ? (
                          <View style={styles.photoMemoryRow}>
                            <Camera size={11} color="#FFFFFF" strokeWidth={2} />
                            <Text style={styles.photoBadgeText}>Kỷ niệm</Text>
                          </View>
                        ) : (
                          <Text style={[styles.photoBadgeText, isInc && { color: '#A7F3D0' }]}>
                            {maskMoney(formatCompactVND(Math.abs(tx.amount)), isMasked)}
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backBtnSpacer: {
    width: 36,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 10,
  },
  monthArrow: {
    padding: 2,
  },
  monthText: {
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    gap: 20,
  },
  tabBtn: {
    paddingVertical: 11,
  },
  tabLabel: {
    fontFamily: 'Nunito',
    fontSize: 13.5,
    fontWeight: '700',
  },
  scrollBody: {
    padding: 16,
    gap: 12,
  },
  docBlock: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  vertSep: {
    width: 1,
    height: 30,
  },
  docMutedLabel: {
    fontFamily: 'Nunito',
    fontSize: 11.5,
    fontWeight: '600',
  },
  summaryNum: {
    fontFamily: 'Baloo2-Bold',
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeading: {
    fontFamily: 'Nunito',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 4,
    marginBottom: -4,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  thText: {
    fontFamily: 'Nunito',
    fontSize: 11.5,
    fontWeight: '700',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tdDate: {
    fontFamily: 'Nunito',
    fontSize: 12,
    fontWeight: '600',
    width: 44,
    fontVariant: ['tabular-nums'],
  },
  tdText: {
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '600',
  },
  tdSub: {
    fontFamily: 'Nunito',
    fontSize: 11.5,
    marginTop: 1,
  },
  tdNum: {
    fontFamily: 'Nunito',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  emptyRowText: {
    fontFamily: 'Nunito',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 18,
    paddingHorizontal: 12,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  photoCell: {
    width: PHOTO_CELL_SIZE,
    height: PHOTO_CELL_SIZE,
    borderRadius: 6,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  photoBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(20, 16, 12, 0.65)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  photoMemoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  photoBadgeText: {
    fontFamily: 'Nunito',
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
});

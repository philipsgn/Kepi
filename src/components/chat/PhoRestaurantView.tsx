import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, ShoppingBag, UtensilsCrossed } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGamificationStore } from '../../store/gamificationStore';
import { PhoRestaurantBannerWebView } from './PhoRestaurantBannerWebView';

interface PhoRestaurantViewProps {
  onBack: () => void;
  onGoToMarket?: () => void;
}

/**
 * Màn hình Toàn Màn Hình Quán Phở Cổ Truyền Việt Nam (QĐ 225, 278 & 279)
 * - Giao diện tối giản 0-card ghim cố định: chỉ hiện nút chỉ dẫn khi chú Heo đi sát quầy bếp hoặc đúng Bàn #N.
 */
export const PhoRestaurantView: React.FC<PhoRestaurantViewProps> = ({ onBack, onGoToMarket }) => {
  const { freshMeatStock, consumeFreshMeat, recordQuestProgress } = useGamificationStore();
  const [cmdPayload, setCmdPayload] = useState<Record<string, any> | null>(null);
  const [nearState, setNearState] = useState<{ kind: string; tableId?: number; timeLeft?: number } | null>(null);
  const [activeOrder, setActiveOrder] = useState<{ tableId: number; timeLeft: number } | null>(null);
  const [phoToast, setPhoToast] = useState<string | null>(null);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  const handleAcceptOrder = () => {
    if (freshMeatStock <= 0) {
      if (onGoToMarket) onGoToMarket();
      return;
    }
    setCmdPayload({ type: 'ACCEPT_PHO_ORDER', ts: Date.now() });
  };

  const handleDeliverOrder = () => {
    setCmdPayload({ type: 'DELIVER_PHO_ORDER', ts: Date.now() });
  };

  const handlePhoServed = (tableId?: number) => {
    const ok = consumeFreshMeat();
    setActiveOrder(null);
    setNearState(null);
    if (ok) {
      recordQuestProgress('phoServedCount', 1);
      setPhoToast(`Đạt KPI! Đã bưng Phở lên Bàn #${tableId || 1} (-1 thịt tươi)`);
    } else {
      setPhoToast('Hết thịt tươi! Sang Chợ Bến Thành mua thêm nhé.');
    }
    setTimeout(() => setPhoToast(null), 2800);
  };

  const handleOrderExpired = () => {
    setActiveOrder(null);
    setNearState(null);
    setPhoToast('Hết giờ giao đơn! Quay lại quầy bếp nhận đơn mới nhé.');
    setTimeout(() => setPhoToast(null), 2800);
  };

  return (
    <View style={styles.fullscreenContainer}>
      <PhoRestaurantBannerWebView
        onExitPho={onBack}
        onPhoServed={handlePhoServed}
        onOrderStarted={(ord) => setActiveOrder(ord)}
        onOrderExpired={handleOrderExpired}
        onProximityChange={(prx) => setNearState(prx)}
        commandPayload={cmdPayload}
      />
      <TouchableOpacity
        style={styles.backButton}
        onPress={handleBack}
        activeOpacity={0.85}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <ArrowLeft size={20} color="#2B2118" strokeWidth={2.8} />
      </TouchableOpacity>

      {activeOrder ? (
        <View style={styles.orderHudLine} pointerEvents="none">
          <Text style={styles.orderHudText}>
            Đơn Bàn #{activeOrder.tableId} · {activeOrder.timeLeft}s
          </Text>
        </View>
      ) : null}

      {phoToast ? (
        <View style={styles.toastLine} pointerEvents="none">
          <Text style={styles.toastText}>{phoToast}</Text>
        </View>
      ) : null}

      {nearState?.kind === 'kitchen' ? (
        <TouchableOpacity
          style={[styles.servePill, freshMeatStock <= 0 && styles.emptyMeatPill]}
          onPress={handleAcceptOrder}
          activeOpacity={0.85}
        >
          {freshMeatStock > 0 ? (
            <UtensilsCrossed size={15} color="#2B2118" strokeWidth={2.5} />
          ) : (
            <ShoppingBag size={15} color="#FFFFFF" strokeWidth={2.5} />
          )}
          <Text style={[styles.serveText, freshMeatStock <= 0 && styles.emptyMeatText]}>
            {freshMeatStock > 0
              ? `Nhận đơn Bưng Phở (Thịt: ${freshMeatStock}/10 · 25s)`
              : 'Hết thịt tươi · Đi Chợ Bến Thành'}
          </Text>
        </TouchableOpacity>
      ) : nearState?.kind === 'deliver_table' ? (
        <TouchableOpacity style={styles.servePill} onPress={handleDeliverOrder} activeOpacity={0.85}>
          <UtensilsCrossed size={15} color="#2B2118" strokeWidth={2.5} />
          <Text style={styles.serveText}>
            Đặt Phở xuống Bàn #{nearState.tableId} ({nearState.timeLeft}s)
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  fullscreenContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#2B2118',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 16,
    left: 16,
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFBF1',
    borderWidth: 3,
    borderColor: '#2B2118',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    zIndex: 20,
  },
  orderHudLine: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 58 : 22,
    alignSelf: 'center',
    backgroundColor: 'rgba(43, 33, 24, 0.72)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
    zIndex: 20,
  },
  orderHudText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#FDE047',
  },
  toastLine: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    backgroundColor: 'rgba(22, 101, 52, 0.90)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    zIndex: 25,
  },
  toastText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#FFFFFF',
  },
  servePill: {
    position: 'absolute',
    bottom: 26,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FDE047',
    borderWidth: 2.5,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    zIndex: 20,
  },
  emptyMeatPill: {
    backgroundColor: '#E0452B',
  },
  serveText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontSize: 13,
    color: '#2B2118',
  },
  emptyMeatText: {
    color: '#FFFFFF',
  },
});

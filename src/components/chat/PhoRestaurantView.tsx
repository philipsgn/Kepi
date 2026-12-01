import React from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { PhoRestaurantBannerWebView } from './PhoRestaurantBannerWebView';

interface PhoRestaurantViewProps {
  onBack: () => void;
}

/**
 * Màn hình Toàn Màn Hình Quán Phở Cổ Truyền Việt Nam (Quyết định 225 & 281 Pure Sightseeing)
 */
export const PhoRestaurantView: React.FC<PhoRestaurantViewProps> = ({ onBack }) => {
  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  return (
    <View style={styles.fullscreenContainer}>
      <PhoRestaurantBannerWebView onExitPho={onBack} />
      <TouchableOpacity
        style={styles.backButton}
        onPress={handleBack}
        activeOpacity={0.85}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <ArrowLeft size={20} color="#2B2118" strokeWidth={2.8} />
      </TouchableOpacity>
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

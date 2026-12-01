import React from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { StadiumBannerWebView } from './StadiumBannerWebView';

interface StadiumViewProps {
  onBack: () => void;
}

/**
 * Màn hình Toàn Màn Hình Sân Vận Động Trống Đồng Chuẩn Quốc Tế FIFA (Quyết định 231 & 281 Pure Sightseeing)
 */
export const StadiumView: React.FC<StadiumViewProps> = ({ onBack }) => {
  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  return (
    <View style={styles.fullscreenContainer}>
      <StadiumBannerWebView onExitStadium={onBack} />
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
    backgroundColor: '#1E293B',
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
  raceTopPill: {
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
  raceTopText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  raceToastPill: {
    position: 'absolute',
    bottom: 84,
    alignSelf: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 2,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    zIndex: 25,
  },
  raceToastText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#166534',
  },
  sprintBtn: {
    position: 'absolute',
    bottom: 26,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FF9E44',
    borderWidth: 3,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
    shadowColor: '#2B2118',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
    zIndex: 25,
  },
  sprintText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontSize: 15,
    color: '#2B2118',
  },
});

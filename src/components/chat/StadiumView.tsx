import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, Footprints, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGamificationStore } from '../../store/gamificationStore';
import { StadiumBannerWebView } from './StadiumBannerWebView';

interface StadiumViewProps {
  onBack: () => void;
}

/**
 * Màn hình Toàn Màn Hình Sân Vận Động Trống Đồng Chuẩn Quốc Tế FIFA (840 × 680 — Quyết định 231 & 278)
 * - Nút [←] quay về Tab Khám phá + Chế độ Đua Chạy Bộ 6 Làn trên Đường Pitch.
 */
export const StadiumView: React.FC<StadiumViewProps> = ({ onBack }) => {
  const { recordQuestProgress } = useGamificationStore();
  const [cmdPayload, setCmdPayload] = useState<Record<string, any> | null>(null);
  const [nearTrack, setNearTrack] = useState(false);
  const [racing, setRacing] = useState(false);
  const [raceToast, setRaceToast] = useState<string | null>(null);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  const handleStartRace = () => {
    setRacing(true);
    setRaceToast('Xuất phát! Bấm "CHẠY NHANH!" liên tục để về đích!');
    setCmdPayload({ type: 'START_PIG_RACE', ts: Date.now() });
    setTimeout(() => setRaceToast(null), 2600);
  };

  const handleSprint = () => {
    setCmdPayload({ type: 'SPRINT_PIG_RACE', ts: Date.now() });
  };

  const handleRaceFinish = (rank: number) => {
    setRacing(false);
    recordQuestProgress('stadiumRacesCount', 1);
    setRaceToast(`Về đích hạng #${rank}/6! Đã hoàn thành nhiệm vụ Đua Heo!`);
    setTimeout(() => setRaceToast(null), 3500);
  };

  return (
    <View style={styles.fullscreenContainer}>
      <StadiumBannerWebView
        onExitStadium={onBack}
        onRaceFinish={handleRaceFinish}
        onProximityChange={setNearTrack}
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

      {!racing && nearTrack ? (
        <TouchableOpacity style={styles.raceTopPill} onPress={handleStartRace} activeOpacity={0.85}>
          <Footprints size={15} color="#2B2118" strokeWidth={2.5} />
          <Text style={styles.raceTopText}>Đua Đường Pitch 6 Làn</Text>
        </TouchableOpacity>
      ) : null}

      {raceToast ? (
        <View style={styles.raceToastPill}>
          <Text style={styles.raceToastText}>{raceToast}</Text>
        </View>
      ) : null}

      {racing ? (
        <TouchableOpacity style={styles.sprintBtn} onPress={handleSprint} activeOpacity={0.78}>
          <Zap size={16} color="#2B2118" strokeWidth={2.6} />
          <Text style={styles.sprintText}>CHẠY NHANH!</Text>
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

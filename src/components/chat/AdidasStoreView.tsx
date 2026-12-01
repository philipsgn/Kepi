import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, Trophy } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGamificationStore } from '../../store/gamificationStore';
import { AdidasStoreBannerWebView } from './AdidasStoreBannerWebView';

interface AdidasStoreViewProps {
  onBack: () => void;
}

/**
 * Màn hình Toàn Màn Hình Cửa Hàng Adidas Flagship 2 Tầng (640 × 560 — Quyết định 227 & 278)
 * - Nút [←] quay về Tab Khám phá + Chương trình Sút Penalty.
 */
export const AdidasStoreView: React.FC<AdidasStoreViewProps> = ({ onBack }) => {
  const { dailyQuests, recordQuestProgress } = useGamificationStore();
  const [cmdPayload, setCmdPayload] = useState<Record<string, any> | null>(null);
  const [nearTurf, setNearTurf] = useState(false);
  const [goalToast, setGoalToast] = useState<string | null>(null);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  const handlePenaltyKick = () => {
    setCmdPayload({ type: 'PENALTY_KICK', ts: Date.now() });
  };

  const handlePenaltyGoal = () => {
    recordQuestProgress('adidasGoalsCount', 1);
    setGoalToast('VÀO! Ghi bàn Penalty Adidas (+1 tiến độ nhiệm vụ)!');
    setTimeout(() => setGoalToast(null), 2600);
  };

  return (
    <View style={styles.fullscreenContainer}>
      <AdidasStoreBannerWebView
        onExitAdidas={onBack}
        onPenaltyGoal={handlePenaltyGoal}
        onProximityChange={setNearTurf}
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

      {nearTurf ? (
        <TouchableOpacity style={styles.penaltyPill} onPress={handlePenaltyKick} activeOpacity={0.85}>
          <Trophy size={15} color="#2B2118" strokeWidth={2.5} />
          <Text style={styles.penaltyText}>Sút Penalty ({dailyQuests.adidasGoalsCount})</Text>
        </TouchableOpacity>
      ) : null}

      {goalToast ? (
        <View style={styles.goalToastPill}>
          <Text style={styles.goalToastText}>{goalToast}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  fullscreenContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#181B22',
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
  penaltyPill: {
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
  penaltyText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
  goalToastPill: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 2,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    zIndex: 25,
  },
  goalToastText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#166534',
  },
});

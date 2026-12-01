import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, MessageSquare } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { CafeTpsBannerWebView } from './CafeTpsBannerWebView';

interface CafeTpsViewProps {
  onBack: () => void;
  onOpenChat?: () => void;
}

/**
 * Màn hình Toàn Màn Hình Quán Cà Phê Việt Nam TPS 3D (Quyết định 242 & 279)
 * - Tối giản 0-card ghim: chỉ hiện nút Gặp Heo AI khi chú Heo đi tới gần góc Heo AI.
 */
export const CafeTpsView: React.FC<CafeTpsViewProps> = ({ onBack, onOpenChat }) => {
  const [nearAi, setNearAi] = useState(false);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBack();
  };

  return (
    <View style={styles.fullscreenContainer}>
      <CafeTpsBannerWebView
        onExitCafe={onBack}
        onOpenChat={onOpenChat}
        onProximityChange={setNearAi}
      />
      {onOpenChat && nearAi ? (
        <TouchableOpacity
          style={styles.chatPill}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            onOpenChat();
          }}
          activeOpacity={0.85}
        >
          <MessageSquare size={15} color="#2B2118" strokeWidth={2.5} />
          <Text style={styles.chatPillText}>Trò chuyện cùng Heo AI</Text>
        </TouchableOpacity>
      ) : null}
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
    backgroundColor: '#364627',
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
  chatPill: {
    position: 'absolute',
    bottom: 26,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#BFDDF2',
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
  chatPillText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 12,
    color: '#2B2118',
  },
});

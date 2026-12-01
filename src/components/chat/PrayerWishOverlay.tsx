import React, { useState } from 'react';
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Sparkles, X } from 'lucide-react-native';
import { useGamificationStore } from '../../store/gamificationStore';

interface PrayerWishOverlayProps {
  venue: 'pagoda' | 'cathedral';
  nearPrayerSpot?: boolean;
}

const SUGGESTED_WISHES = [
  'Gia đình bình an, mạnh khỏe',
  'Sức khỏe dồi dào, tâm an',
  'Giữ vững kỷ luật tiết kiệm mỗi ngày',
];

export const PrayerWishOverlay: React.FC<PrayerWishOverlayProps> = ({
  venue,
  nearPrayerSpot = false,
}) => {
  const { prayers, addPrayer } = useGamificationStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const venuePrayers = prayers.filter((p) => p.venue === venue).slice(0, 3);
  const titleLabel = venue === 'pagoda' ? 'Cầu bình an & sức khỏe' : 'Gửi lời nguyện cầu';

  const handleSubmit = (textToSave?: string) => {
    const saved = addPrayer(venue, textToSave ?? draft);
    if (saved) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setDraft('');
      setModalOpen(false);
    }
  };

  return (
    <>
      {nearPrayerSpot ? (
        <TouchableOpacity
          style={styles.topPill}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            setModalOpen(true);
          }}
          activeOpacity={0.85}
        >
          <Sparkles size={15} color="#2B2118" strokeWidth={2.4} />
          <Text style={styles.topPillText}>Viết lời cầu nguyện</Text>
        </TouchableOpacity>
      ) : null}

      {venuePrayers.length > 0 ? (
        <View style={styles.wishBoard} pointerEvents="none">
          {venuePrayers.map((w) => (
            <View key={w.id} style={styles.wishCard}>
              <Text style={styles.wishText} numberOfLines={2}>
                ✨ {w.text}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{titleLabel}</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={18} color="#2B2118" strokeWidth={2.6} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Viết lời cầu nguyện bình an, sức khỏe..."
              placeholderTextColor="#8E8475"
              value={draft}
              onChangeText={setDraft}
              maxLength={90}
              multiline
            />

            <View style={styles.chipsWrap}>
              {SUGGESTED_WISHES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={styles.chipBtn}
                  onPress={() => handleSubmit(s)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.chipText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, !draft.trim() && styles.submitBtnDisabled]}
              onPress={() => handleSubmit()}
              disabled={!draft.trim()}
              activeOpacity={0.85}
            >
              <Text style={styles.submitText}>Gửi lời cầu nguyện</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  topPill: {
    position: 'absolute',
    bottom: 26,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FEF3C7',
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
    zIndex: 25,
  },
  topPillText: {
    fontFamily: 'Nunito',
    fontWeight: '800',
    fontSize: 13,
    color: '#2B2118',
  },
  wishBoard: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 18,
    alignSelf: 'center',
    width: '62%',
    alignItems: 'center',
    gap: 4,
    zIndex: 18,
  },
  wishCard: {
    backgroundColor: 'rgba(43, 33, 24, 0.52)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  wishText: {
    fontFamily: 'Nunito',
    fontWeight: '700',
    fontSize: 11,
    color: '#FEF3C7',
    textAlign: 'center',
  },
  wishTime: {
    fontFamily: 'Nunito',
    fontWeight: '700',
    fontSize: 9,
    color: '#8E8475',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(43, 33, 24, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFBF1',
    borderWidth: 3,
    borderColor: '#2B2118',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontSize: 17,
    color: '#2B2118',
  },
  input: {
    minHeight: 72,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#2B2118',
    borderRadius: 12,
    padding: 10,
    fontFamily: 'Nunito',
    fontWeight: '700',
    fontSize: 13,
    color: '#2B2118',
    textAlignVertical: 'top',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipBtn: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#2B2118',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: {
    fontFamily: 'Nunito',
    fontWeight: '700',
    fontSize: 11,
    color: '#2B2118',
  },
  submitBtn: {
    backgroundColor: '#FDE047',
    borderWidth: 2.5,
    borderColor: '#2B2118',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.45,
  },
  submitText: {
    fontFamily: 'Baloo2_800ExtraBold',
    fontSize: 14,
    color: '#2B2118',
  },
});

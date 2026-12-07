import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { Download, MapPin, ShieldCheck, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radii, spacing } from '../../theme/tokens';
import { GlassBlurFill, getTactileGlass3DStyle } from './GlassCameraPrimitives';
import { Transaction } from '../../types/database';
import { formatVND, maskMoney } from '../../utils/currency';
import { renderCategoryMonochromeIcon } from '../../constants/categories';
import { formatCategoryName } from '../../constants/categoryDefaults';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_WIDTH = SCREEN_WIDTH - 44;

interface LocketMomentCardProps {
  item: Transaction;
  isMasked?: boolean;
  onPress?: (item: Transaction) => void;
  onDelete?: (item: Transaction) => void;
}

/**
 * Thẻ Khoảnh Khắc Locket Chuẩn Khung Ảnh Polaroid Pixel Hoài Niệm
 * - Khung ảnh Polaroid viền kem sữa #FFFBF1, viền 2.5px Nâu Mực #2B2118, bóng cứng 4px
 * - Miếng dán băng keo washi pixel art góc trên
 * - Lề đáy Polaroid dày 46px với tem dán giá tiền Vàng Cám + Dấu mộc thời gian hoài niệm
 */
export const LocketMomentCard: React.FC<LocketMomentCardProps> = ({
  item,
  isMasked = false,
  onPress,
  onDelete,
}) => {
  const { tokens } = useTheme();
  const [showMemoryOverlay, setShowMemoryOverlay] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const hasPhoto = Boolean(item.photo_url || item.thumbnail_url);
  const photoSourceUri = item.photo_url || item.thumbnail_url;
  const isIncome = item.type === 'INCOME';
  const isMemoryOnly = item.amount <= 0 || item.category === 'ky_niem';
  const isSkipped = (item as any).is_skipped || item.category === 'Cứu ví';

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.975,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 6,
    }).start();
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setShowMemoryOverlay((prev) => !prev);
    onPress?.(item);
  };

  const handleSavePhoto = async () => {
    if (!photoSourceUri) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const a = document.createElement('a');
        a.href = photoSourceUri;
        a.download = `kepi-memory-${Date.now()}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(photoSourceUri, {
          mimeType: 'image/jpeg',
          dialogTitle: 'Lưu ảnh kỷ niệm',
        });
      }
    } catch {}
  };

  const formatRelativeTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      const now = new Date();
      const diffMs = Math.max(0, now.getTime() - d.getTime());
      const diffSecs = Math.max(1, Math.floor(diffMs / 1000));
      if (diffSecs < 60) return `${diffSecs}s`;

      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `${diffMins}m`;

      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h`;

      const days = Math.floor(diffHours / 24);
      if (days < 7) return `${days}d`;
      return `${d.getDate()}/${d.getMonth() + 1}`;
    } catch {
      return '';
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.polaroidFrame,
          getTactileGlass3DStyle(tokens, 'surface', 2),
          { backgroundColor: tokens.glassSurface || '#FFFBF1' },
        ]}
      >
      <GlassBlurFill intensity={26} />
      {/* 1. MIẾNG BĂNG KEO WASHI TAPE KÍNH MỜ DÁN GÓC TRÊN */}
      <View style={styles.washiTapeWrapper} pointerEvents="none">
        <View style={[styles.washiTape, { backgroundColor: tokens.accentSoft }]} />
      </View>

      {/* 2. KHU VỰC BỨC ẢNH CHỤP (PHOTO APERTURE — KHÔNG VIỀN LỒNG NHAU) */}
      <View style={[styles.photoContainer, { backgroundColor: tokens.glassFallbackBg }]}>
        {hasPhoto ? (
          <Image
            source={{ uri: (item.photo_url || item.thumbnail_url) ?? undefined }}
            style={styles.imageBackground}
            contentFit="cover"
            cachePolicy="disk"
            transition={200}
          />
        ) : (
          <View style={[styles.noPhotoCenterBox, { backgroundColor: tokens.glassFallbackBg }]}>
            {renderCategoryMonochromeIcon({
              categoryId: item.category,
              isIncome,
              size: 54,
              color: isIncome ? tokens.success : tokens.text,
              strokeWidth: 2,
            })}
          </View>
        )}

        {/* Badge Không mua (Cứu ví) nếu có */}
        {isSkipped && (
          <View style={[styles.skippedTag, getTactileGlass3DStyle(tokens, 'primary', 2)]}>
            <ShieldCheck size={13} color={tokens.textOnPrimary} strokeWidth={2.4} />
            <Text style={[styles.skippedText, { color: tokens.textOnPrimary }]}>Cứu ví</Text>
          </View>
        )}

        {/* CHỮ MÔ TẢ PHONG CÁCH INSTAGRAM STORY TRONG SUỐT (QUYẾT ĐỊNH 138) */}
        {Boolean(item.description && item.description.trim() !== '') && (
          <View
            pointerEvents="none"
            style={[
              styles.inPhotoStoryTextContainer,
              {
                top: `${Math.max(8, Math.min(85, item.desc_position?.y ?? 72))}%`,
                transform: [
                  {
                    translateX: item.desc_position
                      ? ((item.desc_position.x - 50) / 100) * (PHOTO_WIDTH * 0.7)
                      : 0,
                  },
                ],
              },
            ]}
          >
            <Text style={styles.inPhotoStoryText} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        )}
        {/* LỚP KÍNH MỜ TƯƠNG TÁC KHI CHẠM KHUNG KỶ NIỆM (TAP-TO-FLIP MEMORY OVERLAY - QĐ 319) */}
        {showMemoryOverlay && (
          <View style={[styles.memoryOverlay, { backgroundColor: tokens.glassSurfaceStrong }]}>
            <GlassBlurFill intensity={30} />
            <Text style={[styles.memoryCategoryTitle, { color: tokens.text }]}>
              {isMemoryOnly ? 'Kỷ niệm' : formatCategoryName(item.category)}
            </Text>
            {Boolean(item.place_name || item.location_name) && (
              <View style={styles.memoryPlaceRow}>
                <MapPin size={13} color={tokens.textSub} strokeWidth={2} />
                <Text style={[styles.memoryPlaceText, { color: tokens.textSub }]} numberOfLines={2}>
                  {item.place_name || item.location_name}
                </Text>
              </View>
            )}
            <View style={styles.memoryActionsRow}>
              {hasPhoto && (
                <TouchableOpacity
                  style={[styles.memoryActionBtn, getTactileGlass3DStyle(tokens, 'key', 2)]}
                  onPress={handleSavePhoto}
                  activeOpacity={0.8}
                  accessibilityLabel="Lưu ảnh"
                >
                  <Download size={17} color={tokens.textSub} strokeWidth={1.9} />
                </TouchableOpacity>
              )}
              {onDelete && (
                <TouchableOpacity
                  style={[styles.memoryActionBtn, getTactileGlass3DStyle(tokens, 'key', 2)]}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
                    setShowMemoryOverlay(false);
                    onDelete(item);
                  }}
                  activeOpacity={0.8}
                  accessibilityLabel="Xóa khoảnh khắc"
                >
                  <Trash2 size={17} color={tokens.danger} strokeWidth={1.9} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>

      {/* 3. LỀ ĐÁY GỌN SẠCH (CHỈ ICON + SỐ TIỀN MÀU & THỜI GIAN s/m/h; ẨN 0đ NẾU LÀ ẢNH KỶ NIỆM - QĐ 331) */}
      <View style={styles.polaroidBottomBar}>
        <View style={styles.priceStamp}>
          {renderCategoryMonochromeIcon({
            categoryId: item.category,
            isIncome,
            size: 14,
            color: isMemoryOnly ? tokens.textMuted : (isIncome ? tokens.success : tokens.danger),
            strokeWidth: 1.85,
          })}
          {!isMemoryOnly && (
            <Text
              style={[
                styles.priceStampText,
                { color: isIncome ? tokens.success : tokens.danger },
              ]}
            >
              {maskMoney(formatVND(item.amount), isMasked)}
            </Text>
          )}
        </View>

        <Text style={[styles.stampDateText, { color: tokens.textMuted }]}>
          {formatRelativeTime(item.created_at)}
        </Text>
      </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  polaroidFrame: {
    width: SCREEN_WIDTH - 24,
    borderRadius: 18,
    paddingTop: 7,
    paddingHorizontal: 7,
    paddingBottom: 8,
    alignSelf: 'center',
    marginVertical: 10,
    position: 'relative',
  },
  washiTapeWrapper: {
    position: 'absolute',
    top: -8,
    left: '42%',
    zIndex: 10,
    transform: [{ rotate: '-3deg' }],
  },
  washiTape: {
    width: 60,
    height: 14,
    borderRadius: 4,
  },
  photoContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  imageBackground: {
    width: '100%',
    height: '100%',
  },
  noPhotoCenterBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  polaroidBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 4,
    gap: 8,
  },
  priceStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  priceStampText: {
    fontFamily: 'Baloo2-Bold',
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  photoInfoCol: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  photoDescText: {
    fontFamily: 'Nunito',
    fontSize: 13,
    fontWeight: '800',
    color: '#2B2118',
    maxWidth: 150,
  },
  stampDateBadge: {
    marginTop: 2,
  },
  stampDateText: {
    fontFamily: 'Nunito',
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  memoryOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    gap: 8,
    zIndex: 20,
  },
  memoryCategoryTitle: {
    fontFamily: 'Baloo2-Bold',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  memoryPlaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '88%',
  },
  memoryPlaceText: {
    fontFamily: 'Nunito',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  memoryActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 6,
  },
  memoryActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skippedTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F4B93B',
    borderWidth: 1.5,
    borderColor: '#2B2118',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  skippedText: {
    fontFamily: 'Nunito',
    fontSize: 11,
    fontWeight: '800',
    color: '#2B2118',
  },
  inPhotoStoryTextContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    backgroundColor: 'transparent',
  },
  inPhotoStoryText: {
    fontFamily: 'Nunito',
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
});

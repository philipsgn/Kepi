import React from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { ShieldCheck } from 'lucide-react-native';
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
}) => {
  const { tokens, isDark } = useTheme();
  const hasPhoto = Boolean(item.photo_url || item.thumbnail_url);
  const isIncome = item.type === 'INCOME';
  const isSkipped = (item as any).is_skipped || item.category === 'Cứu ví';

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress(item);
    }
  };

  const formatRelativeTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffHours < 1) {
        const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
        return `${diffMins}m trước`;
      }
      if (diffHours < 24) {
        return `${diffHours}h trước`;
      }
      const days = Math.floor(diffHours / 24);
      if (days === 1) return 'Hôm qua';
      if (days < 7) return `${days}d trước`;
      return `${d.getDate()}/${d.getMonth() + 1}`;
    } catch {
      return '';
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={handlePress}
      style={[
        styles.polaroidFrame,
        getTactileGlass3DStyle(tokens, 'strong', 3),
        { backgroundColor: tokens.glassSurfaceStrong || tokens.surface || '#FFFBF1' },
      ]}
    >
      <GlassBlurFill intensity={26} />
      {/* 1. MIẾNG BĂNG KEO WASHI TAPE KÍNH MỜ DÁN GÓC TRÊN */}
      <View style={styles.washiTapeWrapper} pointerEvents="none">
        <View style={[styles.washiTape, { backgroundColor: tokens.accentSoft, borderColor: tokens.glassBorder }]} />
      </View>

      {/* 2. KHU VỰC BỨC ẢNH CHỤP (PHOTO APERTURE) */}
      <View style={[styles.photoContainer, { borderColor: tokens.glassBorder, backgroundColor: tokens.glassFallbackBg }]}>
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
      </View>

      {/* 3. LỀ ĐÁY DÀY KIỂU ẢNH POLAROID RỬA PHIM */}
      <View style={styles.polaroidBottomBar}>
        {/* Nhãn tem giá tiền (Price Stamp) */}
        <View
          style={[
            styles.priceStamp,
            isIncome
              ? { backgroundColor: tokens.success, borderWidth: 1, borderColor: tokens.glassBorder, borderBottomWidth: 2, borderBottomColor: 'rgba(45, 105, 45, 0.38)' }
              : getTactileGlass3DStyle(tokens, 'primary', 2),
          ]}
        >
          {renderCategoryMonochromeIcon({
            categoryId: item.category,
            isIncome,
            size: 13,
            color: isIncome ? '#FFFBF1' : tokens.textOnPrimary,
            strokeWidth: 2.4,
          })}
          <Text
            style={[
              styles.priceStampText,
              { color: isIncome ? '#FFFBF1' : tokens.textOnPrimary },
            ]}
          >
            {isIncome ? '+' : '−'}
            {maskMoney(formatVND(item.amount), isMasked)}
          </Text>
        </View>

        {/* Tên danh mục CÓ DẤU CHUẨN (Right ngoài khung ảnh) & Thời gian */}
        <View style={styles.photoInfoCol}>
          <Text style={[styles.photoDescText, { color: tokens.text }]} numberOfLines={1}>
            {formatCategoryName(item.category)}
          </Text>
          <View style={styles.stampDateBadge}>
            <Text style={[styles.stampDateText, { color: tokens.textMuted }]}>
              • {formatRelativeTime(item.created_at)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  polaroidFrame: {
    width: SCREEN_WIDTH - 24,
    borderRadius: 20,
    paddingTop: 10,
    paddingHorizontal: 10,
    paddingBottom: 10,
    alignSelf: 'center',
    marginVertical: 14,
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
    height: 16,
    borderWidth: 1,
    borderRadius: 4,
  },
  photoContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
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
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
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
    fontSize: 11,
    fontWeight: '700',
    color: '#85735E',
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

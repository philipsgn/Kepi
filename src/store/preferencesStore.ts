import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from './authStore';

export const STORAGE_KEY_MASK_MONEY = 'vi_locket_mask_money';
export const STORAGE_KEY_SOUND_ENABLED = 'vi_locket_sound_enabled';

export interface PreferencesState {
  isMoneyMasked: boolean;
  soundEnabled: boolean;
  isLoaded: boolean;

  loadPreferences: () => Promise<void>;
  setMoneyMasked: (val: boolean) => Promise<void>;
  setSoundEnabled: (val: boolean) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

/**
 * Reactive Preferences Store (Quyết định 310)
 * Đồng bộ 4 chiều tức thì giữa SettingsView ↔ Khám phá (PixelHubDashboard) ↔ Chat / Cà Phê 2D ↔ 7 Cảnh 3D & Mini-game:
 * - isMoneyMasked: đồng bộ với AsyncStorage('vi_locket_mask_money') & authStore.profile.privacy_mode
 * - soundEnabled: đồng bộ với AsyncStorage('vi_locket_sound_enabled') & nút loa trên WebglTpsBannerShell / Game
 */
export const usePreferencesStore = create<PreferencesState>((set) => ({
  isMoneyMasked: false,
  soundEnabled: true,
  isLoaded: false,

  loadPreferences: async () => {
    try {
      const [savedMask, savedSound] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY_MASK_MONEY),
        AsyncStorage.getItem(STORAGE_KEY_SOUND_ENABLED),
      ]);
      const profilePrivacy = useAuthStore.getState().profile?.privacy_mode;
      const isMoneyMasked =
        typeof profilePrivacy === 'boolean' ? profilePrivacy : savedMask === 'true';
      const soundEnabled = savedSound !== null ? savedSound === 'true' : true;

      set({ isMoneyMasked, soundEnabled, isLoaded: true });
    } catch (_e) {
      set({ isLoaded: true });
    }
  },

  setMoneyMasked: async (val: boolean) => {
    set({ isMoneyMasked: val });
    try {
      await AsyncStorage.setItem(STORAGE_KEY_MASK_MONEY, String(val));
      await useAuthStore.getState().updateProfile({ privacy_mode: val });
    } catch (_e) {}
  },

  setSoundEnabled: async (val: boolean) => {
    set({ soundEnabled: val });
    try {
      await AsyncStorage.setItem(STORAGE_KEY_SOUND_ENABLED, String(val));
    } catch (_e) {}
  },

  resetPreferences: async () => {
    set({ isMoneyMasked: false, soundEnabled: true });
    try {
      await AsyncStorage.multiRemove([STORAGE_KEY_MASK_MONEY, STORAGE_KEY_SOUND_ENABLED]);
      await useAuthStore.getState().updateProfile({ privacy_mode: false });
    } catch (_e) {}
  },
}));

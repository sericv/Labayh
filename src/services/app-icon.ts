/**
 * Alternate app icon service for Labayh.
 *
 * Uses `requireOptionalNativeModule('ExpoAlternateAppIcons')` to safely bridge to iOS's
 * `UIApplication.shared.setAlternateIconName(_:)` and `alternateIconName` without crashing
 * in Expo Go or unsupported platforms.
 *
 * Supported icons:
 * - Labayh ('labayh'): Primary App Icon (name: null -> setAlternateIconName(nil))
 * - Al Rajhi ('alrajhi'): Alternate App Icon (name: 'AlRajhi' -> setAlternateIconName("AlRajhi"))
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { Alert, Platform } from 'react-native';

import { t } from '@/i18n/strings';

export type AppIconId = 'labayh' | 'alrajhi';

export interface AppIconOption {
  id: AppIconId;
  /** Exact name registered in iOS Asset Catalog / Info.plist, or null for Primary App Icon. */
  name: string | null;
  labelKey: 'labayh' | 'alRajhi';
  descriptionKey: 'primaryIconBadge' | 'alternateIconBadge';
  source: number;
  isPrimary: boolean;
}

export const APP_ICONS: readonly AppIconOption[] = [
  {
    id: 'labayh',
    name: null,
    labelKey: 'labayh',
    descriptionKey: 'primaryIconBadge',
    source: require('@/assets/images/لبيه.png'),
    isPrimary: true,
  },
  {
    id: 'alrajhi',
    name: 'AlRajhi',
    labelKey: 'alRajhi',
    descriptionKey: 'alternateIconBadge',
    source: require('@/assets/images/الراجحي.png'),
    isPrimary: false,
  },
] as const;

const SELECTED_ICON_KEY = 'labayh.selected_app_icon.v1';

interface ExpoAlternateAppIconsNativeModule {
  supportsAlternateIcons?: boolean;
  setAlternateAppIcon(name: string | null): Promise<string | null>;
  getAppIconName(): string | null;
}

let switchingInProgress = false;

/**
 * Returns true if the app is currently running inside Expo Go client.
 */
export const isExpoGo: boolean =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/**
 * Safely resolves the native module without throwing an error if it is not linked.
 */
export function getAlternateAppIconsModule(): ExpoAlternateAppIconsNativeModule | null {
  if (Platform.OS !== 'ios' || isExpoGo) {
    return null;
  }
  try {
    return requireOptionalNativeModule<ExpoAlternateAppIconsNativeModule>('ExpoAlternateAppIcons');
  } catch {
    return null;
  }
}

/**
 * Checks whether alternate app icons can actually be switched in the current runtime.
 */
export function isAlternateAppIconsAvailable(): boolean {
  if (Platform.OS !== 'ios' || isExpoGo) {
    return false;
  }
  const nativeModule = getAlternateAppIconsModule();
  return Boolean(nativeModule && (nativeModule.supportsAlternateIcons ?? true));
}

/**
 * Reads the actual active alternate icon name directly from iOS (`UIApplication.shared.alternateIconName`).
 * Returns `null` when the Primary App Icon is active or when the native module is unavailable.
 */
export function getActiveAppIconName(): string | null {
  const nativeModule = getAlternateAppIconsModule();
  if (!nativeModule) return null;
  try {
    return nativeModule.getAppIconName();
  } catch {
    return null;
  }
}

/**
 * Resolves the currently active AppIconId.
 * Priority:
 * 1. Real iOS native state via `getActiveAppIconName()` (and syncs AsyncStorage to match).
 * 2. Persisted AsyncStorage value (when native module is unavailable, e.g. Expo Go / web).
 * 3. Default Primary App Icon ('labayh').
 */
export async function getSavedAppIconId(): Promise<AppIconId> {
  try {
    const nativeModule = getAlternateAppIconsModule();
    if (nativeModule) {
      const activeNativeName = getActiveAppIconName();
      const resolved: AppIconId = activeNativeName === 'AlRajhi' ? 'alrajhi' : 'labayh';
      await saveAppIconId(resolved);
      return resolved;
    }

    const saved = await AsyncStorage.getItem(SELECTED_ICON_KEY);
    if (saved === 'labayh' || saved === 'alrajhi') {
      return saved;
    }
    return 'labayh';
  } catch {
    return 'labayh';
  }
}

/**
 * Persists the selected icon id in AsyncStorage.
 */
export async function saveAppIconId(id: AppIconId): Promise<void> {
  try {
    await AsyncStorage.setItem(SELECTED_ICON_KEY, id);
  } catch (error) {
    console.error('Failed to save selected app icon ID:', error);
  }
}

/**
 * Switches the app icon and saves the selection ONLY after the native iOS operation succeeds.
 * Prevents duplicate concurrent requests while a switch is already in progress.
 */
export async function switchAppIcon(icon: AppIconOption): Promise<boolean> {
  if (switchingInProgress) {
    return false;
  }

  switchingInProgress = true;
  try {
    const success = await setAlternateAppIconSafe(icon.name);
    if (!success) {
      return false;
    }

    const activeNativeName = getActiveAppIconName();
    const verifiedId: AppIconId = activeNativeName === 'AlRajhi' ? 'alrajhi' : 'labayh';
    await saveAppIconId(verifiedId);
    return verifiedId === icon.id;
  } finally {
    switchingInProgress = false;
  }
}

/**
 * Safely switches the application icon.
 * If running in Expo Go or if the native module is unavailable, displays a localized alert.
 */
export async function setAlternateAppIconSafe(iconName: string | null): Promise<boolean> {
  if (isExpoGo) {
    Alert.alert(t('iconExpoGoTitle'), t('iconExpoGoBody'), [{ text: t('ok') }]);
    return false;
  }

  if (Platform.OS !== 'ios') {
    Alert.alert(t('iconUnsupportedTitle'), t('iconUnsupportedBody'), [{ text: t('ok') }]);
    return false;
  }

  const nativeModule = getAlternateAppIconsModule();
  if (!nativeModule) {
    Alert.alert(t('iconModuleMissingTitle'), t('iconModuleMissingBody'), [{ text: t('ok') }]);
    return false;
  }

  if (nativeModule.supportsAlternateIcons === false) {
    Alert.alert(t('iconUnsupportedTitle'), t('iconUnsupportedBody'), [{ text: t('ok') }]);
    return false;
  }

  try {
    await nativeModule.setAlternateAppIcon(iconName);
    return true;
  } catch (error) {
    console.error('Failed to set alternate app icon:', error);
    Alert.alert(t('iconChangeErrorTitle'), t('iconChangeErrorBody'), [{ text: t('ok') }]);
    return false;
  }
}

import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  LayoutAnimation,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, CardShadow, MaxContentWidth, Radii, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isRTL, t } from '@/i18n/strings';
import {
  APP_ICONS,
  AppIconId,
  AppIconOption,
  getSavedAppIconId,
  isExpoGo,
  switchAppIcon,
} from '@/services/app-icon';
import { getPermissionState, requestPermission, type PermissionState } from '@/services/notifications';

export default function SettingsScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();

  const [selectedIconId, setSelectedIconId] = useState<AppIconId>('labayh');
  const [switchingIconId, setSwitchingIconId] = useState<AppIconId | null>(null);
  const [permission, setPermission] = useState<PermissionState>('undetermined');

  const textAlign = { textAlign: isRTL ? ('right' as const) : ('left' as const) };

  const syncState = useCallback(async () => {
    const [activeId, perm] = await Promise.all([getSavedAppIconId(), getPermissionState()]);
    setSelectedIconId(activeId);
    setPermission(perm);
  }, []);

  useEffect(() => {
    let active = true;

    void Promise.all([getSavedAppIconId(), getPermissionState()]).then(([activeId, perm]) => {
      if (active) {
        setSelectedIconId(activeId);
        setPermission(perm);
      }
    });

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void syncState();
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [syncState]);

  const handleSelectIcon = async (icon: AppIconOption) => {
    if (switchingIconId !== null || selectedIconId === icon.id) return;

    setSwitchingIconId(icon.id);
    try {
      const success = await switchAppIcon(icon);
      if (success) {
        if (Platform.OS !== 'web') {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        }
        setSelectedIconId(icon.id);
      } else {
        await syncState();
      }
    } finally {
      setSwitchingIconId(null);
    }
  };

  const handleNotificationAction = async () => {
    if (permission === 'undetermined') {
      const next = await requestPermission();
      setPermission(next);
    } else {
      await Linking.openSettings();
    }
  };

  const statusConfig =
    permission === 'granted'
      ? { label: t('notificationsReady'), color: theme.success, bg: theme.successSoft }
      : permission === 'denied'
        ? { label: t('notificationsOff'), color: theme.danger, bg: theme.dangerSoft }
        : { label: t('notificationsPending'), color: theme.warning, bg: theme.warningSoft };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: Platform.OS === 'web' ? 84 : safeAreaInsets.top + Spacing.three,
          paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.four,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.inner}>
        {/* Settings Header */}
        <View style={styles.headerBlock}>
          <ThemedText style={[styles.screenTitle, textAlign, { color: theme.text }]}>
            {t('settingsTitle')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={textAlign}>
            {t('settingsSubtitle')}
          </ThemedText>
        </View>

        {/* App Icon Card */}
        <View
          style={[
            styles.card,
            CardShadow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
            <View style={[styles.cardIconBadge, { backgroundColor: theme.accentSoft }]}>
              <SymbolView
                name={{ ios: 'app.badge.fill', android: 'apps', web: 'apps' }}
                size={18}
                tintColor={theme.accent}
              />
            </View>
            <View style={styles.cardHeaderTexts}>
              <ThemedText type="smallBold" style={[styles.cardTitle, textAlign]}>
                {t('appIcon')}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={[styles.cardSub, textAlign]}>
                {t('appIconSubtitle')}
              </ThemedText>
            </View>
          </View>

          <View style={[styles.iconRow, isRTL && styles.rowRTL]}>
            {APP_ICONS.map((icon) => {
              const isSelected = selectedIconId === icon.id;
              const isSwitchingThis = switchingIconId === icon.id;
              const isBusy = switchingIconId !== null;
              const label = t(icon.labelKey);
              const description = t(icon.descriptionKey);

              return (
                <Pressable
                  key={icon.id}
                  onPress={() => handleSelectIcon(icon)}
                  disabled={isBusy}
                  style={({ pressed }) => [
                    styles.iconCard,
                    {
                      backgroundColor: isSelected ? theme.accentSoft : theme.background,
                      borderColor: isSelected ? theme.accent : theme.border,
                    },
                    pressed && !isBusy && styles.iconCardPressed,
                    isBusy && !isSwitchingThis && styles.iconCardDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${label} - ${description}${isSelected ? ` - ${t('active')}` : ''}`}
                  accessibilityState={{ selected: isSelected, disabled: isBusy }}>
                  <View style={styles.iconImageWrapper}>
                    <View style={[styles.squircleFrame, { borderColor: theme.border }]}>
                      <Image source={icon.source} style={styles.iconImage} contentFit="cover" />
                    </View>
                    {isSwitchingThis ? (
                      <View style={[styles.checkBadge, { backgroundColor: theme.accent }]}>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      </View>
                    ) : isSelected ? (
                      <View style={[styles.checkBadge, { backgroundColor: theme.accent }]}>
                        <ThemedText style={styles.checkText}>✓</ThemedText>
                      </View>
                    ) : null}
                  </View>

                  <ThemedText
                    type={isSelected ? 'smallBold' : 'small'}
                    style={[styles.iconTitle, { color: theme.text }]}>
                    {label}
                  </ThemedText>

                  <ThemedText
                    type="small"
                    themeColor="textSecondary"
                    style={styles.iconDescription}>
                    {description}
                  </ThemedText>

                  <View
                    style={[
                      styles.activePill,
                      isSelected
                        ? { backgroundColor: theme.accent }
                        : styles.activePillPlaceholder,
                    ]}>
                    <ThemedText style={styles.activePillText}>
                      {isSwitchingThis ? t('switchingIcon') : isSelected ? t('active') : ' '}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <ThemedText type="small" themeColor="textSecondary" style={[styles.iconNotice, textAlign]}>
            {t('iconNotificationNote')}
          </ThemedText>

          {isExpoGo && (
            <View style={[styles.expoGoBox, { backgroundColor: theme.warningSoft }]}>
              <ThemedText style={[styles.expoGoNote, { color: theme.warning }]}>
                {t('expoGoIconNote')}
              </ThemedText>
            </View>
          )}
        </View>

        {/* Notifications Card */}
        <View
          style={[
            styles.card,
            CardShadow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
            <View style={[styles.cardIconBadge, { backgroundColor: statusConfig.bg }]}>
              <SymbolView
                name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }}
                size={18}
                tintColor={statusConfig.color}
              />
            </View>
            <View style={styles.cardHeaderTexts}>
              <ThemedText type="smallBold" style={[styles.cardTitle, textAlign]}>
                {t('notificationsSection')}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={[styles.cardSub, textAlign]}>
                {t('notificationsSectionHint')}
              </ThemedText>
            </View>
          </View>

          <View style={[styles.notifRow, isRTL && styles.rowRTL]}>
            <View style={[styles.statusPill, { backgroundColor: statusConfig.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
              <ThemedText style={[styles.statusText, { color: statusConfig.color }]}>
                {statusConfig.label}
              </ThemedText>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleNotificationAction}
              style={({ pressed }) => [
                styles.secondaryButton,
                {
                  backgroundColor: theme.accentSoft,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}>
              <ThemedText style={[styles.secondaryButtonText, { color: theme.accent }]}>
                {permission === 'undetermined' ? t('enable') : t('openSettings')}
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* About Labayh Card */}
        <View
          style={[
            styles.card,
            CardShadow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={[styles.aboutHeader, isRTL && styles.rowRTL]}>
            <View style={[styles.aboutLogoWrap, { borderColor: theme.border }]}>
              <Image
                source={require('@/assets/images/لبيه.png')}
                style={styles.aboutLogo}
                contentFit="cover"
              />
            </View>
            <View style={styles.cardHeaderTexts}>
              <ThemedText type="smallBold" style={[styles.cardTitle, textAlign]}>
                {t('aboutSection')}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={[styles.cardSub, textAlign]}>
                {t('versionLabel')} 1.0.0
              </ThemedText>
            </View>
          </View>

          <ThemedText type="small" themeColor="textSecondary" style={[styles.privacyNote, textAlign]}>
            {t('localPrivacyNote')}
          </ThemedText>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: 16,
  },
  headerBlock: {
    gap: 2,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  screenTitle: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  card: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderTexts: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 21,
  },
  cardSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  iconRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  iconCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    gap: 4,
  },
  iconCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  iconCardDisabled: {
    opacity: 0.55,
  },
  iconImageWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  squircleFrame: {
    width: 72,
    height: 72,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImage: {
    width: 68,
    height: 68,
    borderRadius: 16,
  },
  checkBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  checkText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  iconTitle: {
    marginTop: 2,
    textAlign: 'center',
    fontSize: 15,
  },
  iconDescription: {
    fontSize: 11,
    textAlign: 'center',
  },
  activePill: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    minHeight: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePillPlaceholder: {
    backgroundColor: 'transparent',
  },
  activePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
  },
  iconNotice: {
    fontSize: 12,
    lineHeight: 18,
  },
  expoGoBox: {
    padding: 10,
    borderRadius: Radii.md,
  },
  expoGoNote: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aboutLogoWrap: {
    width: 48,
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  aboutLogo: {
    width: 44,
    height: 44,
    borderRadius: 11,
  },
  privacyNote: {
    fontSize: 13,
    lineHeight: 19,
  },
});

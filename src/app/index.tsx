import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Fragment } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CreateReminder } from '@/components/create-reminder';
import { ReminderCard } from '@/components/reminder-card';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, CardShadow, MaxContentWidth, Radii, Spacing } from '@/constants/theme';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { isRTL, t } from '@/i18n/strings';

export default function HomeScreen() {
  const theme = useTheme();
  const { reminders, permission, loading, addReminder, removeReminder, ensurePermission } =
    useReminders();

  const textAlign = { textAlign: isRTL ? ('right' as const) : ('left' as const) };

  const statusConfig =
    permission === 'granted'
      ? { label: t('notificationsReady'), color: theme.success, bg: theme.successSoft }
      : permission === 'denied'
        ? { label: t('notificationsOff'), color: theme.danger, bg: theme.dangerSoft }
        : { label: t('notificationsPending'), color: theme.warning, bg: theme.warningSoft };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {/* App Store Style Hero Header Card */}
            <View
              style={[
                styles.heroCard,
                CardShadow,
                isRTL && styles.rowRTL,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <View style={[styles.heroLogoWrap, { borderColor: theme.border }]}>
                <Image
                  source={require('@/assets/images/لبيه.png')}
                  style={styles.heroLogo}
                  contentFit="cover"
                />
              </View>

              <View style={styles.heroTexts}>
                <ThemedText style={[styles.appName, textAlign, { color: theme.text }]}>
                  {t('appName')}
                </ThemedText>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  style={[styles.tagline, textAlign]}>
                  {t('tagline')}
                </ThemedText>

                <View style={[styles.statusRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.statusPill, { backgroundColor: statusConfig.bg }]}>
                    <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
                    <ThemedText style={[styles.statusText, { color: statusConfig.color }]}>
                      {statusConfig.label}
                    </ThemedText>
                  </View>
                </View>
              </View>
            </View>

            {/* Permission banner (denied) */}
            {permission === 'denied' && (
              <View
                style={[
                  styles.banner,
                  CardShadow,
                  { backgroundColor: theme.surface, borderColor: '#FECACA' },
                ]}>
                <View style={[styles.bannerHeader, isRTL && styles.rowRTL]}>
                  <View style={[styles.bannerIcon, { backgroundColor: theme.dangerSoft }]}>
                    <SymbolView
                      name={{ ios: 'bell.slash.fill', android: 'notifications_off', web: 'notifications_off' }}
                      size={18}
                      tintColor={theme.danger}
                    />
                  </View>
                  <View style={styles.bannerTexts}>
                    <ThemedText type="smallBold" style={textAlign}>
                      {t('permissionDenied')}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" style={[styles.bannerSub, textAlign]}>
                      {t('permissionDeniedHint')}
                    </ThemedText>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => Linking.openSettings()}
                  style={({ pressed }) => [
                    styles.bannerButton,
                    { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
                  ]}>
                  <ThemedText style={[styles.bannerButtonText, { color: theme.white }]}>
                    {t('openSettings')}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            {/* Permission prompt (undetermined) */}
            {permission === 'undetermined' && (
              <View
                style={[
                  styles.banner,
                  CardShadow,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <View style={[styles.bannerHeader, isRTL && styles.rowRTL]}>
                  <View style={[styles.bannerIcon, { backgroundColor: theme.accentSoft }]}>
                    <SymbolView
                      name={{ ios: 'bell.badge.fill', android: 'notifications_active', web: 'notifications_active' }}
                      size={18}
                      tintColor={theme.accent}
                    />
                  </View>
                  <View style={styles.bannerTexts}>
                    <ThemedText type="smallBold" style={textAlign}>
                      {t('enable')}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" style={[styles.bannerSub, textAlign]}>
                      {t('enableHint')}
                    </ThemedText>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={ensurePermission}
                  style={({ pressed }) => [
                    styles.bannerButton,
                    { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
                  ]}>
                  <ThemedText style={[styles.bannerButtonText, { color: theme.white }]}>
                    {t('enable')}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            {/* Upcoming Reminders Section */}
            <View style={styles.sectionBlock}>
              <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
                  {t('activeReminders')}
                </ThemedText>
                <View style={[styles.countBadge, { backgroundColor: theme.accentSoft }]}>
                  <ThemedText style={[styles.countText, { color: theme.accent }]}>
                    {reminders.length}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.list}>
                {!loading && reminders.length === 0 ? (
                  <View
                    style={[
                      styles.emptyCard,
                      CardShadow,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}>
                    <View style={[styles.emptyIconWrap, { backgroundColor: theme.accentSoft }]}>
                      <SymbolView
                        name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                        size={28}
                        tintColor={theme.accent}
                      />
                    </View>
                    <ThemedText type="smallBold" style={styles.center}>
                      {t('empty')}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" style={[styles.emptyHint, styles.center]}>
                      {t('emptyHint')}
                    </ThemedText>
                  </View>
                ) : (
                  reminders.map((r) => (
                    <Fragment key={r.id}>
                      <ReminderCard reminder={r} onDelete={removeReminder} />
                    </Fragment>
                  ))
                )}
              </View>
            </View>

            {/* Create Reminder Card */}
            <CreateReminder onSubmit={addReminder} submitting={loading} />

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  scroll: {
    paddingHorizontal: Spacing.three,
    gap: 18,
    paddingTop: Platform.OS === 'web' ? 84 : Spacing.three,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: Radii.xl,
    borderWidth: 1,
  },
  heroLogoWrap: {
    width: 68,
    height: 68,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLogo: {
    width: 62,
    height: 62,
    borderRadius: 15,
  },
  heroTexts: {
    flex: 1,
    gap: 3,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 13,
    lineHeight: 18,
  },
  statusRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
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
    lineHeight: 15,
  },
  banner: {
    gap: 12,
    padding: 16,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTexts: {
    flex: 1,
    gap: 2,
  },
  bannerSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  bannerButton: {
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: Radii.pill,
  },
  bannerButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  countBadge: {
    minWidth: 28,
    height: 24,
    paddingHorizontal: 9,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
  },
  list: {
    gap: 10,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: Radii.xl,
    borderWidth: 1,
  },
  emptyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 19,
    maxWidth: 280,
  },
  center: {
    textAlign: 'center',
  },
  bottomSpacer: {
    height: BottomTabInset + Spacing.four,
  },
});

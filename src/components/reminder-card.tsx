/** A single reminder card: icon badge, title, note, live countdown pill, delete action. */

import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CardShadow, Radii, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { formatRemaining } from '@/i18n/format';
import { isRTL, t } from '@/i18n/strings';
import type { Reminder } from '@/models/reminder';

type Props = {
  reminder: Reminder;
  onDelete: (id: string) => void;
};

export function ReminderCard({ reminder, onDelete }: Props) {
  const theme = useTheme();
  const now = useNow();
  const remaining = formatRemaining(reminder.fireAt, now);
  const isDue = reminder.fireAt - now <= 0;

  return (
    <View
      style={[
        styles.card,
        CardShadow,
        {
          backgroundColor: theme.surface,
          borderColor: isDue ? '#BBF7D0' : theme.border,
        },
      ]}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: isDue ? theme.successSoft : theme.accentSoft },
          ]}>
          <SymbolView
            name={{
              ios: isDue ? 'bell.badge.fill' : 'bell.fill',
              android: 'notifications',
              web: 'notifications',
            }}
            size={18}
            tintColor={isDue ? theme.success : theme.accent}
          />
        </View>

        <View style={styles.texts}>
          <ThemedText type="smallBold" style={[styles.title, styles.textAlign]} numberOfLines={1}>
            {reminder.title}
          </ThemedText>

          {reminder.body ? (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={[styles.body, styles.textAlign]}
              numberOfLines={2}>
              {reminder.body}
            </ThemedText>
          ) : null}

          <View style={[styles.metaRow, isRTL && styles.rowRTL]}>
            <View
              style={[
                styles.timePill,
                { backgroundColor: isDue ? theme.successSoft : theme.accentSoft },
              ]}>
              <View
                style={[
                  styles.timeDot,
                  { backgroundColor: isDue ? theme.success : theme.accent },
                ]}
              />
              <ThemedText
                style={[
                  styles.timeText,
                  { color: isDue ? theme.success : theme.accent },
                ]}>
                {remaining}
              </ThemedText>
            </View>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('delete')}
          onPress={() => onDelete(reminder.id)}
          hitSlop={Spacing.two}
          style={({ pressed }) => [
            styles.deleteButton,
            {
              backgroundColor: theme.dangerSoft,
              opacity: pressed ? 0.65 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}>
          <SymbolView
            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
            size={15}
            tintColor={theme.danger}
          />
          <ThemedText style={[styles.deleteText, { color: theme.danger }]}>
            {t('delete')}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    lineHeight: 21,
  },
  body: {
    fontSize: 13,
    lineHeight: 18,
  },
  textAlign: {
    textAlign: isRTL ? 'right' : 'left',
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  timeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

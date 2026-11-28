/** Reminder creation card: title, note, quick presets, amount, segmented unit selector, submit. */

import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CardShadow, Radii } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isRTL, t, unitLabel, type StringKey } from '@/i18n/strings';
import { TIME_UNITS, type NewReminderInput, type TimeUnit } from '@/models/reminder';

type Props = {
  onSubmit: (input: NewReminderInput) => void;
  submitting: boolean;
};

type QuickPreset = {
  labelKey: StringKey;
  amount: string;
  unit: TimeUnit;
};

const QUICK_PRESETS: readonly QuickPreset[] = [
  { labelKey: 'preset1m', amount: '1', unit: 'minutes' },
  { labelKey: 'preset5m', amount: '5', unit: 'minutes' },
  { labelKey: 'preset15m', amount: '15', unit: 'minutes' },
  { labelKey: 'preset1h', amount: '1', unit: 'hours' },
];

export function CreateReminder({ onSubmit, submitting }: Props) {
  const theme = useTheme();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [amountText, setAmountText] = useState('60');
  const [unit, setUnit] = useState<TimeUnit>('seconds');

  const amount = Number.parseInt(amountText, 10);
  const valid = title.trim().length > 0 && Number.isFinite(amount) && amount >= 1;

  const textAlign = isRTL ? ('right' as const) : ('left' as const);

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.background,
      borderColor: theme.border,
      color: theme.text,
      textAlign,
    },
  ];

  function handleSubmit() {
    if (!valid || submitting) return;
    onSubmit({ title: title.trim(), body: body.trim(), amount, unit });
    setTitle('');
    setBody('');
    setAmountText('60');
    setUnit('seconds');
  }

  return (
    <View
      style={[
        styles.card,
        CardShadow,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      {/* Card Header */}
      <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <SymbolView
            name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }}
            size={20}
            tintColor={theme.accent}
          />
        </View>
        <View style={styles.headerTexts}>
          <ThemedText type="smallBold" style={[styles.headerTitle, { textAlign }]}>
            {t('newReminder')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={[styles.headerSub, { textAlign }]}>
            {t('newReminderSubtitle')}
          </ThemedText>
        </View>
      </View>

      {/* Title */}
      <View style={styles.fieldGroup}>
        <ThemedText type="smallBold" style={[styles.label, { textAlign }]}>
          {t('title')}
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={title}
          onChangeText={setTitle}
          placeholder={t('titlePlaceholder')}
          placeholderTextColor={theme.textSecondary}
          returnKeyType="next"
        />
      </View>

      {/* Note */}
      <View style={styles.fieldGroup}>
        <ThemedText type="smallBold" style={[styles.label, { textAlign }]}>
          {t('note')}
        </ThemedText>
        <TextInput
          style={[inputStyle, styles.bodyInput]}
          value={body}
          onChangeText={setBody}
          placeholder={t('notePlaceholder')}
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          returnKeyType="default"
        />
      </View>

      {/* Time & Quick Presets */}
      <View style={styles.fieldGroup}>
        <View style={[styles.timeHeaderRow, isRTL && styles.rowRTL]}>
          <ThemedText type="smallBold" style={[styles.label, { textAlign }]}>
            {t('remindIn')}
          </ThemedText>
          <View style={[styles.presetsRow, isRTL && styles.rowRTL]}>
            {QUICK_PRESETS.map((preset) => {
              const isSelected = amountText === preset.amount && unit === preset.unit;
              return (
                <Pressable
                  key={preset.labelKey}
                  accessibilityRole="button"
                  onPress={() => {
                    setAmountText(preset.amount);
                    setUnit(preset.unit);
                  }}
                  style={({ pressed }) => [
                    styles.presetChip,
                    {
                      backgroundColor: isSelected ? theme.accent : theme.background,
                      borderColor: isSelected ? theme.accent : theme.border,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}>
                  <ThemedText
                    style={[
                      styles.presetText,
                      { color: isSelected ? theme.white : theme.textSecondary },
                    ]}>
                    {t(preset.labelKey)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.remindRow, isRTL && styles.rowRTL]}>
          <TextInput
            style={[inputStyle, styles.amount]}
            value={amountText}
            onChangeText={(v) => setAmountText(v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            placeholder={t('amount')}
            placeholderTextColor={theme.textSecondary}
          />
          <View
            style={[
              styles.segmentedTrack,
              isRTL && styles.rowRTL,
              { backgroundColor: theme.backgroundElement },
            ]}>
            {TIME_UNITS.map((u) => {
              const selected = u === unit;
              return (
                <Pressable
                  key={u}
                  accessibilityRole="button"
                  onPress={() => setUnit(u)}
                  style={[
                    styles.unitChip,
                    selected && [styles.unitChipSelected, { backgroundColor: theme.surface }],
                  ]}>
                  <ThemedText
                    style={[
                      styles.unitText,
                      {
                        color: selected ? theme.accent : theme.textSecondary,
                        fontWeight: selected ? '700' : '500',
                      },
                    ]}>
                    {unitLabel(u)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Primary App Store CTA */}
      <Pressable
        accessibilityRole="button"
        disabled={!valid || submitting}
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submit,
          styles.submitShadow,
          {
            backgroundColor: theme.accent,
            opacity: !valid || submitting ? 0.42 : pressed ? 0.88 : 1,
            transform: [{ scale: pressed && valid && !submitting ? 0.99 : 1 }],
          },
        ]}>
        <ThemedText style={[styles.submitText, { color: theme.white }]}>
          {t('schedule')}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
    paddingBottom: 4,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTexts: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  headerSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  bodyInput: {
    minHeight: 84,
    maxHeight: 160,
  },
  timeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  presetsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  remindRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  amount: {
    width: 78,
    textAlign: 'center',
    fontWeight: '700',
  },
  segmentedTrack: {
    flex: 1,
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radii.md,
    gap: 4,
  },
  unitChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: Radii.sm,
  },
  unitChipSelected: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    default: {
      elevation: 1,
    },
  }),
  unitText: {
    fontSize: 13,
    lineHeight: 17,
  },
  submit: {
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: Radii.pill,
  },
  submitShadow: Platform.select({
    ios: {
      shadowColor: '#1D6BFF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.24,
      shadowRadius: 14,
    },
    default: {
      elevation: 3,
    },
  }),
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

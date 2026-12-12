import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type BookableDate = { date: string; isOpen: boolean };

type Props = {
  dates: BookableDate[];
  value: string | undefined;
  onChange: (date: string) => void;
};

// How many days show as one-tap chips before the calendar is needed
const QUICK_DAYS = 7;
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Dates are YYYY-MM-DD calendar days from the API; all maths stays in UTC so the phone's
// time zone can't move them
const toDate = (date: string) => new Date(`${date}T00:00:00.000Z`);
const monthKey = (date: string) => date.slice(0, 7);
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  toDate(date).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' });

// Every day cell of a month, padded with blanks so the 1st lands on its weekday
const monthCells = (month: string) => {
  const first = toDate(`${month}-01`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const blanks: (string | null)[] = Array(first.getUTCDay()).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, index) =>
    new Date(Date.UTC(year, monthIndex, index + 1)).toISOString().slice(0, 10)
  );
  return [...blanks, ...days];
};

export function DatePicker({ dates, value, onChange }: Props) {
  const colors = useTheme();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const quick = dates.slice(0, QUICK_DAYS);
  const pickedLater = value !== undefined && !quick.some(({ date }) => date === value);

  const chip = (date: string, isOpen: boolean, label: string, key = date) => {
    const selected = date === value;
    const color = selected ? colors.onPrimary : isOpen ? colors.text : colors.textSecondary;

    return (
      <Pressable
        key={key}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled: !isOpen }}
        accessibilityLabel={format(date, { weekday: 'long', day: 'numeric', month: 'long' })}
        disabled={!isOpen}
        onPress={() => onChange(date)}
        style={[
          styles.chip,
          { backgroundColor: selected ? colors.primary : colors.surface },
          !isOpen && styles.closed,
        ]}>
        <Text style={[styles.chipTop, { color }]}>{label}</Text>
        <Text style={[styles.chipDay, { color }]}>{format(date, { day: 'numeric' })}</Text>
        <Text style={[styles.chipTop, { color }]}>{format(date, { month: 'short' })}</Text>
      </Pressable>
    );
  };

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}>
        {quick.map(({ date, isOpen }, index) =>
          chip(date, isOpen, index === 0 ? 'Tmrw' : format(date, { weekday: 'short' }))
        )}
        {pickedLater && chip(value, true, format(value, { weekday: 'short' }), 'picked')}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick a date from the calendar"
          onPress={() => setCalendarOpen(true)}
          style={[styles.chip, styles.calendarChip, { borderColor: colors.primary }]}>
          <Ionicons name="calendar-outline" size={22} color={colors.primary} />
          <Text style={[styles.chipTop, { color: colors.primary }]}>Pick a</Text>
          <Text style={[styles.chipTop, { color: colors.primary }]}>date</Text>
        </Pressable>
      </ScrollView>

      <CalendarSheet
        // Remounted on each open so it starts on the month of the chosen day
        key={String(calendarOpen)}
        visible={calendarOpen}
        dates={dates}
        value={value}
        onClose={() => setCalendarOpen(false)}
        onChange={(date) => {
          onChange(date);
          setCalendarOpen(false);
        }}
      />
    </>
  );
}

type SheetProps = Props & { visible: boolean; onClose: () => void };

function CalendarSheet({ visible, dates, value, onChange, onClose }: SheetProps) {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const months = [...new Set(dates.map(({ date }) => monthKey(date)))];
  const [monthIndex, setMonthIndex] = useState(() =>
    Math.max(0, months.indexOf(monthKey(value ?? '')))
  );
  const month = months[Math.min(monthIndex, months.length - 1)];
  const open = new Map(dates.map(({ date, isOpen }) => [date, isOpen]));
  const tomorrowClosed = dates[0] && !dates[0].isOpen;

  if (!month) return null;

  const arrow = (icon: 'chevron-back' | 'chevron-forward', step: number, label: string) => {
    const target = monthIndex + step;
    const enabled = target >= 0 && target < months.length;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={!enabled}
        onPress={() => setMonthIndex(target)}
        hitSlop={10}
        style={[styles.arrow, !enabled && styles.closed]}>
        <Ionicons name={icon} size={22} color={colors.text} />
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close calendar" />
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.surface, paddingBottom: Spacing.three + insets.bottom },
        ]}>
        <View style={styles.sheetHead}>
          <Text style={[styles.sheetTitle, { color: colors.text }]}>Choose a day</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.monthRow}>
          {arrow('chevron-back', -1, 'Previous month')}
          <Text style={[styles.monthLabel, { color: colors.text }]}>
            {format(`${month}-01`, { month: 'long', year: 'numeric' })}
          </Text>
          {arrow('chevron-forward', 1, 'Next month')}
        </View>

        <View style={styles.grid}>
          {WEEKDAYS.map((weekday, index) => (
            <Text key={`${weekday}${index}`} style={[styles.cell, styles.weekday, { color: colors.textSecondary }]}>
              {weekday}
            </Text>
          ))}
          {monthCells(month).map((date, index) => {
            if (!date) return <View key={`blank${index}`} style={styles.cell} />;

            const bookable = open.get(date) === true;
            const selected = date === value;
            const color = selected
              ? colors.onPrimary
              : bookable
                ? colors.text
                : colors.textSecondary;

            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: !bookable }}
                accessibilityLabel={format(date, { weekday: 'long', day: 'numeric', month: 'long' })}
                disabled={!bookable}
                onPress={() => onChange(date)}
                style={styles.cell}>
                <View
                  style={[
                    styles.day,
                    selected && { backgroundColor: colors.primary },
                    bookable && !selected && { backgroundColor: colors.primarySoft },
                  ]}>
                  <Text style={[styles.dayLabel, { color }, !bookable && styles.closed]}>
                    {Number(date.slice(8))}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          {tomorrowClosed
            ? "Ordering for tomorrow has closed. Pick any later highlighted day."
            : `You can book up to ${dates.length} days ahead.`}
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 10, paddingVertical: 2 },
  chip: {
    width: 64,
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: Radius.medium,
  },
  calendarChip: { borderWidth: 1.5, borderStyle: 'dashed' },
  chipTop: { fontSize: 13, fontFamily: Fonts.medium },
  chipDay: { fontSize: 22, fontFamily: Fonts.display },
  closed: { opacity: 0.4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: {
    padding: Spacing.three,
    gap: 14,
    borderTopLeftRadius: Radius.large,
    borderTopRightRadius: Radius.large,
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontSize: 22, fontFamily: Fonts.display },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthLabel: { fontSize: 17, fontFamily: Fonts.semibold },
  arrow: { padding: Spacing.one },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  weekday: { aspectRatio: undefined, height: 28, fontSize: 13, fontFamily: Fonts.medium, textAlign: 'center' },
  day: {
    width: '86%',
    height: '86%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.round,
  },
  dayLabel: { fontSize: 16, fontFamily: Fonts.semibold },
  hint: { fontSize: 14, textAlign: 'center' },
});

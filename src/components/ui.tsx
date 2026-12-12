import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { Summary } from '@/lib/model';
import { radius, space, useTheme } from '@/lib/theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }, style]}>
      {children}
    </View>
  );
}

export function Button(props: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'soft' | 'plain';
  disabled?: boolean;
  small?: boolean;
}) {
  const t = useTheme();
  const { label, onPress, kind = 'primary', disabled, small } = props;
  const bg = kind === 'primary' ? t.accent : kind === 'soft' ? t.accentSoft : 'transparent';
  const fg = kind === 'primary' ? t.onAccent : t.accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
      ]}>
      <Text style={[styles.btnText, small && styles.btnTextSmall, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** 剩餘堂數的小標籤：夠用是綠的，剩一堂或該收費是橘的。 */
export function LeftBadge({ sum }: { sum: Summary }) {
  const t = useTheme();
  const warn = sum.status !== 'ok';
  const label =
    sum.left > 0 ? `剩 ${sum.left} 堂` : sum.left === 0 ? '該收費了' : `欠 ${-sum.left} 堂`;
  return (
    <View style={[styles.badge, { backgroundColor: warn ? t.warnSoft : t.accentSoft }]}>
      <Text style={[styles.badgeText, { color: warn ? t.warn : t.accent }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: space.lg, gap: space.md },
  btn: {
    minHeight: 48,
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSmall: { minHeight: 38, paddingHorizontal: space.md },
  btnText: { fontSize: 16, fontWeight: '700' },
  btnTextSmall: { fontSize: 14 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
});

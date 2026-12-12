import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Button, Card, LeftBadge } from '@/components/ui';
import { dayKey, money, shiftDay, shortDate, statement, summarize } from '@/lib/model';
import { useStore } from '@/lib/store';
import { radius, space, useTheme } from '@/lib/theme';

export default function StudentDetail() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const today = dayKey();
  const [date, setDate] = useState(today);
  const [copied, setCopied] = useState(false);

  const s = store.students.find((x) => x.id === id);
  if (!s) {
    return (
      <View style={styles.wrap}>
        <Text style={{ color: t.sub }}>找不到這位學生。</Text>
      </View>
    );
  }

  const sum = summarize(store, s);
  const text = statement(store, s);
  const history = [
    ...store.lessons
      .filter((l) => l.studentId === s.id)
      .map((l) => ({ kind: 'lesson' as const, id: l.id, date: l.date, label: '上課 1 堂', amount: '' })),
    ...store.payments
      .filter((p) => p.studentId === s.id)
      .map((p) => ({
        kind: 'payment' as const,
        id: p.id,
        date: p.date,
        label: `收學費 ${p.lessons} 堂`,
        amount: money(p.amount),
      })),
  ].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const send = async () => {
    if (Platform.OS === 'web') {
      await navigator.clipboard?.writeText(text).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } else {
      await Share.share({ message: text }).catch(() => {});
    }
  };

  const remove = () => {
    const go = () => {
      store.removeStudent(s.id);
      router.back();
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`刪除 ${s.name} 和所有紀錄？`)) go();
    } else {
      Alert.alert(`刪除 ${s.name}？`, '上課和繳費紀錄會一起刪除，無法復原。', [
        { text: '取消', style: 'cancel' },
        { text: '刪除', style: 'destructive', onPress: go },
      ]);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.wrap}>
      <Stack.Screen options={{ title: s.name }} />

      <Card>
        <View style={styles.between}>
          <View style={styles.gap4}>
            <Text style={[styles.h1, { color: t.text }]}>{s.name}</Text>
            <Text style={[styles.small, { color: t.sub }]}>
              {money(s.price)}／堂・一期 {s.pack} 堂 {money(s.price * s.pack)}
            </Text>
          </View>
          <LeftBadge sum={sum} />
        </View>

        <View style={[styles.dateRow, { backgroundColor: t.bg }]}>
          <Pressable onPress={() => setDate(shiftDay(date, -1))} hitSlop={10} accessibilityLabel="前一天" accessibilityRole="button">
            <Text style={[styles.arrow, { color: t.accent }]}>‹</Text>
          </Pressable>
          <Text style={[styles.date, { color: t.text }]}>
            {date === today ? `今天 ${shortDate(date)}` : shortDate(date)}
          </Text>
          <Pressable
            onPress={() => setDate(shiftDay(date, 1))}
            disabled={date >= today}
            hitSlop={10}
            accessibilityLabel="後一天"
            accessibilityRole="button">
            <Text style={[styles.arrow, { color: t.accent, opacity: date >= today ? 0.25 : 1 }]}>›</Text>
          </Pressable>
        </View>

        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button label="記一堂課" onPress={() => store.addLesson(s.id, date)} />
          </View>
          <View style={styles.flex}>
            <Button label={`收一期學費`} kind="soft" onPress={() => store.addPayment(s.id, date)} />
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.between}>
          <Text style={[styles.h2, { color: t.text }]}>給家長的對帳單</Text>
          <Button label={copied ? '已複製' : Platform.OS === 'web' ? '複製' : '分享'} kind="soft" small onPress={send} />
        </View>
        <Text selectable style={[styles.statement, { color: t.text, backgroundColor: t.bg }]}>
          {text}
        </Text>
      </Card>

      <Card>
        <Text style={[styles.h2, { color: t.text }]}>紀錄</Text>
        {history.length === 0 && <Text style={[styles.small, { color: t.sub }]}>還沒有任何紀錄。</Text>}
        {history.map((h) => (
          <View key={h.id} style={[styles.entry, { borderColor: t.line }]}>
            <Text style={[styles.entryDate, { color: t.sub }]}>{shortDate(h.date)}</Text>
            <Text style={[styles.entryLabel, { color: h.kind === 'payment' ? t.accent : t.text }]}>
              {h.label}
              {h.amount ? `　${h.amount}` : ''}
            </Text>
            <Pressable
              onPress={() => store.removeEntry(h.kind, h.id)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`刪除 ${shortDate(h.date)} ${h.label}`}>
              <Text style={[styles.x, { color: t.sub }]}>✕</Text>
            </Pressable>
          </View>
        ))}
      </Card>

      <Button label="刪除這位學生" kind="plain" onPress={remove} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap4: { gap: 4, flex: 1 },
  wrap: { padding: space.lg, gap: space.md, width: '100%', maxWidth: 560, alignSelf: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  h1: { fontSize: 24, fontWeight: '800' },
  h2: { fontSize: 16, fontWeight: '700' },
  small: { fontSize: 13 },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  arrow: { fontSize: 28, fontWeight: '600', paddingHorizontal: space.sm },
  date: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: space.md },
  statement: { fontSize: 15, lineHeight: 24, borderRadius: radius.sm, padding: space.md },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  entryDate: { width: 44, fontSize: 14, fontVariant: ['tabular-nums'] },
  entryLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  x: { fontSize: 14, padding: 2 },
});

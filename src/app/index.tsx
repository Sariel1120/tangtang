import { Link, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, LeftBadge } from '@/components/ui';
import { dayKey, money, monthStats, summarize } from '@/lib/model';
import { useStore } from '@/lib/store';
import { space, useTheme } from '@/lib/theme';

export default function Home() {
  const t = useTheme();
  const router = useRouter();
  const store = useStore();
  const { ready, students, addLesson } = store;

  if (!ready) return <View style={{ flex: 1, backgroundColor: t.bg }} />;

  const stats = monthStats(store);
  const rows = students
    .map((s) => ({ s, sum: summarize(store, s) }))
    .sort((a, b) => a.sum.left - b.sum.left); // 該收費的排最前面
  const dueCount = rows.filter((r) => r.sum.status === 'due').length;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.bg }]} edges={['top']}>
      <FlatList
        data={rows}
        keyExtractor={(r) => r.s.id}
        contentContainerStyle={styles.wrap}
        ListHeaderComponent={
          <View style={styles.head}>
            <View style={styles.titleRow}>
              <Text style={[styles.logo, { color: t.text }]}>堂堂</Text>
              <Button label="＋ 新增學生" kind="soft" small onPress={() => router.push('/student/new')} />
            </View>
            <Card style={styles.stats}>
              <View style={styles.stat}>
                <Text style={[styles.label, { color: t.sub }]}>本月收入</Text>
                <Text style={[styles.big, { color: t.text }]}>{money(stats.income)}</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: t.line }]} />
              <View style={styles.stat}>
                <Text style={[styles.label, { color: t.sub }]}>本月上課</Text>
                <Text style={[styles.big, { color: t.text }]}>{stats.lessons} 堂</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: t.line }]} />
              <View style={styles.stat}>
                <Text style={[styles.label, { color: t.sub }]}>待收費</Text>
                <Text style={[styles.big, { color: dueCount ? t.warn : t.text }]}>{dueCount} 人</Text>
              </View>
            </Card>
          </View>
        }
        renderItem={({ item: { s, sum } }) => (
          <Card style={styles.row}>
            <Link href={{ pathname: '/student/[id]', params: { id: s.id } }} asChild>
              <Pressable style={styles.rowMain} accessibilityRole="link" accessibilityLabel={`${s.name} 詳細`}>
                <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>
                  {s.name}
                </Text>
                <View style={styles.rowMeta}>
                  <LeftBadge sum={sum} />
                  <Text style={[styles.label, { color: t.sub }]}>{money(s.price)}／堂</Text>
                </View>
              </Pressable>
            </Link>
            <Button label="上課 +1" small onPress={() => addLesson(s.id, dayKey())} />
          </Card>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: t.sub }]}>
            還沒有學生。{'\n'}新增第一位，設定單堂價格和一期幾堂，{'\n'}之後上完課點一下就好。
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  wrap: { padding: space.lg, gap: space.md, width: '100%', maxWidth: 560, alignSelf: 'center' },
  head: { gap: space.lg, marginBottom: space.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { fontSize: 32, fontWeight: '900', letterSpacing: 2 },
  stats: { flexDirection: 'row', alignItems: 'stretch', gap: 0, paddingHorizontal: space.sm },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  divider: { width: 1 },
  label: { fontSize: 12 },
  big: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowMain: { flex: 1, gap: 6, minWidth: 0 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { fontSize: 18, fontWeight: '700' },
  empty: { textAlign: 'center', lineHeight: 24, marginTop: 48, fontSize: 14 },
});

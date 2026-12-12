import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import { money } from '@/lib/model';
import { useStore } from '@/lib/store';
import { radius, space, useTheme } from '@/lib/theme';

export default function NewStudent() {
  const t = useTheme();
  const router = useRouter();
  const { addStudent } = useStore();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('800');
  const [pack, setPack] = useState('4');

  const p = Number(price);
  const n = Number(pack);
  const valid = name.trim().length > 0 && Number.isInteger(p) && p > 0 && Number.isInteger(n) && n > 0 && n <= 99;

  const save = () => {
    if (!valid) return;
    addStudent({ name: name.trim(), price: p, pack: n });
    router.back();
  };

  const field = [styles.input, { color: t.text, borderColor: t.line, backgroundColor: t.bg }];

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={styles.wrap}
      keyboardShouldPersistTaps="handled">
      <Card>
        <View style={styles.group}>
          <Text style={[styles.label, { color: t.sub }]}>學生姓名</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="例如：王小明"
            placeholderTextColor={t.sub}
            autoFocus
            maxLength={20}
            style={field}
            accessibilityLabel="學生姓名"
          />
        </View>
        <View style={styles.two}>
          <View style={[styles.group, styles.flex]}>
            <Text style={[styles.label, { color: t.sub }]}>單堂價格（元）</Text>
            <TextInput
              value={price}
              onChangeText={(v) => setPrice(v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              maxLength={6}
              style={field}
              accessibilityLabel="單堂價格"
            />
          </View>
          <View style={[styles.group, styles.flex]}>
            <Text style={[styles.label, { color: t.sub }]}>一期幾堂</Text>
            <TextInput
              value={pack}
              onChangeText={(v) => setPack(v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              maxLength={2}
              style={field}
              accessibilityLabel="一期幾堂"
            />
          </View>
        </View>
        <Text style={[styles.hint, { color: t.sub }]}>
          {valid || (p > 0 && n > 0) ? `一期學費 ${money(p * n)}` : '請填入價格和堂數'}
        </Text>
      </Card>
      <Button label="儲存" onPress={save} disabled={!valid} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { padding: space.lg, gap: space.lg, width: '100%', maxWidth: 560, alignSelf: 'center' },
  group: { gap: 6 },
  two: { flexDirection: 'row', gap: space.md },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 17,
    minWidth: 0,
  },
  hint: { fontSize: 13 },
});

// 純資料與計算，不碰 React，方便測試。

export type Student = { id: string; name: string; price: number; pack: number };
export type Lesson = { id: string; studentId: string; date: string };
export type Payment = { id: string; studentId: string; date: string; lessons: number; amount: number };
export type Data = { students: Student[]; lessons: Lesson[]; payments: Payment[] };

export const EMPTY: Data = { students: [], lessons: [], payments: [] };

export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

/** 2026-12-05 → 12/5 */
export const shortDate = (key: string) => `${Number(key.slice(5, 7))}/${Number(key.slice(8, 10))}`;

export const money = (n: number) => `NT$${Math.round(n).toLocaleString('en-US')}`;

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export type Summary = {
  paid: number; // 已繳堂數
  taken: number; // 已上堂數
  left: number; // 剩餘堂數，負數代表欠費
  status: 'ok' | 'low' | 'due';
};

export function summarize(data: Data, s: Student): Summary {
  const paid = data.payments
    .filter((p) => p.studentId === s.id)
    .reduce((sum, p) => sum + p.lessons, 0);
  const taken = data.lessons.filter((l) => l.studentId === s.id).length;
  const left = paid - taken;
  return { paid, taken, left, status: left <= 0 ? 'due' : left === 1 ? 'low' : 'ok' };
}

export function monthStats(data: Data, month = dayKey().slice(0, 7)) {
  return {
    income: data.payments
      .filter((p) => p.date.startsWith(month))
      .reduce((sum, p) => sum + p.amount, 0),
    lessons: data.lessons.filter((l) => l.date.startsWith(month)).length,
  };
}

/** 給家長的對帳文字，可以直接貼到 LINE。 */
export function statement(data: Data, s: Student): string {
  const { left } = summarize(data, s);
  const lessons = data.lessons
    .filter((l) => l.studentId === s.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const lastPay = data.payments
    .filter((p) => p.studentId === s.id)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  // 只列這一期：最近 pack 堂以內、且不超過「這期已上」的堂數
  const usedThisPack = Math.max(0, Math.min(lessons.length, s.pack - Math.max(left, 0)));
  const recent = lessons.slice(lessons.length - usedThisPack);

  const out = [`【${s.name} 上課紀錄】`];
  if (lastPay) {
    out.push(`最近繳費：${shortDate(lastPay.date)}，${lastPay.lessons} 堂 ${money(lastPay.amount)}`);
  }
  if (recent.length > 0) {
    out.push(`本期已上 ${recent.length} 堂：${recent.map((l) => shortDate(l.date)).join('、')}`);
  }
  if (left > 0) out.push(`剩餘 ${left} 堂`);
  else if (left === 0) out.push('本期堂數已上完');
  else out.push(`已超上 ${-left} 堂（尚未繳費）`);
  if (left <= 1) {
    // 下一期繳費後，超上的堂數會從新的一期裡扣掉
    const used = Math.max(0, -left);
    out.push(`下一期 ${s.pack} 堂學費：${money(s.pack * s.price)}${used ? `（其中 ${used} 堂已上）` : ''}`);
  }
  out.push('謝謝您！');
  return out.join('\n');
}

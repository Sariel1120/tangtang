import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { EMPTY, newId, type Data, type Student } from './model';

const KEY = 'tangtang/v1';

type Store = Data & {
  ready: boolean;
  addStudent: (s: Omit<Student, 'id'>) => string;
  removeStudent: (id: string) => void;
  addLesson: (studentId: string, date: string) => void;
  /** 收一期學費：堂數與單價照學生設定 */
  addPayment: (studentId: string, date: string) => void;
  removeEntry: (kind: 'lesson' | 'payment', id: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);
  const ref = useRef(data);

  const commit = (next: Data) => {
    ref.current = next;
    setData(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((json) => {
        if (json) {
          const loaded = { ...EMPTY, ...JSON.parse(json) };
          ref.current = loaded;
          setData(loaded);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const store: Store = {
    ...data,
    ready,
    addStudent: (s) => {
      const id = newId();
      commit({ ...ref.current, students: [...ref.current.students, { ...s, id }] });
      return id;
    },
    removeStudent: (id) => {
      const d = ref.current;
      commit({
        students: d.students.filter((s) => s.id !== id),
        lessons: d.lessons.filter((l) => l.studentId !== id),
        payments: d.payments.filter((p) => p.studentId !== id),
      });
    },
    addLesson: (studentId, date) => {
      const d = ref.current;
      commit({ ...d, lessons: [...d.lessons, { id: newId(), studentId, date }] });
    },
    addPayment: (studentId, date) => {
      const d = ref.current;
      const s = d.students.find((x) => x.id === studentId);
      if (!s) return;
      commit({
        ...d,
        payments: [
          ...d.payments,
          { id: newId(), studentId, date, lessons: s.pack, amount: s.pack * s.price },
        ],
      });
    },
    removeEntry: (kind, id) => {
      const d = ref.current;
      commit(
        kind === 'lesson'
          ? { ...d, lessons: d.lessons.filter((l) => l.id !== id) }
          : { ...d, payments: d.payments.filter((p) => p.id !== id) },
      );
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

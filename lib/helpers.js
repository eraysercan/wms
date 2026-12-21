import { supabase } from '@/lib/supabase';

// Supabase tek seferde en fazla 1000 satır döner. Bu fonksiyon hepsini parça parça alır.
export async function fetchAll(table, select = '*', orderCol = null) {
  const size = 1000;
  let from = 0;
  let all = [];
  while (true) {
    let q = supabase.from(table).select(select).range(from, from + size - 1);
    if (orderCol) q = q.order(orderCol, { ascending: true });
    const { data, error } = await q;
    if (error) throw error;
    all = all.concat(data || []);
    if (!data || data.length < size) break;
    from += size;
  }
  return all;
}

export function money(n) {
  return Number(n || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const LOCALES = { tr: 'tr-TR', ka: 'ka-GE', en: 'en-GB' };

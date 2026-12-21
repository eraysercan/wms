'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { LOCALES } from '@/lib/helpers';

const COLORS = {
  IN: 'bg-green-100 text-green-800',
  OUT: 'bg-red-100 text-red-800',
  ADJUST: 'bg-orange-100 text-orange-800',
  CREATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-slate-200 text-slate-800',
};

export default function Movements() {
  const { t, i18n } = useTranslation();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    supabase
      .from('stock_movements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500)
      .then(({ data, error: err }) => {
        if (!active) return;
        if (err) setError(err.message);
        else setRows(data || []);
        setLoading(false);
      });

    const channel = supabase
      .channel('movements-live-' + Math.random().toString(36).slice(2))
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'stock_movements' },
        (payload) => {
          setRows((prev) => [payload.new, ...prev].slice(0, 500));
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const locale = LOCALES[i18n.language] || 'en-GB';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-bold">{t('mov.title')}</h2>
        <span className="inline-flex items-center gap-1 text-xs text-green-700">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          {t('mov.live')}
        </span>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              {['date', 'employee', 'product', 'type', 'qty', 'before', 'after', 'note'].map((k) => (
                <th key={k} className="px-2 py-2 whitespace-nowrap">
                  {t('mov.' + k)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-slate-500">
                  {t('common.loading')}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-slate-500">
                  {t('mov.empty')}
                </td>
              </tr>
            ) : (
              rows.map((m) => (
                <tr key={m.id} className="border-t border-slate-100">
                  <td className="px-2 py-1.5 whitespace-nowrap">
                    {new Date(m.created_at).toLocaleString(locale)}
                  </td>
                  <td className="px-2 py-1.5">{m.user_name}</td>
                  <td className="px-2 py-1.5">
                    <div className="font-semibold">{m.part_code}</div>
                    <div className="text-xs text-slate-500">{m.part_description}</div>
                  </td>
                  <td className="px-2 py-1.5">
                    <span className={'rounded px-2 py-0.5 text-xs font-semibold ' + (COLORS[m.movement_type] || '')}>
                      {t('mov.' + m.movement_type)}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 font-bold text-right">
                    {m.quantity > 0 && m.movement_type === 'ADJUST' ? '+' : ''}
                    {m.quantity}
                  </td>
                  <td className="px-2 py-1.5 text-right">{m.qty_before}</td>
                  <td className="px-2 py-1.5 text-right">{m.qty_after}</td>
                  <td className="px-2 py-1.5">{m.note}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

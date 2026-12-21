'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as QRCodeModule from 'qrcode.react';
import { fetchAll } from '@/lib/helpers';

const QRCodeSVG =
  QRCodeModule.QRCodeSVG ||
  QRCodeModule.default?.QRCodeSVG ||
  QRCodeModule.default ||
  QRCodeModule;

export default function Labels({ initialSelected = [] }) {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set(initialSelected));
  const [search, setSearch] = useState('');
  const [format, setFormat] = useState('a4');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAll('products', 'id,part_code,part_description', 'part_code')
      .then((d) => setProducts(d))
      .catch((e) => setError(e.message || String(e)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.part_code || '').toLowerCase().includes(q) ||
        (p.part_description || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const toggle = (id) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const chosen = products.filter((p) => selected.has(p.id));

  return (
    <div className="space-y-3">
      <style>
        {format === 'thermal'
          ? '@media print { @page { size: 50mm 30mm; margin: 0; } }'
          : '@media print { @page { size: A4; margin: 10mm; } }'}
      </style>

      <div className="no-print space-y-3">
        <h2 className="text-lg font-bold">{t('labels.title')}</h2>
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('inv.searchPlaceholder')}
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 bg-white"
          />
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="a4">{t('labels.a4')}</option>
            <option value="thermal">{t('labels.thermal')}</option>
          </select>
          <button
            onClick={() => window.print()}
            disabled={chosen.length === 0}
            className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2 disabled:opacity-50"
          >
            {t('labels.printBtn')} ({chosen.length})
          </button>
        </div>
        <div className="flex gap-2 items-center text-sm">
          <button
            onClick={() => setSelected(new Set(filtered.map((p) => p.id)))}
            className="border border-slate-300 rounded px-3 py-1 bg-white"
          >
            {t('labels.selectAll')}
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="border border-slate-300 rounded px-3 py-1 bg-white"
          >
            {t('labels.clear')}
          </button>
          <span className="text-slate-600">
            {chosen.length} {t('labels.selected')}
          </span>
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="bg-white rounded-xl shadow max-h-64 overflow-y-auto divide-y">
          {loading ? (
            <div className="p-3 text-slate-500">{t('common.loading')}</div>
          ) : filtered.length === 0 ? (
            <div className="p-3 text-slate-500">{t('inv.noResults')}</div>
          ) : (
            filtered.map((p) => (
              <label key={p.id} className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={() => toggle(p.id)}
                  className="w-5 h-5"
                />
                <span className="font-semibold">{p.part_code}</span>
                <span className="text-slate-500 text-sm truncate">{p.part_description}</span>
              </label>
            ))
          )}
        </div>
        {chosen.length === 0 && <p className="text-slate-500 text-sm">{t('labels.none')}</p>}
      </div>

      <div className="print-area">
        <div className={format === 'a4' ? 'grid grid-cols-2 md:grid-cols-3 gap-2' : 'flex flex-col gap-2'}>
          {chosen.map((p, i) =>
            format === 'a4' ? (
              <div
                key={p.id}
                className="border border-slate-400 bg-white p-2 flex flex-col items-center text-center"
                style={{ breakInside: 'avoid' }}
              >
                <QRCodeSVG value={p.part_code} size={256} level="M" style={{ width: '40mm', height: '40mm' }} />
                <div className="font-bold text-sm mt-1 break-all">{p.part_code}</div>
                <div className="text-xs break-words">{p.part_description}</div>
              </div>
            ) : (
              <div
                key={p.id}
                className="bg-white flex items-center gap-1 overflow-hidden border border-slate-300 print:border-0"
                style={{
                  width: '50mm',
                  height: '30mm',
                  padding: '2mm',
                  boxSizing: 'border-box',
                  breakAfter: i === chosen.length - 1 ? 'auto' : 'page',
                  pageBreakAfter: i === chosen.length - 1 ? 'auto' : 'always',
                }}
              >
                <QRCodeSVG value={p.part_code} size={256} level="M" style={{ width: '24mm', height: '24mm', flexShrink: 0 }} />
                <div className="min-w-0" style={{ fontSize: '8pt', lineHeight: 1.15 }}>
                  <div className="font-bold break-all">{p.part_code}</div>
                  <div className="break-words" style={{ fontSize: '6.5pt' }}>
                    {(p.part_description || '').slice(0, 60)}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

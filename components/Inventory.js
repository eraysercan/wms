'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/AppContext';
import { fetchAll, money } from '@/lib/helpers';

function EditableCell({ value, type, editable, onSave, align }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const start = () => {
    if (!editable) return;
    setDraft(value === null || value === undefined ? '' : String(value));
    setEditing(true);
  };

  const finish = (save) => {
    setEditing(false);
    if (save && draft !== (value === null || value === undefined ? '' : String(value))) {
      onSave(draft);
    }
  };

  const display =
    type === 'money' ? money(value) : value === null || value === undefined ? '' : String(value);

  if (editing) {
    return (
      <input
        autoFocus
        type={type === 'text' ? 'text' : 'number'}
        step={type === 'money' ? '0.01' : '1'}
        min="0"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') finish(true);
          if (e.key === 'Escape') finish(false);
        }}
        className="w-full min-w-[80px] border border-blue-400 rounded px-1 py-0.5"
      />
    );
  }
  return (
    <div
      onClick={start}
      className={
        'min-h-[1.5rem] ' +
        (align === 'right' ? 'text-right ' : '') +
        (editable ? 'cursor-text hover:bg-yellow-50 rounded px-1' : 'px-1')
      }
    >
      {display}
    </div>
  );
}

export default function Inventory({ onQr }) {
  const { t, i18n } = useTranslation();
  const { can } = useApp();
  const canPrice = can('can_view_prices');
  const canManage = can('can_manage_products');
  const canExport = can('can_export_excel');

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'no', dir: 'asc' });
  const [msg, setMsg] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const emptyForm = {
    part_code: '',
    government_code: '',
    part_description: '',
    warehouse_qty: '0',
    government_qty: '0',
    unit_price: '0',
    notes: '',
  };
  const [form, setForm] = useState(emptyForm);

  const flash = (text, ok = true) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const prods = await fetchAll('products', '*', 'no');
      let priceMap = {};
      if (canPrice) {
        const prices = await fetchAll('product_prices', '*', 'product_id');
        prices.forEach((p) => {
          priceMap[p.product_id] = Number(p.unit_price);
        });
      }
      setRows(
        prods.map((p) => ({
          ...p,
          unit_price: canPrice ? priceMap[p.id] ?? 0 : null,
        }))
      );
    } catch (e) {
      flash(e.message || String(e), false);
    }
    setLoading(false);
  }, [canPrice]);

  useEffect(() => {
    load();
  }, [load]);

  const data = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        variance: r.warehouse_qty - r.government_qty,
        total_price: canPrice ? r.warehouse_qty * (r.unit_price || 0) : 0,
      })),
    [rows, canPrice]
  );

  const view = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = data;
    if (q) {
      list = list.filter(
        (r) =>
          (r.part_code || '').toLowerCase().includes(q) ||
          (r.government_code || '').toLowerCase().includes(q) ||
          (r.part_description || '').toLowerCase().includes(q)
      );
    }
    const { key, dir } = sort;
    const mult = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * mult;
      return String(x ?? '').localeCompare(String(y ?? ''), undefined, { numeric: true }) * mult;
    });
  }, [data, search, sort]);

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  };

  const updateField = async (row, field, raw) => {
    let val;
    if (field === 'warehouse_qty' || field === 'government_qty') {
      val = parseInt(raw, 10);
      if (Number.isNaN(val) || val < 0) {
        flash(t('common.error'), false);
        return;
      }
    } else if (field === 'unit_price') {
      val = parseFloat(raw);
      if (Number.isNaN(val) || val < 0) {
        flash(t('common.error'), false);
        return;
      }
    } else {
      val = String(raw).trim() || null;
    }

    let error;
    if (field === 'unit_price') {
      ({ error } = await supabase
        .from('product_prices')
        .upsert({ product_id: row.id, unit_price: val }, { onConflict: 'product_id' }));
    } else {
      ({ error } = await supabase.from('products').update({ [field]: val }).eq('id', row.id));
    }
    if (error) {
      flash(error.message, false);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [field]: val } : r)));
    flash(t('inv.saved'));
  };

  const deleteRow = async (row) => {
    if (!window.confirm(t('inv.deleteConfirm') + '\n' + row.part_code)) return;
    const { error } = await supabase.from('products').delete().eq('id', row.id);
    if (error) {
      flash(error.message, false);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    flash(t('inv.deleted'));
  };

  const addProduct = async (e) => {
    e.preventDefault();
    const code = form.part_code.trim();
    if (!code) {
      flash(t('inv.fillCode'), false);
      return;
    }
    const wq = parseInt(form.warehouse_qty, 10);
    const gq = parseInt(form.government_qty, 10);
    const up = parseFloat(form.unit_price);
    if (Number.isNaN(wq) || wq < 0 || Number.isNaN(gq) || gq < 0) {
      flash(t('common.error'), false);
      return;
    }
    const { data: created, error } = await supabase
      .from('products')
      .insert({
        part_code: code,
        government_code: form.government_code.trim() || null,
        part_description: form.part_description.trim() || null,
        warehouse_qty: wq,
        government_qty: gq,
        notes: form.notes.trim() || null,
      })
      .select('id')
      .single();
    if (error) {
      flash(error.code === '23505' ? t('inv.duplicate') : error.message, false);
      return;
    }
    if (canPrice && !Number.isNaN(up) && up > 0) {
      const { error: pe } = await supabase
        .from('product_prices')
        .insert({ product_id: created.id, unit_price: up });
      if (pe) flash(pe.message, false);
    }
    setShowAdd(false);
    setForm(emptyForm);
    await load();
    flash(t('inv.saved'));
  };

  const exportExcel = () => {
    const out = view.map((r, i) => {
      const o = {
        [t('cols.no')]: r.no,
        [t('cols.partCode')]: r.part_code,
        [t('cols.govCode')]: r.government_code || '',
        [t('cols.partDesc')]: r.part_description || '',
        [t('cols.whQty')]: r.warehouse_qty,
        [t('cols.govQty')]: r.government_qty,
        [t('cols.variance')]: r.variance,
      };
      if (canPrice) {
        o[t('cols.unitPrice')] = r.unit_price;
        o[t('cols.totalPrice')] = r.total_price;
      }
      o[t('cols.notes')] = r.notes || '';
      return o;
    });
    const ws = XLSX.utils.json_to_sheet(out);
    ws['!cols'] = Object.keys(out[0] || { a: 1 }).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, t('excel.sheet'));
    const d = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `${t('excel.file')}_${d}.xlsx`);
  };

  const columns = [
    { key: 'no', label: t('cols.no') },
    { key: 'part_code', label: t('cols.partCode') },
    { key: 'government_code', label: t('cols.govCode') },
    { key: 'part_description', label: t('cols.partDesc') },
    { key: 'warehouse_qty', label: t('cols.whQty') },
    { key: 'government_qty', label: t('cols.govQty') },
    { key: 'variance', label: t('cols.variance') },
    ...(canPrice
      ? [
          { key: 'unit_price', label: t('cols.unitPrice') },
          { key: 'total_price', label: t('cols.totalPrice') },
        ]
      : []),
    { key: 'notes', label: t('cols.notes') },
  ];

  const totalValue = view.reduce((s, r) => s + r.total_price, 0);
  const setF = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-3">
      <div className="flex flex-col md:flex-row gap-2 md:items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('inv.searchPlaceholder')}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 bg-white"
        />
        <div className="flex gap-2">
          {canManage && (
            <button
              onClick={() => setShowAdd(true)}
              className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2"
            >
              + {t('inv.addProduct')}
            </button>
          )}
          {canExport && (
            <button
              onClick={exportExcel}
              disabled={view.length === 0}
              className="bg-green-600 text-white font-semibold rounded-lg px-4 py-2 disabled:opacity-50"
            >
              {t('inv.export')}
            </button>
          )}
        </div>
      </div>

      <div className="text-sm text-slate-600 flex gap-4 flex-wrap">
        <span>
          {t('inv.shown')}: <b>{view.length}</b> / {rows.length}
        </span>
        {canPrice && (
          <span>
            {t('inv.totalValue')}: <b>{money(totalValue)}</b>
          </span>
        )}
      </div>

      {msg && (
        <div
          className={
            'rounded-lg px-3 py-2 text-sm ' +
            (msg.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
          }
        >
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  onClick={() => toggleSort(c.key)}
                  className="px-2 py-2 whitespace-nowrap cursor-pointer select-none"
                >
                  {c.label}
                  {sort.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
              <th className="px-2 py-2">QR</th>
              {canManage && <th className="px-2 py-2">{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 2} className="p-4 text-center text-slate-500">
                  {t('common.loading')}
                </td>
              </tr>
            ) : view.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="p-4 text-center text-slate-500">
                  {t('inv.noResults')}
                </td>
              </tr>
            ) : (
              view.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-2 py-1.5">{r.no}</td>
                  <td className="px-2 py-1.5 font-semibold whitespace-nowrap">{r.part_code}</td>
                  <td className="px-2 py-1.5">
                    <EditableCell
                      value={r.government_code}
                      type="text"
                      editable={canManage}
                      onSave={(v) => updateField(r, 'government_code', v)}
                    />
                  </td>
                  <td className="px-2 py-1.5 min-w-[160px]">
                    <EditableCell
                      value={r.part_description}
                      type="text"
                      editable={canManage}
                      onSave={(v) => updateField(r, 'part_description', v)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <EditableCell
                      value={r.warehouse_qty}
                      type="int"
                      align="right"
                      editable={canManage}
                      onSave={(v) => updateField(r, 'warehouse_qty', v)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <EditableCell
                      value={r.government_qty}
                      type="int"
                      align="right"
                      editable={canManage}
                      onSave={(v) => updateField(r, 'government_qty', v)}
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right">
                    <span
                      className={
                        'inline-block rounded px-2 py-0.5 font-bold ' +
                        (r.variance === 0
                          ? 'bg-green-100 text-green-800'
                          : r.variance < 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-700')
                      }
                    >
                      {r.variance}
                    </span>
                  </td>
                  {canPrice && (
                    <td className="px-2 py-1.5">
                      <EditableCell
                        value={r.unit_price}
                        type="money"
                        align="right"
                        editable={canManage}
                        onSave={(v) => updateField(r, 'unit_price', v)}
                      />
                    </td>
                  )}
                  {canPrice && <td className="px-2 py-1.5 text-right">{money(r.total_price)}</td>}
                  <td className="px-2 py-1.5 min-w-[120px]">
                    <EditableCell
                      value={r.notes}
                      type="text"
                      editable={canManage}
                      onSave={(v) => updateField(r, 'notes', v)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <button
                      onClick={() => onQr(r.id)}
                      className="border border-slate-300 rounded px-2 py-0.5 hover:bg-slate-100"
                    >
                      {t('inv.qrBtn')}
                    </button>
                  </td>
                  {canManage && (
                    <td className="px-2 py-1.5">
                      <button
                        onClick={() => deleteRow(r)}
                        className="text-red-600 border border-red-300 rounded px-2 py-0.5 hover:bg-red-50"
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={addProduct}
            className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-bold">{t('inv.addProduct')}</h3>
            {[
              ['part_code', t('cols.partCode'), 'text'],
              ['government_code', t('cols.govCode'), 'text'],
              ['part_description', t('cols.partDesc'), 'text'],
              ['warehouse_qty', t('cols.whQty'), 'number'],
              ['government_qty', t('cols.govQty'), 'number'],
              ...(canPrice ? [['unit_price', t('cols.unitPrice'), 'number']] : []),
              ['notes', t('cols.notes'), 'text'],
            ].map(([k, label, type]) => (
              <div key={k}>
                <label className="block text-sm font-medium mb-1">{label}</label>
                <input
                  type={type}
                  min={type === 'number' ? '0' : undefined}
                  step={k === 'unit_price' ? '0.01' : undefined}
                  value={form[k]}
                  onChange={setF(k)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
            ))}
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="border border-slate-300 rounded-lg px-4 py-2"
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2">
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

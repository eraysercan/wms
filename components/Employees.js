'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/AppContext';

const PERMS = [
  ['can_view_prices', 'emp.perm_prices'],
  ['can_add_stock', 'emp.perm_add'],
  ['can_remove_stock', 'emp.perm_remove'],
  ['can_manage_products', 'emp.perm_products'],
  ['can_export_excel', 'emp.perm_excel'],
];

export default function Employees() {
  const { t } = useTranslation();
  const { session } = useApp();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const emptyForm = {
    full_name: '',
    email: '',
    password: '',
    can_view_prices: false,
    can_add_stock: false,
    can_remove_stock: false,
    can_manage_products: false,
    can_export_excel: false,
  };
  const [form, setForm] = useState(emptyForm);

  const flash = (text, ok = true) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 4000);
  };

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) flash(error.message, false);
    else setList(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const callApi = async (method, body) => {
    const res = await fetch('/api/admin/users', {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + session.access_token,
      },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Request failed');
    return json;
  };

  const updateProfile = async (id, patch) => {
    const { error } = await supabase.from('profiles').update(patch).eq('id', id);
    if (error) {
      flash(error.message, false);
      return;
    }
    setList((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const createUser = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      flash(t('emp.pwMin'), false);
      return;
    }
    try {
      await callApi('POST', { ...form, email: form.email.trim(), full_name: form.full_name.trim() });
      setShowAdd(false);
      setForm(emptyForm);
      await load();
      flash(t('emp.created'));
    } catch (err) {
      flash(err.message, false);
    }
  };

  const resetPassword = async (u) => {
    const pw = window.prompt(t('emp.newPassword'));
    if (pw === null) return;
    if (pw.length < 8) {
      flash(t('emp.pwMin'), false);
      return;
    }
    try {
      await callApi('PATCH', { id: u.id, password: pw });
      flash(t('emp.updated'));
    } catch (err) {
      flash(err.message, false);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(t('emp.deleteConfirm') + '\n' + (u.full_name || u.email))) return;
    try {
      await callApi('DELETE', { id: u.id });
      setList((prev) => prev.filter((p) => p.id !== u.id));
      flash(t('emp.updated'));
    } catch (err) {
      flash(err.message, false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{t('emp.title')}</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2"
        >
          + {t('emp.add')}
        </button>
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

      {loading && <p className="text-slate-500">{t('common.loading')}</p>}

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((u) => {
          const isBossRow = u.role === 'boss';
          return (
            <div key={u.id} className="bg-white rounded-xl shadow p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold truncate">{u.full_name || u.email}</div>
                  <div className="text-sm text-slate-500 truncate">{u.email}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={
                      'text-xs font-semibold rounded px-2 py-0.5 ' +
                      (isBossRow ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-700')
                    }
                  >
                    {isBossRow ? t('emp.boss') : t('emp.employee')}
                  </span>
                  <span
                    className={
                      'text-xs font-semibold rounded px-2 py-0.5 ' +
                      (u.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
                    }
                  >
                    {u.is_active ? t('emp.active') : t('emp.frozen')}
                  </span>
                </div>
              </div>

              {!isBossRow && (
                <>
                  <div>
                    <div className="text-sm font-semibold mb-1">{t('emp.perms')}</div>
                    <div className="space-y-1">
                      {PERMS.map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            className="w-4 h-4"
                            checked={!!u[key]}
                            onChange={(e) => updateProfile(u.id, { [key]: e.target.checked })}
                          />
                          {t(label)}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateProfile(u.id, { is_active: !u.is_active })}
                      className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    >
                      {u.is_active ? t('emp.freeze') : t('emp.unfreeze')}
                    </button>
                    <button
                      onClick={() => resetPassword(u)}
                      className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    >
                      {t('emp.resetPw')}
                    </button>
                    <button
                      onClick={() => removeUser(u)}
                      className="border border-red-300 text-red-600 rounded-lg px-3 py-1.5 text-sm"
                    >
                      {t('emp.deleteUser')}
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={createUser}
            className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-bold">{t('emp.add')}</h3>
            <div>
              <label className="block text-sm font-medium mb-1">{t('emp.fullName')}</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('emp.email')}</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('emp.password')}</label>
              <input
                required
                type="text"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold">{t('emp.perms')}</div>
              {PERMS.map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  />
                  {t(label)}
                </label>
              ))}
            </div>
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

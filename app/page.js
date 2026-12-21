'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/lib/AppContext';
import Login from '@/components/Login';
import LangSwitcher from '@/components/LangSwitcher';
import Inventory from '@/components/Inventory';
import Scanner from '@/components/Scanner';
import Labels from '@/components/Labels';
import Movements from '@/components/Movements';
import Employees from '@/components/Employees';

export default function Home() {
  const { t } = useTranslation();
  const { session, profile, loading, signOut, can, isBoss } = useApp();
  const [tab, setTab] = useState('inventory');
  const [preselect, setPreselect] = useState([]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        {t('common.loading')}
      </div>
    );
  }

  if (!session) return <Login />;

  if (!profile || !profile.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow p-6 max-w-sm text-center space-y-4">
          <div className="flex justify-end">
            <LangSwitcher />
          </div>
          <p>{profile ? t('login.inactive') : t('login.noProfile')}</p>
          <button onClick={signOut} className="bg-slate-800 text-white rounded-lg px-4 py-2">
            {t('nav.logout')}
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'inventory', label: t('nav.inventory'), show: true },
    { id: 'scan', label: t('nav.scan'), show: can('can_add_stock') || can('can_remove_stock') },
    { id: 'labels', label: t('nav.labels'), show: true },
    { id: 'movements', label: t('nav.movements'), show: isBoss },
    { id: 'employees', label: t('nav.employees'), show: isBoss },
  ].filter((x) => x.show);

  const openQr = (id) => {
    setPreselect([id]);
    setTab('labels');
  };

  return (
    <div className="min-h-screen">
      <header className="no-print bg-white shadow sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          <div className="font-bold truncate">{t('appTitle')}</div>
          <div className="flex items-center gap-2">
            <LangSwitcher />
            <span className="hidden md:inline text-sm text-slate-600">
              {profile.full_name || profile.email}
            </span>
            <button onClick={signOut} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm">
              {t('nav.logout')}
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-3 flex gap-1 overflow-x-auto">
          {tabs.map((x) => (
            <button
              key={x.id}
              onClick={() => setTab(x.id)}
              className={
                'px-4 py-2 text-sm font-semibold whitespace-nowrap border-b-2 ' +
                (tab === x.id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900')
              }
            >
              {x.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-3">
        {tab === 'inventory' && <Inventory onQr={openQr} />}
        {tab === 'scan' && <Scanner />}
        {tab === 'labels' && <Labels key={preselect.join(',')} initialSelected={preselect} />}
        {tab === 'movements' && isBoss && <Movements />}
        {tab === 'employees' && isBoss && <Employees />}
      </main>
    </div>
  );
}

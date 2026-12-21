'use client';

import { useApp } from '@/lib/AppContext';

const OPTIONS = [
  { code: 'tr', label: 'TR' },
  { code: 'ka', label: 'KA' },
  { code: 'en', label: 'EN' },
];

export default function LangSwitcher() {
  const { lang, setLang } = useApp();
  return (
    <div className="inline-flex rounded-lg overflow-hidden border border-slate-300 bg-white">
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          onClick={() => setLang(o.code)}
          className={
            'px-3 py-1.5 text-sm font-semibold ' +
            (lang === o.code ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100')
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

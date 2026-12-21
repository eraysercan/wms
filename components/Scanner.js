'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/AppContext';

export default function Scanner() {
  const { t } = useTranslation();
  const { can } = useApp();
  const canAdd = can('can_add_stock');
  const canRemove = can('can_remove_stock');

  const scannerRef = useRef(null);
  const handledRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [manual, setManual] = useState('');
  const [product, setProduct] = useState(null);
  const [action, setAction] = useState(null);
  const [qty, setQty] = useState('1');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const stopCamera = async () => {
    const s = scannerRef.current;
    scannerRef.current = null;
    if (s) {
      try {
        await s.stop();
        s.clear();
      } catch (e) {}
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s) {
        s.stop().then(() => s.clear()).catch(() => {});
      }
    };
  }, []);

  const lookup = async (code) => {
    const clean = String(code || '').trim();
    if (!clean) return;
    setMsg(null);
    setAction(null);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('part_code', clean)
      .maybeSingle();
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    if (!data) {
      setProduct(null);
      setMsg({ ok: false, text: t('scan.notFound') + ' (' + clean + ')' });
      return;
    }
    setProduct(data);
  };

  const startCamera = async () => {
    setMsg(null);
    setProduct(null);
    setAction(null);
    handledRef.current = false;
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (text) => {
          if (handledRef.current) return;
          handledRef.current = true;
          stopCamera();
          lookup(text);
        },
        () => {}
      );
    } catch (e) {
      scannerRef.current = null;
      setScanning(false);
      setMsg({ ok: false, text: t('scan.cameraError') });
    }
  };

  const confirm = async () => {
    const n = parseInt(qty, 10);
    if (Number.isNaN(n) || n <= 0) {
      setMsg({ ok: false, text: t('scan.quantity') });
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.rpc('adjust_stock', {
      p_product_id: product.id,
      p_type: action,
      p_quantity: n,
      p_note: note.trim() || null,
    });
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    setProduct({ ...product, warehouse_qty: data });
    setAction(null);
    setQty('1');
    setNote('');
    setMsg({ ok: true, text: t('scan.done') + ' ' + data });
  };

  const reset = () => {
    setProduct(null);
    setAction(null);
    setMsg(null);
    setManual('');
    startCamera();
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h2 className="text-lg font-bold">{t('scan.title')}</h2>

      <div className="bg-white rounded-xl shadow p-3 space-y-3">
        <div id="qr-reader" className="w-full overflow-hidden rounded-lg" />
        {!scanning ? (
          <button
            onClick={startCamera}
            className="w-full bg-blue-600 text-white font-semibold rounded-lg py-3"
          >
            {t('scan.start')}
          </button>
        ) : (
          <>
            <p className="text-sm text-slate-500 text-center">{t('scan.hint')}</p>
            <button
              onClick={stopCamera}
              className="w-full border border-slate-300 rounded-lg py-2"
            >
              {t('scan.stop')}
            </button>
          </>
        )}
        <div>
          <label className="block text-sm font-medium mb-1">{t('scan.manual')}</label>
          <div className="flex gap-2">
            <input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && lookup(manual)}
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2"
            />
            <button
              onClick={() => lookup(manual)}
              className="bg-slate-800 text-white rounded-lg px-4"
            >
              {t('scan.find')}
            </button>
          </div>
        </div>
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

      {product && (
        <div className="bg-white rounded-xl shadow p-4 space-y-3">
          <div>
            <div className="text-2xl font-bold">{product.part_code}</div>
            <div className="text-slate-600">{product.part_description}</div>
            {product.government_code && (
              <div className="text-sm text-slate-500">
                {t('cols.govCode')}: {product.government_code}
              </div>
            )}
          </div>
          <div className="bg-slate-100 rounded-lg p-3 text-center">
            <div className="text-sm text-slate-500">{t('scan.current')}</div>
            <div className="text-4xl font-bold">{product.warehouse_qty}</div>
          </div>

          {!action && (
            <div className="grid grid-cols-1 gap-3">
              {canAdd && (
                <button
                  onClick={() => setAction('IN')}
                  className="bg-green-600 text-white text-xl font-bold rounded-xl py-5"
                >
                  {t('scan.addStock')}
                </button>
              )}
              {canRemove && (
                <button
                  onClick={() => setAction('OUT')}
                  className="bg-red-600 text-white text-xl font-bold rounded-xl py-5"
                >
                  {t('scan.removeStock')}
                </button>
              )}
              {!canAdd && !canRemove && (
                <p className="text-center text-slate-500">{t('scan.noPermission')}</p>
              )}
            </div>
          )}

          {action && (
            <div className="space-y-3">
              <div
                className={
                  'text-center font-bold text-lg ' +
                  (action === 'IN' ? 'text-green-700' : 'text-red-700')
                }
              >
                {action === 'IN' ? t('scan.addStock') : t('scan.removeStock')}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('scan.quantity')}</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-3 text-2xl text-center"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('scan.note')}</label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setAction(null)}
                  className="flex-1 border border-slate-300 rounded-lg py-3"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={confirm}
                  disabled={busy}
                  className="flex-1 bg-blue-600 text-white font-bold rounded-lg py-3 disabled:opacity-60"
                >
                  {t('scan.confirm')}
                </button>
              </div>
            </div>
          )}

          <button onClick={reset} className="w-full border border-slate-300 rounded-lg py-2">
            {t('scan.scanAgain')}
          </button>
        </div>
      )}
    </div>
  );
}

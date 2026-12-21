'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import i18n from '@/lib/i18n';

const AppContext = createContext(null);

const LANGS = ['tr', 'ka', 'en'];

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [lang, setLangState] = useState('tr');

  // Kayıtlı dili yükle
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('lang');
      if (saved && LANGS.includes(saved)) {
        i18n.changeLanguage(saved);
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch (e) {
      // localStorage kullanılamıyorsa varsayılan dil kalır
    }
  }, []);

  const setLang = useCallback((l) => {
    if (!LANGS.includes(l)) return;
    i18n.changeLanguage(l);
    setLangState(l);
    try {
      window.localStorage.setItem('lang', l);
    } catch (e) {}
    document.documentElement.lang = l;
  }, []);

  // Oturum takibi
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setSessionChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession || null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id || null;

  const loadProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      return;
    }
    setProfileLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    setProfile(data || null);
    setProfileLoading(false);
  }, [userId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const can = useCallback(
    (perm) => {
      if (!profile || !profile.is_active) return false;
      if (profile.role === 'boss') return true;
      return profile[perm] === true;
    },
    [profile]
  );

  const loading = !sessionChecked || (!!userId && profileLoading);

  const value = {
    session,
    profile,
    loading,
    can,
    signOut,
    refreshProfile: loadProfile,
    lang,
    setLang,
    isBoss: !!profile && profile.role === 'boss' && profile.is_active,
  };

  return (
    <I18nextProvider i18n={i18n}>
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </I18nextProvider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

// Автоматичен изход при бездействие (допълнителна защита)
const IDLE_LIMIT_MS = 30 * 60 * 1000;

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profileData, setProfileData] = useState(null);
    const [loadedFor, setLoadedFor] = useState(null); // за кой потребител е приключило зареждането на профила
  const [loading, setLoading] = useState(true); // true, докато проверим запазената сесия

  const user = session?.user ?? null;
  // Профилът важи само за текущия потребител (при изход автоматично става null)
  const profile = profileData && profileData.id === user?.id ? profileData : null;
  const profileLoading = Boolean(user) && loadedFor !== user.id;

  // 1) Запазена сесия: supabase-js я пази в localStorage и я подновява сам.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      // Тук не викаме други заявки към Supabase (може да блокира), само пазим сесията.
      setSession(newSession);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // 2) Профилът (име, роля) от таблицата profiles
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    supabase
      .from('profiles')
      .select('id, full_name, role, created_at')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (cancelled) return;
        setProfileData(data ?? null);
        setLoadedFor(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // 3) Изход при бездействие
  useEffect(() => {
    if (!userId) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => supabase.auth.signOut(), IDLE_LIMIT_MS);
    };
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [userId]);

  const signUp = useCallback(
    ({ fullName, email, password, captchaToken }) =>
      supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }, // trigger-ът в базата го записва в profiles
          emailRedirectTo: `${window.location.origin}/dashboard`,
          captchaToken: captchaToken || undefined,
        },
      }),
    []
  );

  const signIn = useCallback(
    ({ email, password, captchaToken }) =>
      supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken: captchaToken || undefined },
      }),
    []
  );

  const signOut = useCallback(() => supabase.auth.signOut(), []);

  const resendConfirmation = useCallback(
    ({ email, captchaToken }) =>
      supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          captchaToken: captchaToken || undefined,
        },
      }),
    []
  );

  const requestPasswordReset = useCallback(
    ({ email, captchaToken }) =>
      supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
        captchaToken: captchaToken || undefined,
      }),
    []
  );

  const updatePassword = useCallback((password) => supabase.auth.updateUser({ password }), []);

  const updateName = useCallback(
    async (fullName) => {
      const { data, error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', userId)
        .select('id, full_name, role, created_at')
        .single();
      if (!error) setProfileData(data);
      return { error };
    },
    [userId]
  );

  const value = {
    session,
    user,
    profile,
    isAdmin: profile?.role === 'admin',
    loading,
    signUp,
    signIn,
    signOut,
    resendConfirmation,
    requestPasswordReset,
    updatePassword,
    updateName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
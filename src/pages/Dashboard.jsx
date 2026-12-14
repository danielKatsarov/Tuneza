import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { money } from '../utils/money';

const FIELDS = 'id, title, description, price, created_at';

// Табло за роля "user". Администраторите се пренасочват към /admin.
export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user, profile, profileLoading } = useAuth();
  const userId = user?.id;
  const isAdmin = profile?.role === 'admin';

  const [listings, setListings] = useState(null); // null = още се зарежда
  const [errorKey, setErrorKey] = useState('');
  const [saving, setSaving] = useState(false);

  // Моите обяви (RLS пази: виждат се обявите на всички, затова филтрираме по собственик)
  useEffect(() => {
    if (!userId || isAdmin) return;
    let cancelled = false;
    supabase
      .from('listings')
      .select(FIELDS)
      .eq('owner_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setErrorKey('dashboard.errors.load');
        setListings(error ? [] : data);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, isAdmin]);

  if (profileLoading) {
    return (
      <section className="wrap section simple-page">
        <p>{t('common.loading')}</p>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="wrap section simple-page">
        <p className="alert alert-error" role="alert">{t('dashboard.errors.profile')}</p>
      </section>
    );
  }

  // Роля -> табло: администраторите имат собствено табло
  if (isAdmin) return <Navigate to="/admin" replace />;

  const locale = i18n.language === 'en' ? 'en-GB' : 'bg-BG';

  const handleCreate = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const title = data.get('title').trim();
    const description = data.get('description').trim();
    const price = Number(data.get('price'));

    setErrorKey('');
    if (title.length < 3 || title.length > 100) return setErrorKey('dashboard.errors.title');
    if (!Number.isFinite(price) || price < 0 || price > 1000000) return setErrorKey('dashboard.errors.price');

    setSaving(true);
    const { data: created, error } = await supabase
      .from('listings')
      .insert({ title, description: description || null, price })
      .select(FIELDS)
      .single();
    setSaving(false);

    if (error) return setErrorKey('dashboard.errors.save');
    setListings((list) => [created, ...(list ?? [])]);
    form.reset();
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('dashboard.confirmDelete'))) return;
    setErrorKey('');
    const { data, error } = await supabase.from('listings').delete().eq('id', id).select('id');
    if (error || !data?.length) return setErrorKey('dashboard.errors.remove');
    setListings((list) => list.filter((l) => l.id !== id));
  };

  return (
    <section className="wrap section shop-flow">
      <div className="page-head">
        <span className="eyebrow eyebrow-dark">{t('dashboard.eyebrow')}</span>
        <h1 className="display">{t('dashboard.title', { name: profile.full_name })}</h1>
        <p>{t('dashboard.subtitle')}</p>
      </div>

      <div className="stats">
        <div className="stat">
          <span>{t('dashboard.statListings')}</span>
          <strong>{listings ? listings.length : '–'}</strong>
        </div>
        <div className="stat">
          <span>{t('dashboard.statRole')}</span>
          <strong>{t(`profile.role_${profile.role}`)}</strong>
        </div>
        <div className="stat">
          <span>{t('dashboard.statEmail')}</span>
          <strong>{user.email_confirmed_at ? t('profile.verifiedYes') : t('profile.verifiedNo')}</strong>
        </div>
      </div>

      {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}

      <div className="dash-grid">
        <div className="panel">
          <h2>{t('dashboard.myListings')}</h2>

          {listings === null && <p className="note">{t('common.loading')}</p>}
          {listings?.length === 0 && <p className="note">{t('dashboard.empty')}</p>}

          {listings?.length > 0 && (
            <ul className="listing-list">
              {listings.map((l) => (
                <li key={l.id} className="listing-row">
                  <div>
                    <b>{l.title}</b>
                    <small>{new Date(l.created_at).toLocaleDateString(locale)}</small>
                  </div>
                  <span className="listing-price">{money(Number(l.price))}</span>
                  <button type="button" className="link-btn" onClick={() => handleDelete(l.id)}>
                    {t('dashboard.delete')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="panel" onSubmit={handleCreate}>
          <h2>{t('dashboard.newTitle')}</h2>
          <label className="field">
            <span>{t('dashboard.fieldTitle')}</span>
            <input type="text" name="title" maxLength={100} required />
          </label>
          <label className="field">
            <span>{t('dashboard.fieldDescription')}</span>
            <textarea name="description" rows={4} maxLength={2000} />
          </label>
          <label className="field">
            <span>{t('dashboard.fieldPrice')}</span>
            <input type="number" name="price" min="0" max="1000000" step="0.01" inputMode="decimal" required />
          </label>
          <button type="submit" className="btn btn-clay" disabled={saving}>
            {saving ? t('dashboard.adding') : t('dashboard.add')}
          </button>
          <Link to="/profile" className="sum-link">{t('dashboard.settings')}</Link>
        </form>
      </div>
    </section>
  );
}
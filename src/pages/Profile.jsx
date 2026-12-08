import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, profile, signOut, updateName } = useAuth();

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(''); // '', 'saved' или 'error'

  const handleSave = async (e) => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name').trim();
    if (name.length < 2 || name.length > 60) return setMessage('error');

    setSaving(true);
    const { error } = await updateName(name);
    setSaving(false);
    setMessage(error ? 'error' : 'saved');
  };

  const handleLogout = async () => {
    navigate('/', { replace: true }); // първо към началото, иначе защитената страница ще прехвърли към /login
    await signOut();
  };

  const locale = i18n.language === 'en' ? 'en-GB' : 'bg-BG';
  const since = new Date(user.created_at).toLocaleDateString(locale);

  return (
    <section className="wrap section shop-flow">
      <div className="page-head">
        <span className="eyebrow eyebrow-dark">{t('profile.eyebrow')}</span>
        <h1 className="display">{t('profile.title')}</h1>
      </div>

      <div className="profile-grid">
        <div className="panel">
          <h2>{profile?.full_name || user.email}</h2>
          <dl className="profile-rows">
            <div><dt>{t('profile.email')}</dt><dd>{user.email}</dd></div>
            <div>
              <dt>{t('profile.verified')}</dt>
              <dd>{user.email_confirmed_at ? t('profile.verifiedYes') : t('profile.verifiedNo')}</dd>
            </div>
            <div><dt>{t('profile.role')}</dt><dd>{t(`profile.role_${profile?.role ?? 'user'}`)}</dd></div>
            <div><dt>{t('profile.since')}</dt><dd>{since}</dd></div>
          </dl>
          <button type="button" className="btn btn-outline-dark" onClick={handleLogout}>
            {t('profile.logout')}
          </button>
        </div>

        <form className="panel" onSubmit={handleSave}>
          <h2>{t('profile.editTitle')}</h2>
          {message === 'saved' && <p className="alert alert-ok" role="status">{t('profile.saved')}</p>}
          {message === 'error' && <p className="alert alert-error" role="alert">{t('auth.errors.nameLength')}</p>}
          <label className="field">
            <span>{t('profile.name')}</span>
            <input type="text" name="name" key={profile?.full_name} defaultValue={profile?.full_name ?? ''} maxLength={60} required />
          </label>
          <button type="submit" className="btn btn-clay" disabled={saving || !profile}>
            {saving ? t('profile.saving') : t('profile.save')}
          </button>
        </form>
      </div>
    </section>
  );
}
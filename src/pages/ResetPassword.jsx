
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { isStrongPassword } from '../utils/password';
import { authErrorKey } from '../utils/authErrors';

export default function ResetPassword() {
  const { t } = useTranslation();
  const { user, loading, updatePassword } = useAuth();

  const [errorKey, setErrorKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [num1] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [num2] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [answer, setAnswer] = useState('');

  if (loading) {
    return (
      <section className="wrap section simple-page">
        <p>{t('common.loading')}</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="wrap section auth">
        <div className="auth-card auth-single">
          <div className="auth-form">
            <h1 className="display">{t('reset.invalidTitle')}</h1>
            <p className="auth-sub">{t('reset.invalidText')}</p>
            <Link to="/forgot-password" className="btn btn-clay">{t('reset.requestNew')}</Link>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get('password');

    setErrorKey('');

    if (answer.trim() !== String(num1 + num2)) {
      return setErrorKey('Грешен отговор на проверката!');
    }

    if (!isStrongPassword(password)) return setErrorKey('auth.errors.passwordRules');
    if (password !== form.get('confirm')) return setErrorKey('auth.errors.passwordMismatch');

    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);
    if (error) return setErrorKey(authErrorKey(error));
    setDone(true);
  };

  return (
    <section className="wrap section auth">
      <div className="auth-card auth-single">
        {done ? (
          <div className="auth-form">
            <h1 className="display">{t('reset.successTitle')}</h1>
            <p className="auth-sub">{t('reset.successText')}</p>
            <Link to="/dashboard" className="btn btn-clay">{t('reset.goProfile')}</Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <h1 className="display">{t('reset.title')}</h1>
            <p className="auth-sub">{t('reset.text')}</p>

            {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}

            <label className="field">
              <span>{t('reset.newPassword')}</span>
              <input type="password" name="password" autoComplete="new-password" minLength={8} required />
            </label>
            <label className="field">
              <span>{t('reset.confirm')}</span>
              <input type="password" name="confirm" autoComplete="new-password" minLength={8} required />
            </label>
            <p className="field-hint">{t('auth.passwordHint')}</p>

            <div className="field">
              <span>{num1} + {num2}?</span>
              <input
                type="number"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder=""
                required
              />
            </div>

            <button type="submit" className="btn btn-clay" disabled={submitting}>
              {submitting ? t('reset.saving') : t('reset.submit')}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

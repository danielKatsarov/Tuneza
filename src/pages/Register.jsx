
import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Captcha from '../components/Captcha';
import { CAPTCHA_ENABLED } from '../lib/captcha';
import { isStrongPassword } from '../utils/password';
import { authErrorKey } from '../utils/authErrors';

export default function Register() {
  const { t } = useTranslation();
  const { user, loading, signUp, resendConfirmation } = useAuth();

  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef(null);
  const [errorKey, setErrorKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  const [resent, setResent] = useState(false);

  // Математическа проверка
  const [num1] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [num2] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [answer, setAnswer] = useState('');
  // Вече е влязъл -> към таблото
  if (!loading && user) return <Navigate to="/dashboard" replace />;
  const resetCaptcha = () => {
    setCaptchaToken('');
    captchaRef.current?.reset();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fullName = form.get('name').trim();
    const cleanEmail = form.get('email').trim().toLowerCase();
    const password = form.get('password');
    const confirm = form.get('confirm');

    setErrorKey('');
    setResent(false);

    if (fullName.length < 2 || fullName.length > 60) {
      return setErrorKey('auth.errors.nameLength');
    }
    if (password !== confirm) {
      return setErrorKey('auth.errors.passwordMismatch');
    }
    if (!isStrongPassword(password)) {
      return setErrorKey('auth.errors.passwordRules');
    }
    if (answer.trim() !== String(num1 + num2)) {
      return setErrorKey('auth.errors.mathWrong');
    }
    if (CAPTCHA_ENABLED && !captchaToken) {
      return setErrorKey('auth.errors.captchaRequired');
    }

    setSubmitting(true);
    const { error } = await signUp({
      fullName,
      email: cleanEmail,
      password,
      captchaToken,
    });
    setSubmitting(false);
    resetCaptcha();

    if (error) {
      return setErrorKey(authErrorKey(error));
    }

    setEmail(cleanEmail);
    setSent(true);
  };

  const handleResend = async () => {
    if (CAPTCHA_ENABLED && !captchaToken) {
      return setErrorKey('auth.errors.captchaRequired');
    }

    const { error } = await resendConfirmation({
      email,
      captchaToken,
    });
    resetCaptcha();

    if (error) {
      return setErrorKey(authErrorKey(error));
    }

    setErrorKey('');
    setResent(true);
  };

  return (
    <section className="wrap section auth">
      <div className="auth-card">
        <aside className="auth-aside">
          <span className="eyebrow">{t('register.eyebrow')}</span>
          <h1 className="display">{t('register.asideTitle')}</h1>
          <ul className="auth-perks">
            <li>{t('register.perk1')}</li>
            <li>{t('register.perk2')}</li>
            <li>{t('register.perk3')}</li>
          </ul>
        </aside>

        {sent ? (
          <div className="auth-form">
            <h2 className="display">{t('register.sentTitle')}</h2>
            <p className="auth-sub">{t('register.sentText')}</p>

            {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}
            {resent && <p className="alert alert-ok" role="status">{t('register.resent')}</p>}

            <Captcha ref={captchaRef} onToken={setCaptchaToken} />

            <button type="button" className="btn btn-outline-dark" onClick={handleResend}>
              {t('register.resend')}
            </button>

            <p className="auth-switch">
              <Link to="/login">{t('register.haveAccount')} {t('register.login')}</Link>
            </p>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2 className="display">{t('register.title')}</h2>
            <p className="auth-sub">{t('register.subtitle')}</p>

            {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}

            <label className="field">
              <span>{t('register.fullName')}</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder={t('register.fullNamePlaceholder')}
                maxLength={60}
                required
              />
            </label>

            <label className="field">
              <span>{t('register.email')}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder={t('register.emailPlaceholder')}
                required
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>{t('register.password')}</span>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  placeholder={t('register.passwordPlaceholder')}
                  minLength={8}
                  required
                />
              </label>
              <label className="field">
                <span>{t('register.confirm')}</span>
                <input
                  type="password"
                  name="confirm"
                  autoComplete="new-password"
                  placeholder={t('register.confirmPlaceholder')}
                  minLength={8}
                  required
                />
              </label>
            </div>

            <p className="field-hint">{t('auth.passwordHint')}</p>

            <label className="check">
              <input type="checkbox" name="terms" required />
              <span>
                {t('register.agree')}{' '}
                <a href="#">{t('register.terms')}</a> {t('register.and')}{' '}
                <a href="#">{t('register.privacy')}</a>
              </span>
            </label>

            {/* Математическа проверка */}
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

            <Captcha ref={captchaRef} onToken={setCaptchaToken} />

            <button type="submit" className="btn btn-clay" disabled={submitting}>
              {submitting ? t('register.submitting') : t('register.submit')}
            </button>

            <p className="auth-switch">
              {t('register.haveAccount')} <Link to="/login">{t('register.login')}</Link>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

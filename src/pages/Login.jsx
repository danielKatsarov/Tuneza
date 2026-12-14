
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Captcha from '../components/Captcha';
import { CAPTCHA_ENABLED } from '../lib/captcha';
import { authErrorKey } from '../utils/authErrors';

const MAX_FAILS = 5; // след толкова грешни опита формата се заключва за кратко
const LOCK_SECONDS = 30;

export default function Login() {
  const { t } = useTranslation();
  const { user, loading, signIn, resendConfirmation } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef(null);
  const [errorKey, setErrorKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resent, setResent] = useState(false);
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(0);

  // Математическа проверка
  const [num1] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [num2] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [answer, setAnswer] = useState('');

  // Таймер за заключването
  useEffect(() => {
    if (!lockedUntil) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const secondsLeft = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = secondsLeft > 0;

  // Влязъл е -> връщаме го там, където е искал да отиде (или в профила)
  if (!loading && user) {
    return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />;
  }

  const resetCaptcha = () => {
    setCaptchaToken('');
    captchaRef.current?.reset();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (locked) return;
    const password = new FormData(e.currentTarget).get('password');
    const cleanEmail = email.trim().toLowerCase();

    setErrorKey('');
    setNeedsConfirm(false);
    setResent(false);

    if (answer.trim() !== String(num1 + num2)) {
      return setErrorKey('Грешен отговор на проверката!');
    }

    if (CAPTCHA_ENABLED && !captchaToken) return setErrorKey('auth.errors.captchaRequired');

    setSubmitting(true);
    const { error } = await signIn({ email: cleanEmail, password, captchaToken });
    setSubmitting(false);
    resetCaptcha();

    if (!error) return; // AuthContext получава сесията и страницата се пренасочва

    setErrorKey(authErrorKey(error));
    if (error.code === 'email_not_confirmed') setNeedsConfirm(true);
    if (error.code === 'invalid_credentials') {
      const next = fails + 1;
      setFails(next);
      if (next >= MAX_FAILS) {
        setFails(0);
        setNow(Date.now());
        setLockedUntil(Date.now() + LOCK_SECONDS * 1000);
      }
    }
  };

  const handleResend = async () => {
    if (CAPTCHA_ENABLED && !captchaToken) return setErrorKey('auth.errors.captchaRequired');
    const { error } = await resendConfirmation({ email: email.trim().toLowerCase(), captchaToken });
    resetCaptcha();
    if (error) return setErrorKey(authErrorKey(error));
    setNeedsConfirm(false);
    setErrorKey('');
    setResent(true);
  };

  return (
    <section className="wrap section auth">
      <div className="auth-card auth-single">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1 className="display">{t('login.title')}</h1>
          <p className="auth-sub">{t('login.subtitle')}</p>

          {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}
          {locked && <p className="alert alert-error" role="alert">{t('login.locked', { seconds: secondsLeft })}</p>}
          {resent && <p className="alert alert-ok" role="status">{t('register.resent')}</p>}

          <label className="field">
            <span>{t('login.email')}</span>
            <input type="email" name="email" autoComplete="email" placeholder={t('register.emailPlaceholder')}
                   value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>

          <label className="field">
            <span>{t('login.password')}</span>
            <input type="password" name="password" autoComplete="current-password" required />
          </label>

          <Link to="/forgot-password" className="auth-forgot">{t('login.forgot')}</Link>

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

          <button type="submit" className="btn btn-clay" disabled={submitting || locked}>
            {submitting ? t('login.submitting') : t('login.submit')}
          </button>

          {needsConfirm && (
            <button type="button" className="btn btn-outline-dark" onClick={handleResend}>
              {t('register.resend')}
            </button>
          )}

          <p className="auth-switch">{t('login.noAccount')} <Link to="/register">{t('login.register')}</Link></p>
        </form>
      </div>
    </section>
  );
}

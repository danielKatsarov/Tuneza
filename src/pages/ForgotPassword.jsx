
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Captcha from '../components/Captcha';
import { CAPTCHA_ENABLED } from '../lib/captcha';
import { authErrorKey } from '../utils/authErrors';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const { requestPasswordReset } = useAuth();

  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef(null);
  const [errorKey, setErrorKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const [num1] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [num2] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [answer, setAnswer] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email').trim().toLowerCase();

    setErrorKey('');

    if (answer.trim() !== String(num1 + num2)) {
      return setErrorKey('Грешен отговор на проверката!');
    }

    if (CAPTCHA_ENABLED && !captchaToken) return setErrorKey('auth.errors.captchaRequired');

    setSubmitting(true);
    const { error } = await requestPasswordReset({ email, captchaToken });
    setSubmitting(false);
    setCaptchaToken('');
    captchaRef.current?.reset();

    if (error && ['captcha_failed', 'over_request_rate_limit', 'over_email_send_rate_limit'].includes(error.code)) {
      return setErrorKey(authErrorKey(error));
    }
    setSent(true);
  };

  return (
    <section className="wrap section auth">
      <div className="auth-card auth-single">
        {sent ? (
          <div className="auth-form">
            <h1 className="display">{t('forgot.sentTitle')}</h1>
            <p className="auth-sub">{t('forgot.sentText')}</p>
            <p className="auth-switch"><Link to="/login">{t('forgot.back')}</Link></p>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <h1 className="display">{t('forgot.title')}</h1>
            <p className="auth-sub">{t('forgot.text')}</p>

            {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}

            <label className="field">
              <span>{t('forgot.email')}</span>
              <input type="email" name="email" autoComplete="email" placeholder={t('register.emailPlaceholder')} required />
            </label>

            <div className="field">
              <span> {num1} + {num2}?</span>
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
              {submitting ? t('forgot.sending') : t('forgot.submit')}
            </button>

            <p className="auth-switch"><Link to="/login">{t('forgot.back')}</Link></p>
          </form>
        )}
      </div>
    </section>
  );
}

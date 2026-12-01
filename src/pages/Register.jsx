import { useTranslation } from 'react-i18next';

export default function Register() {
  const { t } = useTranslation();

  // Mock page: the form does nothing yet.
  // TODO: connect to Supabase auth (supabase.auth.signUp)
  const handleSubmit = (e) => {
    e.preventDefault();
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

        <form className="auth-form" onSubmit={handleSubmit}>
          <h2 className="display">{t('register.title')}</h2>
          <p className="auth-sub">{t('register.subtitle')}</p>

          <label className="field">
            <span>{t('register.fullName')}</span>
            <input type="text" name="name" autoComplete="name" placeholder={t('register.fullNamePlaceholder')} required />
          </label>

          <label className="field">
            <span>{t('register.email')}</span>
            <input type="email" name="email" autoComplete="email" placeholder={t('register.emailPlaceholder')} required />
          </label>

          <div className="field-row">
            <label className="field">
              <span>{t('register.password')}</span>
              <input type="password" name="password" autoComplete="new-password" placeholder={t('register.passwordPlaceholder')} required />
            </label>
            <label className="field">
              <span>{t('register.confirm')}</span>
              <input type="password" name="confirm" autoComplete="new-password" placeholder={t('register.confirmPlaceholder')} required />
            </label>
          </div>

          <label className="check">
            <input type="checkbox" name="terms" required />
            <span>{t('register.agree')} <a href="#">{t('register.terms')}</a> {t('register.and')} <a href="#">{t('register.privacy')}</a></span>
          </label>

          <button type="submit" className="btn btn-clay">{t('register.submit')}</button>

          <p className="auth-switch">{t('register.haveAccount')} <a href="#">{t('register.login')}</a></p>
        </form>
      </div>
    </section>
  );
}
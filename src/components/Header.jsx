import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';

export default function Header({ wishCount, user }) {
  const { t, i18n } = useTranslation();
  const isBg = i18n.language === 'bg';
  const { count: cartCount } = useCart();

  // Logged in -> profile page. Not logged in -> login page.
  // The Login page doesn't exist yet, so for now it points to /register.
  // TODO: change '/register' to '/login' once the Login page is created.
  const profilePath = user ? '/profile' : '/register';
  const profileLabel = user ? t('header.profile') : t('header.login');

  return (
    <>
      <div className="announce">
        <div className="wrap">
          <span className="hl">{t('header.freeDelivery')}</span>
          <span className="mid">{t('header.listFree')}</span>
          <span>{t('header.help')}</span>
        </div>
      </div>
      <header className="header">
        <div className="wrap">
          <a href="/" className="logo">Tuneza</a>
          <nav className="nav" aria-label={t('header.mainNav')}>
            
            <Link to="/">{t('header.home')}</Link>
            <Link to="/shop">{t('header.shop')}</Link>
            <Link to="/marketplace">{t('header.marketplace')}</Link>

            <a href="#categories">{t('header.categories')}</a>
            <a href="#how">{t('header.how')}</a>
            <Link to="/register">{t('header.register')}</Link>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input className="search" type="search" aria-label={t('header.searchLabel')} placeholder={t('header.searchPlaceholder')} />
            <button type="button" className="icon-btn lang-btn"aria-label={t('header.switchLang')}
              onClick={() => i18n.changeLanguage(isBg ? 'en' : 'bg')}
            >
              {isBg ? 'EN' : 'BG'}
            </button>
            <button className="icon-btn" aria-label={t('header.favorites')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
              </svg>
              <span className="count">{wishCount}</span>
            </button>
            <Link to="/cart" className="icon-btn light" aria-label={t('header.cart')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 7h14l-1.2 11a2 2 0 01-2 1.8H8.2a2 2 0 01-2-1.8z" />
                <path d="M9 7a3 3 0 016 0" />
              </svg>
              <span className="count">{cartCount}</span>
            </Link>
            <Link to={profilePath} className="icon-btn" aria-label={profileLabel}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
              </svg>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
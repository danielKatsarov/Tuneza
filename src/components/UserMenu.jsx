import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const UserIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
  </svg>
);

const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
);

// Иконата на потребителя в хедъра.
// Не е влязъл -> връзка към /login. Влязъл е -> падащо меню: Табло, Профил, Изход.
// Заема точно толкова място, колкото старата иконка, затова хедърът не се променя.
export default function UserMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, profile, signOut } = useAuth();

  // Помним на коя страница е отворено менюто: при смяна на страницата то се затваря само
  const [openPath, setOpenPath] = useState(null);
  const open = openPath === pathname;

  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  // Затваряне с клик извън менюто, с Escape и когато фокусът (с Tab) излезе от менюто
  useEffect(() => {
    if (!open) return;
    const outside = (target) => !rootRef.current?.contains(target);
    const onPointerDown = (e) => {
      if (outside(e.target)) setOpenPath(null);
    };
    const onFocusIn = (e) => {
      if (outside(e.target)) setOpenPath(null);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenPath(null);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) {
    return (
      <Link to="/login" className="icon-btn" aria-label={t('header.login')}>
        <UserIcon />
      </Link>
    );
  }

  const close = () => setOpenPath(null);

  const handleLogout = async () => {
    close();
    navigate('/', { replace: true }); // първо към началото, иначе защитена страница ще прехвърли към /login
    await signOut();
  };

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="icon-btn"
        aria-label={t('header.menuLabel')}
        aria-expanded={open}
        aria-controls="user-dropdown"
        onClick={() => setOpenPath(open ? null : pathname)}
      >
        <UserIcon />
      </button>

      {open && (
        <div className="user-dropdown" id="user-dropdown">
          <div className="user-dropdown-head">
            <small>{t('header.signedInAs')}</small>
            <b>{profile?.full_name || user.email}</b>
          </div>

          <Link to="/dashboard" onClick={close}><DashboardIcon />{t('header.dashboard')}</Link>
          <Link to="/profile" onClick={close}><ProfileIcon />{t('header.profile')}</Link>
          <button type="button" className="logout" onClick={handleLogout}>
            <LogoutIcon />{t('header.logout')}
          </button>
        </div>
      )}
    </div>
  );
}
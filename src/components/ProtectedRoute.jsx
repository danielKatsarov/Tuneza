import { Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

// Пази страница от нерегистрирани потребители.
// <ProtectedRoute><Profile /></ProtectedRoute>
// <ProtectedRoute role="admin"><Admin /></ProtectedRoute>  (само за администратори)
export default function ProtectedRoute({ children, role }) {
  const { t } = useTranslation();
  const { user, profile, profileLoading, loading } = useAuth();
  const location = useLocation();

  // Чакаме да се провери запазената сесия, за да няма мигване към /login
  if (loading) {
    return (
      <section className="wrap section simple-page">
        <p>{t('common.loading')}</p>
      </section>
    );
  }

  // Не е влязъл -> към вход, като помним къде е искал да отиде
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Изисква се роля, а профилът още се зарежда
  if (role && profileLoading) {
    return (
      <section className="wrap section simple-page">
        <p>{t('common.loading')}</p>
      </section>
    );
  }

  // Няма нужната роля (или профилът не се е заредил) -> начало
  if (role && profile?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { money } from '../utils/money';

// Табло за роля "admin". Достъпът се пази на 3 места:
// 1) <ProtectedRoute role="admin"> в App.jsx, 2) RLS политиките в базата, 3) функцията set_user_role.
export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const { user, profile } = useAuth();

  const [counts, setCounts] = useState(null); // { users, admins, listings }
  const [users, setUsers] = useState(null);
  const [listings, setListings] = useState(null);
  const [errorKey, setErrorKey] = useState('');

  useEffect(() => {
    let cancelled = false;
    const head = { count: 'exact', head: true };

    Promise.all([
      supabase.from('profiles').select('id', head),
      supabase.from('profiles').select('id', head).eq('role', 'admin'),
      supabase.from('listings').select('id', head),
      supabase.from('profiles').select('id, full_name, role, created_at').order('created_at', { ascending: false }).limit(50),
      supabase
        .from('listings')
        .select('id, title, price, created_at, profiles(full_name)')
        .order('created_at', { ascending: false })
        .limit(50),
    ]).then(([u, a, l, userList, listingList]) => {
      if (cancelled) return;
      if ([u, a, l, userList, listingList].some((r) => r.error)) setErrorKey('admin.errors.load');
      setCounts({ users: u.count ?? 0, admins: a.count ?? 0, listings: l.count ?? 0 });
      setUsers(userList.data ?? []);
      setListings(listingList.data ?? []);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const locale = i18n.language === 'en' ? 'en-GB' : 'bg-BG';
  const fmtDate = (d) => new Date(d).toLocaleDateString(locale);

  const changeRole = async (target, nextRole) => {
    setErrorKey('');
    const { error } = await supabase.rpc('set_user_role', { target: target.id, new_role: nextRole });
    if (error) return setErrorKey('admin.errors.role');
    setUsers((list) => list.map((x) => (x.id === target.id ? { ...x, role: nextRole } : x)));
    setCounts((c) => ({ ...c, admins: c.admins + (nextRole === 'admin' ? 1 : -1) }));
  };

  const removeListing = async (id) => {
    if (!window.confirm(t('admin.confirmDelete'))) return;
    setErrorKey('');
    const { data, error } = await supabase.from('listings').delete().eq('id', id).select('id');
    if (error || !data?.length) return setErrorKey('admin.errors.remove');
    setListings((list) => list.filter((l) => l.id !== id));
    setCounts((c) => ({ ...c, listings: c.listings - 1 }));
  };

  return (
    <section className="wrap section shop-flow">
      <div className="page-head">
        <span className="eyebrow eyebrow-dark">{t('admin.eyebrow')}</span>
        <h1 className="display">{t('admin.title')}</h1>
        <p>{t('admin.subtitle', { name: profile?.full_name })}</p>
      </div>

      <div className="stats">
        <div className="stat"><span>{t('admin.statUsers')}</span><strong>{counts ? counts.users : '–'}</strong></div>
        <div className="stat"><span>{t('admin.statAdmins')}</span><strong>{counts ? counts.admins : '–'}</strong></div>
        <div className="stat"><span>{t('admin.statListings')}</span><strong>{counts ? counts.listings : '–'}</strong></div>
      </div>

      {errorKey && <p className="alert alert-error" role="alert">{t(errorKey)}</p>}

      <div className="panel">
        <h2>{t('admin.usersTitle')}</h2>
        {users === null ? (
          <p className="note">{t('common.loading')}</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('admin.colName')}</th>
                  <th>{t('admin.colRole')}</th>
                  <th>{t('admin.colJoined')}</th>
                  <th><span className="sr-only">{t('admin.colActions')}</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isMe = u.id === user.id;
                  const next = u.role === 'admin' ? 'user' : 'admin';
                  return (
                    <tr key={u.id}>
                      <td>{u.full_name}{isMe && <small> {t('admin.you')}</small>}</td>
                      <td><span className={`role-badge ${u.role}`}>{t(`profile.role_${u.role}`)}</span></td>
                      <td>{fmtDate(u.created_at)}</td>
                      <td className="cell-actions">
                        {!isMe && (
                          <button type="button" className="link-btn" onClick={() => changeRole(u, next)}>
                            {next === 'admin' ? t('admin.makeAdmin') : t('admin.makeUser')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>{t('admin.listingsTitle')}</h2>
        {listings === null ? (
          <p className="note">{t('common.loading')}</p>
        ) : listings.length === 0 ? (
          <p className="note">{t('admin.noListings')}</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('admin.colTitle')}</th>
                  <th>{t('admin.colSeller')}</th>
                  <th>{t('admin.colPrice')}</th>
                  <th>{t('admin.colJoined')}</th>
                  <th><span className="sr-only">{t('admin.colActions')}</span></th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr key={l.id}>
                    <td>{l.title}</td>
                    <td>{l.profiles?.full_name ?? '–'}</td>
                    <td>{money(Number(l.price))}</td>
                    <td>{fmtDate(l.created_at)}</td>
                    <td className="cell-actions">
                      <button type="button" className="link-btn" onClick={() => removeListing(l.id)}>
                        {t('admin.delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p><Link to="/profile" className="back-link">{t('dashboard.settings')}</Link></p>
    </section>
  );
}
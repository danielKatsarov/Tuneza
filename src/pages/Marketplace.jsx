import { useTranslation } from 'react-i18next';

export default function Marketplace({ searchQuery }) {
  const { t } = useTranslation();

  return (
    <section className="wrap section simple-page">
      <span className="eyebrow eyebrow-dark">{t('marketplace.eyebrow')}</span>
      <h1>{t('marketplace.title')}</h1>
      <p>{t('marketplace.text')}</p>
      {searchQuery.trim() && <p>{t('marketplace.search')} <strong>{searchQuery}</strong></p>}
      
    </section>
  );
}
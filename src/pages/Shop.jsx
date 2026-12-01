import { useTranslation } from 'react-i18next';

export default function Shop({ searchQuery }) {
  const { t } = useTranslation();

  return (
    <section className="wrap section simple-page">
      <span className="eyebrow eyebrow-dark">{t('shop.eyebrow')}</span>
      <h1>{t('shop.title')}</h1>
      <p>{t('shop.text')}</p>
      {searchQuery.trim() && <p>{t('shop.search')} <strong>{searchQuery}</strong></p>}

    </section>
  );
}
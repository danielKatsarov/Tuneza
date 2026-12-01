import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-col">
            <span className="logo">Tuneza</span>
            <p style={{ color: '#D8C7B0', lineHeight: 1.6, margin: 0 }}>
              {t('footer.tagline')}
            </p>
          </div>
          <div className="footer-col">
            <h4>{t('footer.shop')}</h4>
            <a href="#shop">{t('footer.allProducts')}</a><a href="#categories">{t('footer.guitars')}</a>
            <a href="#categories">{t('footer.keyboards')}</a><a href="#categories">{t('footer.amplifiers')}</a>
          </div>
          <div className="footer-col">
            <h4>{t('footer.marketplace')}</h4>
            <a href="#shop">{t('footer.allListings')}</a><a href="#how">{t('footer.postListing')}</a>
            <a href="#how">{t('footer.how')}</a><a href="/profile">{t('footer.myProfile')}</a>
          </div>
          <div className="footer-col">
            <h4>{t('footer.help')}</h4>
            <a href="#">{t('footer.shippingPayment')}</a><a href="#">{t('footer.returns')}</a>
            <a href="#">{t('footer.contact')}</a><a href="#">{t('footer.terms')}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t('footer.copyright')}</span>
        </div>
      </div>
    </footer>
  );
}
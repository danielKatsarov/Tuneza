import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import drums from '../assets/drums.png';

const CATEGORIES = [
  { id: 'guitars', icon: 'guitar', cls: 'c1' },
  { id: 'keys', icon: 'keys', cls: 'c2' },
  { id: 'drums', icon: 'drum', cls: 'c3' },
  { id: 'amps', icon: 'amp', cls: 'c4' },
  { id: 'studio', icon: 'mic', cls: 'c5' },
  { id: 'accessories', icon: 'headphones', cls: 'c6' },
];

// Demo data — replace with a Supabase query later
// (текстовете meta / name / badge са в src/locales, под ключ products.<id>)
const NEW_PRODUCTS = [
  { id: 'n1', kind: 'guitar', tint: 0, price: '690 BGN' },
  { id: 'n2', kind: 'keys', tint: 1, price: '1,190 BGN' },
  { id: 'n3', kind: 'amp', tint: 2, price: '320 BGN' },
  { id: 'n4', kind: 'drum', tint: 3, price: '980 BGN' },
];

const USED_LISTINGS = [
  { id: 'u1', kind: 'keys', tint: 0, price: '420 BGN' },
  { id: 'u2', kind: 'guitar', tint: 1, price: '280 BGN' },
  { id: 'u3', kind: 'drum', tint: 2, price: '750 BGN' },
  { id: 'u4', kind: 'amp', tint: 3, price: '540 BGN' },
];

export default function Home() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('new');
  const [wish, setWish] = useState({});
  const [cart, setCart] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const isUsed = tab === 'used';
  const products = isUsed ? USED_LISTINGS : NEW_PRODUCTS;
  const wishCount = Object.values(wish).filter(Boolean).length;

  const toggleWish = (id) => setWish((w) => ({ ...w, [id]: !w[id] }));
  const handleSubscribe = (e) => {
    e.preventDefault();
    setSubscribed(true);
    // TODO: save the email in Supabase
  };

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <svg className="hero-waves" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 C 350 20, 450 130, 820 120 S 1250 40, 1440 30" />
          <path d="M0 48 C 350 48, 450 158, 820 148 S 1250 68, 1440 58" />
          <path d="M0 76 C 350 76, 450 186, 820 176 S 1250 96, 1440 86" />
          <path d="M0 104 C 350 104, 450 214, 820 204 S 1250 124, 1440 114" />
          <path d="M0 132 C 350 132, 450 242, 820 232 S 1250 152, 1440 142" />
        </svg>
        <span className="tri t1" aria-hidden="true" />
        <span className="tri t2" aria-hidden="true" />
        <span className="tri t3" aria-hidden="true" />
        <span className="tri t4" aria-hidden="true" />
        <span className="tri t5" aria-hidden="true" />

        <div className="wrap">
          <div>
            <span className="eyebrow">{t('hero.eyebrow')}</span>
            <h1 className="display">{t('hero.line1')}<br />{t('hero.line2')}<br /><span>{t('hero.line3')}</span></h1>
            <p>{t('hero.text')}</p>
            <div className="actions">
              <a href="#shop" className="btn btn-clay">{t('hero.shopNow')}</a>
              <a href="#shop" onClick={() => setTab('used')} className="btn btn-outline">{t('hero.browseMarketplace')}</a>
            </div>
          </div>
          <div className="hero-art">
            <img className="hero-img" src={drums} alt={t('hero.imgAlt')} />
          </div>
        </div>
    </section>

      {/* Benefits */}
      <section className="benefits">
        <div className="wrap">
          <div className="benefit"><b>{t('benefits.deliveryTitle')}</b><span>{t('benefits.deliveryText')}</span></div>
          <div className="benefit"><b>{t('benefits.paymentTitle')}</b><span>{t('benefits.paymentText')}</span></div>
          <div className="benefit"><b>{t('benefits.returnsTitle')}</b><span>{t('benefits.returnsText')}</span></div>
          <div className="benefit"><b>{t('benefits.adviceTitle')}</b><span>{t('benefits.adviceText')}</span></div>
        </div>
      </section>

      {/* Categories */}
      <section className="section" id="categories">
        <div className="wrap">
          <div className="section-head"><h2>{t('categories.title')}</h2><a href="#shop"><b>{t('categories.all')}</b></a></div>
          <div className="categories">
            {CATEGORIES.map((c) => (
              <a key={c.id} href="#shop" className={`cat ${c.cls}`}>
                <span className="circle"><Icon name={c.icon} /></span>
                {t(`categories.${c.id}`)}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section" id="shop">
        <div className="wrap">
          <div className="section-head">
            <h2>{isUsed ? t('products.titleUsed') : t('products.titleNew')}</h2>
            <div className="tabs" role="group" aria-label={t('products.tabsLabel')}>
              <button className={`tab ${!isUsed ? 'active' : ''}`} aria-pressed={!isUsed} onClick={() => setTab('new')}>{t('products.tabNew')}</button>
              <button className={`tab ${isUsed ? 'active' : ''}`} aria-pressed={isUsed} onClick={() => setTab('used')}>{t('products.tabUsed')}</button>
            </div>
          </div>
          <div className="products">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isUsed={isUsed}
                liked={!!wish[p.id]}
                onLike={() => toggleWish(p.id)}
                onAdd={() => !isUsed && setCart((c) => c + 1)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Promo banners */}
      <section style={{ paddingBottom: 64 }}>
        <div className="wrap promos">
          <div className="promo dark">
            <span className="eyebrow">{t('promos.marketplace')}</span>
            <h2>{t('promos.marketplaceTitle')}</h2>
            <p>{t('promos.marketplaceText')}</p>
            <a href="#how" className="btn btn-orange">{t('promos.marketplaceBtn')}</a>
          </div>
          <div className="promo pink">
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2 }}>{t('promos.shop')}</span>
            <h2>{t('promos.shopTitle')}</h2>
            <p>{t('promos.shopText')}</p>
            <a href="#shop" className="btn btn-dark">{t('promos.shopBtn')}</a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section how" id="how">
        <div className="wrap">
          <div className="section-head" style={{ justifyContent: 'center' }}><h2>{t('how.title')}</h2></div>
          <div className="steps">
            <div className="step"><div className="num">1</div><h3>{t('how.step1Title')}</h3><p>{t('how.step1Text')}</p></div>
            <div className="step"><div className="num">2</div><h3>{t('how.step2Title')}</h3><p>{t('how.step2Text')}</p></div>
            <div className="step"><div className="num">3</div><h3>{t('how.step3Title')}</h3><p>{t('how.step3Text')}</p></div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter">
        <div className="wrap">
          <div>
            <b className="display" style={{ fontSize: 18 }}>{t('newsletter.title')}</b>
            <div style={{ color: '#E8D9C3', fontSize: 14, marginTop: 4 }}>{t('newsletter.text')}</div>
          </div>
          <form onSubmit={handleSubscribe}>
            <input type="email" required aria-label={t('newsletter.emailLabel')} placeholder={t('newsletter.emailPlaceholder')}
                   value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" className="btn btn-orange">{subscribed ? t('newsletter.thanks') : t('newsletter.subscribe')}</button>
          </form>
        </div>
      </section>
    </>
  );
}
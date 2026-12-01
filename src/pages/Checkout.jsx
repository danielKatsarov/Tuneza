import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import { money, FREE_SHIPPING_FROM } from '../utils/money';

// Заглавията и бележките са в src/locales, под ключ checkout.delivery.<id>
const DELIVERY = [
  { id: 'address', fee: 6 },
  { id: 'office', fee: 4 },
  { id: 'store', fee: 0 },
];

export default function Checkout() {
  const { t } = useTranslation();
  const { items, subtotal } = useCart();
  const [delivery, setDelivery] = useState('address');
  const [payment, setPayment] = useState('card');

  // Демо форма: нищо не се изпраща.
  // TODO: свържи със Supabase (създаване на поръчка) и с платежен доставчик.
  const handleSubmit = (e) => {
    e.preventDefault();
  };

  if (items.length === 0) {
    return (
      <section className="wrap section simple-page">
        <span className="eyebrow eyebrow-dark">{t('checkout.eyebrow')}</span>
        <h1>{t('checkout.emptyTitle')}</h1>
        <p>{t('checkout.emptyText')}</p>
        <Link to="/shop" className="btn btn-clay">{t('common.toShop')}</Link>
      </section>
    );
  }

  const freeShipping = subtotal >= FREE_SHIPPING_FROM;
  const method = DELIVERY.find((d) => d.id === delivery);
  const shipping = freeShipping ? 0 : method.fee;
  const total = subtotal + shipping;

  return (
    <section className="wrap section shop-flow">
      <div className="page-head">
        <span className="eyebrow eyebrow-dark">{t('checkout.eyebrow')}</span>
        <h1 className="display">{t('checkout.title')}</h1>
        <p><Link to="/cart" className="back-link">{t('checkout.back')}</Link></p>
      </div>

      <div className="checkout-grid">
        <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit}>
          {/* 1. Контакти */}
          <div className="panel">
            <h2><span className="step-no">1</span>{t('checkout.contactsTitle')}</h2>
            <div className="form-row">
              <label className="field">
                <span>{t('checkout.firstName')}</span>
                <input type="text" name="firstName" autoComplete="given-name" placeholder={t('checkout.firstNamePlaceholder')} required />
              </label>
              <label className="field">
                <span>{t('checkout.lastName')}</span>
                <input type="text" name="lastName" autoComplete="family-name" placeholder={t('checkout.lastNamePlaceholder')} required />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>{t('checkout.email')}</span>
                <input type="email" name="email" autoComplete="email" placeholder={t('checkout.emailPlaceholder')} required />
              </label>
              <label className="field">
                <span>{t('checkout.phone')}</span>
                <input type="tel" name="phone" autoComplete="tel" placeholder={t('checkout.phonePlaceholder')} required />
              </label>
            </div>
          </div>

          {/* 2. Доставка */}
          <div className="panel">
            <h2><span className="step-no">2</span>{t('checkout.deliveryTitle')}</h2>
            <div className="opts" role="radiogroup" aria-label={t('checkout.deliveryLabel')}>
              {DELIVERY.map((d) => (
                <label key={d.id} className={`opt ${delivery === d.id ? 'on' : ''}`}>
                  <input
                    type="radio"
                    name="delivery"
                    value={d.id}
                    checked={delivery === d.id}
                    onChange={() => setDelivery(d.id)}
                  />
                  <span className="opt-text">
                    <b>{t(`checkout.delivery.${d.id}.title`)}</b>
                    <small>{t(`checkout.delivery.${d.id}.note`)}</small>
                  </span>
                  <span className="opt-price">
                    {freeShipping || d.fee === 0 ? t('common.free') : money(d.fee)}
                  </span>
                </label>
              ))}
            </div>

            {delivery !== 'store' && (
              <>
                <div className="form-row">
                  <label className="field">
                    <span>{t('checkout.city')}</span>
                    <input type="text" name="city" autoComplete="address-level2" placeholder={t('checkout.cityPlaceholder')} required />
                  </label>
                  <label className="field">
                    <span>{t('checkout.zip')}</span>
                    <input type="text" name="zip" autoComplete="postal-code" inputMode="numeric" placeholder={t('checkout.zipPlaceholder')} required />
                  </label>
                </div>
                <label className="field">
                  <span>{delivery === 'office' ? t('checkout.office') : t('checkout.address')}</span>
                  <input
                    type="text"
                    name="address"
                    autoComplete={delivery === 'office' ? 'off' : 'street-address'}
                    placeholder={delivery === 'office' ? t('checkout.officePlaceholder') : t('checkout.addressPlaceholder')}
                    required
                  />
                </label>
              </>
            )}

            {delivery === 'store' && (
              <p className="note">{t('checkout.storeNote')}</p>
            )}
          </div>

          {/* 3. Плащане */}
          <div className="panel">
            <h2><span className="step-no">3</span>{t('checkout.paymentTitle')}</h2>
            <div className="opts" role="radiogroup" aria-label={t('checkout.paymentTitle')}>
              <label className={`opt ${payment === 'card' ? 'on' : ''}`}>
                <input type="radio" name="payment" value="card" checked={payment === 'card'} onChange={() => setPayment('card')} />
                <span className="opt-text"><b>{t('checkout.card')}</b><small>{t('checkout.cardNote')}</small></span>
              </label>
              <label className={`opt ${payment === 'cod' ? 'on' : ''}`}>
                <input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
                <span className="opt-text"><b>{t('checkout.cod')}</b><small>{t('checkout.codNote')}</small></span>
              </label>
            </div>

            {payment === 'card' ? (
              <>
                <label className="field">
                  <span>{t('checkout.cardNumber')}</span>
                  <input type="text" name="cardNumber" autoComplete="cc-number" inputMode="numeric" maxLength={19} placeholder="0000 0000 0000 0000" required />
                </label>
                <label className="field">
                  <span>{t('checkout.cardHolder')}</span>
                  <input type="text" name="cardName" autoComplete="cc-name" placeholder={t('checkout.cardHolderPlaceholder')} required />
                </label>
                <div className="form-row">
                  <label className="field">
                    <span>{t('checkout.cardExp')}</span>
                    <input type="text" name="cardExp" autoComplete="cc-exp" inputMode="numeric" maxLength={5} placeholder={t('checkout.cardExpPlaceholder')} required />
                  </label>
                  <label className="field">
                    <span>{t('checkout.cvc')}</span>
                    <input type="text" name="cardCvc" autoComplete="cc-csc" inputMode="numeric" maxLength={4} placeholder="123" required />
                  </label>
                </div>
              </>
            ) : (
              <p className="note">{t('checkout.codInfo')}</p>
            )}
          </div>

          <label className="check">
            <input type="checkbox" name="terms" required />
            <span>{t('checkout.agree')} <a href="#">{t('checkout.terms')}</a></span>
          </label>
        </form>

        <aside className="summary">
          <h2 className="display">{t('checkout.orderTitle')}</h2>

          <ul className="mini-list">
            {items.map((item) => (
              <li key={item.id}>
                <span>{t(`products.${item.id}.name`, { defaultValue: item.name })} <span className="mini-qty">× {item.qty}</span></span>
                <span>{money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="sum-rows">
            <div><dt>{t('common.subtotal')}</dt><dd>{money(subtotal)}</dd></div>
            <div><dt>{t('common.shipping')}</dt><dd>{shipping === 0 ? t('common.free') : money(shipping)}</dd></div>
          </dl>

          <div className="sum-total">
            <span>{t('common.total')}</span>
            <strong>{money(total)}</strong>
          </div>

          <button type="submit" form="checkout-form" className="btn btn-clay">
            {t('checkout.confirm')}
          </button>
          <p className="demo-note">{t('checkout.demoNote')}</p>
        </aside>
      </div>
    </section>
  );
}
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '../components/Icon';
import { useCart } from '../context/CartContext';
import { money, FREE_SHIPPING_FROM } from '../utils/money';

const TINTS = [
  'linear-gradient(135deg, #f1dca7, #ffcb69)',
  'linear-gradient(135deg, #ffffff, #f1dca7)',
  'linear-gradient(135deg, #d9ae94, #f1dca7)',
  'linear-gradient(135deg, #ffcb69, #e8ac65)',
];

export default function Cart() {
  const { t } = useTranslation();
  const { items, count, subtotal, setQty, removeItem, MAX_QTY } = useCart();

  if (items.length === 0) {
    return (
      <section className="wrap section simple-page">
        <span className="eyebrow eyebrow-dark">{t('cart.eyebrow')}</span>
        <h1>{t('cart.emptyTitle')}</h1>
        <p>{t('cart.emptyText')}</p>
        <Link to="/shop" className="btn btn-clay">{t('common.toShop')}</Link>
      </section>
    );
  }

  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <section className="wrap section shop-flow">
      <div className="page-head">
        <span className="eyebrow eyebrow-dark">{t('cart.eyebrow')}</span>
        <h1 className="display">{t('cart.title')}</h1>
        <p>{t('cart.items', { count })}</p>
      </div>

      <div className="cart-grid">
        <div className="cart-list">
          {items.map((item) => {
            // Името и категорията се вземат от превода (по id); ако няма превод, остава текстът от количката.
            const name = t(`products.${item.id}.name`, { defaultValue: item.name });
            const meta = t(`products.${item.id}.meta`, { defaultValue: item.meta });

            return (
              <article className="cart-item" key={item.id}>
                <div className="cart-thumb" style={{ background: TINTS[item.tint % TINTS.length] }}>
                  <Icon name={item.kind} size={56} />
                </div>

                <div className="cart-info">
                  <span className="card-meta">{meta}</span>
                  <h3 className="cart-name">{name}</h3>
                  <span className="cart-unit">{t('cart.perUnit', { price: money(item.price) })}</span>
                  <button type="button" className="link-btn" onClick={() => removeItem(item.id)}>
                    {t('cart.remove')}
                  </button>
                </div>

                <div className="cart-buy">
                  <div className="qty" role="group" aria-label={t('cart.qtyOf', { name })}>
                    <button
                      type="button"
                      aria-label={t('cart.decrease')}
                      onClick={() => setQty(item.id, item.qty - 1)}
                      disabled={item.qty <= 1}
                    >
                      −
                    </button>
                    <output aria-live="polite">{item.qty}</output>
                    <button
                      type="button"
                      aria-label={t('cart.increase')}
                      onClick={() => setQty(item.id, item.qty + 1)}
                      disabled={item.qty >= MAX_QTY}
                    >
                      +
                    </button>
                  </div>
                  <strong className="cart-line">{money(item.price * item.qty)}</strong>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="summary">
          <h2 className="display">{t('cart.summary')}</h2>

          <div className="free-ship">
            <p>
              {left === 0
                ? t('cart.freeShipping')
                : t('cart.freeLeft', { amount: money(left) })}
            </p>
            <div className="bar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          </div>

          <dl className="sum-rows">
            <div><dt>{t('common.subtotal')}</dt><dd>{money(subtotal)}</dd></div>
            <div><dt>{t('common.shipping')}</dt><dd>{left === 0 ? t('common.free') : t('cart.calcAtCheckout')}</dd></div>
          </dl>

          <div className="sum-total">
            <span>{t('common.total')}</span>
            <strong>{money(subtotal)}</strong>
          </div>

          <Link to="/checkout" className="btn btn-clay">{t('cart.toCheckout')}</Link>
          <Link to="/shop" className="sum-link">{t('cart.continue')}</Link>
        </aside>
      </div>
    </section>
  );
}
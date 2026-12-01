import { useTranslation } from 'react-i18next';
import Icon from './Icon';

export default function ProductCard({ product, isUsed, liked, onLike, onAdd }) {
  const { t } = useTranslation();
  const tints = [
    'linear-gradient(135deg, #f1dca7, #ffcb69)',
    'linear-gradient(135deg, #ffffff, #f1dca7)',
    'linear-gradient(135deg, #d9ae94, #f1dca7)',
    'linear-gradient(135deg, #ffcb69, #e8ac65)',
  ];
  return (
    <article className="card">
      <div className="card-img" style={{ background: tints[product.tint] }}>
        <span className={`badge ${isUsed ? 'used' : ''}`}>{t(`products.${product.id}.badge`)}</span>
        <button
          className={`heart ${liked ? 'on' : ''}`}
          aria-label={liked ? t('card.removeFavorite') : t('card.addFavorite')}
          aria-pressed={liked}
          onClick={onLike}
        >
          {liked ? '♥' : '♡'}
        </button>
        <Icon name={product.kind} size={96} />
      </div>
      <div className="card-body">
        <span className="card-meta">{t(`products.${product.id}.meta`)}</span>
        <h3 className="card-name">{t(`products.${product.id}.name`)}</h3>
        <div className="card-foot">
          <span className="price">{product.price}</span>
          <button className={`btn ${isUsed ? 'btn-dark' : 'btn-clay'}`} onClick={onAdd}>
            {isUsed ? t('card.contactSeller') : t('card.addToCart')}
          </button>
        </div>
      </div>
    </article>
  );
}
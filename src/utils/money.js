import i18n from '../i18n';

// Форматиране на цени според езика: bg -> "350,00 €", en -> "€350.00"
export const money = (n) =>
  n.toLocaleString(i18n.language === 'en' ? 'en-GB' : 'bg-BG', { style: 'currency', currency: 'EUR' });

// Безплатна доставка над тази сума (както в хедъра: "над 150€")
export const FREE_SHIPPING_FROM = 150;
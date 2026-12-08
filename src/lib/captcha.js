// CAPTCHA е включена само ако в .env има ключ: VITE_TURNSTILE_SITE_KEY
export const CAPTCHA_ENABLED = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);
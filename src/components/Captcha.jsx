import { forwardRef } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import { CAPTCHA_ENABLED } from '../lib/captcha';

// Cloudflare Turnstile (безплатен CAPTCHA). Ключът е в .env: VITE_TURNSTILE_SITE_KEY
// Ако ключът липсва (докато CAPTCHA още не е включена в Supabase), компонентът не се показва.

const Captcha = forwardRef(function Captcha({ onToken }, ref) {
  if (!CAPTCHA_ENABLED) return null;

  return (
    <div className="captcha">
      <Turnstile
        ref={ref}
        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
        onSuccess={onToken}
        onExpire={() => onToken('')}
        onError={() => onToken('')}
        options={{ theme: 'light' }}
      />
    </div>
  );
});

export default Captcha;
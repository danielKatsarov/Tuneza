// Превръща грешка от Supabase в ключ за превод.
// Съобщенията са общи нарочно: не казват дали даден имейл съществува.
export function authErrorKey(error) {
  switch (error?.code) {
    case 'invalid_credentials':
      return 'auth.errors.invalidCredentials';
    case 'email_not_confirmed':
      return 'auth.errors.emailNotConfirmed';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
    case 'over_sms_send_rate_limit':
      return 'auth.errors.rateLimit';
    case 'weak_password':
      return 'auth.errors.weakPassword';
    case 'same_password':
      return 'auth.errors.samePassword';
    case 'captcha_failed':
      return 'auth.errors.captcha';
    case 'otp_expired':
    case 'bad_jwt':
    case 'session_not_found':
      return 'auth.errors.linkExpired';
    default:
      return 'auth.errors.generic';
  }
}
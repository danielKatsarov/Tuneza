// Правила за парола: поне 8 символа, малка и главна латинска буква, цифра.
// Трябва да съвпадат с Supabase -> Authentication -> Sign In / Providers -> Email -> Password requirements.
export const PASSWORD_MIN = 8;

export const isStrongPassword = (pw) =>
  pw.length >= PASSWORD_MIN && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw);
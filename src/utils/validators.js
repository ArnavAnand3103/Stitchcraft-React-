export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const isPhone = (v) => /^\+?[0-9][0-9\s-]{6,17}$/.test(v);
export const isStrongPassword = (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);

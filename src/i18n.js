// Content fields are either plain strings or { en, ko } objects.
export function tr(value, lang) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[lang] ?? value.en;
  }
  return value;
}

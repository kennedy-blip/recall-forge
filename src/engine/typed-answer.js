export function normalizeAnswer(value, ignoreDiacritics = false) {
  let normalized = String(value).normalize('NFC').trim().replace(/[\\s\\u00a0]+/gu, ' ').toLowerCase()
  if (ignoreDiacritics) normalized = normalized.normalize('NFD').replace(/[\\u0300-\\u036f]/gu, '').normalize('NFC')
  return normalized
}

export function compareAnswer(typed, expected, ignoreDiacritics = false) {
  const normalizedTyped = normalizeAnswer(typed, ignoreDiacritics)
  const normalizedExpected = normalizeAnswer(expected, ignoreDiacritics)
  return { match: normalizedTyped.length > 0 && normalizedTyped === normalizedExpected, normalizedTyped, normalizedExpected }
}

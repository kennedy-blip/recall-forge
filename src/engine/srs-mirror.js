export const EASE_MIN = 1300
export const EASE_MAX = 3500
export const EASE_START = 2500
export const INTERVAL_MAX = 36500

export function roundDiv(a, b) {
  if (!Number.isSafeInteger(a) || a < 0 || !Number.isSafeInteger(b) || b <= 0) {
    throw new RangeError('SRS_INPUT_INVALID')
  }
  return Math.floor((2 * a + b) / (2 * b))
}

export function schedule(card, grade, today) {
  const { ease, interval, reps, lapses } = card
  if (!Number.isInteger(grade) || grade < 0 || grade > 3 ||
      !Number.isInteger(ease) || ease < EASE_MIN || ease > EASE_MAX ||
      !Number.isInteger(interval) || interval < 0 || interval > INTERVAL_MAX ||
      !Number.isSafeInteger(reps) || reps < 0 ||
      !Number.isSafeInteger(lapses) || lapses < 0 ||
      !Number.isSafeInteger(today) || today < 0) {
    const error = new Error('SRS_INPUT_INVALID')
    error.code = 'SRS_INPUT_INVALID'
    throw error
  }
  const next = { ease, interval, reps, lapses, due: today }
  if (grade === 0) {
    next.ease = Math.max(EASE_MIN, ease - 200)
    next.interval = 0
    next.reps = 0
    next.lapses += 1
  } else if (grade === 1) {
    next.ease = Math.max(EASE_MIN, ease - 150)
    next.interval = reps === 0 ? 1 : Math.min(INTERVAL_MAX, Math.max(interval + 1, roundDiv(interval * 1200, 1000)))
    next.reps += 1
    next.due = today + next.interval
  } else if (grade === 2) {
    next.interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.min(INTERVAL_MAX, Math.max(interval + 1, roundDiv(interval * ease, 1000)))
    next.reps += 1
    next.due = today + next.interval
  } else {
    next.ease = Math.min(EASE_MAX, ease + 150)
    next.interval = reps === 0 ? 4 : reps === 1 ? 10 : Math.min(INTERVAL_MAX, Math.max(interval + 1, roundDiv(interval * next.ease * 13, 10000)))
    next.reps += 1
    next.due = today + next.interval
  }
  return next
}

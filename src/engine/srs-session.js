export function buildSession({ cards, today, newLimit, reviewLimit }) {
  const reviews = cards
    .filter(card => card.status === 'active' && card.due <= today)
    .sort((a, b) => a.due - b.due || a.ord - b.ord)
    .slice(0, reviewLimit)
  const fresh = cards
    .filter(card => card.status === 'new')
    .sort((a, b) => a.ord - b.ord)
    .slice(0, newLimit)
  return [...reviews, ...fresh].map(card => card.id)
}

export function requeueAgain(queue, currentIndex, cardId) {
  const next = queue.filter((id, index) => !(index === currentIndex && id === cardId))
  next.splice(Math.min(currentIndex + 4, next.length), 0, cardId)
  return next
}

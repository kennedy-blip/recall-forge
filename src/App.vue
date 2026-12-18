<script setup>
import { computed, onMounted, ref } from 'vue'
import { schedule, EASE_START } from './engine/srs-mirror.js'

const DB_NAME = 'recall-forge'
const DB_VERSION = 1
const decks = ref([])
const cards = ref([])
const activeDeck = ref(null)
const front = ref('')
const back = ref('')
const deckName = ref('')
const answer = ref('')
const revealed = ref(false)
const studying = ref(false)
const message = ref('Your cards stay on this device.')
const dbReady = ref(false)
let db

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
    tx.onerror = () => reject(tx.error)
  })
}
async function openDatabase() {
  db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      const directory = database.createObjectStore('directory', { keyPath: 'id' })
      directory.createIndex('byKind', 'kind')
      directory.createIndex('byName', 'name')
      const cardStore = database.createObjectStore('cards', { keyPath: 'id' })
      cardStore.createIndex('byDeckDue', ['deckId', 'due'])
      cardStore.createIndex('byStatus', 'status')
      const reviews = database.createObjectStore('reviews', { keyPath: 'id' })
      reviews.createIndex('byCard', ['cardId', 'reviewedAtMs'])
      reviews.createIndex('byDay', 'dayIndex')
      const revisions = database.createObjectStore('revisions', { keyPath: 'id' })
      revisions.createIndex('bySeq', 'seq')
      const vault = database.createObjectStore('vaultState', { keyPath: 'key' })
      vault.createIndex('byKind', 'kind')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  dbReady.value = true
  await refresh()
}
async function refresh() {
  const tx = db.transaction(['directory', 'cards'], 'readonly')
  const [directoryRows, cardRows] = await Promise.all([
    requestResult(tx.objectStore('directory').getAll()),
    requestResult(tx.objectStore('cards').getAll()),
  ])
  decks.value = directoryRows.filter(row => row.kind === 'deck').sort((a,b) => a.name.localeCompare(b.name))
  cards.value = cardRows
  if (!activeDeck.value && decks.value.length) activeDeck.value = decks.value[0].id
}
const deckCards = computed(() => cards.value.filter(card => card.deckId === activeDeck.value && card.status !== 'suspended'))
const dueCards = computed(() => deckCards.value.filter(card => card.status === 'new' || card.due <= today()))
const currentCard = computed(() => dueCards.value[0] || null)
function today() {
  const now = new Date()
  return Math.floor((now.getTime() / 1000 - now.getTimezoneOffset() * 60) / 86400)
}
function id() { return crypto.randomUUID() }
async function createDeck() {
  const name = deckName.value.trim()
  if (!name || name.length > 120) return
  const record = { id: id(), kind: 'deck', name, rev: 1, updatedAtMs: Date.now() }
  const tx = db.transaction(['directory'], 'readwrite')
  tx.objectStore('directory').add(record)
  await transactionDone(tx)
  deckName.value = ''
  await refresh()
  activeDeck.value = record.id
  message.value = 'Deck created.'
}
async function addCard() {
  if (!activeDeck.value || !front.value.trim() || !back.value.trim() || front.value.length > 2000 || back.value.length > 4000) return
  const record = { id: id(), kind: 'card', deckId: activeDeck.value, front: front.value, back: back.value, tags: [], status: 'new', ord: cards.value.length, ease: EASE_START, interval: 0, reps: 0, lapses: 0, due: today(), createdDay: today(), rev: 1, updatedAtMs: Date.now() }
  const tx = db.transaction(['cards'], 'readwrite')
  tx.objectStore('cards').add(record)
  await transactionDone(tx)
  front.value = ''
  back.value = ''
  await refresh()
  message.value = 'Card saved offline.'
}
async function grade(value) {
  if (!currentCard.value) return
  const card = currentCard.value
  const next = schedule(card, value, today())
  const after = { ...card, ...next, status: 'active', rev: card.rev + 1, updatedAtMs: Date.now() }
  const review = { id: id(), kind: 'review', cardId: card.id, grade: value, dayIndex: today(), reviewedAtMs: Date.now(), durationMs: 0, before: { ease: card.ease, interval: card.interval, reps: card.reps, lapses: card.lapses, due: card.due, status: card.status }, after: { ease: after.ease, interval: after.interval, reps: after.reps, lapses: after.lapses, due: after.due, status: after.status }, rev: 1, updatedAtMs: Date.now() }
  const tx = db.transaction(['cards', 'reviews', 'revisions'], 'readwrite')
  tx.objectStore('cards').put(after)
  tx.objectStore('reviews').add(review)
  tx.objectStore('revisions').add({ id: id(), kind: 'op', resource: 'cards', entityId: card.id, action: 'upsert', seq: Date.now(), payload: after, createdAtMs: Date.now() })
  await transactionDone(tx)
  revealed.value = false
  answer.value = ''
  await refresh()
  message.value = ['Again', 'Hard', 'Good', 'Easy'][value] + ' saved.'
}
onMounted(async () => {
  try { await openDatabase() } catch (error) { message.value = 'Local database unavailable: ' + error.message }
})
</script>

<template>
  <main class="shell">
    <header class="topbar">
      <a class="brand" href="#/study"><span class="brand-mark">R</span><span>RECALL<span class="accent">FORGE</span></span></a>
      <span class="offline"><i></i> LOCAL VAULT</span>
    </header>
    <section class="workspace">
      <aside class="rail">
        <p class="eyebrow">WORKSPACE</p>
        <button class="nav active">◈ <span>Study</span></button>
        <button class="nav" @click="studying = false">▤ <span>Deck studio</span></button>
        <div class="rail-note"><span class="tiny-dot"></span> Offline-first<br><small>No account required</small></div>
      </aside>
      <section class="main">
        <div class="heading">
          <div><p class="eyebrow">YOUR MEMORY WORKSPACE</p><h1>{{ studying ? 'Study session' : 'Build your recall' }}</h1><p class="sub">Small reviews. Stronger recall. Your data stays yours.</p></div>
          <span class="status-pill">● READY</span>
        </div>
        <div v-if="!decks.length" class="welcome panel">
          <div class="welcome-icon">✳</div><p class="eyebrow">START WITH ONE IDEA</p><h2>Create your first deck</h2><p class="muted">Organize knowledge into focused decks, then turn each idea into a flashcard.</p>
          <form class="create-row" @submit.prevent="createDeck"><input v-model="deckName" maxlength="120" placeholder="e.g. Biology · Cell structure" aria-label="Deck name" required><button class="primary">Create deck <span>↗</span></button></form>
        </div>
        <template v-else>
          <div class="deckbar"><label>ACTIVE DECK</label><select v-model="activeDeck"><option v-for="deck in decks" :key="deck.id" :value="deck.id">{{ deck.name }}</option></select><span class="count">{{ deckCards.length }} cards</span></div>
          <div class="study-grid">
            <section class="panel study-panel">
              <div class="panel-head"><span class="eyebrow">DAILY PRACTICE</span><span class="counter">{{ dueCards.length }} DUE</span></div>
              <template v-if="currentCard">
                <div class="flashcard"><span class="eyebrow">PROMPT</span><h2>{{ currentCard.front }}</h2><div v-if="revealed" class="answer"><span class="eyebrow">ANSWER</span><p>{{ currentCard.back }}</p></div><textarea v-if="!revealed" v-model="answer" placeholder="Think it through… (optional typed recall)" rows="2"></textarea><button class="reveal" v-if="!revealed" @click="revealed = true">Reveal answer <span>↓</span></button><div v-else class="grades"><button v-for="(grade, index) in ['Again','Hard','Good','Easy']" :key="grade" :class="'grade g'+index" @click="grade(index)">{{ grade }}</button></div></div>
              </template>
              <div v-else class="empty"><div>✓</div><h2>All caught up</h2><p>No cards are due in this deck right now.</p></div>
            </section>
            <section class="panel editor">
              <div class="panel-head"><span class="eyebrow">CARD STUDIO</span><span class="counter">NEW CARD</span></div>
              <label>FRONT</label><textarea v-model="front" maxlength="2000" rows="4" placeholder="What do you want to remember?"></textarea>
              <label>BACK</label><textarea v-model="back" maxlength="4000" rows="4" placeholder="Write the answer or explanation…"></textarea>
              <button class="primary full" @click="addCard">Save flashcard <span>↗</span></button>
              <p class="hint">Saved directly to this device's IndexedDB vault.</p>
            </section>
          </div>
        </template>
        <p class="notice">{{ message }}</p>
      </section>
    </section>
    <footer><span>RECALL FORGE <b>·</b> SPACED REPETITION</span><span>YOUR KNOWLEDGE. YOUR DEVICE.</span></footer>
  </main>
</template>

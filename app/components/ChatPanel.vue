<script setup lang="ts">
import { nextTick, ref } from 'vue'
import IconMessageCircle from '~/components/IconMessageCircle.vue'
import ChatMessage from '~/components/ChatMessage.vue'
import { promptLengthLimit } from '~/shared/constants'
import IconMic from '~/components/IconMic.vue'

type ChatRole = 'user' | 'assistant'

interface ChatMessageModel {
  id: number
  role: ChatRole
  content: string
}

const messageInput = ref('')
const isLoading = ref(false)
const messages = ref<ChatMessageModel[]>([
  {
    id: Date.now(),
    role: 'assistant',
    content: 'Hi there! What would you like to know?'
  }
])
const suggestions = [
  'Explain how AI chatbots work',
  'Summarize the latest tech news',
  'Give me productivity tips'
]

function onSelectSuggestion(suggestion: string) {
  messageInput.value = suggestion
}

async function scrollToBottom() {
  await nextTick()
  window.scrollTo(0, document.body.scrollHeight)
}

async function sendMessage() {
  const trimmed = messageInput.value.trim()
  if (!trimmed || isLoading.value) return

  const userMessage: ChatMessageModel = {
    id: Date.now(),
    role: 'user',
    content: trimmed
  }

  messages.value.push(userMessage)
  messageInput.value = ''
  isLoading.value = true
  await scrollToBottom()

  try {
    const response = await $fetch('/api/chat', {
      method: 'POST',
      body: {
        messages: messages.value.map(({ role, content }) => ({ role, content }))
      }
    })

    messages.value.push({
      id: Date.now() + 1,
      role: 'assistant',
      content: response as string
    })

    await scrollToBottom()
  } catch (error: any) {
    console.error('Chat request failed', error)
    messages.value.push({
      id: Date.now() + 2,
      role: 'assistant',
      content: error.message.split(':')[2] || 'Sorry, something went wrong. Please try again later.'
    })
    await scrollToBottom()
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
    <section class="chat-shell">
      <header class="hero">
        <div class="hero-icon" aria-hidden="true">
          <IconMessageCircle class="hero-icon__svg" />
        </div>
        <h2 class="hero-subtitle">Hi there!</h2>
        <h1 class="hero-title">What would you like to know?</h1>
        <p class="subtitle">Use one of the most common prompts below or ask your own question</p>
      </header>

      <div class="suggestions" aria-label="Prompt suggestions">
        <button
          v-for="suggestion in suggestions"
          :key="suggestion"
          type="button"
          class="suggestion"
          @click="onSelectSuggestion(suggestion)"
        >
          {{ suggestion }}
        </button>
      </div>
      <div class="messages">
        <ChatMessage
          v-for="message in messages"
          :key="message.id"
          :role="message.role"
          :content="message.content"
        />
        <ChatMessage v-if="isLoading" role="assistant" :isTyping="true" />
      </div>

      <div class="composer">
        <transition name="fade">
          <div v-if="isLoading" class="loading-line" role="status" aria-live="polite" />
        </transition>
        <form class="composer-form" @submit.prevent="sendMessage">
          <button type="button" class="voice composer-button" title="Voice input" :disabled="isLoading">
            <IconMic />
          </button>
          <input
            v-model="messageInput"
            class="composer-input"
            type="text"
            placeholder="Ask whatever you want"
            :disabled="isLoading"
            :maxlength="promptLengthLimit - 50"
            aria-label="Message"
          />
          <button type="submit" class="send composer-button" :disabled="isLoading || !messageInput.trim()">
            <IconArrowRight />
          </button>
        </form>
      </div>
    </section>
</template>

<style scoped>
.chat-shell {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.06);
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hero {
  text-align: left;
}

.hero-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.1);
  display: grid;
  place-items: center;
  margin-bottom: 16px;
}

.hero-icon__svg {
  width: 28px;
  height: 28px;
}

.hero-title {
  margin: 0;
  font-size: clamp(38px, 4vw, 56px);
  font-weight: 600;
}

.hero-subtitle {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 500;
}

.subtitle {
  margin: 12px 0 8px;
  font-size: 16px;
  color: var(--color-on-surface);
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 40px;
}

.suggestion {
  border: none;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  font-size: 15px;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
}

.suggestion:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-right: 8px;
  margin-bottom: 8px;
}

.composer {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loading-line {
  width: 100%;
  height: 3px;
  border-radius: var(--radius-pill);
  background: var(--color-loading-track);
  overflow: hidden;
  position: relative;
}

.loading-line::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0),
    var(--color-primary-lighten),
    var(--color-primary-darken),
    rgba(0, 0, 0, 0)
  );
  animation: loading-sheen 0.9s linear infinite;
}

@keyframes loading-sheen {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.composer-form {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--color-surface-variant);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-pill);
  padding: 6px 6px 6px 14px;
}

.composer-input {
  flex: 1;
  background: transparent;
  border: none;
  color: inherit;
  font-size: 16px;
  outline: none;
}

.send {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.composer-button {
  border: none;
  background: transparent;
  color: var(--color-on-surface);
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.composer-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.voice:hover {
  background: var(--color-surface);
}

.send:hover {
  background: rgba(255, 255, 255, 0.08);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .chat-shell {
    padding: 32px;
    border-radius: var(--radius-md);
  }

  .chat-card {
    padding: 24px;
  }
}

@media (max-width: 520px) {
  .chat-shell {
    padding: 24px;
  }

  .composer-form {
    flex-direction: column;
    align-items: stretch;
    border-radius: var(--radius-md);
    gap: 8px;
  }

  .composer-input {
    width: 100%;
  }

  .composer-button {
    width: 100%;
    border-radius: 16px;
    height: 48px;
  }

  .messages {
    max-height: none;
  }
}
</style>

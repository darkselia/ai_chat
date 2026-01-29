<script setup lang="ts">
type ChatRole = 'user' | 'assistant'

const props = withDefaults(
  defineProps<{
    role: ChatRole
    content?: string
    isTyping?: boolean
  }>(),
  {
    content: '',
    isTyping: false
  }
)

</script>

<template>
  <article
    class="chat-message"
    :class="[`chat-message--${props.role}`, { 'chat-message--typing': props.isTyping }]"
    :aria-live="props.isTyping ? 'polite' : undefined"
  >
    <template v-if="props.isTyping">
      <span class="chat-message__dot" />
      <span class="chat-message__dot" />
      <span class="chat-message__dot" />
    </template>
    <p v-else class="chat-message__text">{{ props.content }}</p>
  </article>
</template>

<style scoped>
.chat-message {
  padding: 1rem 1.25rem;
  border-radius: 20px;
  font-size: 1rem;
  line-height: 1.5;
  width: fit-content;
  max-width: 70%;
  box-shadow: var(--shadow-message);
}

.chat-message__text {
  margin: 0;
}

.chat-message--assistant {
  background: rgba(255, 255, 255, 0.1);
  border-bottom-left-radius: 4px;
}

.chat-message--user {
  background: var(--color-primary);
  margin-left: auto;
  border-bottom-right-radius: 4px;
}

.chat-message--typing {
  display: inline-flex;
  gap: 0.25rem;
}

.chat-message__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.7);
  animation: chat-message-bounce 0.9s infinite ease-in-out;
}

.chat-message__dot:nth-child(2) {
  animation-delay: 0.15s;
}

.chat-message__dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes chat-message-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .chat-message {
    max-width: 100%;
  }
}
</style>

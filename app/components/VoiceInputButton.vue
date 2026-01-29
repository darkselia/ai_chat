<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import IconMic from '~/components/icons/IconMic.vue'
import IconSquare from '~/components/icons/IconSquare.vue'

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: any) => void) | null
  onerror: ((event: any) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    iconColor?: string
  }>(),
  {
    disabled: false
  }
)

const emit = defineEmits<{
  (event: 'result', value: string): void
  (event: 'error', value: string): void
}>()

const isRecording = ref(false)
const isSupported = ref(false)
const recognition = ref<SpeechRecognitionLike | null>(null)

const isDisabled = computed(() => props.disabled || !isSupported.value)
const micIconStyle = computed(() => (props.iconColor ? { color: props.iconColor } : undefined))
const tooltip = computed(() =>
  isSupported.value ? 'Voice input' : 'В вашем браузере такая функция недоступна'
)

function getLocale(): string {
  if (typeof navigator === 'undefined') return 'en-US'
  return navigator.languages?.[0] || navigator.language || 'en-US'
}

function createRecognition(): void {
  if (typeof window === 'undefined') return

  const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!Ctor) {
    isSupported.value = false
    return
  }

  const instance: SpeechRecognitionLike = new Ctor()
  instance.lang = getLocale()
  instance.continuous = false
  instance.interimResults = false
  instance.maxAlternatives = 1

  instance.onresult = (event) => {
    const transcript = Array.from(event.results || [])
      .map((result: any) => result[0]?.transcript ?? '')
      .join(' ')
      .trim()

    if (transcript) emit('result', transcript)
  }

  instance.onerror = (event) => {
    emit('error', event.error ?? 'unknown')
  }

  instance.onend = () => {
    isRecording.value = false
  }

  recognition.value = instance
  isSupported.value = true
}

function startRecognition(): void {
  if (!recognition.value) return

  try {
    recognition.value.lang = getLocale()
    isRecording.value = true
    recognition.value.start()
  } catch {
    isRecording.value = false
  }
}

function stopRecognition(): void {
  recognition.value?.stop()
}

function toggleRecording(): void {
  if (isDisabled.value) return

  if (isRecording.value) {
    stopRecognition()
    return
  }

  startRecognition()
}

onMounted(() => {
  createRecognition()
})

onBeforeUnmount(() => {
  stopRecognition()
  recognition.value = null
})
</script>

<template>
  <button
    type="button"
    class="voice-input"
    :class="{ 'voice-input--recording': isRecording }"
    :disabled="isDisabled"
    :title="tooltip"
    :aria-label="tooltip"
    :aria-pressed="isRecording"
    @click="toggleRecording"
  >
    <IconSquare v-if="isRecording" :style="{ color: 'red' }" />
    <IconMic v-else :style="micIconStyle" />
  </button>
</template>

<style scoped>
.voice-input {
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

.voice-input:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.voice-input:hover {
  background: var(--color-surface);
}

.voice-input--recording {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
</style>

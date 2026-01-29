<script setup lang="ts">
import ChatPanel from '~/components/ChatPanel.vue'
</script>

<template>
  <div class="page">
    <div class="chat-container">
      <ChatPanel />
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 32px 16px 48px;
  background: radial-gradient(circle at top, var(--color-background-lighten), var(--color-background-darken) 80%);
  min-height: 100vh;
  box-sizing: border-box;
}

.chat-container{
  max-width: 1000px;
  margin: 0 auto;
}
</style>

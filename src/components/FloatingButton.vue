<template>
  <q-btn unelevated round class="floating-btn" @click="$router.push('/book')">
    <q-icon name="calendar_month" size="1.5rem" />
    <q-tooltip anchor="center left" self="center right" :offset="[12, 0]"> Agendar Cita </q-tooltip>
  </q-btn>
</template>

<style scoped>
.floating-btn {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
  width: 3.75rem;
  height: 3.75rem;
  background: var(--accent);
  color: var(--primary);
  box-shadow: 0 4px 24px rgba(201, 162, 39, 0.4);
  transition: all 0.3s ease;
  animation: pulse 2s infinite;
}

.floating-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 32px rgba(201, 162, 39, 0.6);
  animation: none;
}

@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 4px 24px rgba(201, 162, 39, 0.4);
  }
  50% {
    box-shadow: 0 4px 24px rgba(201, 162, 39, 0.7);
  }
}

@media (max-width: 600px) {
  .floating-btn {
    bottom: 1.25rem;
    right: 1.25rem;
    width: 3.25rem;
    height: 3.25rem;
  }
}
</style>

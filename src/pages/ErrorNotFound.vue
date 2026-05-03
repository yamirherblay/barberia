<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-code">404</div>
      <p class="error-message">Página no encontrada</p>
      <q-btn unelevated label="Volver al Inicio" color="accent" text-color="primary" to="/" />
    </div>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
}

.error-content {
  text-align: center;
}

.error-code {
  font-family: var(--font-serif);
  font-size: 10rem;
  color: var(--accent);
  line-height: 1;
}

.error-message {
  color: var(--secondary);
  font-size: 1.25rem;
  margin-bottom: 2rem;
  font-weight: 300;
}
</style>

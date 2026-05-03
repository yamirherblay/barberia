<template>
  <q-page class="login-page">
    <div class="login-container">
      <img :src="logoUrl" alt="Alfredito" class="login-logo" />

      <h1 class="login-title">Acceso Barbero</h1>

      <q-form @submit="onSubmit" class="login-form">
        <q-input
          v-model="email"
          outlined
          dark
          label="Email"
          type="email"
          class="login-input"
          dense
          autocomplete="email"
        />

        <q-input
          v-model="password"
          outlined
          dark
          label="Contraseña"
          :type="showPassword ? 'text' : 'password'"
          class="login-input"
          dense
          autocomplete="current-password"
        >
          <template #append>
            <q-icon
              :name="showPassword ? 'visibility_off' : 'visibility'"
              class="cursor-pointer"
              @click="showPassword = !showPassword"
            />
          </template>
        </q-input>

        <q-btn
          type="submit"
          unelevated
          :disable="!canSubmit || loading"
          :loading="loading"
          label="Entrar"
          color="accent"
          text-color="primary"
          class="submit-btn"
        />

        <div v-if="errorMsg" class="error-msg">{{ errorMsg }}</div>
      </q-form>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAuthStore } from '../../stores/auth';
import logoUrl from 'src/assets/logoAlfredito.png';

const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const errorMsg = ref('');

const canSubmit = computed(() => {
  return email.value.trim().length > 0 && password.value.length > 0;
});

async function onSubmit(): Promise<void> {
  if (!canSubmit.value) return;

  loading.value = true;
  errorMsg.value = '';

  const result = await authStore.login(email.value, password.value);

  loading.value = false;

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Bienvenido',
      position: 'top',
      timeout: 1500,
      color: 'accent',
      textColor: 'primary',
    });
    await router.push('/admin/dashboard');
  } else {
    errorMsg.value = result.error ?? 'Error al iniciar sesión';
  }
}
</script>

<style scoped>
.login-page {
  background: var(--primary);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  width: 100%;
  max-width: 340px;
  padding: 1.5rem 1.25rem;
  text-align: center;
}

.login-logo {
  width: 120px;
  height: auto;
  filter: drop-shadow(0 2px 8px rgba(201, 162, 39, 0.25));
  margin-bottom: 1rem;
}

.login-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--accent);
  letter-spacing: 0.05em;
  margin-bottom: 1.25rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.login-input :deep(.q-field__control) {
  border-color: var(--secondary) !important;
  min-height: 38px;
}

.login-input :deep(.q-field__native) {
  color: var(--white);
  padding-top: 4px;
  padding-bottom: 4px;
}

.submit-btn {
  margin-top: 0.25rem;
  padding: 0.65rem;
  border-radius: 2px;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  transition: all 0.3s ease;
}

.submit-btn:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(201, 162, 39, 0.4);
}

.submit-btn:disabled {
  opacity: 0.4;
}

.error-msg {
  color: #ff6b6b;
  font-size: 0.8rem;
  text-align: center;
  margin-top: 0.5rem;
}
</style>

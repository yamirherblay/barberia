<template>
  <q-page class="ticket-page">
    <div class="ticket-container">
      <div v-if="appointment" class="ticket-card">
        <q-icon name="check_circle" size="3rem" class="ticket-check" />
        <h1 class="ticket-title">Cita Reservada</h1>
        <div class="gold-divider"></div>

        <div class="ticket-details">
          <div class="ticket-row">
            <span class="ticket-label">Cliente</span>
            <span class="ticket-value">{{ appointment.client_name }}</span>
          </div>
          <div class="ticket-row">
            <span class="ticket-label">Servicio</span>
            <span class="ticket-value gold-text">{{ appointment.notes || 'Sin especificar' }}</span>
          </div>
          <div class="ticket-row">
            <span class="ticket-label">Fecha y Hora</span>
            <span class="ticket-value">{{ formatDate(appointment.scheduled_at) }}</span>
          </div>
          <div class="ticket-row">
            <span class="ticket-label">Estado</span>
            <span class="ticket-value">
              <span class="status-badge">{{ statusLabel(appointment.status) }}</span>
            </span>
          </div>
        </div>

        <div class="ticket-actions">
          <q-btn
            unelevated
            label="WhatsApp"
            color="positive"
            text-color="white"
            icon="whatsapp"
            class="ticket-btn"
            @click="openWhatsApp"
          />
          <q-btn
            unelevated
            label="Volver al Inicio"
            color="accent"
            text-color="primary"
            class="ticket-btn"
            @click="$router.push('/')"
          />
        </div>
      </div>

      <div v-else-if="loading" class="ticket-loading">
        <q-spinner size="3rem" color="accent" />
        <p>Cargando tu cita...</p>
      </div>

      <div v-else class="ticket-error">
        <q-icon name="error_outline" size="3rem" class="error-icon" />
        <h2>Cita no encontrada</h2>
        <p>El enlace puede estar expirado o ser inválido.</p>
        <q-btn
          unelevated
          label="Volver al Inicio"
          color="accent"
          text-color="primary"
          class="ticket-btn"
          @click="$router.push('/')"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAppointments } from '../composables/useAppointments';
import type { Appointment } from '../types/database.types';

const route = useRoute();
const { fetchAppointmentByToken, loading, formatDate } = useAppointments();

const appointment = ref<Appointment | null>(null);
const token = route.params.token as string;

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
};

function statusLabel(status: string): string {
  return statusLabels[status] || status;
}

function openWhatsApp() {
  const number = import.meta.env.VITE_WHATSAPP_NUMBER as string;
  const msg = encodeURIComponent(
    `Hola, tengo una cita reservada. Mi nombre es ${appointment.value?.client_name}.`,
  );
  window.open(`https://wa.me/${number}?text=${msg}`, '_blank');
}

onMounted(async () => {
  if (token) {
    appointment.value = await fetchAppointmentByToken(token);
  }
});
</script>

<style scoped>
.ticket-page {
  background: var(--primary);
  min-height: 100vh;
}

.ticket-container {
  max-width: 480px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.ticket-card {
  background: var(--dark-gray);
  border: 1px solid var(--secondary);
  border-radius: 4px;
  padding: 2.5rem 2rem;
  text-align: center;
}

.ticket-check {
  color: var(--accent);
  margin-bottom: 1rem;
}

.ticket-title {
  font-family: var(--font-serif);
  font-size: 1.75rem;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.ticket-details {
  margin: 1.5rem 0 2rem;
  text-align: left;
}

.ticket-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(192, 192, 192, 0.15);
}

.ticket-row:last-child {
  border-bottom: none;
}

.ticket-label {
  color: var(--secondary);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.ticket-value {
  color: var(--white);
  font-weight: 500;
}

.status-badge {
  display: inline-block;
  padding: 0.2rem 0.75rem;
  border-radius: 2px;
  font-size: 0.8rem;
  background: rgba(201, 162, 39, 0.15);
  color: var(--accent);
  border: 1px solid var(--accent);
}

.ticket-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.ticket-btn {
  padding: 0.75rem;
  border-radius: 2px;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.ticket-loading,
.ticket-error {
  text-align: center;
  padding: 3rem 0;
}

.ticket-loading p,
.ticket-error p {
  color: var(--secondary);
  margin-top: 1rem;
}

.ticket-error h2 {
  font-family: var(--font-serif);
  margin-top: 1rem;
  margin-bottom: 0.5rem;
}

.error-icon {
  color: var(--negative);
  opacity: 0.7;
}
</style>

<template>
  <q-page class="dashboard-page">
    <div class="dashboard-container">
      <div class="dashboard-date">
        <span class="gold-divider inline"></span>
        <h2>{{ todayLabel }}</h2>
      </div>

      <div v-if="loading" class="dashboard-loading">
        <q-spinner size="2rem" color="accent" />
        <p>Cargando citas...</p>
      </div>

      <div v-else-if="appointments.length === 0" class="dashboard-empty">
        <q-icon name="event_busy" size="3rem" />
        <p>No hay citas para hoy</p>
      </div>

      <div v-else class="appointments-list">
        <div
          v-for="appt in appointments"
          :key="appt.id"
          class="appointment-card"
          :class="{ 'status-cancelled': appt.status === 'cancelled' }"
        >
          <div class="appt-time">{{ formatTime(appt.scheduled_at) }}</div>
          <div class="appt-info">
            <div class="appt-name">{{ appt.client_name }}</div>
            <div class="appt-service">{{ appt.notes || 'Sin servicio' }}</div>
            <div class="appt-phone">{{ appt.client_phone }}</div>
          </div>
          <div class="appt-status">
            <span class="status-badge" :class="`status-${appt.status}`">
              {{ statusLabel(appt.status) }}
            </span>
          </div>
          <div class="appt-actions">
            <q-btn
              v-if="appt.status === 'pending'"
              unelevated
              label="Confirmar"
              color="accent"
              text-color="primary"
              size="sm"
              @click="confirmAppointment(appt)"
            />
            <q-btn
              v-if="appt.status === 'pending' || appt.status === 'confirmed'"
              unelevated
              label="Completar"
              color="positive"
              text-color="white"
              size="sm"
              @click="completeAppointment(appt)"
            />
            <q-btn
              v-if="appt.status === 'pending' || appt.status === 'confirmed'"
              unelevated
              label="Cancelar"
              color="negative"
              text-color="white"
              size="sm"
              @click="cancelAppointment(appt)"
            />
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useAppointments } from '../../composables/useAppointments';
import type { Appointment } from '../../types/database.types';

const $q = useQuasar();
const { fetchAllAppointments, updateAppointment, cancelByBarber } = useAppointments();

const appointments = ref<Appointment[]>([]);
const loading = ref(true);

const todayLabel = computed(() => {
  return new Date().toLocaleDateString('es-Cu', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
});

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
};

function statusLabel(status: string): string {
  return statusLabels[status] ?? status;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-Cu', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

async function loadAppointments(): Promise<void> {
  loading.value = true;
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  appointments.value = await fetchAllAppointments(dateStr);
  loading.value = false;
}

async function confirmAppointment(appt: Appointment): Promise<void> {
  await updateAppointment(appt.id, { status: 'confirmed' });
  $q.notify({
    type: 'positive',
    message: 'Cita confirmada',
    position: 'top',
    timeout: 1500,
    color: 'accent',
    textColor: 'primary',
  });
  await loadAppointments();
}

async function completeAppointment(appt: Appointment): Promise<void> {
  await updateAppointment(appt.id, { status: 'completed' });
  $q.notify({
    type: 'positive',
    message: 'Cita completada',
    position: 'top',
    timeout: 1500,
    color: 'positive',
    textColor: 'white',
  });
  await loadAppointments();
}

async function cancelAppointment(appt: Appointment): Promise<void> {
  const waLink = await cancelByBarber(appt);
  $q.notify({
    type: 'warning',
    message: 'Cita cancelada',
    position: 'top',
    timeout: 1500,
    color: 'negative',
    textColor: 'white',
  });
  if (waLink) {
    window.open(waLink, '_blank');
  }
  await loadAppointments();
}

onMounted(() => {
  void loadAppointments();
});
</script>

<style scoped>
.dashboard-page {
  background: var(--primary);
  min-height: 100vh;
}

.dashboard-container {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.dashboard-date {
  text-align: center;
  margin-bottom: 2rem;
  padding-top: 1rem;
}

.dashboard-date h2 {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--secondary);
  letter-spacing: 0.05em;
  text-transform: capitalize;
  margin: 0.75rem 0 0;
}

.gold-divider.inline {
  display: block;
  width: 40px;
  height: 2px;
  background: var(--accent);
  margin: 0 auto;
}

.dashboard-loading,
.dashboard-empty {
  text-align: center;
  padding: 3rem 0;
}

.dashboard-loading p,
.dashboard-empty p {
  color: var(--secondary);
  margin-top: 1rem;
}

.dashboard-empty .q-icon {
  color: var(--secondary);
  opacity: 0.4;
}

.appointments-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.appointment-card {
  background: var(--dark-gray);
  border: 1px solid rgba(192, 192, 192, 0.2);
  border-radius: 4px;
  padding: 1.25rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto auto;
  gap: 0.75rem;
  align-items: center;
  transition: border-color 0.2s ease;
}

.appointment-card:hover {
  border-color: rgba(201, 162, 39, 0.3);
}

.appointment-card.status-cancelled {
  opacity: 0.5;
}

.appt-time {
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--accent);
  grid-row: 1 / 3;
  margin-right: 1rem;
}

.appt-info {
  grid-column: 2;
  grid-row: 1 / 3;
}

.appt-name {
  font-weight: 600;
  color: var(--white);
  font-size: 1rem;
}

.appt-service {
  color: var(--secondary);
  font-size: 0.85rem;
  margin-top: 0.15rem;
}

.appt-phone {
  color: var(--secondary);
  font-size: 0.75rem;
  opacity: 0.6;
  margin-top: 0.25rem;
}

.appt-status {
  grid-column: 3;
  grid-row: 1;
  justify-self: end;
}

.status-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 2px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.status-pending {
  background: rgba(201, 162, 39, 0.15);
  color: var(--accent);
  border: 1px solid var(--accent);
}

.status-confirmed {
  background: rgba(33, 186, 69, 0.15);
  color: #21ba45;
  border: 1px solid #21ba45;
}

.status-completed {
  background: rgba(192, 192, 192, 0.15);
  color: var(--secondary);
  border: 1px solid var(--secondary);
}

.status-cancelled {
  background: rgba(193, 0, 21, 0.15);
  color: #c10015;
  border: 1px solid #c10015;
}

.appt-actions {
  grid-column: 3;
  grid-row: 2;
  display: flex;
  gap: 0.5rem;
  justify-self: end;
}

@media (max-width: 600px) {
  .dashboard-container {
    padding: 1.25rem 1rem 3rem;
  }

  .appointment-card {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto auto;
  }

  .appt-time {
    grid-row: 1;
    grid-column: 1;
    margin-right: 0;
    margin-bottom: 0.25rem;
  }

  .appt-info {
    grid-column: 1;
    grid-row: 2;
  }

  .appt-status {
    grid-column: 1;
    grid-row: 3;
    justify-self: start;
  }

  .appt-actions {
    grid-column: 1;
    grid-row: 4;
    justify-self: start;
  }
}
</style>

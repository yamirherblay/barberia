<template>
  <q-page class="appointments-page">
    <div class="appointments-container">
      <div class="appointments-header">
        <h1>Todas las Citas</h1>
        <q-btn
          unelevated
          label="✦ Nueva Cita"
          color="accent"
          text-color="primary"
          icon="add"
          class="new-cita-btn"
          @click="$router.push('/admin/create')"
        />
      </div>

      <div class="filters-bar">
        <q-input
          v-model="searchQuery"
          outlined
          dark
          dense
          placeholder="Buscar por nombre..."
          class="search-input"
          clearable
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>

        <div class="status-filters">
          <q-btn
            v-for="f in statusFilters"
            :key="f.value"
            :flat="selectedFilter !== f.value"
            unelevated
            :label="f.label"
            :color="selectedFilter === f.value ? 'accent' : 'secondary'"
            :text-color="selectedFilter === f.value ? 'primary' : 'secondary'"
            size="sm"
            class="filter-btn"
            @click="selectedFilter = f.value"
          />
        </div>
      </div>

      <div v-if="loading" class="appointments-loading">
        <q-spinner size="2rem" color="accent" />
        <p>Cargando citas...</p>
      </div>

      <div v-else-if="filteredAppointments.length === 0" class="appointments-empty">
        <q-icon name="event_busy" size="3rem" />
        <p>No se encontraron citas</p>
      </div>

      <div v-else class="appointments-table">
        <div class="table-header">
          <span class="col-date">Fecha</span>
          <span class="col-client">Cliente</span>
          <span class="col-service">Servicio</span>
          <span class="col-phone">Teléfono</span>
          <span class="col-status">Estado</span>
          <span class="col-actions">Acciones</span>
        </div>

        <div
          v-for="appt in filteredAppointments"
          :key="appt.id"
          class="table-row"
          :class="`status-${appt.status}`"
        >
            <span class="col-date">
              <span class="row-date">{{ fullDateTime(appt.scheduled_at) }}</span>
              <span class="row-time">{{ formatTime(appt.scheduled_at) }}</span>
            </span>
          <span class="col-client">{{ appt.client_name }}</span>
          <span class="col-service">{{ appt.notes || '—' }}</span>
          <span class="col-phone">{{ appt.client_phone }}</span>
          <span class="col-status">
            <span class="status-badge" :class="`status-${appt.status}`">
              {{ statusLabel(appt.status) }}
            </span>
          </span>
          <span class="col-actions">
            <q-btn
              flat
              dense
              icon="visibility"
              label="Ver"
              size="sm"
              @click="viewAppointment(appt)"
            />
            <q-btn
              v-if="isFuture(appt) && (appt.status === 'pending' || appt.status === 'confirmed')"
              flat
              dense
              icon="cancel"
              label="Cancelar"
              size="sm"
              color="negative"
              @click="cancelAppointment(appt)"
            />
          </span>
        </div>
      </div>
    </div>

    <q-dialog v-model="showDetail">
      <q-card class="detail-dialog" v-if="selectedAppt">
        <q-card-section class="detail-header">
          <h2>Detalle de Cita</h2>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-card-section class="detail-body">
          <div class="detail-row">
            <span class="detail-label">Cliente</span>
            <span class="detail-value">{{ selectedAppt.client_name }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Teléfono</span>
            <span class="detail-value">{{ selectedAppt.client_phone }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Servicio</span>
            <span class="detail-value gold-text">{{
              selectedAppt.notes || 'Sin especificar'
            }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Fecha y Hora</span>
            <span class="detail-value">{{ fullDateTime(selectedAppt.scheduled_at) }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Estado</span>
            <span class="detail-value">
              <span class="status-badge" :class="`status-${selectedAppt.status}`">
                {{ statusLabel(selectedAppt.status) }}
              </span>
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Token</span>
            <span class="detail-value detail-token">{{ selectedAppt.token }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Creada</span>
            <span class="detail-value">{{ fullDateTime(selectedAppt.created_at) }}</span>
          </div>
        </q-card-section>

        <q-card-actions
          class="detail-actions"
          v-if="
            isFuture(selectedAppt) &&
            (selectedAppt.status === 'pending' || selectedAppt.status === 'confirmed')
          "
        >
          <q-btn
            unelevated
            label="Cancelar Cita"
            color="negative"
            text-color="white"
            @click="cancelAppointment(selectedAppt)"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useAppointments } from '../../composables/useAppointments';
import type { Appointment } from '../../types/database.types';

const $q = useQuasar();
const { fetchAllAppointments, cancelByBarber } = useAppointments();

const appointments = ref<Appointment[]>([]);
const loading = ref(true);
const searchQuery = ref('');
const selectedFilter = ref<string>('all');
const showDetail = ref(false);
const selectedAppt = ref<Appointment | null>(null);

const statusFilters = [
  { label: 'Todas', value: 'all' },
  { label: 'Pendientes', value: 'pending' },
  { label: 'Confirmadas', value: 'confirmed' },
  { label: 'Completadas', value: 'completed' },
  { label: 'Canceladas', value: 'cancelled' },
];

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

function fullDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString('es-Cu', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isFuture(appt: Appointment): boolean {
  return new Date(appt.scheduled_at).getTime() > Date.now();
}

const filteredAppointments = computed(() => {
  let result = appointments.value;

  if (selectedFilter.value !== 'all') {
    result = result.filter((a) => a.status === selectedFilter.value);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    result = result.filter(
      (a) =>
        a.client_name.toLowerCase().includes(q) ||
        a.client_phone.includes(q) ||
        (a.notes?.toLowerCase().includes(q) ?? false),
    );
  }

  return result;
});

async function loadAppointments(): Promise<void> {
  loading.value = true;
  appointments.value = await fetchAllAppointments();
  loading.value = false;
}

function viewAppointment(appt: Appointment): void {
  selectedAppt.value = appt;
  showDetail.value = true;
}

function cancelAppointment(appt: Appointment): void {
  $q.dialog({
    title: 'Cancelar Cita',
    message: `¿Cancelar la cita de ${appt.client_name}?`,
    ok: { label: 'Cancelar', color: 'negative' },
    cancel: { label: 'No', flat: true, color: 'secondary' },
    persistent: true,
  }).onOk(() => {
    void (async () => {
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
      showDetail.value = false;
      await loadAppointments();
    })();
  });
}

onMounted(() => {
  void loadAppointments();
});
</script>

<style scoped>
.appointments-page {
  background: var(--primary);
  min-height: 100vh;
}

.appointments-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem;
}

.appointments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.appointments-header h1 {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--white);
  margin: 0;
}

.new-cita-btn {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.5rem 1.25rem;
  border-radius: 2px;
  letter-spacing: 0.05em;
}

.filters-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.status-filters {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.3rem 0.75rem;
  border-radius: 2px;
  font-size: 0.75rem;
  letter-spacing: 0.03em;
}

.appointments-loading,
.appointments-empty {
  text-align: center;
  padding: 3rem 0;
}

.appointments-loading p,
.appointments-empty p {
  color: var(--secondary);
  margin-top: 1rem;
}

.appointments-empty .q-icon {
  color: var(--secondary);
  opacity: 0.4;
}

.appointments-table {
  background: var(--dark-gray);
  border: 1px solid rgba(192, 192, 192, 0.15);
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 120px 1fr 140px 130px 120px 160px;
  padding: 0.75rem 1rem;
  background: rgba(201, 162, 39, 0.08);
  border-bottom: 1px solid rgba(192, 192, 192, 0.15);
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--secondary);
}

.table-row {
  display: grid;
  grid-template-columns: 120px 1fr 140px 130px 120px 160px;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid rgba(192, 192, 192, 0.08);
  align-items: center;
  font-size: 0.85rem;
  transition: background 0.15s ease;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:hover {
  background: rgba(192, 192, 192, 0.05);
}

.table-row.status-cancelled {
  opacity: 0.5;
}

.table-row.status-completed {
  opacity: 0.7;
}

.col-date {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.row-date {
  color: var(--white);
  font-weight: 500;
  font-size: 0.8rem;
}

.row-time {
  color: var(--accent);
  font-weight: 600;
  font-size: 0.85rem;
}

.col-client {
  color: var(--white);
  font-weight: 500;
}

.col-service {
  color: var(--secondary);
  font-size: 0.8rem;
}

.col-phone {
  color: var(--secondary);
  font-size: 0.8rem;
  opacity: 0.7;
}

.col-status {
  justify-self: center;
}

.col-actions {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-end;
}

.status-badge {
  display: inline-block;
  padding: 0.2rem 0.5rem;
  border-radius: 2px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  white-space: nowrap;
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

.detail-dialog {
  background: var(--dark-gray);
  border: 1px solid var(--secondary);
  border-radius: 4px;
  min-width: 360px;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0;
}

.detail-header h2 {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--accent);
  margin: 0;
}

.detail-body {
  padding-top: 1rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(192, 192, 192, 0.1);
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: var(--secondary);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;
}

.detail-value {
  color: var(--white);
  font-weight: 500;
  text-align: right;
  font-size: 0.85rem;
}

.detail-token {
  font-family: monospace;
  font-size: 0.75rem;
  opacity: 0.7;
}

.detail-actions {
  justify-content: flex-end;
  padding: 0.75rem 1rem;
}

@media (max-width: 900px) {
  .table-header {
    display: none;
  }

  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
    padding: 1rem;
    margin-bottom: 0.5rem;
    border-radius: 4px;
    border: 1px solid rgba(192, 192, 192, 0.1);
  }

  .col-actions {
    justify-content: flex-start;
    border-top: 1px solid rgba(192, 192, 192, 0.1);
    padding-top: 0.5rem;
  }
}

@media (max-width: 600px) {
  .appointments-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .status-filters {
    justify-content: center;
  }
}
</style>

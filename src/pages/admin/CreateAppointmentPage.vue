<template>
  <q-page class="create-page">
    <div class="create-container">
      <div class="create-header">
        <q-btn
          flat
          round
          icon="arrow_back"
          color="secondary"
          @click="$router.push('/admin/dashboard')"
          class="back-btn"
        />
        <h1 class="create-title">Crear Cita</h1>
      </div>

      <q-form @submit="onSubmit" class="create-form">
        <div class="form-group">
          <label class="form-label">Servicio</label>
          <div class="service-options">
            <div
              v-for="service in services"
              :key="service.name"
              class="service-option"
              :class="{ selected: formData.notes === service.name }"
              @click="formData.notes = service.name"
            >
              <q-icon :name="service.icon" size="1.25rem" />
              <span>{{ service.name }}</span>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Fecha</label>
          <q-date
            v-model="selectedDate"
            mask="YYYY-MM-DD"
            :options="dateOptions"
            color="accent"
            text-color="primary"
            dark
            minimal
            class="create-date"
          />
        </div>

        <div v-if="selectedDate" class="form-group">
          <label class="form-label">Hora</label>
          <div class="time-slots">
            <div
              v-for="slot in timeSlots"
              :key="slot.time"
              class="time-slot"
              :class="{
                selected: selectedTime === slot.time,
                taken: slot.taken,
              }"
              @click="!slot.taken && (selectedTime = slot.time)"
            >
              {{ slot.time }}
              <span v-if="slot.taken" class="taken-badge">Ocupado</span>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Nombre del Cliente</label>
          <q-input
            v-model="formData.client_name"
            outlined
            dark
            placeholder="Nombre completo"
            class="create-input"
            dense
          />
        </div>

        <div class="form-group">
          <label class="form-label">Teléfono del Cliente</label>
          <q-input
            v-model="formData.client_phone"
            outlined
            dark
            placeholder="+53 5XXX XXXX"
            type="tel"
            class="create-input"
            dense
          />
        </div>

        <div class="form-group">
          <label class="form-label">Notas adicionales (opcional)</label>
          <q-input
            v-model="extraNotes"
            outlined
            dark
            type="textarea"
            placeholder="Algo que el barbero deba saber..."
            class="create-input"
            dense
          />
        </div>

        <q-btn
          type="submit"
          unelevated
          :disable="!canSubmit || loading"
          :loading="loading"
          label="Crear Cita"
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
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAppointments } from '../../composables/useAppointments';
import type { AppointmentInsert } from '../../types/database.types';

const router = useRouter();
const $q = useQuasar();
const { createAppointment, fetchTakenSlots, loading, error } = useAppointments();

const services = [
  { name: 'Afeitar', icon: 'content_cut' },
  { name: 'Corte Normal', icon: 'content_cut' },
  { name: 'Corte Premium', icon: 'workspace_premium' },
];

const formData = ref<AppointmentInsert>({
  client_name: '',
  client_phone: '',
  scheduled_at: '',
  duration_time: 45,
  notes: 'Afeitar',
});

const extraNotes = ref('');
const selectedDate = ref('');
const selectedTime = ref('');
const takenSlots = ref<string[]>([]);
const errorMsg = ref('');

const ALL_SLOTS = [
  '09:00',
  '09:45',
  '10:30',
  '11:15',
  '12:00',
  '13:30',
  '14:15',
  '15:00',
  '15:45',
  '16:30',
  '17:15',
];

function dateOptions(dateStr: string): boolean {
  const iso = dateStr.replace(/\//g, '-');
  const checkDate = new Date(`${iso}T00:00:00`);
  if (isNaN(checkDate.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return checkDate >= today && checkDate.getDay() !== 0;
}

function localDateTimeToIso(dateStr: string, timeStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number) as [number, number, number];
  const [hour, minute] = timeStr.split(':').map(Number) as [number, number];
  return new Date(year, month - 1, day, hour, minute, 0).toISOString();
}

const timeSlots = computed(() => {
  const takenSet = new Set(
    takenSlots.value.map((iso) =>
      new Date(iso).toLocaleTimeString('es', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    ),
  );
  return ALL_SLOTS.map((time) => ({
    time,
    taken: takenSet.has(time),
  }));
});

watch(selectedDate, async (newDate) => {
  if (!newDate) {
    takenSlots.value = [];
    return;
  }
  const from = localDateTimeToIso(newDate, '00:00');
  const to = localDateTimeToIso(newDate, '23:59');
  takenSlots.value = await fetchTakenSlots(from, to);
});

const canSubmit = computed(() => {
  return (
    !!formData.value.notes &&
    !!selectedDate.value &&
    !!selectedTime.value &&
    formData.value.client_name.trim().length >= 2 &&
    formData.value.client_phone.trim().length >= 8
  );
});

async function onSubmit(): Promise<void> {
  if (!canSubmit.value) return;

  errorMsg.value = '';
  const fullNotes = extraNotes.value.trim()
    ? `${formData.value.notes} — ${extraNotes.value}`
    : formData.value.notes;

  formData.value.notes = fullNotes ?? null;
  formData.value.scheduled_at = localDateTimeToIso(selectedDate.value, selectedTime.value);

  const result = await createAppointment(formData.value);

  if (result && result.token) {
    $q.notify({
      type: 'positive',
      message: 'Cita creada exitosamente',
      position: 'top',
      timeout: 2000,
      color: 'accent',
      textColor: 'primary',
    });
    await router.push('/admin/appointments');
  } else if (error.value) {
    errorMsg.value = error.value;
  }
}
</script>

<style scoped>
.create-page {
  background: var(--primary);
  min-height: 100vh;
}

.create-container {
  max-width: 480px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.create-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.back-btn {
  transition: color 0.2s ease;
}

.back-btn:hover {
  color: var(--accent) !important;
}

.create-title {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--white);
  margin: 0;
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-label {
  display: block;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--secondary);
  margin-bottom: 0.75rem;
}

.service-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}

.service-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 0.5rem;
  border: 1px solid var(--secondary);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.8rem;
  color: var(--secondary);
  background: var(--dark-gray);
}

.service-option .q-icon {
  color: var(--secondary);
  transition: color 0.2s ease;
}

.service-option:hover {
  border-color: var(--accent);
}

.service-option:hover .q-icon {
  color: var(--accent);
}

.service-option.selected {
  border-color: var(--accent);
  background: rgba(201, 162, 39, 0.1);
  color: var(--accent);
}

.service-option.selected .q-icon {
  color: var(--accent);
}

.create-date {
  width: 100%;
  border: 1px solid rgba(201, 162, 39, 0.25);
  border-radius: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.time-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.time-slot {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--secondary);
  border-radius: 4px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--white);
  background: var(--dark-gray);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}

.time-slot:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.time-slot.selected {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--primary);
}

.time-slot.taken {
  border-color: rgba(193, 0, 21, 0.4);
  background: rgba(193, 0, 21, 0.08);
}

.time-slot.taken.selected {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--primary);
}

.taken-badge {
  font-size: 0.6rem;
  color: #c10015;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.time-slot.selected .taken-badge {
  color: var(--primary);
  opacity: 0.6;
}

.create-input :deep(.q-field__control) {
  border-color: var(--secondary) !important;
}

.create-input :deep(.q-field__native) {
  color: var(--white);
}

.submit-btn {
  margin-top: 0.5rem;
  padding: 0.85rem;
  border-radius: 2px;
  font-size: 1rem;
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
  font-size: 0.85rem;
  text-align: center;
  margin-top: 0.5rem;
}
</style>

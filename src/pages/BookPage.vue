<template>
  <q-page class="book-page">
    <div class="book-container">
      <div class="book-header">
        <q-btn
          flat
          round
          icon="arrow_back"
          color="secondary"
          @click="$router.push('/')"
          class="back-btn"
          aria-label="Volver"
        />
        <img :src="logoUrl" alt="Alfredito" class="book-logo" @click="$router.push('/')" />
      </div>

      <div class="book-intro">
        <h1 class="book-title">Reserva tu cita</h1>
        <p class="book-tagline">Selecciona servicio, fecha y hora</p>
      </div>

      <q-form @submit="onSubmit" class="book-form">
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
            class="book-date"
          />
        </div>

        <div v-if="selectedDate" class="form-group">
          <label class="form-label">Hora disponible</label>
          <div v-if="availableSlots.length > 0" class="time-slots">
            <div
              v-for="time in availableSlots"
              :key="time"
              class="time-slot"
              :class="{ selected: selectedTime === time }"
              @click="selectedTime = time"
            >
              {{ time }}
            </div>
          </div>
          <div v-else class="time-slots-empty">
            No hay horarios disponibles para esta fecha.
          </div>

          <div v-if="true" class="reserva-summary">
            <q-icon name="event_available" />
            <div class="reserva-summary-text">
              <span class="reserva-summary-label">Cita a Reservar</span>
              <span class="reserva-summary-value">{{ reservaLabel }}</span>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Nombre</label>
          <q-input
            v-model="formData.client_name"
            outlined
            dark
            placeholder="Tu nombre"
            class="book-input"
            dense
          />
        </div>

        <div class="form-group">
          <label class="form-label">Teléfono</label>
          <q-input
            v-model="formData.client_phone"
            outlined
            dark
            placeholder="+53 5XXX XXXX"
            type="tel"
            class="book-input"
            dense
          />
        </div>

        <q-btn
          type="submit"
          unelevated
          :disable="!canSubmit || loading"
          :loading="loading"
          label="Confirmar Cita"
          color="accent"
          text-color="primary"
          class="submit-btn"
        />

        <div v-if="error" class="error-msg">{{ error }}</div>
      </q-form>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAppointments } from '../composables/useAppointments';
import { useCitaStore } from '../stores/cita';
import logoUrl from 'src/assets/logoAlfredito.png';

const router = useRouter();
const $q = useQuasar();
const citaStore = useCitaStore();

type BookForm = {
  client_name: string;
  client_phone: string;
  scheduled_at: string;
  duration_time: number;
  notes: string | null;
};

const { createAppointment, fetchTakenSlots, loading, error } = useAppointments();

const services = [
  { name: 'Afeitar', icon: 'content_cut' },
  { name: 'Corte Normal', icon: 'content_cut' },
  { name: 'Corte Premium', icon: 'workspace_premium' },
];

const formData = ref<BookForm>({
  client_name: '',
  client_phone: '',
  scheduled_at: '',
  duration_time: 45,
  notes: 'Afeitar',
});

const selectedDate = ref('');
const selectedTime = ref('');
const takenSlots = ref<string[]>([]);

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

const availableSlots = computed(() => {
  const taken = new Set(
    takenSlots.value.map((iso) =>
      new Date(iso).toLocaleTimeString('es', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    ),
  );
  return ALL_SLOTS.filter((time) => !taken.has(time));
});

watch(selectedDate, async (newDate) => {
  if (!newDate) {
    takenSlots.value = [];
    return;
  }
  const from = localDateTimeToIso(newDate, '00:00');
  const to = localDateTimeToIso(newDate, '23:59');
  takenSlots.value = await fetchTakenSlots(from, to);
  if (selectedTime.value && !availableSlots.value.includes(selectedTime.value)) {
    selectedTime.value = '';
  }
});

const phoneDigits = computed(() => formData.value.client_phone.replace(/\D/g, ''));

const reservaLabel = computed(() => {
  if (!selectedDate.value || !selectedTime.value) return null;
  const dt = new Date(`${selectedDate.value}T${selectedTime.value}:00`);
  if (isNaN(dt.getTime())) return null;
  const time = dt
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(/\s/g, ' ');
  const weekdayRaw = dt.toLocaleDateString('es', { weekday: 'long' });
  const weekday = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);
  return `${time} · ${weekday} ${dt.getDate()} ${dt.getFullYear()}`;
});

const canSubmit = computed(() => {
  return (
    !!formData.value.notes &&
    !!selectedDate.value &&
    !!selectedTime.value &&
    formData.value.client_name.trim().length >= 2 &&
    phoneDigits.value.length >= 8
  );
});

async function onSubmit() {
  if (!canSubmit.value) return;

  formData.value.scheduled_at = localDateTimeToIso(selectedDate.value, selectedTime.value);

  const result = await createAppointment(formData.value);

  if (result && result.token) {
    citaStore.setCita(result.token, result.scheduled_at);
    $q.notify({
      type: 'positive',
      message: '¡Cita confirmada!',
      position: 'top',
      timeout: 1500,
      color: 'accent',
      textColor: 'primary',
    });
    await router.push(`/ticket/${result.token}`);
  } else if (error.value) {
    $q.notify({
      type: 'negative',
      message: error.value,
      position: 'top',
      timeout: 3000,
    });
  }
}
</script>

<style scoped>
.book-page {
  background: var(--primary);
  min-height: 100vh;
}

.book-container {
  max-width: 480px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.book-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.back-btn {
  transition: color 0.2s ease;
}

.back-btn:hover {
  color: var(--accent) !important;
}

.book-logo {
  height: 56px;
  width: auto;
  cursor: pointer;
  filter: drop-shadow(0 2px 12px rgba(201, 162, 39, 0.2));
}

.book-intro {
  margin-bottom: 2rem;
}

.book-title {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: clamp(1.75rem, 5vw, 2.25rem);
  letter-spacing: 0.02em;
  text-transform: uppercase;
  line-height: 1;
  color: var(--white);
  margin: 0;
}

.book-tagline {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 0.85rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--accent);
  margin: 0.5rem 0 0;
}

.book-form {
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

.book-date {
  width: 100%;
  border: 1px solid rgba(201, 162, 39, 0.25);
  border-radius: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.book-date :deep(.q-date__calendar-weekdays > div) {
  color: var(--accent);
  font-weight: 600;
  opacity: 0.85;
}

.book-date :deep(.q-date__navigation) .q-btn {
  color: var(--secondary);
}

.reserva-summary {
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  background: rgba(201, 162, 39, 0.1);
  border-left: 3px solid var(--accent);
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.reserva-summary .q-icon {
  color: var(--accent);
  font-size: 1.25rem;
  flex-shrink: 0;
}

.reserva-summary-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.reserva-summary-label {
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.reserva-summary-value {
  color: var(--white);
  font-size: 0.95rem;
  font-weight: 600;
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
}

.time-slot:hover:not(.disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.time-slot.selected {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--primary);
}

.time-slots-empty {
  padding: 1rem;
  text-align: center;
  color: var(--secondary);
  opacity: 0.7;
  font-size: 0.9rem;
  border: 1px dashed rgba(192, 192, 192, 0.2);
  border-radius: 4px;
}

.book-input :deep(.q-field__control) {
  border-color: var(--secondary) !important;
}

.book-input :deep(.q-field__native) {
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

import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref, computed, watch } from 'vue';

const STORAGE_KEY = 'alfredito.cita.v1';

type StoredCita = {
  token: string;
  scheduledAt: string;
};

function loadFromStorage(): StoredCita | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCita>;
    if (!parsed.token || !parsed.scheduledAt) return null;
    if (new Date(parsed.scheduledAt).getTime() < Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { token: parsed.token, scheduledAt: parsed.scheduledAt };
  } catch {
    return null;
  }
}

export const useCitaStore = defineStore('cita', () => {
  const initial = loadFromStorage();
  const token = ref<string | null>(initial?.token ?? null);
  const scheduledAt = ref<string | null>(initial?.scheduledAt ?? null);

  const hasActiveCita = computed(() => {
    if (!token.value || !scheduledAt.value) return false;
    return new Date(scheduledAt.value).getTime() >= Date.now();
  });

  function setCita(t: string, scheduled: string) {
    token.value = t;
    scheduledAt.value = scheduled;
  }

  function clearCita() {
    token.value = null;
    scheduledAt.value = null;
  }

  watch([token, scheduledAt], ([t, s]) => {
    if (t && s) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: t, scheduledAt: s }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  });

  return { token, scheduledAt, hasActiveCita, setCita, clearCita };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCitaStore, import.meta.hot));
}

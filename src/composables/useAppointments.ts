import { ref } from 'vue';
import { supabase } from 'boot/supabase';
import { NEGOCIO_ID } from '../config/negocio';
import type { Appointment, AppointmentInsert, AppointmentUpdate } from '../types/database.types';

export function useAppointments() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  function clearError() {
    error.value = null;
  }

  // ── Slots disponibles ──────────────────────────────────────────
  // Devuelve todos los scheduled_at que ya están ocupados (pending o confirmed)
  // El frontend los usa para deshabilitar esos slots en el calendario.
  async function fetchTakenSlots(from: string, to: string): Promise<string[]> {
    loading.value = true;
    clearError();

    const { data, error: err } = await supabase
      .from('appointments')
      .select('scheduled_at')
      .eq('negocio_id', NEGOCIO_ID)
      .in('status', ['pending', 'confirmed'])
      .gte('scheduled_at', from)
      .lte('scheduled_at', to);

    loading.value = false;

    if (err) {
      error.value = err.message;
      return [];
    }

    return (data ?? []).map((row) => row.scheduled_at);
  }

  // ── Crear cita (cliente) ───────────────────────────────────────

  // Inserta y devuelve la fila completa incluyendo el token generado por DB.
  async function createAppointment(payload: AppointmentInsert): Promise<Appointment | null> {
    loading.value = true;
    clearError();

    const { data, error: err } = await supabase
      .from('appointments')
      .insert({ ...payload, negocio_id: NEGOCIO_ID, status: 'pending' })
      .select()
      .single();

    loading.value = false;

    if (err) {
      // Código 23505 = violación de UNIQUE (slot ya ocupado)
      error.value =
        err.code === '23505' ? 'Ese horario ya fue reservado. Por favor elige otro.' : err.message;
      return null;
    }

    return data;
  }

  // ── Ver cita por token (página del ticket) ────────────────────
  // La RLS policy de Supabase limita el SELECT a la fila cuyo token coincide.
  async function fetchAppointmentByToken(token: string): Promise<Appointment | null> {
    loading.value = true;
    clearError();

    const { data, error: err } = await supabase
      .from('appointments')
      .select('*')
      .eq('token', token)
      .single();

    loading.value = false;

    if (err) {
      error.value = 'Cita no encontrada.';
      return null;
    }

    return data;
  }

  // ── Dashboard: todas las citas (barbero) ───────────────────────
  async function fetchAllAppointments(date?: string): Promise<Appointment[]> {
    loading.value = true;
    clearError();

    let query = supabase
      .from('appointments')
      .select('*')
      .eq('negocio_id', NEGOCIO_ID)
      .order('scheduled_at', { ascending: true });

    if (date) {
      // Filtra por día: desde 00:00 hasta 23:59:59 del día dado
      query = query.gte('scheduled_at', `${date}T00:00:00`).lte('scheduled_at', `${date}T23:59:59`);
    }

    const { data, error: err } = await query;

    loading.value = false;

    if (err) {
      error.value = err.message;
      return [];
    }

    return data;
  }

  // ── Actualizar cita (barbero) ─────────────────────────────────

  async function updateAppointment(
    id: string,
    updates: AppointmentUpdate,
  ): Promise<Appointment | null> {
    loading.value = true;
    clearError();

    const { data, error: err } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    loading.value = false;

    if (err) {
      error.value = err.message;
      return null;
    }

    return data;
  }

  // ── Cancelar por barbero + link WhatsApp ──────────────────────
  // Cancela la cita y devuelve el link wa.me listo para abrir.
  async function cancelByBarber(appointment: Appointment): Promise<string | null> {
    const updated = await updateAppointment(appointment.id, {
      status: 'cancelled',
      cancelled_by: 'barber',
    });

    if (!updated) return null;

    const msg = encodeURIComponent(
      `Hola ${appointment.client_name}, te contactamos de la barbería para informarte que tu cita del ${formatDate(appointment.scheduled_at)} ha sido cancelada. Disculpa los inconvenientes, puedes reagendar cuando gustes.`,
    );

    return `https://wa.me/${appointment.client_phone.replace(/\D/g, '')}?text=${msg}`;
  }

  // ── Helper de fecha legible ───────────────────────────────────
  function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('es-Cu', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return {
    loading,
    error,
    fetchTakenSlots,
    createAppointment,
    fetchAppointmentByToken,
    fetchAllAppointments,
    updateAppointment,
    cancelByBarber,
    formatDate,
  };
}

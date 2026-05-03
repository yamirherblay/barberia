export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type Appointment = {
  id: string;
  negocio_id: string;
  token: string;
  client_name: string;
  client_phone: string;
  scheduled_at: string;
  duration_time: number;
  status: AppointmentStatus;
  notes: string | null;
  cancelled_by: 'barber' | null;
  created_at: string;
};

export type AppointmentInsert = {
  id?: string;
  negocio_id?: string;
  token?: string;
  client_name: string;
  client_phone: string;
  scheduled_at: string;
  duration_time?: number;
  status?: AppointmentStatus;
  notes?: string | null;
  cancelled_by?: 'barber' | null;
  created_at?: string;
};

export type AppointmentUpdate = Partial<Pick<Appointment, 'status' | 'notes' | 'cancelled_by'>>;

export type Database = {
  public: {
    Tables: {
      appointments: {
        Row: Appointment;
        Insert: AppointmentInsert;
        Update: AppointmentUpdate;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

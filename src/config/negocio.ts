const raw = import.meta.env.VITE_NEGOCIO_ID as string | undefined;

if (!raw || raw === 'your-business-uuid') {
  throw new Error(
    'Falta VITE_NEGOCIO_ID en .env (o sigue con el placeholder "your-business-uuid"). ' +
      'Pon el UUID real del negocio que creaste en Supabase.',
  );
}

export const NEGOCIO_ID: string = raw;

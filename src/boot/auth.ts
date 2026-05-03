import { useAuthStore } from 'stores/auth';

export default async (): Promise<void> => {
  const authStore = useAuthStore();
  await authStore.initializeAuth();
};

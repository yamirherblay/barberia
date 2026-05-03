import { defineStore } from 'pinia';
import { supabase } from 'boot/supabase';

interface AuthUser {
  id: string;
  email: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
}

const STORAGE_KEY = 'alfredito_auth_v1';

function loadState(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AuthState;
  } catch {
    // ignore parse errors
  }
  return { isAuthenticated: false, user: null };
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => loadState(),
  getters: {
    isAdmin: (state) => state.isAuthenticated,
    userEmail: (state) => state.user?.email ?? null,
  },
  actions: {
    async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data.user) {
          this.isAuthenticated = true;
          this.user = {
            id: data.user.id,
            email: data.user.email ?? '',
          };
          this.persist();
          return { success: true };
        }

        return { success: false, error: 'Error desconocido' };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error de conexi\xc3\xb3n';
        return { success: false, error: message };
      }
    },

    async logout(): Promise<void> {
      await supabase.auth.signOut();
      this.isAuthenticated = false;
      this.user = null;
      this.persist();
    },

    async initializeAuth(): Promise<void> {
      const { data } = await supabase.auth.getSession();

      if (data.session?.user) {
        this.isAuthenticated = true;
        this.user = {
          id: data.session.user.id,
          email: data.session.user.email ?? '',
        };
        this.persist();
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          this.isAuthenticated = true;
          this.user = {
            id: session.user.id,
            email: session.user.email ?? '',
          };
        } else {
          this.isAuthenticated = false;
          this.user = null;
        }
        this.persist();
      });
    },

    persist(): void {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            isAuthenticated: this.isAuthenticated,
            user: this.user,
          }),
        );
      } catch {
        // ignore storage errors
      }
    },
  },
});

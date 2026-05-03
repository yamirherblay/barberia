<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="admin-header">
      <q-toolbar class="admin-toolbar">
        <q-btn
          flat
          dense
          icon="menu"
          class="mobile-menu-btn"
          @click="drawerOpen = !drawerOpen"
        />

        <div class="admin-toolbar-left">
          <img :src="logoUrl" alt="Alfredito"  class="admin-logo" />
          <q-toolbar-title class="admin-title">Panel admin</q-toolbar-title>
        </div>
        <div class="admin-toolbar-center">
          <q-btn
            flat
            label="Dashboard"
            :color="$route.path === '/admin/dashboard' ? 'accent' : 'secondary'"
            :text-color="$route.path === '/admin/dashboard' ? 'accent' : 'secondary'"
            @click="$router.push('/admin/dashboard')"
            class="nav-btn"
          />
          <q-btn
            flat
            label="Citas"
            :color="$route.path.startsWith('/admin/appointments') ? 'accent' : 'secondary'"
            :text-color="$route.path.startsWith('/admin/appointments') ? 'accent' : 'secondary'"
            @click="$router.push('/admin/appointments')"
            class="nav-btn"
          />
          <q-btn
            flat
            label="Crear Cita"
            :color="$route.path === '/admin/create' ? 'accent' : 'secondary'"
            :text-color="$route.path === '/admin/create' ? 'accent' : 'secondary'"
            @click="$router.push('/admin/create')"
            class="nav-btn"
          />
        </div>
        <div class="admin-toolbar-right">
          <q-separator vertical class="admin-separator" />
          <q-btn flat icon="logout" label="Salir" class="admin-logout" @click="onLogout" />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="drawerOpen"
      side="left"
      overlay
      class="admin-mobile-drawer"
      :width="250"
      :breakpoint="900"
    >
      <div class="drawer-header">
        <img :src="logoUrl" alt="Alfredito" class="drawer-logo" />
        <span class="drawer-brand">Panel Admin</span>
      </div>
      <q-list class="drawer-list">
        <q-item
          clickable
          :active="$route.path === '/admin/dashboard'"
          @click="$router.push('/admin/dashboard'); drawerOpen = false"
        >
          <q-item-section>
            <q-icon name="dashboard" size="1.2rem" class="drawer-icon" />
            Dashboard
          </q-item-section>
        </q-item>
        <q-item
          clickable
          :active="$route.path.startsWith('/admin/appointments')"
          @click="$router.push('/admin/appointments'); drawerOpen = false"
        >
          <q-item-section>
            <q-icon name="event" size="1.2rem" class="drawer-icon" />
            Citas
          </q-item-section>
        </q-item>
        <q-item
          clickable
          :active="$route.path === '/admin/create'"
          @click="$router.push('/admin/create'); drawerOpen = false"
        >
          <q-item-section>
            <q-icon name="add_circle" size="1.2rem" class="drawer-icon" />
            Crear Cita
          </q-item-section>
        </q-item>
        <q-separator class="drawer-separator" />
        <q-item clickable @click="onLogout(); drawerOpen = false">
          <q-item-section>
            <q-icon name="logout" size="1.2rem" class="drawer-icon" />
            Salir
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import logoUrl from 'src/assets/logoAlfredito.png';

const router = useRouter();
const authStore = useAuthStore();
const drawerOpen = ref(false);

async function onLogout(): Promise<void> {
  await authStore.logout();
  await router.push('/admin/login');
}
</script>

<style scoped>
.admin-header {
  background: var(--primary) !important;
  border-bottom:1px solid rgba(192, 192, 192, 0.15) !important;
}

.admin-toolbar {
  padding:0.5rem 1.5rem;
  display: flex;
  align-items: center;
  gap:0.75rem;
}

.mobile-menu-btn {
  display: none;
  color: var(--secondary) !important;
  font-size:1.5rem;
}

.admin-toolbar-left {
  display: flex;
  align-items: center;
  gap:1rem;
}

.admin-logo {
  width: 64px;
  height: 64px;
}

.admin-title {
  font-family: var(--font-sans);
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--white);
  opacity: 0.9;
}

.admin-toolbar-center {
  display: flex;
  gap:0.25rem;
  flex:1;
  justify-content: center;
}

.nav-btn {
  font-size:0.75rem;
  letter-spacing: 0.03em;
  padding:0.25rem 0.5rem;
  border-radius:2px;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  opacity:0.8;
}

.admin-toolbar-right {
  display: flex;
  align-items: center;
  gap:0.75rem;
}

.admin-email {
  font-size:0.8rem;
  color: var(--secondary);
  letter-spacing: 0.03em;
}

.admin-separator {
  opacity:0.2;
}

.admin-logout {
  color: white;
  font-size:0.8rem;
  letter-spacing: 0.05em;
}

.admin-logout:hover {
  color: var(--accent) !important;
}

@media (max-width: 900px) {
  .mobile-menu-btn {
    display: inline-flex;
  }

  .admin-toolbar-center {
    display: none;
  }
}

@media (max-width: 600px) {
  .admin-toolbar {
    padding:0.5rem 1rem;
    gap:0.5rem;
  }

  .admin-title {
    font-size:0.75rem;
  }

  .admin-email {
    display: none;
  }
}
</style>

<style>
/* Drawer styles - must be unscoped for Quasar overlay drawer */
.admin-mobile-drawer {
  background: var(--primary) !important;
  border-right: 1px solid rgba(192, 192, 192, 0.15) !important;
  width: 250px !important;
}

.admin-mobile-drawer .drawer-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem 1.25rem;
  border-bottom: 1px solid rgba(192, 192, 192, 0.15);
}

.admin-mobile-drawer .drawer-logo {
  width: 128px;
  height: 128px;
}

.admin-mobile-drawer .drawer-brand {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--white);
  letter-spacing: 0.08em;
}

.admin-mobile-drawer .drawer-list {
  padding: 0.5rem;
}

.admin-mobile-drawer .q-item {
  color: var(--secondary);
  font-size: 0.9rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-radius: 2px;
  margin: 0.25rem 0;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.admin-mobile-drawer .q-item:hover {
  color: var(--accent);
  background: rgba(201, 162, 39, 0.1);
}

.admin-mobile-drawer .q-item.q-router-link--active {
  color: var(--accent);
  background: rgba(201, 162, 39, 0.1);
}

.admin-mobile-drawer .drawer-icon {
  color: var(--accent);
}

.admin-mobile-drawer .drawer-separator {
  background: rgba(192, 192, 192, 0.15);
  margin: 0.5rem 0;
}
</style>

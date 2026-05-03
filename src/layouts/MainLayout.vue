<template>
  <q-layout view="hHh lpR fFf">
    <q-header :class="{ scrolled: isScrolled }">
      <q-toolbar class="header-toolbar">
        <q-btn
          flat
          dense
          icon="menu"
          class="mobile-menu-btn"
          @click="drawerOpen = !drawerOpen"
        />

        <router-link to="/" class="header-logo-link">
          <q-img
            src="~assets/logoAlfredito.png"
            alt="Alfredito"
            class="header-logo"
            fit="contain"
          />
          <span class="header-brand">Alfredito</span>
        </router-link>

        <div class="header-nav">
          <q-btn flat label="Servicios" @click="scrollTo('servicios')" class="header-nav-btn" />
          <q-btn flat label="Galería" @click="scrollTo('galeria')" class="header-nav-btn" />
          <q-btn
            v-if="citaStore.hasActiveCita"
            flat
            icon="event_available"
            label="Mi cita"
            class="header-mi-cita"
            @click="goToMiCita"
          />
          <q-btn
            v-if="authStore.isAuthenticated"
            flat
            icon="admin_panel_settings"
            label="Admin"
            class="header-admin"
            @click="$router.push('/admin/dashboard')"
          />
          <q-btn
            unelevated
            label="✦ Agendar"
            color="accent"
            text-color="primary"
            class="header-cta"
            @click="$router.push('/book')"
          />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="drawerOpen"
      side="left"
      overlay
      class="main-mobile-drawer"
      :width="250"
      :breakpoint="600"
    >
      <div class="drawer-header">
        <q-img src="~assets/logoAlfredito.png" alt="Alfredito" class="drawer-logo" fit="contain" />
        <span class="drawer-brand">Alfredito</span>
      </div>
      <q-list class="drawer-list">
        <q-item clickable @click="scrollTo('servicios'); drawerOpen = false">
          <q-item-section>Servicios</q-item-section>
        </q-item>
        <q-item clickable @click="scrollTo('galeria'); drawerOpen = false">
          <q-item-section>Galería</q-item-section>
        </q-item>
        <q-item v-if="citaStore.hasActiveCita" clickable @click="goToMiCita(); drawerOpen = false">
          <q-item-section>
            <q-icon name="event_available" size="1.2rem" class="drawer-icon" />
            Mi cita
          </q-item-section>
        </q-item>
        <q-item v-if="authStore.isAuthenticated" clickable @click="$router.push('/admin/dashboard'); drawerOpen = false">
          <q-item-section>
            <q-icon name="admin_panel_settings" size="1.2rem" class="drawer-icon" />
            Admin
          </q-item-section>
        </q-item>
          <q-item v-if="!authStore.isAuthenticated" clickable @click="$router.push('/admin/login'); drawerOpen = false">
          <q-item-section>
            <q-icon name="admin_panel_settings" size="1.2rem" class="drawer-icon" />
            Login
          </q-item-section>
        </q-item>
        <q-item clickable @click="$router.push('/book'); drawerOpen = false">
          <q-item-section class="drawer-cta">
            ✦ Agendar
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
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCitaStore } from '../stores/cita';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const citaStore = useCitaStore();
const authStore = useAuthStore();
const isScrolled = ref(false);
const drawerOpen = ref(false);

function handleScroll() {
  isScrolled.value = window.scrollY > 50;
}

function goToMiCita() {
  if (citaStore.token) {
    void router.push(`/ticket/${citaStore.token}`);
  }
}

function scrollTo(sectionId: string) {
  if (router.currentRoute.value.path !== '/') {
    void router.push('/').then(() => {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
  } else {
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  }
}

onMounted(() => window.addEventListener('scroll', handleScroll));
onUnmounted(() => window.removeEventListener('scroll', handleScroll));
</script>

<style scoped>
.header-toolbar {
  padding:0.75rem 1.5rem;
  transition: background 0.3s ease;
  background: transparent !important;
  display: flex;
  align-items: center;
  gap:0.75rem;
}

.scrolled .header-toolbar {
  background: rgba(0, 0, 0, 0.95) !important;
  backdrop-filter: blur(10px);
}

.mobile-menu-btn {
  display: none;
  color: var(--secondary) !important;
  font-size: 1.5rem;
}

.header-logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  gap:0.75rem;
}

.header-logo {
  width: 40px;
  height: 40px;
}

.header-brand {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--white);
  letter-spacing: 0.08em;
}

.header-nav {
  display: flex;
  align-items: center;
  gap:0.25rem;
  flex:1;
  justify-content: flex-end;
}

.header-nav-btn {
  color: var(--secondary) !important;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition: color 0.2s ease;
}

.header-nav-btn:hover {
  color: var(--accent) !important;
}

.header-cta {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  border-radius: 2px;
  padding:0.5rem 1.25rem;
  margin-left:0.75rem;
  transition: all 0.2s ease;
}

.header-cta:hover {
  transform: translateY(-1px);
  box-shadow:0 4px 20px rgba(201, 162, 39, 0.3);
}

.header-mi-cita {
  color: var(--accent) !important;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border:1px solid rgba(201, 162, 39, 0.4);
  border-radius: 2px;
  padding:0.4rem 0.9rem;
  margin-left:0.5rem;
  transition: all 0.2s ease;
}

.header-mi-cita:hover {
  background: rgba(201, 162, 39, 0.1);
  border-color: var(--accent);
}

.header-admin {
  color: var(--secondary) !important;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition: color 0.2s ease;
  margin-left:0.25rem;
}

.header-admin:hover {
  color: var(--accent) !important;
}

@media (max-width: 600px) {
  .mobile-menu-btn {
    display: inline-flex;
  }

  .header-nav {
    display: none;
  }

  .header-toolbar {
    padding: 0.75rem 1rem;
  }
}
</style>

<style>
/* Drawer styles - must be unscoped for Quasar overlay drawer */
.main-mobile-drawer {
  background: var(--primary) !important;
  border-right: 1px solid rgba(192, 192, 192, 0.15) !important;
  width: 250px !important;
}

.main-mobile-drawer .drawer-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem 1.25rem;
  border-bottom: 1px solid rgba(192, 192, 192, 0.15);
}

.main-mobile-drawer .drawer-logo {
  width: 100px;
  height: 100px;
}

.main-mobile-drawer .drawer-brand {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--white);
  letter-spacing: 0.08em;
}

.main-mobile-drawer .drawer-list {
  padding: 0.5rem;
}

.main-mobile-drawer .q-item {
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

.main-mobile-drawer .q-item:hover {
  color: var(--accent);
  background: rgba(201, 162, 39, 0.1);
}

.main-mobile-drawer .q-item.q-router-link--active {
  color: var(--accent);
  background: rgba(201, 162, 39, 0.1);
}

.main-mobile-drawer .drawer-icon {
  color: var(--accent);
}

.main-mobile-drawer .drawer-cta {
  color: var(--accent);
  font-weight: 600;
}
</style>

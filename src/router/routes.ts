import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/IndexPage.vue') }],
  },
  {
    path: '/book',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/BookPage.vue') }],
  },
  {
    path: '/ticket/:token',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/TicketPage.vue') }],
  },
  {
    path: '/admin',
    component: () => import('layouts/AuthLayout.vue'),
    children: [{ path: 'login', component: () => import('pages/admin/LoginPage.vue') }],
  },
  {
    path: '/admin/dashboard',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [{ path: '', component: () => import('pages/admin/DashboardPage.vue') }],
  },
  {
    path: '/admin/appointments',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [{ path: '', component: () => import('pages/admin/AllAppointmentsPage.vue') }],
  },
  {
    path: '/admin/create',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [{ path: '', component: () => import('pages/admin/CreateAppointmentPage.vue') }],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;

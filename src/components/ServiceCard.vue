<template>
  <div class="service-card">
    <q-icon :name="icon" size="2.5rem" class="service-card-icon" />
    <h3 class="service-card-name">{{ name }}</h3>
    <p class="service-card-desc">{{ description }}</p>
    <div class="service-card-price">${{ price.toFixed(2) }}</div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  name: string;
  description: string;
  price: number;
  icon: string;
}

defineProps<Props>();
</script>

<style scoped>
.service-card {
  background: var(--dark-gray);
  border: 1px solid var(--secondary);
  border-radius: 4px;
  padding: 2rem 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
  cursor: default;
}

.service-card:hover {
  border-color: var(--accent);
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(201, 162, 39, 0.15);
}

.service-card-icon {
  color: var(--secondary);
  transition: color 0.3s ease;
  margin-bottom: 1rem;
}

.service-card:hover .service-card-icon {
  color: var(--accent);
}

.service-card-name {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--white);
  margin-bottom: 0.5rem;
  letter-spacing: 0.05em;
}

.service-card-desc {
  color: var(--secondary);
  font-size: 0.85rem;
  font-weight: 300;
  margin-bottom: 1.25rem;
  line-height: 1.5;
}

.service-card-price {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  color: var(--accent);
  font-weight: 700;
}
</style>

<template>
  <q-page>
    <section class="hero">
      <div class="hero-decoration"></div>
      <div class="hero-bg-image" :style="{ backgroundImage: `url(${heroBg})` }"></div>
      <div class="hero-content">
        <img :src="logoUrl" alt="Alfredito Barber Studio" class="hero-logo" />
        <h1 class="hero-headline">
          <span class="headline-line-1">Más que un corte,</span>
          <span class="headline-line-2">UNA EXPERIENCIA</span>
        </h1>
        <p class="hero-tagline">Precisión. Estilo. Confianza.</p>
        <p class="hero-description">
          En Alfredito Barber Studio, combinamos técnica, pasión y atención al detalle para realzar
          tu mejor versión.
        </p>
        <q-btn
          unelevated
          color="accent"
          text-color="primary"
          class="hero-cta"
          icon="event"
          label="Reserva tu cita"
          @click="$router.push('/book')"
        />
        <div class="hero-features">
          <div v-for="f in features" :key="f.label" class="feature">
            <q-icon :name="f.icon" size="1.75rem" />
            <span v-html="f.label"></span>
          </div>
        </div>
      </div>
    </section>

    <section id="servicios" class="services-section">
      <h2 class="section-title">Servicios</h2>
      <p class="section-subtitle">Elige tu experiencia</p>
      <div class="gold-divider"></div>

      <div class="services-grid">
        <ServiceCard
          v-for="service in services"
          :key="service.name"
          :name="service.name"
          :description="service.description"
          :price="service.price"
          :icon="service.icon"
        />
      </div>
    </section>

     <section id="galeria" class="gallery-section">
       <h2 class="section-title">Galería</h2>
       <p class="section-subtitle">Nuestros trabajos</p>
       <div class="gold-divider"></div>

       <div class="gallery-grid">
         <div v-for="(img, i) in galleryImages" :key="i" class="gallery-item">
           <img :src="img" :alt="'Corte ' + (i + 1)" class="gallery-img" />
         </div>
       </div>
     </section>

    <footer class="footer">
      <p>© {{ new Date().getFullYear() }} Barbería Alfredito — Todos los derechos reservados</p>
    </footer>

    <FloatingButton />
  </q-page>
</template>

<script setup lang="ts">
import ServiceCard from 'components/ServiceCard.vue';
import FloatingButton from 'components/FloatingButton.vue';
import logoUrl from 'src/assets/logoAlfredito.png';
import heroBg from 'src/assets/logoAlfredito.png';

const galleryImages = [
  new URL('src/assets/corte 1.jpg', import.meta.url).href,
  new URL('src/assets/corte 2.jpg', import.meta.url).href,
  new URL('src/assets/corte 3 .jpg', import.meta.url).href,
  new URL('src/assets/corte 4.jpg', import.meta.url).href,
  new URL('src/assets/corte 5.jpg', import.meta.url).href,
  new URL('src/assets/corte 6.jpg', import.meta.url).href,
];

const features = [
  { icon: 'content_cut', label: 'Cortes<br/>Premium' },
  { icon: 'face', label: 'Barbas<br/>Perfectas' },
  { icon: 'local_bar', label: 'Productos<br/>de Calidad' },
  { icon: 'workspace_premium', label: 'Atención<br/>Personalizada' },
];

const services = [
  {
    name: 'Afeitar',
    description: 'Afeitado clásico con toalla caliente y navaja profesional',
    price: 100.0,
    icon: 'content_cut',
  },
  {
    name: 'Corte Normal',
    description: 'Corte de cabello clásico con acabado profesional',
    price: 250.0,
    icon: 'content_cut',
  },
  {
    name: 'Corte Premium',
    description: 'Corte + barba + styling con productos premium',
    price: 350.0,
    icon: 'workspace_premium',
  },
];

</script>

<style scoped>
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
  background: var(--primary);
  padding: 6rem 1.5rem 4rem;
}

.hero-bg-image {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 50%;
  height: 80%;
  background-size: cover;
  background-position: center;
  opacity: 0.15;
  pointer-events: none;
}

@media (max-width: 768px) {
  .hero-bg-image {
    display: none;
  }
}

.hero-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 60% 50% at 85% 20%, rgba(201, 162, 39, 0.08), transparent 60%),
    radial-gradient(ellipse 50% 40% at 15% 90%, rgba(192, 192, 192, 0.04), transparent 70%);
}

.hero-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 640px;
  margin-left: clamp(1rem, 8vw, 6rem);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
}

.hero-logo {
  width: clamp(120px, 16vw, 180px);
  height: auto;
  filter: drop-shadow(0 4px 20px rgba(201, 162, 39, 0.25));
  margin-bottom: 0.5rem;
}

.hero-headline {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
}

.headline-line-1 {
  font-family: var(--font-sans);
  font-weight: 300;
  font-size: clamp(1.5rem, 3.5vw, 2.25rem);
  color: var(--secondary);
  letter-spacing: 0.04em;
  line-height: 1.1;
}

.headline-line-2 {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: clamp(2.75rem, 7vw, 4.75rem);
  color: var(--white);
  letter-spacing: 0.02em;
  line-height: 0.95;
  text-transform: uppercase;
}

.hero-tagline {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: clamp(0.95rem, 1.4vw, 1.15rem);
  color: var(--accent);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin: 0.25rem 0 0.5rem;
}

.hero-description {
  font-family: var(--font-sans);
  font-weight: 400;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--secondary);
  opacity: 0.85;
  max-width: 420px;
  margin: 0;
}

.hero-cta {
  font-size: 0.95rem;
  font-weight: 700;
  padding: 0.95rem 2.25rem;
  border-radius: 4px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: all 0.3s ease;
  margin-top: 0.5rem;
}

.hero-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(201, 162, 39, 0.45);
}

.hero-features {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 2rem;
  margin-top: 1.5rem;
}

.feature {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--secondary);
  transition: color 0.25s ease;
  cursor: default;
}

.feature .q-icon {
  color: var(--secondary);
  transition: color 0.25s ease;
}

.feature:hover,
.feature:hover .q-icon {
  color: var(--accent);
}

.feature span {
  font-family: var(--font-sans);
  font-weight: 500;
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-align: center;
  line-height: 1.3;
}

@media (max-width: 768px) {
  .hero {
    padding: 5rem 1.25rem 3rem;
    justify-content: center;
  }

  .hero-content {
    margin-left: 0;
    align-items: center;
    text-align: center;
    gap: 1rem;
  }

  .hero-description {
    text-align: center;
  }

  .hero-features {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
    width: 100%;
    max-width: 320px;
  }
}

.services-section {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 6rem 1.5rem;
  background: var(--dark-gray);
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.gallery-section {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 6rem 1.5rem;
  background: var(--primary);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
}

.gallery-item {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(192, 192, 192, 0.2);
  transition: border-color 0.3s ease;
}

.gallery-item:hover {
  border-color: var(--accent);
}

.gallery-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.gallery-item:hover .gallery-img {
  transform: scale(1.05);
}

.footer {
  padding: 1.5rem;
  text-align: center;
  background: var(--primary);
  border-top: 1px solid rgba(192, 192, 192, 0.15);
}

.footer p {
  color: var(--secondary);
  font-size: 0.75rem;
  font-weight: 300;
  letter-spacing: 0.05em;
  opacity: 0.6;
}

@media (max-width: 600px) {
  .services-section,
  .gallery-section {
    padding: 4rem 1rem;
  }

  .services-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
}
</style>

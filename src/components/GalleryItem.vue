<template>
  <div class="gallery-item">
    <q-icon name="content_cut" size="3rem" class="gallery-item-icon" />
    <div class="gallery-item-overlay">
      <q-icon name="zoom_in" size="1.5rem" />
    </div>
  </div>
</template>

<style scoped>
.gallery-item {
  aspect-ratio: 1;
  background: var(--dark-gray);
  border: 1px solid rgba(192, 192, 192, 0.2);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.gallery-item:hover {
  border-color: var(--accent);
}

.gallery-item-icon {
  color: var(--secondary);
  opacity: 0.4;
  transition: all 0.3s ease;
}

.gallery-item:hover .gallery-item-icon {
  color: var(--accent);
  opacity: 0.2;
}

.gallery-item-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.gallery-item-overlay .q-icon {
  color: var(--accent);
}

.gallery-item:hover .gallery-item-overlay {
  opacity: 1;
}
</style>

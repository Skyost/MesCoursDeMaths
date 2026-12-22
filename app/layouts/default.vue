<script setup lang="ts">
const theme = useUpdateTheme()
</script>

<template>
  <Html :data-bs-theme="theme">
    <nuxt-loading-indicator color="#ff95c9" />
    <page-navbar />
    <main class="wrapper">
      <slot />
    </main>
    <page-footer />
  </Html>
</template>

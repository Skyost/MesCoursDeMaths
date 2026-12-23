<script setup lang="ts">
const route = useRoute()
const theme = useUpdateTheme()
</script>

<template>
  <Html :data-bs-theme="theme">
    <nuxt-loading-indicator color="#ff95c9" />
    <page-navbar />
    <main :class="{ wrapper: !route.meta.fullWidth }">
      <slot />
    </main>
    <page-footer :class="{ 'border-top-0': route.meta.fullWidth }" />
  </Html>
</template>

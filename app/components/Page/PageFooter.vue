<script setup lang="ts">
import siteMeta from '~/site/meta'
</script>

<template>
  <footer class="wrapper">
    <span>{{ siteMeta.author }}, professeur agrégé de mathématiques</span>
    <nuxt-link to="/a-propos/#contact">Contact</nuxt-link>
    <nuxt-link to="/#licence">CC BY-NC-SA 4.0</nuxt-link>
    <current-commit-sha class="version" />
  </footer>
</template>

<style lang="scss" scoped>
footer {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  border-top: 2px solid;
  padding: 24px 0;
  font-size: 0.94rem;
}

span {
  margin-right: auto;
}

.version {
  width: 100%;
  font-size: 0.8rem;
}
</style>

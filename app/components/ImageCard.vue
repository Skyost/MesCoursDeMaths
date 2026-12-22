<script setup lang="ts">
withDefaults(defineProps<{
  to: string
  subtitle?: string | undefined
  title?: string | undefined
  image?: string | undefined
}>(), {
  subtitle: undefined,
  title: undefined,
  image: undefined
})
</script>

<template>
  <nuxt-link
    class="image-card"
    :to="to"
  >
    <b-row>
      <b-col
        v-if="image"
        cols="3"
      >
        <img
          class="image"
          :src="image"
          :alt="title || subtitle"
        >
      </b-col>
      <b-col :cols="image ? '9' : '12'">
        <span
          v-if="subtitle"
          class="subtitle"
          v-text="subtitle"
        />
        <h2
          v-if="title"
          class="title"
          v-text="title"
        />
        <slot />
      </b-col>
    </b-row>
  </nuxt-link>
</template>

<style lang="scss" scoped>
.image-card {
  display: block;
  background: var(--paper);
  padding: 18px;
  border: 2px solid;
  box-shadow: 4px 4px;
  border-radius: 5px;
  text-decoration: none;
  height: 100%;
}

.image {
  width: 100%;
  max-height: 80px;
  object-fit: contain;
}

.title {
  margin: 10px 0 0;
  font-size: 1.35rem;
  hyphens: auto;
}

.subtitle {
  font-weight: 700;
  box-shadow: inset 0 -0.5em var(--cover);
}

[data-bs-theme='dark'] .subtitle {
  box-shadow: none;
  color: var(--cover);
}
</style>

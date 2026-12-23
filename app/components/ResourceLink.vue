<script setup lang="ts">
defineProps<{
  to: string
  name: string
  image: string
  stacked?: boolean
}>()
</script>

<template>
  <a
    class="resource"
    :class="{ stacked }"
    :href="to"
  >
    <img
      :src="image"
      alt=""
      width="80"
      height="80"
    >
    <span>
      <strong>{{ name }}</strong>
      <slot />
    </span>
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
    >
      <path
        d="M5 19 19 5M5 5h14v14"
        stroke="currentColor"
        stroke-width="2.7"
        stroke-linejoin="round"
        fill="none"
      />
    </svg>
  </a>
</template>

<style lang="scss" scoped>
.resource {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: clamp(15px, 1.5vw, 22px);
  height: 100%;
  padding: 21px 6px 21px 0;
  font-size: 1.03rem;
  line-height: 1.43;
  text-decoration: none;
  text-wrap: pretty;

  &:is(:hover, :focus-visible) strong {
    text-decoration: underline 2px;
  }
}

img {
  width: clamp(60px, 5.65vw, 80px);
  height: auto;
}

strong {
  display: block;
  font-weight: 820;
  letter-spacing: -0.035em;
  font-size: clamp(1.2rem, 1.5vw, 1.42rem);
  line-height: 1.2;
  margin-bottom: 6px;
}

@media (width > 900px) {
  .stacked {
    grid-template-columns: 1fr auto;
    align-content: start;
    row-gap: 12px;

    span {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
}

@media (width <= 600px) {
  .resource {
    gap: 12px;
    padding: 18px 0;
    font-size: 0.97rem;
  }

  img {
    width: clamp(42px, 13vw, 60px);
    align-self: start;
  }

  svg {
    width: 18px;
    align-self: start;
  }

  strong {
    font-size: 1.12rem;
  }
}
</style>

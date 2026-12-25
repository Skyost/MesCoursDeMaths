<script setup lang="ts">
import siteMeta from '~/site/meta'
</script>

<template>
  <header>
    <nav
      class="wrapper"
      aria-label="Navigation principale"
    >
      <nuxt-link
        class="brand"
        to="/"
        :aria-label="siteMeta.title"
      >
        <img
          src="/images/notebook.svg"
          width="42"
          height="42"
          alt=""
        >
        <span>{{ siteMeta.title }}</span>
      </nuxt-link>
      <nuxt-link
        class="action"
        to="/cours/"
      >
        <icon name="bi:search" /> Cours
      </nuxt-link>
      <nuxt-link to="/a-propos/">À propos</nuxt-link>
    </nav>
  </header>
</template>

<style lang="scss" scoped>
header {
  background: var(--paper);
  border-bottom: 3px solid;
}

nav {
  display: flex;
  align-items: center;
  gap: clamp(16px, 2.5vw, 36px);
  min-height: clamp(64px, 7vw, 78px);
  font-weight: 650;
}

a:not(.action) {
  color: inherit;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.brand {
  display: flex;
  gap: 11px;
  align-items: center;
  margin-right: auto;
  font: 400 clamp(18px, 2.1vw, 30px) / 1 var(--display);
  letter-spacing: -0.06em;

  img {
    transform: rotate(-8deg);
  }

  @media (width <= 560px) {
    gap: 6px;
    max-width: 9em;

    img {
      width: 32px;
    }
  }

  @media (width < 420px) {
    span {
      display: none;
    }
  }
}
</style>

<script setup lang="ts">
import type { Grade } from '~/types'
import { getGradeOrdinal } from '~/site/grades'
import { getGradeRoute } from '~/site/lessons'

defineProps<{
  grade: Grade
  grades: Grade[]
}>()
</script>

<template>
  <section class="banner">
    <div class="wrapper">
      <div class="heading">
        <nuxt-link
          class="back"
          to="/cours/"
        >
          <icon name="bi:arrow-left" />
          Toutes les classes
        </nuxt-link>
        <h1>{{ grade.name }}</h1>
      </div>
      <chapter-cover :grade="grade" />
      <nav
        v-if="grades.length"
        aria-label="Changer de classe"
      >
        <nuxt-link
          v-for="item in grades"
          :key="item.id"
          :data-grade="item.id"
          :to="getGradeRoute(item)"
          :aria-label="item.name"
        >
          <span>{{ item.short[0] }}<sup>{{ getGradeOrdinal(item) }}</sup></span>
          <small v-if="item.id === 'premiere-stmg'">STMG</small>
        </nuxt-link>
      </nav>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.banner {
  color: var(--ink);
  background-color: color-mix(in srgb, var(--cover) 68%, white);
  background-image: linear-gradient(90deg, #1715131d 1px, transparent 1px), linear-gradient(#1715131d 1px, transparent 1px);
  background-size: 35px 35px;
  border-bottom: 3px solid;
}

.wrapper {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 42%;
  grid-template-rows: 1fr auto;
  gap: 0 2%;
}

.heading {
  align-self: center;
  padding-block: clamp(24px, 2.8vw, 42px);
}

.back {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 680;

  &:hover {
    text-decoration: underline;
  }
}

h1 {
  font-size: clamp(42px, 5.65vw, 82px);
  letter-spacing: -0.065em;
  line-height: 1.05;
  margin: clamp(14px, 1.45vw, 22px) 0 0;
}

[data-grade='premiere-stmg'] h1 {
  font-size: clamp(35px, 4.65vw, 66px);
}

.cover {
  align-self: center;
  grid-column: 2;
  grid-row: 1 / 3;
}

nav {
  display: flex;
  gap: clamp(5px, 0.75vw, 12px);
  align-items: end;
  margin-bottom: -3px;
  z-index: 1;

  a {
    flex: 1;
    max-width: 76px;
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 0.26em;
    padding: 8px 0;
    background: var(--cover);
    border: 3px solid var(--ink);
    border-radius: 9px 9px 0 0;
    font: 400 clamp(18px, 1.6vw, 23px) / 1.18 var(--display);
    letter-spacing: -0.055em;
    text-decoration: none;

    &[data-grade='premiere-stmg'] {
      flex: 1.6;
      max-width: 125px;
    }

    &:is(:hover, :focus-visible) {
      padding-top: 13px;
    }

    &[aria-current='page'] {
      background: var(--bs-body-bg);
      color: var(--bs-body-color);
      border-bottom-color: var(--bs-body-bg);
      padding-block: 13px;
    }
  }

  small, sup {
    font-size: 0.59em;
  }

  sup {
    margin-left: 1px;
    top: -0.57em;
  }
}

@media (width <= 900px) {
  .wrapper {
    grid-template-columns: minmax(0, 1fr) 39%;
  }

  nav a {
    font-size: clamp(13px, 2.6vw, 18px);
  }
}

@media (width <= 740px) {
  .cover {
    grid-row: 1;
  }

  .heading {
    padding-block: 22px 26px;
  }

  .back {
    font-size: 0.88rem;
    gap: 6px;
  }

  h1 {
    font-size: 8vw;
  }

  [data-grade='premiere-stmg'] h1 {
    font-size: clamp(24px, 6vw, 42px);
  }

  nav {
    grid-column: 1 / -1;

    a {
      border-width: 2.5px;
      font-size: clamp(15px, 4.3vw, 18px);
    }
  }
}
</style>

<script setup lang="ts">
import type { CatalogueGrade } from '~/types'
import { gradeDiagrams, getGradeOrdinal } from '~/site/grades'
import { getGradeRoute } from '~/site/lessons'

defineProps<{
  grades: CatalogueGrade[]
  compact?: boolean
}>()
</script>

<template>
  <div
    class="books"
    :class="{ compact }"
  >
    <nuxt-link
      v-for="grade in grades"
      :key="grade.id"
      class="book"
      :data-grade="grade.id"
      :to="getGradeRoute(grade)"
      :aria-label="`${grade.name}, ${grade.lessons.length} chapitres`"
    >
      <span class="grade">
        {{ grade.short[0] }}<sup>{{ getGradeOrdinal(grade) }}</sup>
        <small v-if="grade.id === 'premiere-stmg'">STMG</small>
      </span>
      <svg
        class="diagram"
        viewBox="0 0 64 56"
        fill="none"
        stroke="currentColor"
        stroke-width="3.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path :d="gradeDiagrams[grade.id]" />
      </svg>
      <span class="count">{{ grade.lessons.length }} chapitres <icon name="bi:arrow-right" /></span>
    </nuxt-link>
  </div>
</template>

<style lang="scss" scoped>
.books {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 1.6vw, 24px);

  @media (width > 1080px) {
    &:not(.compact) {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }

  @media (width <= 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.book {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  color: var(--ink);
  border: 3px solid;
  border-radius: 3px 10px 10px 3px;
  background: var(--cover);
  box-shadow: 5px 5px;
  padding: 16px 13px 15px 23px;
  min-height: 184px;
  text-decoration: none;

  &::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    border-right: 2px solid;
    width: 10px;
    background: repeating-linear-gradient(135deg, transparent 0 4px, currentcolor 4px 5.5px);
  }
}

.diagram {
  width: 58px;
  height: 53px;
  transform: rotate(8deg);
  overflow: visible;
  align-self: flex-end;
  margin-right: 5px;
}

.grade {
  font: 400 clamp(42px, 4vw, 51px) / 0.9 var(--display);
  letter-spacing: -0.07em;

  small {
    font-size: 0.33em;
    letter-spacing: -0.05em;
  }

  sup {
    top: -0.73em;
    font-size: 0.49em;
    margin-left: 3px;
    letter-spacing: -0.05em;
  }
}

.count {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 650;
}

@media (width <= 600px) {
  .book {
    min-height: 152px;
    padding: 13px 8px 13px 17px;
  }

  .diagram {
    width: 48px;
    height: 44px;
  }

  .count {
    font-size: clamp(12px, 3.5vw, 14px);
  }
}

.compact {
  flex: 1;
  row-gap: 24px;

  .book {
    container-type: inline-size;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: start;
    min-height: 139px;
    padding: 21px 17px 14px 25px;
  }

  .grade {
    font-size: clamp(28px, 27cqi, 49px);
  }

  .diagram {
    width: clamp(30px, 30cqi, 55px);
    height: auto;
    margin-right: 1px;
    align-self: start;
  }

  .count {
    align-self: end;
    grid-column: 1 / -1;
  }

  @media (width <= 740px) {
    .book {
      padding: 16px 10px 12px 19px;
      min-height: 114px;
    }

    .grade {
      font-size: min(38px, 27cqi);
    }

    .diagram {
      width: min(42px, 30cqi);
    }
  }

  @media (width <= 600px) {
    row-gap: 18px;
  }
}
</style>

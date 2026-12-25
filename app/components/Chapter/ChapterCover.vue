<script setup lang="ts">
import type { Grade } from '~/types'
import { gradeDiagrams } from '~/site/grades'

defineProps<{ grade: Grade }>()
</script>

<template>
  <div
    class="cover"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 530 285"
      fill="none"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <defs>
        <pattern
          id="dots"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="2"
            cy="2"
            r="1.25"
            fill="currentColor"
            stroke="none"
          />
        </pattern>
        <path
          id="glint"
          d="M0-22Q3-3 19 0Q3 3 0 22Q-3 3-19 0Q-3-3 0-22Z"
        />
      </defs>
      <ellipse
        cx="273"
        cy="257"
        rx="202"
        ry="12"
        fill="url(#dots)"
        stroke="none"
      />
      <path d="M105 54l-9-18M126 46l3-23M389 56l10-17M402 70l21-10" />
      <use
        href="#glint"
        transform="translate(43 108) scale(.8)"
        fill="#ffe357"
      />
      <use
        href="#glint"
        transform="translate(463 91) scale(.88)"
        fill="white"
      />
      <use
        href="#glint"
        transform="translate(141 83) scale(.56)"
        fill="white"
      />
      <path d="M32 188L20 202l18 3-14 16" />
      <g transform="translate(267 137) rotate(9)">
        <rect
          x="-76"
          y="-99"
          width="176"
          height="209"
          rx="12"
          fill="currentColor"
        />
        <rect
          x="-81"
          y="-105"
          width="176"
          height="209"
          rx="12"
          fill="#fffef9"
        />
        <path
          d="M-59 98H79Q89 98 89 89V-84"
          stroke-width="2.3"
        />
        <path
          d="M-48 103V126L-34 116L-21 126V103Z"
          fill="#ff95c9"
        />
        <rect
          x="-91"
          y="-112"
          width="176"
          height="202"
          rx="10"
          fill="var(--cover)"
          stroke-width="5"
        />
        <path
          d="M-65-110V88"
          stroke-width="3"
        />
        <rect
          x="53"
          y="-112"
          width="14"
          height="202"
          fill="#fffef9"
          stroke-width="3.5"
        />
        <g
          v-for="i in 8"
          :key="i"
          :transform="`translate(-78 ${i * 23 - 113})`"
        >
          <circle
            r="5.3"
            fill="white"
            stroke-width="3"
          />
          <path
            d="M0 0h-24q-9-12 8-12h3"
            stroke-width="5.2"
          />
        </g>
        <rect
          x="-47"
          y="-86"
          width="81"
          height="37"
          rx="4"
          fill="white"
          stroke-width="3.4"
        />
        <path
          d="M-35-74H22M-35-62H8"
          stroke-width="2.8"
        />
        <path
          :d="gradeDiagrams[grade.id]"
          transform="translate(-49 -19) scale(1.34)"
          stroke-width="3.4"
        />
      </g>
    </svg>
    <img
      class="delta"
      src="/images/delta.svg"
      alt=""
      width="120"
      height="100"
    >
    <img
      class="lou"
      src="/images/lou.svg"
      alt=""
      width="120"
      height="100"
    >
  </div>
</template>

<style lang="scss" scoped>
.cover {
  position: relative;
  color: var(--ink);

  svg {
    display: block;
    width: 100%;
  }

  img {
    position: absolute;
    height: auto;
  }
}

.delta {
  bottom: 5%;
  left: 9%;
  width: 32%;
  transform: rotate(-6deg);
}

.lou {
  right: 4%;
  bottom: 4%;
  width: 33%;
  transform: rotate(9deg);
}
</style>

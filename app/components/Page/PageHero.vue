<script setup lang="ts">
defineProps<{ image: string }>()
</script>

<template>
  <section class="hero">
    <div class="wrapper">
      <div>
        <slot />
      </div>
      <img
        :src="image"
        width="570"
        height="414"
        alt=""
      >
    </div>
  </section>
</template>

<style lang="scss" scoped>
.hero {
  background-color: #ffe76a;
  background-image: linear-gradient(90deg, #ad770c30 1px, transparent 1px), linear-gradient(#ad770c30 1px, transparent 1px);
  background-size: 35px 35px;
  border-bottom: 3px solid;
  color: var(--ink);

  .wrapper {
    display: grid;
    grid-template-columns: 1.18fr 1fr;
    align-items: center;
    gap: 2%;
    padding-block: 14px 18px;
  }

  :slotted(h1) {
    font-size: clamp(42px, 5.65vw, 82px);
    letter-spacing: -0.065em;
    line-height: 0.98;
    margin: 0;
  }

  :slotted(p) {
    font-size: clamp(17px, 1.5vw, 20px);
    font-weight: 600;
    margin: 18px 0 24px;
    line-height: 1.3;
    text-wrap: balance;
  }

  img {
    width: 95%;
    height: auto;
    justify-self: center;
  }
}

@media (width <= 740px) {
  .hero {
    .wrapper {
      display: block;
      position: relative;
      padding-block: 34px 29px;
    }

    img {
      position: absolute;
      width: min(35%, 20vw + 51px);
      right: -2%;
      top: 16px;
    }

    :slotted(h1) {
      font-size: var(--mobile-title-size, 7.8vw);
    }

    :slotted(p) {
      margin: 25px 0 17px;
    }
  }
}
</style>

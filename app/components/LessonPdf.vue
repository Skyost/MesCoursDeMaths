<script setup lang="ts">
import { getPdfVariant } from '~/site/pdf'

defineProps<{ pdf: string }>()

const open = ref(false)
const variants = [
  { title: 'Cours complet', student: false },
  { title: 'À compléter en classe', student: true }
]
</script>

<template>
  <div>
    <button
      class="action"
      type="button"
      @click="open = true"
    >
      <icon name="bi:download" /> Le cours en PDF
    </button>
    <b-modal
      v-model="open"
      title="Le cours en PDF"
      no-footer
      header-close-label="Fermer"
    >
      <section
        v-for="variant in variants"
        :key="variant.title"
        class="mb-4"
      >
        <h3 class="fs-5">
          {{ variant.title }}
        </h3>
        <div class="d-flex flex-wrap gap-3">
          <a
            class="action"
            :href="getPdfVariant(pdf, variant.student, false)"
          >
            <icon name="bi:palette" /> Couleur
          </a>
          <a
            class="action print"
            :href="getPdfVariant(pdf, variant.student, true)"
          >
            <icon name="bi:printer" /> Noir et blanc
          </a>
        </div>
      </section>
    </b-modal>
  </div>
</template>

<style lang="scss" scoped>
.print {
  background: white;
}
</style>

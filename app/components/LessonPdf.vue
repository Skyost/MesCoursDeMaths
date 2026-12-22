<script setup lang="ts">
defineProps<{ pdf: string }>()

const open = ref(false)
const variants = [
  { title: 'Cours complet', suffix: '' },
  { title: 'À compléter en classe', suffix: '-eleve' }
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
        :key="variant.suffix"
        class="mb-4"
      >
        <h3 class="fs-5">
          {{ variant.title }}
        </h3>
        <div class="d-flex flex-wrap gap-3">
          <a
            class="action"
            :href="pdf.replace(/\.pdf$/, `${variant.suffix}.pdf`)"
          >
            <icon name="bi:palette" /> Couleur
          </a>
          <a
            class="action print"
            :href="pdf.replace(/\.pdf$/, `${variant.suffix}-impression.pdf`)"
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

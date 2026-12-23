<script setup lang="ts">
import type { Resource } from '~/types'

defineProps<{ resources: Resource[] }>()
const dialog = useTemplateRef('dialog')
</script>

<template>
  <button
    type="button"
    class="action resources"
    aria-haspopup="dialog"
    @click="dialog?.showModal()"
  >
    <icon name="bi:paperclip" />
    Autres ressources
  </button>
  <dialog
    ref="dialog"
    aria-labelledby="resources-title"
    closedby="any"
  >
    <div class="top">
      <h2 id="resources-title">
        Autres ressources
      </h2>
      <form method="dialog">
        <button
          aria-label="Fermer"
          class="action"
          autofocus
        >
          <icon name="bi:x-lg" />
        </button>
      </form>
    </div>
    <ul>
      <li
        v-for="resource in resources"
        :key="resource.url"
      >
        <a :href="resource.url">
          <span>
            <strong>{{ resource.name }}</strong>
            {{ resource.description }}
          </span>
          <icon
            v-if="resource.url.endsWith('.pdf')"
            name="bi:file-earmark-pdf"
          />
          <icon
            v-else
            name="bi:arrow-up-right"
          />
        </a>
      </li>
    </ul>
  </dialog>
</template>

<style lang="scss" scoped>
.resources {
  background: var(--cover);
  min-height: 48px;
  font-size: 1.03rem;
  gap: 7px;
  border-width: 2.5px;

  .vue-icon {
    font-size: 1.35em;
  }
}

dialog {
  width: min(91%, 720px);
  max-height: 80dvh;
  border: 3px solid;
  border-radius: 6px;
  background: var(--bs-body-bg);
  color: var(--bs-body-color);
  box-shadow: 6px 6px var(--ink);
  padding: 0;
  overscroll-behavior: contain;

  &::backdrop {
    background: #17151380;
  }

  .top {
    background: var(--cover);
    color: var(--ink);
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 18px 5%;
    border-bottom: 3px solid;
  }

  h2 {
    margin: 0;
    font-size: clamp(20px, 3.2vw, 29px);
  }

  button {
    background: white;
    padding: 10px;
  }

  ul {
    list-style: none;
    padding: 0 5%;
    margin: 0;
  }

  li + li {
    border-top: 1px solid;
  }

  a {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 16px;
    padding-block: 16px;
    font-size: 1rem;
    text-decoration: none;
    text-wrap: pretty;

    &:hover strong {
      text-decoration: underline;
    }

    .vue-icon {
      font-size: 1.5rem;
    }
  }

  strong {
    display: block;
    font-size: 1.1rem;
  }
}

@media (width <= 740px) {
  .resources {
    min-height: 38px;
    font-size: 0.9rem;
    padding-inline: 9px;
    gap: 4px;
  }
}
</style>

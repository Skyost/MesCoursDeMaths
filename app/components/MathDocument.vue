<script setup lang="ts">
defineProps<{ body: string }>()

const route = useRoute()
const root = useTemplateRef('root')
const image = shallowRef<HTMLImageElement>()
const open = ref(false)

const revealCorrection = () => {
  if (!/^#correction-\d+$/.test(route.hash)) {
    return
  }
  const details = root.value?.querySelector<HTMLDetailsElement>(route.hash)
  if (details) {
    details.open = true
    details.scrollIntoView()
  }
}

onMounted(revealCorrection)
watch(() => route.hash, revealCorrection)

// Delegate interactions so that each lesson only needs one set of listeners.
const activate = (event: MouseEvent | KeyboardEvent) => {
  const target = event.target
  if (target instanceof HTMLImageElement && target.matches('[role="button"]')) {
    event.preventDefault()
    image.value = target
    open.value = true
  }
  else if (event.type === 'click' && target instanceof HTMLElement) {
    const exercise = target.closest('.print-exercise')?.previousElementSibling
    if (exercise) {
      exercise.classList.add('printing')
      window.addEventListener('afterprint', () => exercise.classList.remove('printing'), { once: true })
      window.print()
    }
  }
}
</script>

<template>
  <div class="math-document">
    <div
      ref="root"
      class="math-document-content"
      @click="activate"
      @keydown.enter="activate"
      @keydown.space="activate"
      v-html="body"
    />
    <b-modal
      id="image-modal"
      v-model="open"
      title="Figure"
      header-close-label="Fermer"
      cancel-title="Fermer"
      size="xl"
    >
      <img
        v-if="image"
        :src="image.src"
        :alt="image.alt"
      >
      <template #ok>
        <a
          class="action"
          :href="image?.src"
          download
        >Télécharger l’image</a>
      </template>
    </b-modal>
  </div>
</template>

<style lang="scss">
@import 'katex/dist/katex.min.css';

#image-modal .modal-body {
  text-align: center;
  background: white;

  img {
    width: 100%;
    max-height: 65vh;
    object-fit: contain;
  }
}

.math-document {
  counter-reset: chapter;

  .math-document-content {
    .doctitle,
    .docnumber {
      display: none;
    }

    h2 {
      display: flex;
      gap: 14px;
      align-items: center;
      margin: 38px 0 28px;
      font-size: clamp(1.45rem, 2.4vw, 2.1rem);
      scroll-margin: 24px;
      counter-increment: chapter;
      counter-reset: subsection;

      &::before {
        content: counter(chapter, upper-roman);
        flex: none;
        display: grid;
        place-items: center;
        width: 2em;
        height: 2em;
        border: 2px solid;
        border-radius: 50%;
        color: var(--ink);
        background-color: var(--lemon);
        box-shadow: 3px 3px;
        font-size: 0.6em;
      }
    }

    h3 {
      font-size: 1.35rem;
      margin: 25px 0;
      counter-increment: subsection;

      &::before {
        content: counter(subsection) '. ';
      }
    }

    img {
      max-width: 100%;
      height: auto;
    }

    img[role='button'] {
      cursor: zoom-in;
    }

    table {
      display: block;
      max-width: 100%;
      overflow-x: auto;
      border-collapse: collapse;
      margin-bottom: 12px;
    }

    td, th {
      padding: 6px;
      border: 1px solid;
    }

    .katex-display {
      overflow: auto hidden;
      padding-block: 4px;
    }

    .src,
    .box-src {
      font-size: 0.8em;
      text-align: right;
      margin-bottom: 0.5rem;
    }

    p:has(> br:first-child + .dotline:last-child) {
      width: 100%;
    }

    .dotline {
      display: inline-block;
      min-height: 1.5em;
      width: var(--dotline-width, 100%);
      margin-right: 0.25rem;
      border-bottom: 1.5px dotted var(--bs-body-color);

      // Keep the spacing of blanks that used to inherit KaTeX's font size.
      &.dotline-math {
        font-size: 1.21em;
      }
    }

    .framed {
      border: 1px solid black;
      margin-bottom: 1rem;

      p,
      img {
        margin-bottom: 0 !important;
      }
    }

    ol, ul {
      padding-left: 1.5rem;
      margin-bottom: 1rem;

      li {
        padding-left: 1rem;

        &::marker {
          font-weight: bold;
        }

        > *:only-child {
          margin-bottom: 0;
        }
      }
    }

    ol > li > ol {
      list-style-type: lower-alpha;
    }

    ul li {
      list-style-type: '— ';
    }

    ol > li > p:first-child > .katex-display:only-child > .katex > .katex-html > .base,
    ul > li > p:first-child > .katex-display:only-child > .katex > .katex-html > .base {
      vertical-align: top;
    }

    .center {
      text-align: center;
    }

    .flex-grow {
      flex-grow: 1;
    }

    .col {
      min-width: 0;

      --column-size: 0.5;

      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      flex-grow: var(--column-size);
      flex-shrink: var(--column-size);

      .text-center {
        align-self: center;
      }

      .text-end {
        align-self: flex-end;
      }

      img {
        max-width: 100%;
      }
    }
  }

  [class^='bubble-'] {
    // Limit horizontal scrolling to wide content (tables and long equalities).
    > :is(p, ul, ol, figure) {
      max-width: 100%;
      overflow-x: auto;
    }

    background-color: var(--paper);
    margin-block: 30px;
    border: 2px solid;
    border-radius: 3px;
    padding: 0 18px 14px;
    display: flow-root;
    overflow-wrap: anywhere;

    > :last-child {
      margin-bottom: 0;
    }

    > :is(.row, .text-center, .center, .framed) {
      max-width: 100%;
      overflow-x: auto;
    }

  }

  .box-title {
    width: fit-content;
    border: 2px solid;
    padding: 0.25em 0.6em;
    font: 400 0.95rem/1.3 var(--display);
    letter-spacing: -0.035em;
    color: var(--ink);
    background-color: var(--label, var(--lemon));
    margin: -1.05em 0 0.85em -5px;

    &::before {
      content: '';
      display: inline-block;
      width: 2.9em;
      height: 2.45em;
      margin: -0.85em 0.28em -0.74em -1.65em;
      background: var(--character) center / contain no-repeat;
    }
  }

  .bubble-objectives .box-title::before, .bubble-information .box-title::before {
    content: '◎';
    width: auto;
    height: auto;
    margin: 0 0.45em 0 0;
    background: none;
  }

  .bubble-information {
    --label: var(--pink);

    border-radius: 10px;

    .box-title::before {
      content: 'ⓘ';
    }
  }

  .bubble-example {
    --label: var(--lilac);
    --character: url('/images/lou.svg');
  }

  .bubble-remember {
    --label: var(--sky);
    --character: url('/images/memo.svg');

    box-shadow: 4px 4px;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      inset: 0 0 auto auto;
      width: 22px;
      height: 22px;
      background: repeating-linear-gradient(45deg, transparent 0 3px, currentcolor 3px 5px);
      clip-path: polygon(0 0, 100% 0, 100% 100%);
    }
  }

  .bubble-exercise {
    --label: var(--mint);
    --character: url('/images/delta.svg');

    margin-bottom: 8px;
  }

  .print-exercise {
    float: right;
    border: none;
    text-decoration: underline;
    background: none;
    font-size: 0.88em;
    padding-block: 6px;
  }

  details {
    scroll-margin: 24px;
    margin-bottom: 36px;

    summary {
      font-weight: 650;
      font-size: 0.88em;
      background: var(--mint);
      border: 2px solid;
      color: var(--ink);
      box-shadow: 2px 2px;
      padding: 4px 10px;
      width: fit-content;
    }

    &[open] summary {
      background: var(--lemon);
    }

    .bubble-correction {
      border-style: dashed;
      margin-top: 12px;
      padding-top: 14px;
    }
  }
}

[data-bs-theme='dark'] .math-document img.tikz {
  filter: invert(1) hue-rotate(180deg);
}

// Keep text and vector figures sharp, including multi-page exercises.
@media print {
  body:has(.printing) {
    *:not(:has(.printing), .printing, .printing *) {
      display: none !important;
    }

    .chapter {
      display: block;
    }

    .printing {
      background: white;
      color: black;

      img.tikz {
        filter: none;
      }
    }
  }
}
</style>

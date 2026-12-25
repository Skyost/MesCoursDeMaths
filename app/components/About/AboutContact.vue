<script setup lang="ts">
import siteMeta from '~/site/meta'

const name = ref('')
const email = ref('')
const message = ref('')
const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')

const canSend = computed(() =>
  status.value !== 'sending' && [name.value, email.value, message.value].every(value => value.trim().length > 0)
)

const send = async () => {
  if (!canSend.value) {
    return
  }

  status.value = 'sending'
  try {
    const { load } = await import('recaptcha-v3')
    const recaptcha = await load(siteMeta.contact.recaptchaKey, { autoHideBadge: true })
    const token = await recaptcha.execute('contact')
    const response = await fetch(siteMeta.contact.url, {
      method: 'POST',
      // Apps Script expects the JSON payload as plain text.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name: name.value.trim(),
        email: email.value.trim(),
        message: message.value.trim(),
        gCaptchaResponse: token
      })
    })
    if (!response.ok) {
      status.value = 'error'
      return
    }

    name.value = ''
    email.value = ''
    message.value = ''
    status.value = 'success'
  }
  catch {
    status.value = 'error'
  }
}
</script>

<template>
  <section
    id="contact"
    class="mint-band"
  >
    <div class="wrapper">
      <div class="intro">
        <h2>Contact</h2>
        <p>
          Que vous soyez élève, collègue ou simple visiteur, n’hésitez pas à me laisser un petit message&#8239;!
        </p>
        <img
          src="/images/about/plane.svg"
          width="340"
          height="146"
          alt=""
        >
      </div>
      <form
        :action="siteMeta.contact.url"
        method="post"
        @submit.prevent="send"
        @input="status = 'idle'"
      >
        <fieldset :disabled="status === 'sending'">
          <label>
            Nom
            <input
              id="name"
              v-model="name"
              autocomplete="name"
              required
            >
          </label>
          <label>
            Adresse e-mail
            <input
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              pattern=".+@.+\..+"
              required
            >
          </label>
          <label>
            Message
            <textarea
              id="message"
              v-model="message"
              rows="4"
              required
            />
          </label>
        </fieldset>
        <div class="actions">
          <small>
            Formulaire protégé par <a href="https://www.google.com/recaptcha/">reCAPTCHA</a>.
          </small>
          <button
            class="action"
            type="submit"
            :disabled="!canSend"
          >
            <icon name="bi:envelope-arrow-up-fill" />
            {{ status === 'sending' ? 'Envoi en cours…' : 'Envoyer le message' }}
          </button>
        </div>
        <div role="status">
          <p v-if="status === 'success'">
            Merci, votre message a bien été envoyé&#8239;!
          </p>
          <p v-else-if="status === 'error'">
            L’envoi a échoué. Votre message est toujours là, vous pouvez réessayer.
          </p>
        </div>
      </form>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.wrapper {
  display: grid;
  grid-template-columns: 1fr 1.65fr;
  gap: clamp(36px, 6vw, 92px);
  padding-block: var(--section-spacing);
}

h2 {
  margin-bottom: 12px;
}

.intro {
  text-wrap: pretty;

  img {
    width: min(96%, 340px);
    height: auto;
  }
}

fieldset {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 18px 24px;
  font-weight: 720;

  label:last-child {
    grid-column: 1 / -1;
  }
}

input, textarea {
  display: block;
  background: white;
  color: var(--ink);
  border: 2px solid;
  border-radius: 4px;
  width: 100%;
  margin-top: 6px;
  box-shadow: 3px 3px;
  font-weight: 450;
  padding: 9px 12px;

  &:focus {
    outline: 3px solid #5467f6;
    outline-offset: 3px;
  }
}

textarea {
  min-height: 7rem;
  resize: vertical;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
}

button {
  background: var(--pink);
  padding: 0.65em 1em;

  &:disabled {
    background: white;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
}

[role='status'] p {
  margin: 20px 0 0;
  font-weight: 680;
}

@media (width <= 900px) {
  .wrapper {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .intro {
    position: relative;

    img {
      position: absolute;
      right: 0;
      top: -12px;
      width: min(42%, 150px);
    }

    p {
      margin: 26px 0 0;
    }
  }
}

@media (width <= 600px) {
  fieldset {
    grid-template-columns: 1fr;
  }

  button {
    width: 100%;
  }
}
</style>

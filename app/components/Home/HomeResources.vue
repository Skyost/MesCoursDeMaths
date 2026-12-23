<script setup lang="ts">
const links = [
  {
    id: 'monclasseurdemaths',
    to: 'https://www.monclasseurdemaths.fr/',
    name: 'Mon classeur de maths',
    text: 'Ce petit site contient tout un tas de cours et de vidéos explicatives.'
  },
  {
    id: 'desmaths',
    to: 'https://www.desmaths.fr/cours/',
    name: 'Desmaths.fr',
    text: 'Contient également pas mal de cours intégralement consultables en ligne.'
  },
  {
    id: 'yvan-monka',
    to: 'https://www.youtube.com/c/YMONKA',
    name: 'Yvan Monka sur YouTube',
    text: 'Bien que certaines de ses vidéos soient un peu vieilles, elles restent un bon moyen pour comprendre des notions.'
  },
  {
    id: 'el-jj',
    to: 'https://www.youtube.com/c/ElJj42',
    name: 'El Jj sur YouTube',
    text: 'Une véritable mine d\'or de culture mathématique que je ne peux que recommander.'
  },
  {
    id: 'micmaths',
    to: 'https://www.youtube.com/c/Micmaths',
    name: 'Micmaths sur YouTube',
    text: 'Une autre chaîne de vulgarisation mathématique, approuvée par McFly et Carlito !'
  },
  {
    id: 'voyage-au-pays-des-maths',
    to: 'https://www.youtube.com/playlist?list=PLCwXWOyIR22veT31gK5JwmqxuVc0Uoy8a',
    name: 'Voyage au pays des maths',
    text: 'Une série de vidéos YouTube très accessible produite par ARTE sur divers thèmes mathématiques.'
  }
]
</script>

<template>
  <section class="resources">
    <h2>Liens utiles</h2>
    <p>Voici quelques sites et pages dont je recommande la visite.</p>
    <ul>
      <li
        v-for="link in links"
        :key="link.id"
      >
        <a :href="link.to">
          <img
            :src="`/images/index/${link.id}.svg`"
            alt=""
            width="80"
            height="80"
          >
          <span>
            <strong>{{ link.name }}</strong>
            {{ link.text }}
          </span>
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            aria-hidden="true"
          >
            <path
              d="M5 19 19 5M5 5h14v14"
              stroke="currentColor"
              stroke-width="2.7"
              stroke-linejoin="round"
              fill="none"
            />
          </svg>
        </a>
      </li>
    </ul>
  </section>
</template>

<style lang="scss" scoped>
.resources {
  border-top: 3px solid;
  padding-block: clamp(32px, 3vw, 46px) clamp(36px, 4.5vw, 66px);

  h2 {
    margin-bottom: 8px;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--column-gap);
    margin: 28px 0 0;
    padding: 0;
    list-style: none;
  }

  li {
    border-top: 1.5px solid;
  }

  a {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: clamp(15px, 1.5vw, 22px);
    height: 100%;
    padding: 21px 6px 21px 0;
    font-size: 1.03rem;
    line-height: 1.43;
    text-decoration: none;
    text-wrap: pretty;

    &:is(:hover, :focus-visible) strong {
      text-decoration: underline 2px;
    }
  }

  img {
    width: clamp(60px, 5.65vw, 80px);
    height: auto;
  }

  strong {
    display: block;
    font-weight: 820;
    letter-spacing: -0.035em;
    font-size: clamp(1.2rem, 1.5vw, 1.42rem);
    line-height: 1.2;
    margin-bottom: 6px;
  }
}

@media (width <= 820px) {
  .resources ul {
    grid-template-columns: 1fr;
  }
}

@media (width <= 600px) {
  .resources {
    a {
      gap: 12px;
      padding: 18px 0;
      font-size: 0.97rem;
    }

    img {
      width: clamp(42px, 13vw, 60px);
      align-self: start;
    }

    svg {
      width: 18px;
      align-self: start;
    }

    strong {
      font-size: 1.12rem;
    }
  }
}
</style>

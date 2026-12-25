<script setup lang="ts">
const projects = [
  {
    id: 'revise-tes-maths',
    to: 'https://revise.mes-cours-de-maths.fr',
    name: 'Révise tes maths !',
    text: 'Une application pour réviser au jour le jour avec des exercices classés par chapitre.'
  },
  {
    id: 'agregation',
    to: 'https://agreg.skyost.eu',
    name: 'agreg.skyost.eu',
    text: 'Tous les documents que j’ai préparés pour l’agrégation externe de mathématiques.'
  },
  {
    id: 'mathonaut',
    to: 'https://mathonaut.skyost.eu',
    name: 'Mathonaut',
    text: 'Un jeu de plateforme (volontairement difficile) où chaque calcul fait avancer un astronaute 8 bits.'
  }
]
</script>

<template>
  <section class="projects">
    <h2>Mes autres projets</h2>
    <p>
      Passionné d’informatique depuis mon plus jeune âge, j’aime (vraiment) prendre le temps de créer
      et de partager mes connaissances. Voici trois de mes projets en lien avec les mathématiques.
    </p>
    <ul>
      <li
        v-for="project in projects"
        :key="project.id"
      >
        <resource-link
          :to="project.to"
          :name="project.name"
          :image="`/images/about/${project.id}.svg`"
          stacked
        >
          {{ project.text }}
        </resource-link>
      </li>
    </ul>
  </section>
</template>

<style lang="scss" scoped>
.projects {
  border-top: 3px solid;
  padding-block: clamp(32px, 3vw, 46px) var(--section-spacing);

  h2 {
    margin-bottom: 12px;
  }

  p {
    max-width: 76ch;
    text-wrap: pretty;
  }
}

ul {
  display: grid;
  gap: clamp(28px, 4vw, 64px);
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

li {
  border-top: 1.5px solid;
}

@media (width <= 900px) {
  ul {
    display: block;
  }
}
</style>

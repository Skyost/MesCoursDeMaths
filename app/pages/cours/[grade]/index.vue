<script setup lang="ts">
import type { GradeWithLessons } from '~/types'
import { getLessonRoute } from '~/site/lessons'

const route = useRoute()
const { data: grade, status, error } = await useFetch<GradeWithLessons>(`/_api/latex/${route.params.grade}/`)
const otherResourcesModal = ref(false)
const title = computed(() => grade.value ? `Cours de ${grade.value.name}` : 'Liste des cours')
usePageHead({ title })
</script>

<template>
  <div>
    <spinner v-if="status === 'pending'" />
    <div
      v-else-if="grade"
      :data-grade="grade.id"
    >
      <nuxt-link
        class="tag mb-4"
        to="/cours/"
      >
        <icon name="bi:arrow-left" /> Toutes les classes
      </nuxt-link>
      <h1>{{ title }}</h1>
      <button
        v-if="grade.otherResources?.length"
        type="button"
        class="action mb-3"
        @click="otherResourcesModal = true"
      >
        <icon name="bi:paperclip" /> Autres ressources
      </button>
      <b-row class="justify-content-center">
        <b-col
          v-for="lesson in grade.lessons"
          :key="lesson.id"
          xs="12"
          md="6"
          lg="4"
          class="mt-3"
        >
          <image-card
            :title="lesson.name"
            :subtitle="`Chapitre ${lesson.number}`"
            :to="getLessonRoute(grade, lesson)"
            :image="`/images/${grade.id}/${lesson.id}-cours/image.svg`"
          />
        </b-col>
      </b-row>
      <b-modal
        v-if="grade.otherResources && grade.otherResources.length > 0"
        v-model="otherResourcesModal"
        title="Autres ressources"
        size="lg"
        header-close-label="Fermer"
        ok-only
        ok-title="Fermer"
        ok-variant="secondary"
      >
        <p>
          Ce niveau comporte d'autres ressources qui ne sont pas associées à un chapitre particulier.
        </p>
        <b-list-group class="mb-3">
          <b-list-group-item
            v-for="otherResource in grade.otherResources"
            :key="otherResource.url"
            :href="otherResource.url"
          >
            <span class="d-flex align-items-center gap-3">
              <span class="fs-2 resource-icon">
                <icon
                  v-if="otherResource.url.endsWith('.pdf')"
                  name="bi:file-earmark-pdf-fill"
                  class="text-danger"
                />
                <icon
                  v-else
                  name="bi:file-earmark-text-fill"
                />
              </span>
              <span>
                <strong class="d-block">{{ otherResource.name }}</strong>
                <small>{{ otherResource.description }}</small>
              </span>
            </span>
          </b-list-group-item>
        </b-list-group>
      </b-modal>
    </div>
    <div v-else>
      <error-display
        :change-title="true"
        :error="error ?? 404"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.resource-icon > :deep(*) {
  height: 1em;
  min-width: 1em;
}
</style>

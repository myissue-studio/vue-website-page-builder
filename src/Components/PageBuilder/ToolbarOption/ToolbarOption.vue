<script setup lang="ts">
import { computed } from 'vue'
import { sharedPageBuilderStore } from '../../../stores/shared-store'

// Use shared store instance
const pageBuilderStateStore = sharedPageBuilderStore

const user = computed(() => {
  const { name, image } = pageBuilderStateStore.getPageBuilderConfig?.userForPageBuilder ?? {}
  if (typeof name !== 'string' || !name) return null
  return { name, image: typeof image === 'string' && image.length > 2 ? image : null }
})
</script>

<template>
  <div v-if="user" class="pbx-navbarAvatar" :title="user.name">
    <img v-if="user.image" :src="user.image" :alt="user.name" />
    <span v-else aria-hidden="true">{{ user.name[0] }}</span>
  </div>
</template>

<script setup lang="ts">
import BaseModal from '../Modals/BaseModal.vue'
import DefaultBuilderComponents from '../../tests/DefaultComponents/DefaultBuilderComponents.vue'
import { inject } from 'vue'
const customMediaComponent = inject<object | null>('CustomMediaComponent', null)

defineProps({
  firstButtonText: {
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  show: {
    type: Boolean,
    default: false,
    required: true,
  },
  CustomBuilderComponents: {
    type: Object,
    default: null,
  },
})
const emit = defineEmits(['firstModalButtonSearchComponentsFunction'])

// first button function
const firstButtonBuilder = function () {
  emit('firstModalButtonSearchComponentsFunction')
}
</script>

<template>
  <BaseModal
    :title="title"
    maxWidth="6xl"
    :showModalBuilder="show"
    @closeMainModalBuilder="firstButtonBuilder"
    :fillHeight="!CustomBuilderComponents"
  >
    <!-- Only show custom search component if provided -->
    <div
      v-if="CustomBuilderComponents"
      class="pbx-w-full pbx-inset-x-0 pbx-bg-white pbx-overflow-x-auto pbx-pt-2 pbx-px-2"
    >
      <component :is="CustomBuilderComponents" />
    </div>
    <DefaultBuilderComponents v-else :customMediaComponent="customMediaComponent ?? undefined" />
  </BaseModal>
</template>

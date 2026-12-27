<script setup lang="ts">
import { ref, watch } from 'vue'
import EditorAccordion from '../EditorAccordion.vue'
import HtmlActionButton from './HtmlActionButton.vue'
import { sharedPageBuilderStore } from '../../../../stores/shared-store'
import { getPageBuilder } from '../../../../composables/usePageBuilder'
import { useTranslations } from '../../../../composables/useTranslations'
import { useToast } from '../../../../composables/useToast'

/** For the row of the selected picture, only when it is needed, or for the whole page. */
const props = defineProps<{
  scope: 'selection' | 'page'
}>()

const { translate } = useTranslations()
const { showToast } = useToast()
const pageBuilderService = getPageBuilder()
const pageBuilderStateStore = sharedPageBuilderStore

const isShown = ref(props.scope === 'page')
const isBusy = ref(false)
const look = () => {
  if (props.scope === 'selection') {
    isShown.value = pageBuilderService.isSelectedPictureRowUneven()
  }
}

// The spacing is in the page itself, so look again when the panel shows another value.
watch(
  () => [
    pageBuilderStateStore.getElement,
    pageBuilderStateStore.getCurrentClasses,
    pageBuilderStateStore.getFontVerticalMargin,
    pageBuilderStateStore.getFontHorizontalMargin,
    pageBuilderStateStore.getFontTopMargin,
    pageBuilderStateStore.getFontRightMargin,
    pageBuilderStateStore.getFontBottomMargin,
    pageBuilderStateStore.getFontLeftMargin,
    pageBuilderStateStore.getFontVerticalPadding,
    pageBuilderStateStore.getFontHorizontalPadding,
    pageBuilderStateStore.getFontTopPadding,
    pageBuilderStateStore.getFontRightPadding,
    pageBuilderStateStore.getFontBottomPadding,
    pageBuilderStateStore.getFontLeftPadding,
  ],
  look,
  { immediate: true, flush: 'post' },
)

const lineUp = async () => {
  if (isBusy.value) return
  isBusy.value = true
  try {
    const changed = await pageBuilderService.lineUpPictures(props.scope)
    showToast(
      translate(changed ? 'The pictures are in line' : 'All pictures are in line already'),
      'success',
    )
  } finally {
    isBusy.value = false
    look()
  }
}
</script>

<template>
  <div
    v-if="scope === 'selection' && isShown"
    class="pbx-rounded-xl pbx-border pbx-border-solid pbx-border-gray-200 pbx-bg-white pbx-p-4"
  >
    <p class="pbx-editorSectionDesc">
      {{ translate('The pictures in this row are not in line') }}
    </p>
    <HtmlActionButton
      icon="align_vertical_top"
      :label="translate('Line up pictures')"
      :hint="translate('Takes away the extra space')"
      :is-loading="isBusy"
      @click="lineUp"
    />
  </div>
  <EditorAccordion v-else-if="scope === 'page'">
    <template #title>{{ translate('Line up pictures') }}</template>
    <template #content>
      <p class="pbx-editorSectionDesc">
        {{ translate('Line up pictures description') }}
      </p>
      <HtmlActionButton
        icon="align_vertical_top"
        :label="translate('Line up all pictures')"
        :hint="translate('Takes away the extra space')"
        :is-loading="isBusy"
        @click="lineUp"
      />
    </template>
  </EditorAccordion>
</template>

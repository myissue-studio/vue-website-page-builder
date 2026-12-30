<script setup lang="ts">
import { computed } from 'vue'
import EditorAccordion from '../EditorAccordion.vue'
import HtmlActionButton from './HtmlActionButton.vue'
import { useTranslations } from '../../../../composables/useTranslations'
import { sharedPageBuilderStore } from '../../../../stores/shared-store'
import { goToSlide, readSliderPictures } from '../../../../utils/builder/slider-pictures'

defineOptions({
  name: 'SliderSettingsEditor',
})

const { translate } = useTranslations()

defineEmits<{
  open: []
}>()

const slider = computed(() => {
  // The image in the slider can change while the same element stays selected.
  void sharedPageBuilderStore.getBasePrimaryImage
  const element = sharedPageBuilderStore.getElement
  const container = element instanceof HTMLElement ? element.closest('[data-isl]') : null
  const track = container?.querySelector('.pbx-isl-t')
  if (!element || !container || !track) return null
  return {
    container,
    pictures: readSliderPictures(track),
    selected: Array.from(track.children).findIndex((slide) => slide.contains(element)),
  }
})
</script>

<template>
  <EditorAccordion :default-expanded="true">
    <template #title>{{ translate('Slider Settings') }}</template>
    <template #content>
      <template v-if="slider">
        <p class="pbx-text-xs pbx-text-gray-500 pbx-mb-2 pbx-mt-0">
          {{ translate('Click an image to select it.') }}
        </p>
        <!-- Also the images that are out of view in the slider. -->
        <div class="pbx-grid pbx-grid-cols-3 pbx-gap-2 pbx-mb-4">
          <button
            v-for="(picture, index) in slider.pictures"
            :key="index"
            type="button"
            data-slider-thumb
            class="pbx-relative pbx-block pbx-cursor-pointer pbx-overflow-hidden pbx-rounded-lg pbx-border-2 pbx-border-solid pbx-bg-gray-100 pbx-p-0"
            :class="
              slider.selected === index
                ? 'pbx-border-black'
                : 'pbx-border-transparent hover:pbx-border-gray-300'
            "
            :aria-pressed="slider.selected === index"
            :aria-label="`${translate('Image')} ${index + 1}`"
            @click="goToSlide(slider.container, index)"
          >
            <img
              :src="picture.src"
              alt=""
              class="pbx-block pbx-aspect-video pbx-w-full pbx-object-cover"
            />
            <span
              class="pbx-absolute pbx-bottom-1 pbx-left-1 pbx-flex pbx-h-5 pbx-min-w-5 pbx-items-center pbx-justify-center pbx-rounded-full pbx-bg-white pbx-text-xs pbx-font-medium pbx-text-black"
              >{{ index + 1 }}</span
            >
          </button>
        </div>
      </template>
      <HtmlActionButton
        :label="translate('Open slider settings')"
        :hint="translate('Autoplay, slides & timing')"
        @click="$emit('open')"
      >
        <template #icon>
          <svg
            aria-hidden="true"
            fill="currentColor"
            height="22"
            viewBox="0 0 22 22"
            width="22"
            xmlns="http://www.w3.org/2000/svg"
            style="display: block"
          >
            <path
              clip-rule="evenodd"
              d="M20.5 6.5L7 20H2v-5L15.5 1.5l5 5zm-7.823.651L4 15.828V18h2.172l8.677-8.677-2.172-2.172zm3.586.758L17.672 6.5 15.5 4.328l-1.409 1.41 2.172 2.17z"
              fill-rule="evenodd"
            />
          </svg>
        </template>
      </HtmlActionButton>
    </template>
  </EditorAccordion>
</template>

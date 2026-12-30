<script setup lang="ts">
import { inject, onBeforeUnmount, ref } from 'vue'
import MediaLibraryModal from '../../../Modals/MediaLibraryModal.vue'
import { getPageBuilder } from '../../../../composables/usePageBuilder'
import { useTranslations } from '../../../../composables/useTranslations'
import {
  MOST_SLIDER_IMAGES,
  FEWEST_SLIDER_IMAGES,
  moveSlide,
  type SliderPicture,
} from '../../../../utils/builder/slider-pictures'

defineOptions({
  name: 'SliderPicturesField',
})

/** The pictures of a slider in their order. The window around it saves them. */
const slides = defineModel<SliderPicture[]>({ required: true })
const props = defineProps<{ emptyPicture: string }>()

const { translate } = useTranslations()

const list = ref<HTMLElement | null>(null)
const draggedKey = ref<number | null>(null)
let waitUntil = 0

const move = (from: number, to: number) => {
  slides.value = moveSlide(slides.value, from, to)
}

const remove = (index: number) => {
  if (slides.value.length <= FEWEST_SLIDER_IMAGES) return
  slides.value = slides.value.filter((_, i) => i !== index)
}

const add = () => {
  const key = Math.max(...slides.value.map((slide) => slide.key)) + 1
  slides.value = [...slides.value, { key, from: null, src: props.emptyPicture }]
}

const pageBuilderService = getPageBuilder()
const customMediaComponent = inject<Record<string, unknown> | null>('CustomMediaComponent', null)
const changedKey = ref<number | null>(null)

const closeLibrary = () => {
  if (changedKey.value === null) return
  changedKey.value = null
  pageBuilderService.onImageChosen = null
}

const changeImage = (slide: SliderPicture) => {
  changedKey.value = slide.key
  pageBuilderService.onImageChosen = ({ src }) => {
    if (src) {
      slides.value = slides.value.map((one) =>
        one.key === changedKey.value ? { ...one, src } : one,
      )
    }
    closeLibrary()
  }
}
onBeforeUnmount(closeLibrary)

// A finger scrolls the window, so on a phone people use the arrows.
const startDrag = (event: PointerEvent, slide: SliderPicture) => {
  if (event.pointerType === 'touch' || event.button !== 0) return
  if ((event.target as HTMLElement).closest('button')) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  draggedKey.value = slide.key
}

const drag = (event: PointerEvent) => {
  // While the pictures still move to their place, the mouse is over the wrong one.
  if (draggedKey.value === null || Date.now() < waitUntil || !list.value) return
  const to = Array.from(
    list.value.querySelectorAll<HTMLElement>('[data-slider-picture]'),
  ).findIndex((tile) => {
    const box = tile.getBoundingClientRect()
    return (
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom
    )
  })
  const from = slides.value.findIndex((slide) => slide.key === draggedKey.value)
  if (to < 0 || from < 0 || to === from) return
  move(from, to)
  waitUntil = Date.now() + 220
}

const stopDrag = () => {
  draggedKey.value = null
}
</script>

<template>
  <div ref="list">
    <p class="pbx-text-xs pbx-text-gray-500 pbx-mb-3 pbx-mt-0">
      {{ translate('Drag an image to another place, or use the arrows.') }}
    </p>
    <TransitionGroup
      name="pbx-slider-picture"
      tag="div"
      class="pbx-grid pbx-grid-cols-2 sm:pbx-grid-cols-3 pbx-gap-3"
    >
      <div
        v-for="(slide, index) in slides"
        :key="slide.key"
        data-slider-picture
        class="pbx-relative pbx-overflow-hidden pbx-rounded-xl pbx-border pbx-border-solid pbx-bg-white pbx-select-none"
        :class="
          draggedKey === slide.key
            ? 'pbx-cursor-grabbing pbx-border-myPrimaryLinkColor pbx-shadow-lg pbx-opacity-80'
            : 'pbx-cursor-grab pbx-border-gray-200'
        "
        @pointerdown="startDrag($event, slide)"
        @pointermove="drag"
        @pointerup="stopDrag"
        @pointercancel="stopDrag"
      >
        <img
          :src="slide.src"
          :alt="`${index + 1}`"
          draggable="false"
          class="pbx-block pbx-aspect-video pbx-w-full pbx-object-cover pbx-pointer-events-none"
        />
        <button
          type="button"
          class="pbx-absolute pbx-right-1.5 pbx-top-1.5 pbx-flex pbx-h-8 pbx-w-8 pbx-cursor-pointer pbx-items-center pbx-justify-center pbx-rounded-full pbx-border-none pbx-bg-white pbx-p-0 pbx-text-gray-700 pbx-shadow-md hover:pbx-text-red-600 disabled:pbx-cursor-not-allowed disabled:pbx-text-gray-300"
          :disabled="slides.length <= FEWEST_SLIDER_IMAGES"
          :aria-label="`${translate('Remove')} ${index + 1}`"
          :title="
            slides.length <= FEWEST_SLIDER_IMAGES
              ? translate('A slider needs at least two images')
              : translate('Remove')
          "
          @click="remove(index)"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="m4 4 10 10M14 4 4 14" stroke="currentColor" stroke-width="1.75" />
          </svg>
        </button>
        <button
          type="button"
          data-change-image
          class="pbx-mx-1.5 pbx-mt-1.5 pbx-flex pbx-h-9 pbx-w-[calc(100%-0.75rem)] pbx-cursor-pointer pbx-items-center pbx-justify-center pbx-gap-1.5 pbx-rounded-full pbx-border-none pbx-bg-gray-100 pbx-px-2 pbx-text-sm pbx-font-medium pbx-text-black hover:pbx-bg-gray-200"
          @click="changeImage(slide)"
        >
          <span class="material-symbols-outlined pbx-text-[18px]" aria-hidden="true"
            >photo_library</span
          >
          <span class="pbx-truncate">{{ translate('Change image') }}</span>
        </button>
        <div class="pbx-flex pbx-items-center pbx-justify-between pbx-px-1.5 pbx-py-1">
          <button
            type="button"
            class="pbx-flex pbx-h-9 pbx-w-9 pbx-cursor-pointer pbx-items-center pbx-justify-center pbx-rounded-full pbx-border-none pbx-bg-transparent pbx-text-gray-700 hover:pbx-bg-gray-100 disabled:pbx-cursor-default disabled:pbx-text-gray-300"
            :disabled="index === 0"
            :aria-label="translate('Move to the front')"
            :title="translate('Move to the front')"
            @click="move(index, index - 1)"
          >
            <span class="material-symbols-outlined pbx-text-[20px]" aria-hidden="true"
              >arrow_back</span
            >
          </button>
          <span class="pbx-text-sm pbx-font-medium pbx-text-gray-700">{{ index + 1 }}</span>
          <button
            type="button"
            class="pbx-flex pbx-h-9 pbx-w-9 pbx-cursor-pointer pbx-items-center pbx-justify-center pbx-rounded-full pbx-border-none pbx-bg-transparent pbx-text-gray-700 hover:pbx-bg-gray-100 disabled:pbx-cursor-default disabled:pbx-text-gray-300"
            :disabled="index === slides.length - 1"
            :aria-label="translate('Move to the back')"
            :title="translate('Move to the back')"
            @click="move(index, index + 1)"
          >
            <span class="material-symbols-outlined pbx-text-[20px]" aria-hidden="true"
              >arrow_forward</span
            >
          </button>
        </div>
      </div>
      <button
        v-if="slides.length < MOST_SLIDER_IMAGES"
        key="add"
        type="button"
        class="pbx-flex pbx-min-h-24 pbx-cursor-pointer pbx-flex-col pbx-items-center pbx-justify-center pbx-gap-1 pbx-rounded-xl pbx-border pbx-border-dashed pbx-border-gray-300 pbx-bg-gray-50 pbx-text-sm pbx-font-medium pbx-text-gray-700 hover:pbx-bg-gray-100"
        @click="add"
      >
        <span class="material-symbols-outlined" aria-hidden="true">add_photo_alternate</span>
        {{ translate('Add image') }}
      </button>
    </TransitionGroup>
    <MediaLibraryModal
      v-if="changedKey !== null"
      :open="true"
      :title="translate('Media Library')"
      :description="null"
      :firstButtonText="translate('Close')"
      :secondButtonText="translate('Select image')"
      :customMediaComponent="customMediaComponent ?? undefined"
      @firstMediaButtonFunction="closeLibrary"
    />
  </div>
</template>

<style scoped>
.pbx-slider-picture-move {
  transition: transform 200ms ease;
}
</style>

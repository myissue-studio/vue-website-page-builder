<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import { getComponentHelpers } from '../../utils/html-elements/componentHelpers'
import components from '../../utils/html-elements/component'
import themes from '../../utils/html-elements/themes'
import { getBlockDescriptionKey } from '../../utils/html-elements/block-descriptions'
import { usePageBuilderModal } from '../../composables/usePageBuilderModal'
import type { ComponentObject, ProductButtonStyle } from '../../types'
import { getPageBuilder } from '../../composables/usePageBuilder'
import { useTranslations } from '../../composables/useTranslations'
import { useToast } from '../../composables/useToast'
import { sharedPageBuilderStore } from '../../stores/shared-store'
import ComponentThumbnail from '../../Components/ComponentThumbnail.vue'
import ModalPreviewCard from '../../Components/Modals/ModalPreviewCard.vue'
import ConfirmActionModal from '../../Components/Modals/ConfirmActionModal.vue'
import LinkStyleSettingsPanel from '../../Components/PageBuilder/EditorMenu/Editables/LinkStyleSettingsPanel.vue'
import InsertFormattedTextModal from '../../Components/PageBuilder/EditorMenu/Editables/InsertFormattedTextModal.vue'
import { formatAddedBlocksMessage } from '../../utils/builder/formatted-text-to-components'

const { translate } = useTranslations()
const { showToast } = useToast()

const pageBuilderService = getPageBuilder()
const pageBuilderStateStore = sharedPageBuilderStore

defineProps({
  customMediaComponent: {
    type: Object,
    default: null,
  },
})

const isLoading = ref(false)

const searchQuery = ref('')

type LibraryTab = 'Sections' | 'Text & buttons' | 'Themes'
const tabs: LibraryTab[] = ['Sections', 'Text & buttons', 'Themes']
const selectedTab = ref<LibraryTab>('Sections')
/** Each tab keeps its own category. */
const selectedCategories = ref<Record<LibraryTab, string>>({
  Sections: 'All',
  'Text & buttons': 'All',
  Themes: 'All',
})
const selectedCategory = computed(() => selectedCategories.value[selectedTab.value])

const helperButtonStyle = ref<ProductButtonStyle>('button')
const helperOpenInNewTab = ref(true)
const helperRoundedButtons = ref(true)

const availableHelpers = computed(() =>
  getComponentHelpers(pageBuilderStateStore.getPageBuilderConfig),
)

type LibraryItem = { title: string; category: string | string[] }

const categoriesOf = (item: LibraryItem): string[] =>
  Array.isArray(item.category) ? item.category : [item.category]

/** What people use most comes first, the rest keeps its order. */
const FIRST_SECTIONS = [
  'Image Slider',
  'Single Image',
  'Two Square Images',
  'Split Image Right',
  'Show Multiple Products',
  'Hero With Image',
]
const FIRST_CATEGORIES = ['Images', 'Sliders', 'Images & Text', 'Products', 'Hero']

const firstOf = <T,>(items: T[], first: string[], nameOf: (item: T) => string): T[] => [
  ...first.flatMap((name) => items.filter((item) => nameOf(item) === name)),
  ...items.filter((item) => !first.includes(nameOf(item))),
]

const sections = firstOf(components[0].components.data, FIRST_SECTIONS, (comp) => comp.title)

const itemsOfTab = computed<LibraryItem[]>(() => {
  if (selectedTab.value === 'Sections') return sections
  if (selectedTab.value === 'Themes') return themes[0].themes.data
  return availableHelpers.value
})

const categories = computed(() => {
  const all = [...new Set(itemsOfTab.value.flatMap(categoriesOf))]
  return ['All', ...firstOf(all, FIRST_CATEGORIES, (category) => category)]
})

const query = computed(() => searchQuery.value.trim().toLowerCase())

/** A search looks at everything: people do not know in which category something is. */
const filterItems = <T extends LibraryItem>(items: T[], tab: LibraryTab): T[] => {
  if (query.value) {
    return items.filter((item) =>
      [item.title, translate(item.title), ...categoriesOf(item).map((name) => translate(name))]
        .join(' ')
        .toLowerCase()
        .includes(query.value),
    )
  }
  if (selectedTab.value !== tab) return []
  const category = selectedCategories.value[tab]
  return category === 'All' ? items : items.filter((item) => categoriesOf(item).includes(category))
}

const filteredComponents = computed(() => filterItems(sections, 'Sections'))
const filteredHelpers = computed(() => filterItems(availableHelpers.value, 'Text & buttons'))
const filteredThemes = computed(() => filterItems(themes[0].themes.data, 'Themes'))
const nothingFound = computed(
  () =>
    !filteredComponents.value.length &&
    !filteredHelpers.value.length &&
    !filteredThemes.value.length,
)

const showButtonStyle = computed(
  () =>
    !query.value && selectedTab.value === 'Text & buttons' && selectedCategory.value === 'Buttons',
)

// Every preview is a small page of its own, so the window starts with some of them.
const SECTIONS_PER_STEP = 24
const sectionsShown = ref(SECTIONS_PER_STEP)

const results = ref<HTMLElement | null>(null)
watch([selectedTab, selectedCategory, query], async () => {
  sectionsShown.value = SECTIONS_PER_STEP
  await nextTick()
  if (results.value) results.value.scrollTop = 0
})

const selectTab = (tab: LibraryTab) => {
  selectedTab.value = tab
  searchQuery.value = ''
}

const selectCategory = (category: string) => {
  selectedCategories.value[selectedTab.value] = category
  searchQuery.value = ''
}

// Get modal close function
const { closeAddComponentModal } = usePageBuilderModal()

const hasPageContent = computed(() => (pageBuilderStateStore.getComponents?.length ?? 0) > 0)

const showReplaceThemeModal = ref(false)
const showFormattedTextModal = ref(false)

const pendingThemeHtml = ref('')
const typeModal = ref('')
const gridColumnModal = ref(1)
const titleModal = ref('')
const descriptionModal = ref('')
const firstButtonModal = ref('')
const secondButtonModal = ref<string | null>(null)
const thirdButtonModal = ref<string | null>(null)
const firstModalButtonFunctionDynamicModalBuilder = ref<(() => void) | null>(null)
const secondModalButtonFunctionDynamicModalBuilder = ref<(() => void) | null>(null)
const thirdModalButtonFunctionDynamicModalBuilder = ref<(() => Promise<void>) | null>(null)

function translateThemeHtml(themeHtml: string): string {
  return themeHtml
    .replace(/Layouts and visual\./g, translate('Layouts and visual.'))
    .replace(
      /Start customizing by editing this default text directly in the editor\./g,
      translate('Start customizing by editing this default text directly in the editor.'),
    )
}

function blockDescription(title: string): string {
  const key = getBlockDescriptionKey(title)
  return key ? translate(key) : ''
}

const applyTheme = async function (themeHtml: string) {
  isLoading.value = true
  try {
    await pageBuilderService.replaceTheme(translateThemeHtml(themeHtml))
    closeAddComponentModal()
    showToast(translate('Theme applied successfully'), 'success')
  } catch {
    showToast(translate('Could not apply theme'), 'error')
  } finally {
    isLoading.value = false
  }
}

const handleDropTheme = function (themeHtml: string) {
  if (hasPageContent.value) {
    pendingThemeHtml.value = themeHtml
    showReplaceThemeModal.value = true
    typeModal.value = 'delete'
    gridColumnModal.value = 2
    titleModal.value = translate('Replace page with theme')
    descriptionModal.value = translate('Replace page with theme description')
    firstButtonModal.value = translate('Close')
    secondButtonModal.value = null
    thirdButtonModal.value = translate('Replace')
    firstModalButtonFunctionDynamicModalBuilder.value = () => {
      showReplaceThemeModal.value = false
    }
    secondModalButtonFunctionDynamicModalBuilder.value = () => {}
    thirdModalButtonFunctionDynamicModalBuilder.value = async () => {
      await applyTheme(pendingThemeHtml.value)
      showReplaceThemeModal.value = false
    }
    return
  }

  void applyTheme(themeHtml)
}

// Super simple component addition with professional modal closing!
const handleDropComponent = async function (componentObject: ComponentObject) {
  isLoading.value = true
  const componentWithButtonSettings = applyHelperButtonStyle(componentObject)
  // Translate all occurrences of the hardcoded strings in the html_code
  const translatedHtmlCode = componentWithButtonSettings.html_code
    .replace(/Layouts and visual\./g, translate('Layouts and visual.'))
    .replace(
      /Start customizing by editing this default text directly in the editor\./g,
      translate('Start customizing by editing this default text directly in the editor.'),
    )

  // Create a new component object with the translated html_code and title
  const translatedComponentObject = {
    ...componentWithButtonSettings,
    html_code: translatedHtmlCode,
    title: componentWithButtonSettings.title,
  }

  await pageBuilderService.addComponent(translatedComponentObject)
  showToast(translate('Component added to page'), 'success')
  closeAddComponentModal()
  isLoading.value = false
}

const closeFormattedTextModal = () => {
  showFormattedTextModal.value = false
}

const insertFormattedText = async (source: string, options?: { replacePage?: boolean }) => {
  if (!source.trim()) {
    showToast(translate('No formatted blocks found'), 'error')
    return
  }

  const replace = options?.replacePage === true
  const count = await pageBuilderService.insertFormattedTextAsComponents(source, {
    replacePage: replace,
  })
  if (!count) {
    showToast(translate('No formatted blocks found'), 'error')
    return
  }
  closeFormattedTextModal()
  closeAddComponentModal()
  showToast(formatAddedBlocksMessage(translate, count, { replacedPage: replace }), 'success')
}

const applyHelperButtonStyle = (componentObject: ComponentObject): ComponentObject => {
  if (!componentObject.title.includes('Button')) return componentObject

  const parser = new DOMParser()
  const doc = parser.parseFromString(componentObject.html_code, 'text/html')
  const buttonBlocks = doc.querySelectorAll<HTMLElement>('#linktree')

  buttonBlocks.forEach((block) => {
    const link = block.querySelector('a')
    if (!(link instanceof HTMLElement)) return

    block.classList.remove(
      'pbx-bg-myPrimaryButtonColor',
      'pbx-bg-myPrimaryButtonColor',
      'pbx-text-myPrimaryDarkGrayColor',
    )
    link.classList.remove(
      'pbx-bg-myPrimaryButtonColor',
      'pbx-bg-myPrimaryButtonColor',
      'pbx-bg-transparent',
      'pbx-text-myPrimaryDarkGrayColor',
      'pbx-text-myPrimaryLinkColor',
      'pbx-text-myPrimaryButtonTextColor',
      'pbx-text-white',
      'pbx-inline-flex',
      'pbx-items-center',
      'pbx-justify-center',
      'pbx-px-4',
      'pbx-py-2',
      'pbx-rounded-full',
      'pbx-rounded-md',
    )

    link.classList.add(
      'pbx-inline-flex',
      'pbx-items-center',
      'pbx-justify-center',
      'pbx-px-4',
      'pbx-py-2',
    )

    if (helperButtonStyle.value === 'button') {
      link.classList.add('pbx-bg-myPrimaryButtonColor', 'pbx-text-myPrimaryButtonTextColor')
      if (helperRoundedButtons.value) {
        link.classList.add('pbx-rounded-full')
      }
    } else {
      link.classList.add('pbx-bg-transparent', 'pbx-text-myPrimaryLinkColor')
    }

    if (helperOpenInNewTab.value) {
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener noreferrer nofollow')
    } else {
      link.removeAttribute('target')
      link.removeAttribute('rel')
    }
  })

  return {
    ...componentObject,
    html_code: doc.body.innerHTML,
  }
}

// Helper function to convert ComponentData to ComponentObject
const convertToComponentObject = function (comp: {
  title: string
  html_code: string
}): ComponentObject {
  return {
    id: null, // Generate ID when needed in PageBuilderClass
    html_code: comp.html_code,
    title: comp.title,
  }
}
</script>

<template>
  <div v-if="isLoading" class="pbx-flex pbx-h-full pbx-items-center pbx-justify-center">
    <div
      class="pbx-inline-block pbx-h-8 pbx-w-8 pbx-animate-spin pbx-rounded-full pbx-border-4 pbx-border-solid pbx-border-current pbx-border-r-transparent pbx-align-[-0.125em] motion-reduce:pbx-animate-[spin_1.5s_linear_infinite]"
    >
      <span class="pbx-sr-only">{{ translate('Loading...') }}</span>
    </div>
  </div>
  <div v-else class="pbx-addWindow">
    <div class="pbx-addWindowTop">
      <div class="pbx-addWindowTabs">
        <button
          v-for="tab in tabs"
          :key="tab"
          type="button"
          class="pbx-addWindowTab"
          :aria-pressed="!query && selectedTab === tab"
          @click="selectTab(tab)"
        >
          {{ translate(tab) }}
        </button>
      </div>
      <form class="pbx-addWindowSearch" role="search" @submit.prevent>
        <span class="material-symbols-outlined pbx-addWindowSearchIcon" aria-hidden="true"
          >search</span
        >
        <input
          id="search-components"
          v-model="searchQuery"
          type="search"
          autocomplete="off"
          :placeholder="translate('Search...')"
          :aria-label="translate('Search...')"
        />
      </form>
    </div>

    <div class="pbx-addWindowBody">
      <nav class="pbx-addWindowNav" :aria-label="translate('Category')">
        <button
          v-for="category in categories"
          :key="category"
          type="button"
          class="pbx-addWindowNavItem"
          :aria-pressed="!query && selectedCategory === category"
          @click="selectCategory(category)"
        >
          {{ translate(category) }}
        </button>
        <button
          type="button"
          class="pbx-addWindowNavItem pbx-addWindowPaste"
          :title="translate('Paste from Word, Docs, or ChatGPT')"
          @click="showFormattedTextModal = true"
        >
          <span class="material-symbols-outlined" aria-hidden="true">content_paste</span>
          {{ translate('Paste your text') }}
        </button>
      </nav>

      <div ref="results" class="pbx-addWindowResults">
        <div v-if="filteredComponents.length" class="pbx-addWindowGrid">
          <ModalPreviewCard
            v-for="comp in filteredComponents.slice(0, sectionsShown)"
            :key="comp.title"
            :title="translate(comp.title)"
            :hint="blockDescription(comp.title)"
            @click="handleDropComponent(convertToComponentObject(comp))"
          >
            <ComponentThumbnail :htmlCode="comp.html_code" :containerHeight="170" fit="cover" />
          </ModalPreviewCard>
        </div>
        <button
          v-if="filteredComponents.length > sectionsShown"
          type="button"
          class="pbx-addWindowMore"
          @click="sectionsShown += SECTIONS_PER_STEP"
        >
          {{ translate('Show more') }}
        </button>

        <div v-if="filteredHelpers.length" class="pbx-addWindowItems">
          <button
            v-for="helper in filteredHelpers"
            :key="helper.title"
            type="button"
            class="pbx-addWindowItem"
            @click="handleDropComponent(helper)"
          >
            <!-- eslint-disable-next-line vue/no-v-html -- our own icons -->
            <span class="pbx-addWindowItemIcon" aria-hidden="true" v-html="helper.icon"></span>
            {{ translate(helper.title) }}
          </button>
        </div>
        <LinkStyleSettingsPanel
          v-if="showButtonStyle"
          v-model:button-style="helperButtonStyle"
          v-model:open-in-new-tab="helperOpenInNewTab"
          v-model:rounded-buttons="helperRoundedButtons"
          :translate="translate"
          title="Button links"
          description="Link behavior on helper button components"
        />

        <div v-if="filteredThemes.length" class="pbx-addWindowGrid">
          <ModalPreviewCard
            v-for="theme in filteredThemes"
            :key="theme.title"
            :title="translate(theme.title)"
            @click="handleDropTheme(theme.html_code)"
          >
            <ComponentThumbnail :htmlCode="theme.html_code" :containerHeight="260" fit="cover" />
          </ModalPreviewCard>
        </div>

        <p v-if="nothingFound" class="pbx-myPrimaryParagraph pbx-text-sm pbx-text-gray-500">
          {{ translate('No components found.') }}
        </p>
      </div>
    </div>
  </div>

  <ConfirmActionModal
    :showDynamicModalBuilder="showReplaceThemeModal"
    :type="typeModal"
    :gridColumnAmount="gridColumnModal"
    :title="titleModal"
    :description="descriptionModal"
    :isLoading="isLoading"
    :firstButtonText="firstButtonModal"
    :secondButtonText="secondButtonModal ?? undefined"
    :thirdButtonText="thirdButtonModal ?? undefined"
    @firstModalButtonFunctionDynamicModalBuilder="
      () => firstModalButtonFunctionDynamicModalBuilder?.()
    "
    @secondModalButtonFunctionDynamicModalBuilder="
      () => secondModalButtonFunctionDynamicModalBuilder?.()
    "
    @thirdModalButtonFunctionDynamicModalBuilder="
      () => thirdModalButtonFunctionDynamicModalBuilder?.()
    "
  >
    <header></header>
    <main></main>
  </ConfirmActionModal>

  <InsertFormattedTextModal
    :open="showFormattedTextModal"
    :show-replace-toggle="hasPageContent"
    @close="closeFormattedTextModal"
    @insert="insertFormattedText"
  />
</template>

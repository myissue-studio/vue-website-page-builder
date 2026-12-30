<script setup lang="ts">
import BaseModal from './BaseModal.vue'

defineProps({
  showDynamicModalBuilder: {
    type: Boolean,
    default: false,
    required: true,
  },
  simpleModal: {
    type: Boolean,
    default: false,
    required: false,
  },
  disabled: {
    type: Boolean,
    default: false,
    required: false,
  },
  isLoading: {
    type: Boolean,
    default: false,
    required: false,
  },
  disabledWhichButton: {
    type: String,
    default: '',
    required: false,
  },
  maxWidth: {
    type: String,
    required: false,
    default: '2xl',
  },
  gridColumnAmount: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    required: true,
  },
  firstButtonText: {
    type: String,
  },
  secondButtonText: {
    type: String,
  },
  thirdButtonText: {
    type: String,
  },
  closeOnEscape: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits([
  'firstModalButtonFunctionDynamicModalBuilder',
  'secondModalButtonFunctionDynamicModalBuilder',
  'thirdModalButtonFunctionDynamicModalBuilder',
])

// first button function
const firstButtonBuilder = function () {
  emit('firstModalButtonFunctionDynamicModalBuilder')
}
// second button  function
const secondButtonBuilder = function () {
  emit('secondModalButtonFunctionDynamicModalBuilder')
}

// third button function
const thirdButtonBuilder = function () {
  emit('thirdModalButtonFunctionDynamicModalBuilder')
}
</script>

<template>
  <BaseModal
    :title="title"
    :showModalBuilder="showDynamicModalBuilder"
    :type="type"
    @closeMainModalBuilder="firstButtonBuilder"
    :maxWidth="maxWidth"
    :closeOnEscape="closeOnEscape"
  >
    <slot name="content" />

    <div
      class="pbx-min-h-32 pbx-h-max pbx-font-sans pbx-w-full pbx-relative pbx-inline-block pbx-align-bottom pbx-text-left pbx-overflow-hidden pbx-transform pbx-transition-all sm:pbx-align-middle"
    >
      <div :class="{ 'pbx-pb-4': !simpleModal }">
        <template v-if="simpleModal !== true && description">
          <div v-html="description" class="pbx-myPrimaryParagraph pbx-mb-6"></div>
        </template>

        <slot name="header"></slot>

        <slot></slot>
      </div>
    </div>

    <template #actions>
      <div v-if="simpleModal !== true" class="pbx-flex sm:pbx-justify-end pbx-justify-center">
        <slot name="footer" />
        <div
          :class="{
            'sm:pbx-grid-cols-1': gridColumnAmount === 1,
            'sm:pbx-grid-cols-2': gridColumnAmount === 2,
            'sm:pbx-grid-cols-3': gridColumnAmount === 3,
          }"
          class="sm:pbx-grid-cols-2 sm:pbx-items-end sm:pbx-justify-end pbx-flex pbx-flex-row pbx-myPrimaryGap pbx-w-full"
        >
          <button
            v-if="firstButtonText"
            ref="firstButtonRef"
            class="pbx-mySecondaryButton"
            type="button"
            :disabled="isLoading"
            @click="firstButtonBuilder"
          >
            <span>
              {{ firstButtonText }}
            </span>
          </button>

          <button
            v-if="secondButtonText"
            class="pbx-myPrimaryButton pbx-bg-yellow-300 hover:pbx-bg-yellow-400 pbx-text-myPrimaryDarkGrayColor hover:pbx-text-myPrimaryDarkGrayColor focus:pbx-ring-yellow-400 pbx-w-full"
            type="button"
            :disabled="isLoading"
            @click="secondButtonBuilder"
          >
            <span>
              {{ secondButtonText }}
            </span>
            <span v-if="false" class="material-symbols-outlined"> arrow_back_2 </span>
          </button>

          <button
            v-if="thirdButtonText"
            class="pbx-w-full"
            :class="[
              type === 'danger' || type === 'delete'
                ? 'pbx-myPrimaryDeleteButton'
                : 'pbx-editChromeButton',
            ]"
            type="button"
            :disabled="isLoading || (disabled && disabledWhichButton === 'third')"
            @click="thirdButtonBuilder"
          >
            <span>
              {{ thirdButtonText }}
            </span>
            <span v-if="!isLoading" class="material-symbols-outlined">arrow_forward</span>
            <span v-if="isLoading" class="material-symbols-outlined pbx-animate-spin">refresh</span>
          </button>
        </div>
      </div>
    </template>
  </BaseModal>
</template>

<style scope>
/*
  Enter and leave animations can use different
  durations and timing functions.
*/
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

.bounce-enter-active {
  animation: bounce-in 0.5s;
}
.bounce-leave-active {
  animation: bounce-in 0.5s reverse;
}
@keyframes bounce-in {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.25);
  }
  100% {
    transform: scale(1);
  }
}
</style>

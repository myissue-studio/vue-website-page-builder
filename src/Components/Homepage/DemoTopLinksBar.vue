<script setup lang="ts">
import { version } from '../../../package.json'
import { useTranslations } from '../../composables/useTranslations'

const { translate } = useTranslations()

const links = [
  { label: 'Guide', href: 'https://myissue-studio.github.io/vue-website-page-builder' },
  {
    label: 'View on GitHub',
    href: 'https://github.com/myissue-studio/vue-website-page-builder',
  },
  {
    label: 'Contact us',
    href: 'https://docs.google.com/forms/d/e/1FAIpQLSeGgtmskw4T7o2Q50C6UCh3EidVbYDhrTXNUMsd6EykpzGTOQ/viewform',
  },
]
</script>

<template>
  <header class="demoBar">
    <p class="demoBar__brand">
      <span class="demoBar__name">Vue Website Page Builder</span>
      <span class="demoBar__version">v{{ version }}</span>
    </p>

    <nav class="demoBar__links" aria-label="Vue Website Page Builder">
      <a
        v-for="link in links"
        :key="link.href"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="demoBar__link"
      >
        {{ translate(link.label) }}
      </a>
    </nav>

    <a
      href="https://www.npmjs.com/package/@myissue/vue-website-page-builder"
      target="_blank"
      rel="noopener noreferrer"
      class="demoBar__install"
    >
      {{ translate('Install via npm') }}
    </a>
  </header>
</template>

<style scoped>
.demoBar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 1.5rem;
  padding: 0.625rem 1.5rem;
  font-family: 'Jost', system-ui, sans-serif;
  font-size: 0.875rem;
  line-height: 1.25rem;
  letter-spacing: -0.01em;
  color: #1d1d1f;
}

.demoBar__brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 auto 0 0;
}

.demoBar__name {
  font-weight: 600;
}

.demoBar__version {
  border-radius: 980px;
  background: rgba(0, 0, 0, 0.05);
  padding: 0.0625rem 0.5rem;
  font-size: 0.75rem;
  color: #6e6e73;
  font-variant-numeric: tabular-nums;
}

.demoBar__links {
  display: flex;
  gap: 1.5rem;
}

.demoBar__link {
  padding: 0.375rem 0;
  color: #515154;
  text-decoration: none;
  white-space: nowrap;
}

.demoBar__link:hover {
  color: #000;
}

.demoBar__install {
  border-radius: 980px;
  background: #1d1d1f;
  padding: 0.375rem 1rem;
  font-weight: 500;
  color: #fff;
  text-decoration: none;
  white-space: nowrap;
}

.demoBar__install:hover {
  background: #000;
}

.demoBar a:focus-visible {
  outline: 2px solid #1d1d1f;
  outline-offset: 2px;
}

@media (max-width: 767.98px) {
  .demoBar {
    gap: 0.25rem 0.5rem;
    padding: 0.625rem 0.75rem 0.375rem;
    font-size: 0.8125rem;
  }

  .demoBar__install {
    padding: 0.3125rem 0.75rem;
  }

  /* Links get their own row under the name and the install button */
  .demoBar__links {
    order: 3;
    width: 100%;
    gap: 1.25rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
}
</style>

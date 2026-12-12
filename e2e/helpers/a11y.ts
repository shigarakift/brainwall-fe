import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa']

export async function runA11yCheck(page: Page) {
  return new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
}

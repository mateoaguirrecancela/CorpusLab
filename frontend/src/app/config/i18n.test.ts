import { afterAll, describe, expect, it } from 'vitest';
import i18n from '@/app/config/i18n';

const initialLanguage = i18n.language;

describe('i18n', () => {
  afterAll(async () => {
    await i18n.changeLanguage(initialLanguage);
  });

  it.each([
    ['gl', 'gl'],
    ['es-ES', 'es'],
    ['fr', 'en'],
  ])('declares in the page the language shown for %s', async (language, shownLanguage) => {
    await i18n.changeLanguage(language);

    expect(document.documentElement.lang).toBe(shownLanguage);
  });
});

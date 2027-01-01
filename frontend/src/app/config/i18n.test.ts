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

  it.each([
    ['en', 'Across 1 research group', 'Across 1 assigned project'],
    ['es', 'En 1 grupo de investigación', 'En 1 proyecto asignado'],
    ['gl', 'En 1 grupo de investigación', 'En 1 proxecto asignado'],
  ])('uses the singular in the dashboard in %s', async (language, groups, projects) => {
    await i18n.changeLanguage(language);

    expect(i18n.t('home.dashboard.kpis.activeProjects.supportingText', { count: 1 })).toBe(groups);
    expect(i18n.t('home.dashboard.kpis.pendingAnnotations.supportingText', { count: 1 })).toBe(
      projects,
    );
  });
});

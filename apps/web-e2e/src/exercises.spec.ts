import { expect, test, type Page } from '@playwright/test';
import { MOBILE_VIEWPORT } from './e2e.constants';

const HTTP_BAD_REQUEST = 400;
const HTTP_SERVER_ERROR = 500;
const TYPING_DELAY_MS = 50;
const PAGE_SIZE = 50;
const LONG_LIST_SIZE = 60;

const GROUPS = [
  { key: 'chest', label: 'Грудь', count: 2 },
  { key: 'back', label: 'Спина', count: 1 },
];
const PRESS = { id: 5, name: 'Жим лёжа', primaryMuscles: ['chest'], equipment: 'barbell' };
const DETAILS = {
  ...PRESS,
  secondaryMuscles: ['triceps'],
  instructions: ['Лягте на скамью', 'Выжмите штангу'],
  instructionsLanguage: 'ru',
  images: ['exercises/a.svg'],
  sources: [{ source: 'wger', license: 'CC0-1.0', author: 'ann' }],
};

const ok = (data: unknown) => ({ success: true, message: null, data, details: null });
const results = (exercises: unknown[]) => ({
  sections: exercises.length > 0 ? [{ key: 'chest', label: 'Грудь', exercises }] : [],
  equipment: ['barbell', 'dumbbell'],
});

async function mockApi(page: Page, { found = [PRESS] as unknown[], details = DETAILS as unknown } = {}) {
  const searches: URLSearchParams[] = [];

  await page.route(
    (url) => url.pathname.startsWith('/api/exercises'),
    (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/groups')) return route.fulfill({ json: ok(GROUPS) });
      if (url.pathname !== '/api/exercises') return route.fulfill({ json: ok(details) });

      searches.push(url.searchParams);
      return route.fulfill({ json: ok(results(found)) });
    },
  );

  return searches;
}

const globalSearch = (page: Page) => page.getByRole('textbox', { name: 'Поиск по всем упражнениям' });
const groupLink = (page: Page) => page.getByRole('link', { name: /Грудь/ });
const pressLink = (page: Page) => page.getByRole('link', { name: /Жим лёжа/ });

test.use({ viewport: MOBILE_VIEWPORT });

test('[E1] из меню открывается экран упражнений', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  const tab = page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Упражнения' });

  await tab.click();

  await expect(page).toHaveURL(/\/exercises$/);
  await expect(groupLink(page)).toBeVisible();
  await expect(tab).toHaveAttribute('aria-current', 'page');
});

test('[E3] экран показывает группы с числами', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises');

  await expect(groupLink(page)).toContainText('2');
  await groupLink(page).click();

  await expect(page).toHaveURL(/\/exercises\/group\/chest$/);
});

test('[E4] выбор оборудования попадает в адрес и в запрос', async ({ page }) => {
  const searches = await mockApi(page);
  await page.goto('/exercises/group/chest');
  const filter = page.getByRole('combobox', { name: 'Оборудование' });

  await filter.click();
  await page.getByRole('option', { name: 'штанга' }).click();

  await expect(page).toHaveURL(/equipment=barbell/);
  await expect.poll(() => searches.at(-1)?.get('equipment')).toBe('barbell');
  await expect(page.getByRole('option')).toHaveCount(0);

  await filter.click();
  await page.getByRole('option', { name: 'Всё оборудование' }).click();

  await expect(page).not.toHaveURL(/equipment/);
  await expect.poll(() => searches.at(-1)?.get('equipment')).toBeNull();
});

test('[E5] общий поиск заменяет группы результатами', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises');

  await globalSearch(page).fill('жи');

  await expect(page.getByRole('heading', { name: 'Грудь' })).toBeVisible();
  await expect(groupLink(page)).toBeHidden();

  await globalSearch(page).fill('');

  await expect(groupLink(page)).toBeVisible();
  await expect(pressLink(page)).toBeHidden();
});

test('[E6] быстрый набор даёт один запрос', async ({ page }) => {
  const searches = await mockApi(page);
  await page.goto('/exercises');

  await globalSearch(page).pressSequentially('жим', { delay: TYPING_DELAY_MS });
  await expect(pressLink(page)).toBeVisible();

  expect(searches.map((params) => params.get('q'))).toEqual(['жим']);
});

test('[E7] карточка показывает шаги, рисунки и источники', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises/group/chest');

  await pressLink(page).click();

  await expect(page.getByRole('heading', { name: 'Жим лёжа' })).toBeVisible();
  await expect(page.getByText('трицепс')).toBeVisible();
  await expect(page.getByText('штанга', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Выжмите штангу' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Жим лёжа' })).toHaveAttribute('src', '/exercises/a.svg');
  await expect(page.getByText('Источники: wger, CC0-1.0, ann')).toBeVisible();
});

test('[E8] английское описание помечено, отсутствующее названо', async ({ page }) => {
  await mockApi(page, { details: { ...DETAILS, instructionsLanguage: 'en' } });
  await page.goto('/exercises/5');

  await expect(page.getByText('Описание на английском')).toBeVisible();

  await page.unrouteAll();
  await mockApi(page, { details: { ...DETAILS, instructions: [], instructionsLanguage: null } });
  await page.reload();

  await expect(page.getByText('Описания пока нет')).toBeVisible();
});

test('[E9] «назад» сохраняет запрос и фильтр', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises/group/chest?q=жим&equipment=barbell');

  await pressLink(page).click();
  await page.getByRole('button', { name: 'Назад' }).click();

  await expect(page).toHaveURL(/group\/chest\?.*equipment=barbell/);
  await expect(page.getByRole('textbox', { name: 'Поиск в «Грудь»' })).toHaveValue('жим');
  await expect(page.getByRole('combobox', { name: 'Оборудование' })).toHaveValue('штанга');
});

test('[E10] «назад» из карточки по прямой ссылке ведёт в библиотеку', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises/5');

  await page.getByRole('button', { name: 'Назад' }).click();

  await expect(page).toHaveURL(/\/exercises$/);
});

test('[E11] ошибка загрузки повторяется', async ({ page }) => {
  await page.route('**/api/exercises/groups', (route) => route.fulfill({ status: HTTP_SERVER_ERROR, json: {} }));
  await page.goto('/exercises');
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expect(retry).toBeVisible();

  await page.unrouteAll();
  await mockApi(page);
  await retry.click();

  await expect(groupLink(page)).toBeVisible();
});

test('[E12] поиск без совпадений назван', async ({ page }) => {
  await mockApi(page, { found: [] });
  await page.goto('/exercises?q=zz');

  await expect(page.getByText('Ничего не найдено')).toBeVisible();
});

test('[E13] отсутствующее упражнение названо', async ({ page }) => {
  await mockApi(page, { details: null });
  await page.goto('/exercises/999');

  await expect(page.getByText('Упражнение не найдено')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Повторить' })).toBeHidden();
});

test('[E14] невалидный id карточки — ошибка с повтором', async ({ page }) => {
  await page.route('**/api/exercises/*', (route) => route.fulfill({ status: HTTP_BAD_REQUEST, json: {} }));
  await page.goto('/exercises/abc');

  await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible();
});

test('[E15] длинный список показывается порциями', async ({ page }) => {
  const found = Array.from({ length: LONG_LIST_SIZE }, (_, index) => ({ ...PRESS, id: index + 1 }));
  await mockApi(page, { found });
  await page.goto('/exercises/group/chest');
  const more = page.getByRole('button', { name: 'Показать ещё' });
  await expect(pressLink(page)).toHaveCount(PAGE_SIZE);

  await more.click();

  await expect(pressLink(page)).toHaveCount(LONG_LIST_SIZE);
  await expect(more).toBeHidden();
});

test('[E16] тот же запрос ищется снова после сброса из меню', async ({ page }) => {
  await mockApi(page);
  await page.goto('/exercises');
  await globalSearch(page).fill('жим');
  await expect(pressLink(page)).toBeVisible();

  await page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Упражнения' }).click();
  await expect(globalSearch(page)).toHaveValue('');
  await globalSearch(page).fill('жим');

  await expect(pressLink(page)).toBeVisible();
});

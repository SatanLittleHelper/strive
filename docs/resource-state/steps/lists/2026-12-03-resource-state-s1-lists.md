<!-- plan-review:implementation -->

# S1. Единые состояния списков истории и тренировок — план внедрения

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Цель:** перевести страницы `history-list` и `workout-list` с ручного `@switch (state())` на общий компонент `app-resource-state`, сохранив скелетоны, сообщения, карточки и подписи состояний из спеки.

**Архитектура:** страницы сохраняют свои `httpResource` и вычисление `state` через `getResourceViewState`; общий компонент получает состояние, три текста и обработчик повтора, а сам рендерит область `role="status"`, ошибку, пустоту и слоты. Скелетоны страниц проецируются в слот `[loading]`, карточки — в основной слот. Значение ресурса страницы читают только после проверки `hasValue()`: проекция создаёт содержимое слотов вне видимой ветки, а `value()` в состоянии ошибки бросает исключение.

**Технологический стек:** Angular 22 (Nx-приложение `apps/web`, Taiga UI), быстрые e2e на Playwright с мокнутым API (`apps/web-e2e`).

**Спека:** `docs/resource-state/steps/lists/2026-11-30-lists-design.md` (согласована).

## Global Constraints

- `rules/base/minimal-change.md` — первый полностью работающий вариант, никаких абстракций «на будущее»; трогать только перечисленные в плане файлы.
- Тексты состояний — дословно из таблицы спеки: «Загрузка истории» / «Не удалось загрузить историю» / «История пока пуста»; «Загрузка тренировок» / «Не удалось загрузить тренировки» / «Тренировок пока нет».
- Проверки списков в `apps/web-e2e/src/history.spec.ts` и `apps/web-e2e/src/workouts.spec.ts` сохраняют текущие ожидания; существующие тесты не править — источник истины для регрессии.
- Миграция не меняет внешний вид и поведение страниц: разметка, которую даёт `app-resource-state` (область `role="status"` с `grid gap-3`, `app-error-state`, `app-empty-state`), совпадает с текущей разметкой страниц.
- Коммиты и PR вне стадий флоу планом не предусмотрены.

## Карта файлов

| Файл                                                                 | Изменение                                                                                                                                      |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/src/app/history/history-list/history-list.component.ts`    | импорт `ResourceStateComponent` вместо `EmptyStateComponent`/`ErrorStateComponent`, computed `list` со считыванием значения через `hasValue()` |
| `apps/web/src/app/history/history-list/history-list.component.html`  | `@switch` → `app-resource-state` со слотами `[loading]` и основным                                                                             |
| `apps/web/src/app/workouts/workout-list/workout-list.component.ts`   | те же замены, что у истории                                                                                                                    |
| `apps/web/src/app/workouts/workout-list/workout-list.component.html` | `@switch` → `app-resource-state` со слотами `[loading]` и основным                                                                             |
| `apps/web-e2e/src/workouts.spec.ts`                                  | новый тест E1 (спека требует подтвердить его отдельно)                                                                                         |

## Тест-кейсы

Слои по `rules/base/testing.md`: страницы — быстрые e2e с мокнутым API; UI-компоненты юнит-тестами не покрываются. Большинство проверок уже существует — они регрессионный контракт миграции; новый единственный кейс требует спека (пункт приёмки про каталог).

### R1 · Загрузка: область `role="status"` с подписью и тремя скелетонами

**E1 · Загрузка каталога показывает статус «Загрузка тренировок» с тремя карточками-скелетонами** [e2e]

- Дано: ответ `GET /api/workouts` задержан (фикстура `fulfillAfterDelay`, 500 мс)
- Когда: открываем `/workouts`
- Тогда: видима область с ролью `status` и именем «Загрузка тренировок»; внутри неё три элемента с `aria-hidden="true"`
- Ловит: после миграции на общий компонент каталог теряет область загрузки, её подпись или число скелетонов. Для истории `[H2-E7]` ловит потерю области и подписи, но не число скелетонов (см. «Не покрываем»)

Уже покрыто (регрессия, не менять): `[H2-E7]` — «пока список грузится, виден индикатор загрузки»: видна область `role="status"` с именем «Загрузка истории»; три карточки-скелетона внутри неё история не проверяет.

### R2 · Ошибка загрузки с кнопкой «Повторить»

Уже покрыто (регрессия, не менять): `[H2-E6]` — история: алерт «Не удалось загрузить историю», повтор даёт список; «ошибка загрузки списка даёт повторить запрос» — каталог: алерт «Не удалось загрузить тренировки», повтор даёт карточки.

### R3 · Пустой список показывает сообщение

Уже покрыто (регрессия, не менять): `[H2-E5]` — «История пока пуста» и заголовок «История»; «пустой каталог показывает пустое состояние» — «Тренировок пока нет».

### R4 · Готовое состояние: карточки, порядок, ссылки

Уже покрыто (регрессия, не менять): `[H2-E3]` — история: название, дата, сводка подходов по строкам в порядке ответа; `[H2-E4]` — тап по строке открывает детали; «список показывает карточки тренировок» и «из списка можно открыть первую тренировку» — каталог: карточки и переход к деталям.

### R5 · Заголовки «История» и «Тренировки» видны в любом состоянии

Не покрываем отдельно: заголовки остаются вне переключаемой области разметки и миграцией не затрагиваются; в пустом состоянии история уже проверяется в `[H2-E5]`.

### Не покрываем

| Что                                                        | Почему                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Юнит-тесты `HistoryListComponent` и `WorkoutListComponent` | `rules/base/testing.md`: UI-компоненты юнит-тестами не покрываются, поведение страниц проверяется e2e                                                                                                                                                                                         |
| Визуальный e2e                                             | миграция не меняет внешний вид, новые макеты не заводятся                                                                                                                                                                                                                                     |
| e2e фонового перечитывания                                 | у e2e нет стабильного триггера перечитывания; поведение даёт `getResourceViewState`, чья юнит-таблица `resource-view-state.spec.ts` покрывает обе ветки `reloading` (с значением — сохранить список, без значения — показать загрузку); проверка `isEmpty` на страницах миграцией не меняется |
| Число трёх скелетонов истории при загрузке                 | спека требует отдельного подтверждения только для каталога (E1); область и подпись истории ловит `[H2-E7]`, а её шаблон — прямое повторение проверенного паттерна `home`, поэтому остаточный риск принят осознанно                                                                            |

---

<!-- plan-review:end -->

<!-- plan-review:implementation -->

### Task 1: Перевод history-list и workout-list на app-resource-state

**Test IDs:** E1

**Files:**

- Modify: `apps/web-e2e/src/workouts.spec.ts` — добавить тест E1
- Modify: `apps/web/src/app/history/history-list/history-list.component.ts`
- Modify: `apps/web/src/app/history/history-list/history-list.component.html`
- Modify: `apps/web/src/app/workouts/workout-list/workout-list.component.ts`
- Modify: `apps/web/src/app/workouts/workout-list/workout-list.component.html`

**Interfaces:**

- Consumes: `ResourceStateComponent` (`apps/web/src/app/shared/resource-state`) — входы `state` (`ResourceViewState`), `loadingLabel`, `errorMessage`, `emptyMessage`, выход `retry`, слот `[loading]` для скелетонов и основной слот для карточек; `getResourceViewState` (без изменений).
- Produces: ничего — внешнее поведение и разметка страниц не меняются.

**Почему E1 не «красный» до изменений.** Миграция сохраняет поведение: текущая разметка страниц уже удовлетворяет спеке, поэтому наблюдаемо-отличимого прогона до правок не существует. E1 фиксирует текущий контракт загрузки (как `[H2-E7]` для истории), проходит на исходном коде, а затем служит контрактом для размеченного общего компонента; истинность миграции доказывают регрессионные прогоны существующих спеков на каждом шаге. Это законный случай `rules/base/test-execution-policy.md` (тест добавляется на уже существующий зазор покрытия); искусственно «красить» его не нужно.
<!-- plan-review:end -->

<!-- plan-review:tests -->

- [ ] **Step 1: Добавить E1 в спецификацию каталога**

В `apps/web-e2e/src/workouts.spec.ts` добавить импорт фикстуры и тест в `test.describe('каталог с мокнутым API')` — сразу после теста «список показывает карточки тренировок»:

```ts
import { fulfillAfterDelay } from './support/history.fixtures';
```

```ts
test('при загрузке каталога виден статус «Загрузка тренировок» со скелетонами', async ({
  page,
}) => {
  await page.route('**/api/workouts', (route) => fulfillAfterDelay(route, SUMMARIES));
  await page.goto('/workouts');

  const status = page.getByRole('status', { name: 'Загрузка тренировок' });
  await expect(status).toBeVisible();
  await expect(status.locator('[aria-hidden="true"]')).toHaveCount(3);
});
```

Прогон (порты 3000 и 4200 свободны, серверы Playwright поднимет сам; чтобы прошёл и сьют «каталог на реальном API и засеянной БД» в этом же спеке, локальная БД должна быть подготовлена: `make db-up` и `npm run db:migrate`):

```bash
npm run e2e -- apps/web-e2e/src/workouts.spec.ts --project=chromium
```

Ожидаем: все тесты зелёные, включая новый E1 — он сверяется с текущей разметкой каталога (область `role="status"` с нужным именем и тремя `aria-hidden`-карточками уже есть в `workout-list.component.html`). Если E1 упал — фиксировать расхождение assertions, а не страницу.
<!-- plan-review:end -->

<!-- plan-review:implementation -->

- [ ] **Step 2: Перевести историю на app-resource-state**

`apps/web/src/app/history/history-list/history-list.component.ts` — целиком:

```ts
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiTitle } from '@taiga-ui/core';
import { TuiBadge, TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { getResourceViewState } from '../../api/resource-view-state';
import { SessionsService } from '../../sessions';
import { ResourceStateComponent } from '../../shared/resource-state';
import { formatSessionSummary } from '../format-session-summary';
import { SESSION_DATE_FORMAT, SKELETON_ROWS } from '../history.constants';

@Component({
  selector: 'app-history-list',
  imports: [
    DatePipe,
    ResourceStateComponent,
    RouterLink,
    TuiBadge,
    TuiCardLarge,
    TuiHeader,
    TuiSkeleton,
    TuiTitle,
  ],
  templateUrl: './history-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HistoryListComponent {
  protected readonly sessions = inject(SessionsService).getFinished();
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly dateFormat = SESSION_DATE_FORMAT;
  protected readonly formatSessionSummary = formatSessionSummary;

  // значение читаем только после hasValue(): value() бросает в состоянии ошибки,
  // а проекция создаёт содержимое слотов вне видимой ветки
  protected readonly list = computed(() =>
    this.sessions.hasValue() ? this.sessions.value() : undefined,
  );

  protected readonly state = computed(() =>
    getResourceViewState({
      status: this.sessions.status(),
      isEmpty: !this.sessions.hasValue() || this.sessions.value().sessions.length === 0,
    }),
  );
}
```

`apps/web/src/app/history/history-list/history-list.component.html` — целиком:

```html
<section class="grid gap-4">
  <h1 tuiTitle="l">История</h1>
  <app-resource-state
    emptyMessage="История пока пуста"
    errorMessage="Не удалось загрузить историю"
    loadingLabel="Загрузка истории"
    [state]="state()"
    (retry)="sessions.reload()"
  >
    @for (row of skeletonRows; track row) {
    <div aria-hidden="true" appearance="neutral" loading tuiCardLarge [tuiSkeleton]="true">
      <header tuiHeader>
        <h2 tuiTitle>
          Тренировка
          <span tuiSubtitle>01.01.2026</span>
        </h2>
      </header>
    </div>
    } @if (list(); as data) {
    <ul class="grid gap-3">
      @for (session of data.sessions; track session.id) {
      <li>
        <a appearance="neutral" tuiCardLarge [routerLink]="['/history', session.id]">
          <header tuiHeader>
            <h2 tuiTitle>
              {{ session.workout.name }}
              <span tuiSubtitle>{{ session.finishedAt | date: dateFormat }}</span>
            </h2>
          </header>
          <footer>
            <span appearance="neutral" tuiBadge> {{ formatSessionSummary(session.results) }} </span>
          </footer>
        </a>
      </li>
      }
    </ul>
    }
  </app-resource-state>
</section>
```

Оба `@switch`-кейса `error` и `empty` удаляются: их даёт общий компонент с текстами из входов. Атрибут `loading` на каждой карточке-скелетоне — селектор слота `[loading]`; вертикальный интервал `grid gap-3` между скелетонами предоставляет общий компонент.
<!-- plan-review:end -->

<!-- plan-review:tests -->

- [ ] **Step 3: Прогнать спецификацию истории (регрессия после миграции)**

```bash
npm run e2e -- apps/web-e2e/src/history.spec.ts --project=chromium
```

Ожидаем: все тесты зелёные, включая `[H2-E3]`–`[H2-E7]` — подпись загрузки, сообщения, карточки и переходы страницы не изменились. Предусловия прогона — как в шаге 1 (свободные порты, подготовленная БД).
<!-- plan-review:end -->

<!-- plan-review:implementation -->

- [ ] **Step 4: Перевести каталог на app-resource-state**

`apps/web/src/app/workouts/workout-list/workout-list.component.ts` — целиком:

```ts
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { getResourceViewState } from '../../api/resource-view-state';
import { ResourceStateComponent } from '../../shared/resource-state';
import { WorkoutCardComponent } from '../workout-card';
import { SKELETON_ROWS } from '../workouts.constants';
import { WorkoutsService } from '../workouts.service';

@Component({
  selector: 'app-workout-list',
  imports: [
    ResourceStateComponent,
    TuiCardLarge,
    TuiHeader,
    TuiSkeleton,
    TuiTitle,
    WorkoutCardComponent,
  ],
  templateUrl: './workout-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WorkoutListComponent {
  protected readonly workouts = inject(WorkoutsService).getList();
  protected readonly skeletonRows = SKELETON_ROWS;

  // значение читаем только после hasValue(): value() бросает в состоянии ошибки,
  // а проекция создаёт содержимое слотов вне видимой ветки
  protected readonly list = computed(() =>
    this.workouts.hasValue() ? this.workouts.value() : undefined,
  );

  // все статусы ресурса (idle/loading/reloading/resolved/local/error) сводятся к четырём состояниям страницы
  protected readonly state = computed(() =>
    getResourceViewState({
      status: this.workouts.status(),
      isEmpty: !this.workouts.hasValue() || this.workouts.value().length === 0,
    }),
  );
}
```

`apps/web/src/app/workouts/workout-list/workout-list.component.html` — целиком:

```html
<section class="grid gap-4">
  <h1 tuiTitle="l">Тренировки</h1>
  <app-resource-state
    emptyMessage="Тренировок пока нет"
    errorMessage="Не удалось загрузить тренировки"
    loadingLabel="Загрузка тренировок"
    [state]="state()"
    (retry)="workouts.reload()"
  >
    @for (row of skeletonRows; track row) {
    <div aria-hidden="true" appearance="neutral" loading tuiCardLarge [tuiSkeleton]="true">
      <header tuiHeader>
        <h2 tuiTitle>
          Тренировка
          <span tuiSubtitle>Описание тренировки</span>
        </h2>
      </header>
    </div>
    } @if (list(); as data) {
    <ul class="grid gap-3">
      @for (workout of data; track workout.id) {
      <li><app-workout-card [workout]="workout" /></li>
      }
    </ul>
    }
  </app-resource-state>
</section>
```

<!-- plan-review:end -->

<!-- plan-review:tests -->

- [ ] **Step 5: Прогнать спецификацию каталога (регрессия и E1 после миграции)**

```bash
npm run e2e -- apps/web-e2e/src/workouts.spec.ts --project=chromium
```

Ожидаем: все тесты зелёные, включая E1 — общий компонент даёт ту же область `role="status"` «Загрузка тренировок» с тремя скелетонами. Предусловия прогона — как в шаге 1 (свободные порты, подготовленная БД).
<!-- plan-review:end -->

<!-- plan-review:implementation -->

- [ ] **Step 6: Итоговая проверка (один раз, в конце)**

```bash
npm run build
npm run typecheck
npm run lint
npm test
```

Ожидаем: сборка, типы, линт и все юнит-наборы (`web`, `api`) проходят без изменений результатов — на этих командах миграция не сказывается, это общий guard-rail изменения.

Самопроверка плана против спеки: требования «тексты и заголовки», «скелетоны под одним `role="status"`», «повтор», «карточки и ссылки», «подтверждение загрузки каталога» — закрыты шагом 1–5; «фоновое перечитывание» — не меняется (см. «Не покрываем»).
<!-- plan-review:end -->

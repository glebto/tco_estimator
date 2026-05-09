# Отчёт о миграции UI на основе Figma

## Использованные материалы из `figma_design`

| Ресурс | Назначение |
|--------|------------|
| `figma_design/src/styles/theme.css` | Светлая палитра: `--primary`, `--foreground`, `--radius`, `--sidebar-*`, градиент фона, цвета графиков |
| `figma_design/src/app/components/Sidebar.tsx` | Ширина боковой панели **280px**, структура бренда (логотип + заголовок), кнопка «Новый расчёт», активный пункт (`ring` / подсветка) |
| `figma_design/src/app/components/Layout.tsx` | Оболочка `flex`, основная область с `max-width` |
| `figma_design/src/app/screens/Home.tsx` | Экран приветствия: центрирование, иконка в круге, заголовок и текст |
| `figma_design/src/app/screens/CalculationView.tsx` | Шапка с кнопками, сетка метрик, переключатель графиков (segmented), карточки белые с тенью `0 4px 20px rgba(0,0,0,0.08)`, радиус **16px** |
| `figma_design/src/app/screens/CalculationForm.tsx` | Карточка формы, поля с `rounded-[10px]`, кнопки отмена/сохранить |
| `figma_design/src/app/components/MetricsCard.tsx` | Иконка в цветном квадрате, подпись, крупная сумма |
| `figma_design/src/app/components/CostItemsTable.tsx` | Таблица: шапка, бейджи CAPEX/OPEX, зебра при hover |
| `figma_design/src/app/components/ThreatsSection.tsx` | Карточки угроз, прогресс-бары вероятностей |
| `figma_design/src/app/components/InvestmentMetrics.tsx` | Блок ROSI и рекомендаций |
| `figma_design/README.md` | Ссылка на макет Figma |

**Ассеты:** в `figma_design` **не найдено** отдельных SVG/PNG в корне; экспорт использует **lucide-react** и утилиты Tailwind. В приложении подключён пакет **`lucide-react`** вместо копирования SVG в `src/assets/icons`.

## Переписанные / обновлённые компоненты

- `src/App.css` — единый слой токенов и классов (без Tailwind в основном приложении).
- `src/components/ui/Card.tsx` — классы `card`, `card__header`, `card__title`, `card__body`; убраны инлайн-стили.
- `src/components/ui/Button.tsx` — варианты `btn--primary|secondary|danger|success`, размеры `sm|md|lg`; hover через CSS.
- `src/components/ui/Input.tsx` — классы `input-field`, `input`, состояние ошибки.
- `src/components/Layout.tsx` — боковая панель **280px**, сворачивание до узкой полосы с буквой расчёта, иконки lucide, без эмодзи.
- `src/pages/CalculationListPage.tsx` — welcome по макету Home.
- `src/pages/CalculationFormPage.tsx` — форма в духе CalculationForm из Figma, кнопка закрытия (X).
- `src/pages/CalculationViewPage.tsx` — метрики как MetricsCard, segmented для графиков, кнопки с иконками, модалка удаления.
- `src/components/CostItemsManager.tsx` — таблицы и формы на классах.
- `src/components/ThreatsManager.tsx` — карточки угроз и сводка по рискам.
- `src/components/CalculationCard.tsx` — приведён к тем же токенам (компонент сейчас не используется в роутинге, оставлен для возможного переиспользования).

## Сложности и компромиссы

1. **Tailwind vs основное приложение:** макет в `figma_design` собран на Tailwind v4 и `@theme inline`. Чтобы не тянуть PostCSS/Tailwind в основной `tco-estimator`, токены перенесены в **ручной CSS** с теми же значениями и именами близкими к shadcn/Figma.
2. **Нет отдельных SVG:** иконки реализованы через **`lucide-react`**, как в экспорте Figma-кода.
3. **Recharts:** оси и сетка частично стилизуются глобальными правилами в `App.css`; `Tooltip` остаётся с дефолтным контентом (класс `.recharts-default-tooltip`). Тонкая настройка цветов сегментов pie — через `Cell` с hex-цветами.
4. **Инлайн-стили:** оставлены **только** динамические ширины прогресс-баров вероятностей в `ThreatsManager` (`width: N%`), в соответствии с ТЗ.

## Рекомендации по доработке

- Подключить **шрифт Inter** через `@font-face` или Google Fonts, если нужен полный визуальный паритет с макетом.
- При желании унифицировать с `figma_design`: добавить в проект Tailwind и импортировать `theme.css` как в бандле Figma — упростит поддержку, но увеличит размер сборки.
- Добавить **мобильное** поведение сайдбара (overlay / гамбургер), если планируется активное использование на телефонах; сейчас реализована базовая адаптивность сеток и отступов.
- Вынести общие блоки «метрика» и «карточка угрозы» в отдельные файлы компонентов для снижения дублирования между страницей просмотра и менеджерами.

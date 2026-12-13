# Industrial Empire: Заводские будни

## Активное направление V2 (экспериментальная ветка)
Art Direction V2 / PR #5, база 4d8747a. Текущий статус и единственная очередь — [CURRENT_STATE](AI_CONTEXT/CURRENT_STATE.md) и [NEXT_TASKS](AI_CONTEXT/NEXT_TASKS.md). Стиль V2.6 принят. В разработке [библиотека V2.7](docs/V2_LIBRARY.md). Прежняя CP2, пороги и проверка прав сохранены. [ART_DIRECTION_V2.md](ART_DIRECTION_V2.md).


Независимый проект короткого вертикального 2D-мультсериала для продвижения Industrial Empire. Единый переиспользуемый движок Remotion; оригинальные персонажи, декорации, сценарии и звук.

**Статус:** проектирование завершено 11.12.2026. Версия 0.1 — инфраструктура принята; следующий этап 0.2 — персонажи. Готовых серий пока нет.

## Документация

- [Roadmap](ROADMAP.md)
- [Инструкции разработчика](AGENTS.md)
- [Правила патчей](PATCH_INSTRUCTIONS.md)
- [Контекст](AI_CONTEXT/PROJECT_OVERVIEW.md), [текущее состояние](AI_CONTEXT/CURRENT_STATE.md), [следующие задачи](AI_CONTEXT/NEXT_TASKS.md)
- [Архитектура](AI_CONTEXT/ARCHITECTURE.md)
- [Производство и регламент](docs/PRODUCTION.md), [CI/CD](docs/CI_CD.md), [пилот](docs/PILOT.md)

## Целевой результат

MP4 1080 × 1920, 30 FPS, H.264, AAC; 15–90 секунд, основной ориентир 45–60 секунд. После приёмки пилота — три серии в неделю, гибридная публикация и аналитика. Автономная разработка в Chat без запуска Work/Codex; ручная работа в Codex разрешена. См. [регламент субагентов](docs/CODEX_MULTI_AGENT.md). Основной CI — GitHub Actions, резерв — CircleCI только при подтверждённом бесплатном ресурсе.

## Технический старт 0.1

Node.js 22, npm, ffmpeg/ffprobe для проверки файла. После фиксации `package-lock.json`: `npm ci`, `npm run typecheck`, `npm test`, `npm run studio`. Технический рендер: `npm run render:smoke`, `npm run render:still`, `npm run verify:smoke`. Выходные файлы в `out/`. Композиция длительностью 3 секунды — только smoke test, не пилот и не готовый выпуск.

Lock-файл зафиксирован; CI использует npm ci и проверяет отсутствие изменений lock-файла. PR #1 слит в main (784b06b), CI PR №6 и контрольный CI main №7 успешны; проверенный технический MP4 получен. GitHub Actions — стандартный runner Ubuntu, без платных runner-ов. Remotion используется в рамках применимой [лицензии](https://www.remotion.dev/docs/license/pricing); если бесплатные условия неприменимы, работа блокируется до решения пользователя. Дополнительный бюджет — 0. Публичность репозитория не означает предоставления лицензии; права на материалы проверяются отдельно. Секреты и приватный код игры не публикуются.

## Облачное производство (2026-12-11)
См. [DOT_PRODUCTION.md](DOT_PRODUCTION.md) и [контракт конвейера](docs/CLOUD_PRODUCTION_PIPELINE.md). Локальный компьютер не является обязательной частью производственного цикла. Инструкция и контракт — проектные требования, не запущенная автоматизация.

## Черновой QA персонажей
`npm run plan:preview -- --base <SHA>` — план по проверенному предку; `npm run render:preview -- --base <SHA>` — черновой рендер на Linux runner. Без базы — полный набор. Ручной workflow `.github/workflows/preview.yml` после доступности dispatch. Выходы `out/preview/`, пометка DRAFT_NOT_READY; обязательный полный CI сохраняется. См. docs/CI_CD.md. Фактическое испытание облачного черновика ещё впереди.

## Пакет персонажей
`npm run audit:characters` — базовый план/аудит восьми героев по канону; `npm run audit:characters -- --require-base` требует полный базовый SVG-инвентарь. Не означает художественную приёмку. См. [CHARACTER_BATCH](docs/CHARACTER_BATCH.md).

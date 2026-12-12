# Журнал разработки
Краткие записи последних итераций. Подробные доказательства — профильные отчёты/CI.

| Дата | Этап / ревизия | Фактический результат |
| --- | --- | --- |
| 2026-12-13 | V2.6 | CI115 повтор success, CI116 ожидаемый RED, [CI117 GREEN](https://github.com/kirill455603-maker/industrial-empire-animation/actions/runs/49038623768). Пользователь оставил Qwen единственным активным TTS; интеграцию Supertonic в видео остановили. |
| 2026-12-12 | V2.6 | [CI114](../docs/reviews/v2-ci114.md) 15/15, подготовлено выравнивание M3/M5. |
| 2026-12-12 | V2.6 | CI113 остановился на написании Open RAIL-M. Проверены условия, закреплены документы и пометка ИИ. |
| 2026-12-12 | V2.6 | [CI112](../docs/reviews/v2-ci112.md) проверен, 7/7. Изолированная проверка лицензии и голосов Supertonic. |
| 2026-12-12 | V2.6 | CI111 проверен. [Warehouse review](../docs/reviews/v2-warehouse-review.md) — сокращена пауза, добавлены заставка, SRT и комплект. |
| 2026-12-12 | V2.6 | CI110 проверен. Добавлен [вариант со складом](../docs/reviews/v2-warehouse.md), повторно использованы голоса и риги. |
| 2026-12-12 | V2.6n | Пользователь отметил неестественные окончания; добавлены режиссёрские инструкции Qwen1.7B и тесты. [Контракт](../docs/V2_QWEN_PROSODY.md). CI100 success, 3/3 WAV проверены, слуховая приёмка ожидается. [Отчёт](../docs/reviews/v2-qwen-ci100.md). |
| 2026-12-12 | V2.6n — вопросы | CI101 success. Пользователь положительно оценил CI100, но указал на утвердительную интонацию вопросов. Добавлены 4 альтернативных дубля, первый WAV сохранён кандидатом. [Контракт](../docs/V2_QWEN_QUESTIONS.md). CI102 success, Дима B выбран, Петрович A/B отклонены. F0 диагностика и C/D только для Петровича. [Отчёт](../docs/reviews/v2-qwen-ci102.md). |
| 2026-12-12 | V2.6o | CI103 success, Петрович D выбран. Проверены точные WAV; добавлен lock и opt-in сборка на выбранных дублях без синтеза. [Отчёт](../docs/reviews/v2-qwen-ci103.md). CI104 success, PCM/MP4 независимо сверены. [Отчёт](../docs/reviews/v2-qwen-ci104.md). |
| 2026-12-12 | V2.6p | Добавлен изолированный русский MFA probe с тестами контракта, без изменения рендера. [Контракт](../docs/V2_MFA_PROBE.md). CI105 success, артефакт проверен; создан комплект прослушивания, акустическая оценка открыта. [Отчёт](../docs/reviews/v2-mfa-ci105.md). |


Предыдущие краткие записи: [снимок ac45dcc](https://github.com/kirill455603-maker/industrial-empire-animation/blob/ac45dcc5fc7c81d781954dc1a9afa33049f85aad/AI_CONTEXT/DEVELOPMENT_LOG.md).


Предыдущие краткие записи: [снимок dcc81ed](https://github.com/kirill455603-maker/industrial-empire-animation/blob/dcc81ed5a98ccfc447bc8e97700ed3eebe642f03/AI_CONTEXT/DEVELOPMENT_LOG.md).

Старые подробные отчёты: [V2_REVIEW](../docs/V2_REVIEW.md), [docs/reviews](../docs/reviews), [GitHub Actions](https://github.com/kirill455603-maker/industrial-empire-animation/actions).

История: [неизменяемый снимок f61a6f9](https://github.com/kirill455603-maker/industrial-empire-animation/blob/f61a6f915145987dc1a1b49732b309e08666068c/AI_CONTEXT/DEVELOPMENT_LOG.md). Читать только при расследовании регрессии или восстановлении решения, не включать в обычный контекст.

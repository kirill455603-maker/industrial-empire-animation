# Журнал разработки
Краткие записи последних итераций. Подробные доказательства — профильные отчёты/CI.

| Дата | Этап / ревизия | Фактический результат |
| --- | --- | --- |
| 2026-12-12 | V2.6k — инспекция | CI91–93 получены через Connector; 32/32 в каждом полном пакете, выборка кадров и заставка проверены; CI92 без полного рендера, CI93 полный. [Отчёт](../docs/reviews/v2-ci93-inspection.md). REVIEW_PENDING, слух/права/стиль открыты. |
| 2026-12-12 | V2.6l — Qwen CPU | CI94 success. Добавлен отдельный последовательный opt-in эксперимент, тесты контракта, benchmark и привязка модели; CI95 failure до создания jobs; обнаружен недопустимый runner context в job env, перенесён на step env. CI96 success: 3/3 WAV, контрольные суммы проверены, CPU пригоден технически; тайминг/слух/права открыты. [Отчёт](../docs/reviews/v2-qwen-ci96.md). [Спецификация](../docs/V2_QWEN_PROBE.md). |
| 2026-12-12 | V2.6m | CI97 success; положительная оценка эмоциональности Qwen. Добавлен адаптивный черновик; CI98 failure TS2345 в calculateMetadata до рендера. Валидатор принимает unknown и отклоняет невалидный JSON; CI99 success: адаптивный рендер 566 кадров. [Контракт](../docs/V2_QWEN_ADAPTIVE.md). |
| 2026-12-12 | V2.6n | Пользователь отметил неестественные окончания; добавлены режиссёрские инструкции Qwen1.7B и тесты. [Контракт](../docs/V2_QWEN_PROSODY.md). CI100 success, 3/3 WAV проверены, слуховая приёмка ожидается. [Отчёт](../docs/reviews/v2-qwen-ci100.md). |
| 2026-12-12 | V2.6n — вопросы | CI101 success. Пользователь положительно оценил CI100, но указал на утвердительную интонацию вопросов. Добавлены 4 альтернативных дубля, первый WAV сохранён кандидатом. [Контракт](../docs/V2_QWEN_QUESTIONS.md). CI102 success, Дима B выбран, Петрович A/B отклонены. F0 диагностика и C/D только для Петровича. [Отчёт](../docs/reviews/v2-qwen-ci102.md). |
| 2026-12-12 | V2.6o | CI103 success, Петрович D выбран. Проверены точные WAV; добавлен lock и opt-in сборка на выбранных дублях без синтеза. [Отчёт](../docs/reviews/v2-qwen-ci103.md). CI104 success, PCM/MP4 независимо сверены. [Отчёт](../docs/reviews/v2-qwen-ci104.md). |
| 2026-12-12 | V2.6p | Добавлен изолированный русский MFA probe с тестами контракта, без изменения рендера. [Контракт](../docs/V2_MFA_PROBE.md). CI105 success, артефакт проверен; создан комплект прослушивания, акустическая оценка открыта. [Отчёт](../docs/reviews/v2-mfa-ci105.md). |
| 2026-12-12 | V2.6p — CI106 | CI106 success; ZIP, WAV, TextGrid, HTML и все 61 интервал фонем независимо сверены. Комплект выдан для прослушивания; слуховая приёмка открыта. [Отчёт](../docs/reviews/v2-mfa-ci106.md). |

| 2026-12-12 | V2.6p — RED | CI107 success; добавлены два теста на расхождение JSON с TextGrid при верном хеше. Реализация не менялась, RED ещё не проверен. Проверена заявленная лицензия Qwen; права голосов открыты. |

Предыдущие краткие записи: [снимок ac45dcc](https://github.com/kirill455603-maker/industrial-empire-animation/blob/ac45dcc5fc7c81d781954dc1a9afa33049f85aad/AI_CONTEXT/DEVELOPMENT_LOG.md).

| 2026-12-12 | V2.6p — GREEN patch | CI108: 4/6, две ожидаемые ошибки RED; добавлена сверка содержимого long TextGrid, меток и интервалов, дополнительные тесты структуры. GREEN не подтверждён. |

Предыдущие краткие записи: [снимок dcc81ed](https://github.com/kirill455603-maker/industrial-empire-animation/blob/dcc81ed5a98ccfc447bc8e97700ed3eebe642f03/AI_CONTEXT/DEVELOPMENT_LOG.md).

Старые подробные отчёты: [V2_REVIEW](../docs/V2_REVIEW.md), [docs/reviews](../docs/reviews), [GitHub Actions](https://github.com/kirill455603-maker/industrial-empire-animation/actions).

История: [неизменяемый снимок f61a6f9](https://github.com/kirill455603-maker/industrial-empire-animation/blob/f61a6f915145987dc1a1b49732b309e08666068c/AI_CONTEXT/DEVELOPMENT_LOG.md). Читать только при расследовании регрессии или восстановлении решения, не включать в обычный контекст.

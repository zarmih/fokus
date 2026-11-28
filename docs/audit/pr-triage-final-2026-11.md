# Итоговый разбор 80 старых PR — 28.11.2026 (частично завершён)

База: `origin/main` @ `720d07a` (0.7.1). Каждый PR сверен по своему diff (`merge-base..head`) с текущим main; за основу взят детальный разбор `docs/PR_TRIAGE.md` (Hermes, база 7b726a2) с перепроверкой и собственными решениями.
**Статус:** классифицированы все 80; портирование остановлено по СТОП Михаила 28.11 22:20 МСК. Ни один PR не закрыт, не смержен, не прокомментирован.

Вердикты: **в работе** — перенос начат в ветке `port/today-catalog-polish` (WIP df7ff9c, гейт не пройден, PR не создан); **к переносу** — полезно, перенос ещё не начат; **уже в main**; **дубль #K**; **устарело**; **решение Михаила**.

## Счётчики
| Вердикт | Кол-во |
|---|---|
| в работе (port/today-catalog-polish, WIP) | 5 |
| к переносу (не начато) | 7 |
| уже в main | 13 |
| дубль | 14 |
| устарело (в т.ч. 12 PR с упражнениями) | 30 |
| решение Михаила | 11 |
| **всего** | **80** |

## Таблица
| PR | Тема | Вердикт | Почему | Рекомендация |
|---|---|---|---|---|
| #45 | UX polish (Peak-level feel) | устарело | Эффекты/звуки на старой разметке result/today; main переписал экраны, есть fx-enter/fx-celebrate и motion-токены | можно закрыть |
| #46 | Phase 2 Depth F | устарело | Grace-механика streak заменена слоем retention/habit-continuity | можно закрыть |
| #47 | Batch AA: A11Y + PWA | дубль #49/#48 | Надмножество #48/#49; landmarks уже в main | можно закрыть |
| #48 | Onboarding delight + 3 упражнения | дубль #49 | Те же файлы упражнений, онбординг уже в main | можно закрыть |
| #49 | chord-tap, dial-flip, lattice-span | устарело | dial-flip = смена правила (switch-rule/direction-switch), lattice-span = corsi/span-семейство, chord-tap требует одновременных нажатий (недоступно с клавиатуры) | можно закрыть |
| #50 | Coach weekly tips | устарело | getWeeklyDomainTips уже в main; новая секция с псевдонаучными советами противоречит правилам честности | можно закрыть |
| #51 | blaze-tap/hive-span/hinge-swap | дубль #52 | Идентичные файлы | можно закрыть |
| #52 | blaze-tap, hive-span, hinge-swap | устарело | Реакция-тап (reaction-strike), span (corsi), смена правила по цвету (switch-rule) — дубли механик main (~190 упражнений) | можно закрыть |
| #53 | nova-tap, cellar-span, rudder-flip | устарело | go/no-go, span, правило по фону — дубли механик | можно закрыть |
| #54 | Phase 3 Depth H (каталог, радар) | уже в main | Поиск/фильтры каталога и тихий радар уже в main | можно закрыть |
| #55 | = #54 | дубль #54 | Байт-в-байт тот же tree | можно закрыть |
| #56 | crate-span, ember-tap, lever-flip | устарело | span / реакция / правило по цвету — дубли механик | можно закрыть |
| #70 | i18n G13 RU/EN | устарело | main имеет полноценный i18n (L()) и EN-экраны; 20 конфликтных файлов | можно закрыть |
| #71 | Coach longitudinal (EWMA, 625 строк) | решение Михаила | Новый модуль + карточка; частично пересекается с ability-trajectory (EWMA в main) | оставить |
| #72 | Duel readiness + retention risk | решение Михаила | Новая модель риска удержания и готовности к дуэли (~1100 строк), не подключена к текущему retention | оставить |
| #73 | Deep focus mode G17 | дубль #93 | Строгое подмножество #93 | можно закрыть |
| #74 | Weekly narrative report G18 | дубль #95 | Строгое подмножество #95 | можно закрыть |
| #75 | Difficulty curves (diffCurve) | решение Михаила | Метаданные кривых сложности + 5 engine; без использования планировщиком эффекта нет | оставить |
| #76 | Ritual copy intelligence (789 строк) | решение Михаила | Генератор текстов ритуала; меняет тон продукта, нужна вычитка на честность | оставить |
| #77 | Motion G22 (переходы, halo) | решение Михаила | Новые motion-токены и анимации сессии; вкус/производительность на телефонах | оставить |
| #78 | Mastery decay + spaced re-probe | решение Михаила | Новый адаптивный слой (507 строк), меняет подбор упражнений | оставить |
| #79 | Retention/load advisor (582 строки) | решение Михаила | Новая карточка «нагрузки» на «Сегодня»; продуктовая фича | оставить |
| #80 | Прогресс: fi-help, пустые состояния | к переносу | Подсказка Fokus Index и честные пустые состояния отсутствуют в main | оставить до порта |
| #81 | A5 PWA + a11y | устарело | Landmarks и pwa-install уже в main в более полном виде | можно закрыть |
| #82 | «Сегодня»: pulse-cta, пустые состояния | в работе | pulse-cta (с отключением при reduced motion) переносится в port/today-catalog-polish | оставить до merge порта |
| #83 | Onboarding & First Ritual | дубль стека #115 | Коммит 99bdb2b есть в #100/#105/#107/#108/#115; онбординг в main | можно закрыть |
| #84 | Planner copy + штрафы | решение Михаила | Меняет тексты причин и веса разнообразия/повторов планировщика — продуктовое решение | оставить |
| #85 | rule-slider, symbol-bind, twin-search | устарело | WCST (hidden-rule/set-shift), пары (pair-bind), поиск пары (find-pair) — дубли | можно закрыть |
| #86 | Каталог: поиск/фильтры/секции | уже в main | #catalog-search, filter-chip, empty state (2c70e0e) | можно закрыть |
| #87 | Duel UX polish | уже в main | countdown/readout/rematch есть в duel-session.ts | можно закрыть |
| #88 | Result: убрать «не IQ» | устарело | main сознательно сохраняет пометку «не IQ» | можно закрыть |
| #89 | Settings IA | уже в main | Настройки сгруппированы в секции | можно закрыть |
| #90 | fractal-symmetry, cyber-swarm, paradox-engine | устарело | symmetry-grid, schulte/number-sort, верификация с инверсией по фону — дубли | можно закрыть |
| #91 | Навигация 4 вкладки | устарело | Неутверждённый эксперимент IA, main оставил 6 вкладок | можно закрыть |
| #92 | Session flow friction kill | устарело | Удаляет lifestyle check-in, который main сохраняет | можно закрыть |
| #93 | Focus mode + checkpoint/resume + wake lock | решение Михаила | Wake Lock и режим фокуса — новая фича; resume сессии уже в main | оставить |
| #94 | Transfer-guide на «Статистике» | устарело | Карточка уже в Настройках; переименование sessionBudget уже в main | можно закрыть |
| #95 | Weekly report + i18n helpers + empty states | решение Михаила | Большой отчёт недели (main уже имеет weekly-review); 11 конфликтных файлов | оставить |
| #96 | symbol-recall, dual-match, traffic-light | устарело | Узнавание (glyph-stash), конъюнкция (shape-color-target), go/no-go с инверсией — дубли | можно закрыть |
| #98 | Fokus Index: пояснение `<details>` | к переносу | Пояснение индекса отсутствует; хак vite define не переносить | оставить до порта |
| #99 | Каталог: плотность карточек | в работе | Переключатель плотности (aria-pressed, сохранение в профиле) в port/today-catalog-polish | оставить до merge порта |
| #100 | Soft return / reminders UX | дубль стека #115 | Коммиты 99bdb2b + 7d83ed8 входят в #105/#115 | можно закрыть |
| #102 | Today ritual surface v3 | устарело | main переписал today.ts позже; регресс текущего поведения | можно закрыть |
| #103 | Haptics & micro-motion | дубль #117 | Коммит 17d4434 входит в #117 | можно закрыть |
| #104 | cipher-crank, mirror-realm, quantum-sync | устарело | pair-bind/color-cipher, смена правила по фону, same-different — дубли | можно закрыть |
| #105 | Settings IA polish (стек) | устарело | Стек старых коммитов; идея null-spark — в #139 | можно закрыть |
| #106 | Экран наград / hall of fame | решение Михаила | Новый маршрут awards; в main достижения только в «Прогрессе» | оставить |
| #107 | emoji-math, mirror-moves, size-stroop | устарело | symbol-math, direction-switch, size-compare/parity-magnitude — дубли; остальное — старый стек | можно закрыть |
| #108 | Nav a11y pass | устарело | Landmarks в main (c5aec64), остальное — стек | можно закрыть |
| #109 | color-path, word-sort, logic-grid | устарело | Заготовки по 68–83 строки с инструкциями «Запоминайте и отвечайте» — низкое качество, дубли path-recall/word-length-sort | можно закрыть |
| #110 | Result next-action CTA | уже в main | next-action-card «Дальше: …» | можно закрыть |
| #111 | Catalog polish | дубль #119 | Подмножество #119 | можно закрыть |
| #112 | Result polish | дубль #117 | Коммиты входят в #117 | можно закрыть |
| #113 | «Сегодня»: reduce-motion | в работе | Гейтинг fx-enter/fx-celebrate при reduced motion в port/today-catalog-polish; офлайн-баннер уже в main | оставить до merge порта |
| #114 | Прогресс: hasHistory-гейтинг | к переносу | Скрывать пустые графики без истории | оставить до порта |
| #115 | Стек 5 коммитов (onboarding/settings) | устарело | Всё содержимое уже в main или устарело | можно закрыть |
| #117 | Haptics + quality feedback (+duel) | к переносу | Проверить против src/core/haptics.ts в main; переносить только блок обратной связи по качеству, если его нет | оставить до порта |
| #118 | Coach quiet insights | дубль #139 | coach.ts идентичен #139 | можно закрыть |
| #119 | CSS-полировка карточек каталога | в работе | CSS плотности/карточек в port/today-catalog-polish; перегруппировка настроек уже в main | оставить до merge порта |
| #120 | M1 AV exercises | дубль #121 | Одинаковые коммиты | можно закрыть |
| #121 | neon-spark, parallel-track, symbol-stream | устарело | change-spot, split-attention, go/no-go (vigil-probe) — дубли; landmarks в main | можно закрыть |
| #123 | Radar polish | устарело | Радар в main уже приглушён (1417ecd) | можно закрыть |
| #124 | Каталог: empty state | уже в main | #catalog-empty-state | можно закрыть |
| #125 | aw-color-drift, aw-logic-gate, aw-shape-pulse | устарело | change-spot, смена правила по фону, corsi — дубли | можно закрыть |
| #126 | «Дневной ритуал» + полоса уровней | устарело | main оставил «Тренировка дня», чипы доменов уже есть | можно закрыть |
| #127 | = #126 | дубль #126 | Подмножество коммитов | можно закрыть |
| #128 | Result «Начать: …» | уже в main | «Дальше: …» уже главная кнопка | можно закрыть |
| #130 | Онбординг 3 шага | уже в main | totalSteps = 3 с i18n и dayKey | можно закрыть |
| #132 | Иконки grid-stash, rule-pivot | в работе | Недостающие иконки + EXERCISE_ICON_IDS в port/today-catalog-polish | оставить до merge порта |
| #133 | Today resume | уже в main | unfinishedSession + «Продолжить с того места» | можно закрыть |
| #134 | wave-lock в модуль + текст fi-meta | к переносу | Только текст fi-meta; разбиение модуля — churn | оставить до порта |
| #135 | Рецепты сессии (pickRecipe) | к переносу | Разнообразие сессий отсутствует в scheduler; нужен детерминизм и тесты | оставить до порта |
| #136 | Settings groups polish | уже в main | Секции настроек уже есть | можно закрыть |
| #137 | Честный streak: «N дней (сессии)» | устарело | Убирает знаменатель «из N дней» — текущая формулировка информативнее | можно закрыть |
| #138 | Nav landmarks | уже в main | role=banner/main в shell.ts | можно закрыть |
| #139 | Тихий коуч (spark может быть null) | к переносу | Убирает выдуманные «научные» заглушки; нужны null-guard в today.ts | оставить до порта |
| #141 | Radar quieter | устарело | Уже сделано в main | можно закрыть |
| #142 | Trainers empty states | уже в main | Есть в trainers.ts | можно закрыть |
| #161 | PWA install/update banners | уже в main | pwa-update-banner + listenForPwaUpdate полнее | можно закрыть |
| #260 | AN6 Batch B UI | устарело | Переименование не принято, полоса уровней дублирует чипы | можно закрыть |

## Ветки без PR
| Ветка | Вердикт |
|---|---|
| `fix/node24-gate` | уже в main — отличается от main только симлинком `node_modules` (не мержить) |
| `fix/today-offline-session-recovery` | в работе — порядок «незавершённая сессия выше калибровки» переносится в `port/today-catalog-polish` |
| `hand-off/checkpoint-audit3` | HANDOFF.md устарел (main 7b726a2, 1180 тестов); перенос актуальной версии в `docs/HANDOFF.md` не сделан из-за СТОП |

## Что осталось
1. `port/today-catalog-polish` (WIP df7ff9c): ревью diff, полный гейт (npm ci, tsc, build, vitest ×3 TZ, Playwright), PR, merge.
2. `port/progress-honesty` (#80, #98, #114, #134) и `port/session-feedback` (#117, #139, #135) — не начаты.
3. `docs/HANDOFF.md` — актуализировать.
4. После портов — по желанию Михаила закрыть PR с рекомендацией «можно закрыть» (по одному).

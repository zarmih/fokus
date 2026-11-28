import { navigateTo } from '../router';
import { catalog } from '../../exercises/catalog';
import { loadExercise } from '../../exercises/load-exercise';
import { renderShell } from '../shell';
import { emptyPlanCopy } from '../../core/today-plan';
import { storage } from '../../core/storage';
import { getExerciseIntelligence } from '../../core/selectors';
import { domainLabel, DOMAIN_ORDER, skillLabel } from '../../core/labels';
import { bindPressPhysics } from '../../core/motion';
import { exerciseRecency } from '../../core/catalog-recency';
import { generateCatalogArt } from '../catalog-art';
import { isCoreExercise, CORE_EXERCISE_IDS } from '../../core/core-catalog';
import { L, getLocale, t } from '../../core/i18n';
import { exerciseName, exerciseInstruction } from '../../core/exercise-copy';
export function renderTrainers(container: HTMLElement) {
  const content = renderShell(container, { active: 'trainers' });
  const exStates = storage.getExerciseStates();
  
  // Compute honest counts and groups from visible data
  const domains = new Map<string, any[]>();
  catalog.forEach(ex => {
    const d = ex.manifest.domain;
    if (!domains.has(d)) domains.set(d, []);
    domains.get(d)!.push(ex);
  });

  const validDomains = DOMAIN_ORDER.filter(d => domains.has(d) && domains.get(d)!.length > 0);
  // Also collect any other domains that might be in the catalog but not in DOMAIN_ORDER
  domains.forEach((_, d) => {
    if (!validDomains.includes(d as any) && domains.get(d)!.length > 0) {
      validDomains.push(d as any);
    }
  });

  const RECENT_ORIGINALS = ['tide-gate', 'anchor-pair', 'slip-mark', 'cut-bar'];

  const untriedExercises = catalog.filter(ex => {
    const st = exStates.find(s => s.exerciseId === ex.manifest.id);
    const isUntried = !st || (st.attempts === undefined ? !st.lastPlayedAt : st.attempts === 0);
    return isUntried && RECENT_ORIGINALS.includes(ex.manifest.id);
  });
  const untriedCount = untriedExercises.length;

  const nowMs = Date.now();
  const quietExercises = catalog.filter(ex => {
    const st = exStates.find(s => s.exerciseId === ex.manifest.id);
    const recency = exerciseRecency(st?.lastPlayedAt, nowMs);
    return recency === 'rested' || recency === 'quiet';
  });
  const quietCount = quietExercises.length;

  // Build filters explicitly reflecting counts
  function renderCard(ex: any) {
    const st = exStates.find(s => s.exerciseId === ex.manifest.id);
    const recency = exerciseRecency(st?.lastPlayedAt, nowMs);
    const isUntried = !st || (st.attempts === undefined ? !st.lastPlayedAt : st.attempts === 0);
    const isDiscovery = isUntried && RECENT_ORIGINALS.includes(ex.manifest.id);
    const intel = getExerciseIntelligence(ex.manifest.id);
    
    const stateLabels: Record<string, string> = {
      'CALIBRATING': L('Калибровка', 'Calibrating'),
      'DEVELOPING': L('Освоение', 'Developing'),
      'STABLE': L('Стабильно', 'Stable'),
      'CHALLENGE': L('Вызов', 'Challenge'),
      'PLATEAU': L('Плато', 'Plateau')
    };

    const currentStateLabel = stateLabels[intel.state] || intel.state;
    const exName = exerciseName(ex.manifest);
    const exInst = exerciseInstruction(ex.manifest);

    const searchableText = `${exName} ${exInst} ${domainLabel(ex.manifest.domain)} ${(ex.manifest.skills || []).map(skillLabel).join(' ')}`.toLowerCase();
    const isCore = isCoreExercise(ex.manifest.id);
    const ariaLabel = L(
      `${exName}.${isCore ? ' Основная программа.' : ''} Домен: ${domainLabel(ex.manifest.domain)}. Статус: ${currentStateLabel}. Уровень сложности: ${intel.difficulty}. Нажмите, чтобы начать тренировку.`,
      `${exName}.${isCore ? ' Core program.' : ''} Domain: ${domainLabel(ex.manifest.domain)}. Status: ${currentStateLabel}. Difficulty: ${intel.difficulty}. Tap to start workout.`
    );

    const artHtml = generateCatalogArt(ex.manifest.id, ex.manifest.domain);

    return `
      <button type="button" class="trainer-card press-physics dom-${ex.manifest.domain}" data-id="${ex.manifest.id}" data-core="${isCore}" data-discovery="${isDiscovery}" data-recency="${recency}" data-search="${searchableText.replace(/"/g, '&quot;')}" aria-label="${ariaLabel}">
        <div class="trainer-art-region">
          ${artHtml}
          ${isDiscovery ? `<div class="trainer-new-badge">New</div>` : ''}
        </div>
        <div class="trainer-card-footer">
          <div class="trainer-name">${exName}</div>
          <div class="trainer-chip-row">
            <span class="trainer-domain-chip">${domainLabel(ex.manifest.domain)}</span>
            ${isCore ? `<span class="trainer-core-chip" data-core-chip="1"><span aria-hidden="true">★</span> ${L('Основное', 'Core')}</span>` : ''}
            ${recency === 'quiet' ? `<span class="trainer-quiet-chip" data-recency="quiet">${L('Давно не открывали', 'Not played recently')}</span>` : ''}
          </div>
        </div>
      </button>
    `;
  }

  const DOMAIN_ICONS: Record<string, string> = {
    attention: '🎯',
    memory: '🧠',
    speed: '⚡',
    flexibility: '🔀',
    logic: '🧩'
  };

  const DOMAIN_DESCRIPTIONS: Record<string, string> = {
    attention: L('Концентрация и устойчивость к отвлечениям', 'Focus and resistance to distractions'),
    memory: L('Удержание и точное воспроизведение информации', 'Retention and precise recall of information'),
    speed: L('Скорость реакции и обработки визуальных данных', 'Reaction speed and visual data processing'),
    flexibility: L('Быстрое переключение между правилами и задачами', 'Fast switching between rules and tasks'),
    logic: L('Анализ, пространственное мышление и вычисления', 'Analysis, spatial reasoning, and calculation')
  };

  let filterHtml = `<button class="filter-chip active" data-dom="all" type="button" aria-pressed="true">
    <span style="font-size:14px; margin-right:4px;">🌐</span> ${L('Все', 'All')} <span class="chip-count" style="opacity:0.6; font-size:11px; margin-left:4px;">${catalog.length}</span>
  </button>`;
  
  const coreCount = catalog.filter((ex) => isCoreExercise(ex.manifest.id)).length;
  filterHtml += `<button class="filter-chip" data-dom="core" type="button" aria-pressed="false" title="${L(`${CORE_EXERCISE_IDS.length} упражнений 14-дневной программы`, `${CORE_EXERCISE_IDS.length} exercises in the 14-day program`)}">
    <span style="font-size:14px; margin-right:4px;" aria-hidden="true">★</span> ${L('Основная программа', 'Core program')} <span class="chip-count" style="opacity:0.6; font-size:11px; margin-left:4px;">${coreCount}</span>
  </button>`;

  filterHtml += `<button class="filter-chip" data-dom="discovery" type="button" aria-pressed="false">
    <span style="font-size:14px; margin-right:4px;">✨</span> ${L('Новое', 'New')} <span class="chip-count" style="opacity:0.6; font-size:11px; margin-left:4px;">${untriedCount}</span>
  </button>`;

  filterHtml += `<button class="filter-chip" data-dom="quiet" type="button" aria-pressed="false">
    ${L('Давно не открывали', 'Not played recently')} <span class="chip-count" style="opacity:0.6; font-size:11px; margin-left:4px;">${quietCount}</span>
  </button>`;

  filterHtml += `<div style="width: 1px; height: 24px; background: var(--line); margin: 0 8px; align-self: center; opacity: 0.5;"></div>`;

  filterHtml += validDomains.map((dom) => {
    const count = domains.get(dom)!.length;
    const label = domainLabel(dom);
    const icon = DOMAIN_ICONS[dom] || '▪️';
    return `<button class="filter-chip" data-dom="${dom}" type="button" aria-pressed="false">
      <span style="font-size:14px; margin-right:4px;">${icon}</span> ${label} <span class="chip-count" style="opacity:0.6; font-size:11px; margin-left:4px;">${count}</span>
    </button>`;
  }).join('');

  let allCardsHtml = '';

  validDomains.forEach((dom) => {
    const exercises = domains.get(dom)!.sort((a, b) => {
      const coreA = isCoreExercise(a.manifest.id) ? 0 : 1;
      const coreB = isCoreExercise(b.manifest.id) ? 0 : 1;
      if (coreA !== coreB) return coreA - coreB;
      const intelA = getExerciseIntelligence(a.manifest.id);
      const intelB = getExerciseIntelligence(b.manifest.id);
      const diffA = Number(intelA.difficulty);
      const diffB = Number(intelB.difficulty);
      if (diffA !== diffB) {
        return diffA - diffB;
      }
      const nameA = exerciseName(a.manifest);
      const nameB = exerciseName(b.manifest);
      return nameA.localeCompare(nameB, getLocale());
    });
    
    let gridHtml = exercises.map(renderCard).join('');
    const icon = DOMAIN_ICONS[dom] || '▪️';
    const desc = DOMAIN_DESCRIPTIONS[dom] || '';

    allCardsHtml += `
      <div class="domain-group dom-${dom}" data-group="${dom}" style="margin-bottom: 40px;">
        <div style="margin-bottom: 20px; padding-left: 4px;">
          <h3 style="font-size: 22px; font-weight: 700; margin: 0 0 4px 0; letter-spacing: -0.02em; display: flex; align-items: center; gap: 8px; color: var(--text);">
            <span style="font-size: 24px;">${icon}</span> ${domainLabel(dom)}
            <span class="domain-visible-count" style="font-size: 13px; font-weight: 600; color: var(--muted); background: var(--surface); border: 1px solid var(--line); padding: 2px 10px; border-radius: 12px; margin-left: 4px;">${exercises.length}</span>
          </h3>
          ${desc ? `<p style="font-size: 14px; color: var(--muted); margin: 0; padding-left: 36px; line-height: 1.4;">${desc}</p>` : ''}
          <span class="domain-group-bar" aria-hidden="true"></span>
        </div>
        <div class="trainers-grid">
          ${gridHtml}
        </div>
      </div>
    `;
  });

  content.innerHTML = `
    <div class="today-head" style="margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
      <div>
        <h2 style="font-size: 28px; letter-spacing: -0.03em; margin-bottom: 8px; font-weight: 700;">${L('Каталог', 'Trainers')}</h2>
        <p class="today-date" id="catalog-count-label" style="opacity: 0.7; font-size: 15px;" aria-live="polite">
          ${L(
            `Свободная практика — тренируйтесь без влияния на Fokus Index. Всего ${catalog.length} упражнений.`,
            `Free practice — train without affecting Fokus Index. ${catalog.length} exercises total.`
          )}
        </p>
      </div>
      <button type="button" id="catalog-density-toggle" class="catalog-density-toggle" aria-pressed="false" title="${L('Переключить плотность карточек', 'Toggle card density')}" aria-label="${L('Переключить плотность карточек', 'Toggle card density')}"></button>
    </div>
    
    <div style="margin-bottom: 24px; position: relative;">
      <span style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); opacity: 0.5; pointer-events: none; font-size: 16px;">🔍</span>
      <input type="search" id="catalog-search" placeholder="${L('Поиск по названию или навыку...', 'Search by name or skill...')}" style="width: 100%; padding: 14px 16px 14px 44px; border-radius: 16px; border: 1px solid var(--line); background: var(--surface); color: var(--text); font-size: 15px; outline: none; transition: all 0.2s ease; box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);" aria-label="${L('Поиск упражнений', 'Search exercises')}" autocomplete="off">
    </div>

    <div class="domain-filters" role="group" aria-label="${L('Фильтры доменов', 'Domain filters')}" style="margin-bottom: 32px; display: flex; flex-wrap: wrap; gap: 8px;">
      ${filterHtml}
    </div>
    
    <div class="catalog-groups-container" id="catalog-groups-container" aria-live="polite">
      ${validDomains.length === 0 ? `
        <div style="padding: 48px 24px; text-align: center; background: var(--surface); border-radius: 20px; border: 1px solid var(--line);">
          <div style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;">📭</div>
          <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">${L('Каталог пуст', 'Catalog is empty')}</div>
          <div style="color: var(--muted); font-size: 14px;">${L('Упражнения временно недоступны.', 'Exercises are temporarily unavailable.')}</div>
        </div>
      ` : allCardsHtml}
      <div id="catalog-empty-state" style="display: none; padding: 56px 24px; text-align: center; background: linear-gradient(145deg, var(--fill-subtle), transparent); border-radius: 24px; border: 1px dashed var(--line);" role="status">
        <div id="empty-state-icon" style="font-size: 56px; margin-bottom: 20px; opacity: 0.8; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.1));" aria-hidden="true">🔍</div>
        <div id="empty-state-title" style="font-size: 20px; font-weight: 700; margin-bottom: 12px; letter-spacing: -0.01em;">${L('Ничего не найдено', 'Nothing found')}</div>
        <div id="empty-state-desc" style="color: var(--muted); font-size: 15px; margin-bottom: 28px; max-width: 400px; margin-left: auto; margin-right: auto; line-height: 1.5;">${L('По вашему запросу не нашлось упражнений. Попробуйте изменить текст поиска или выбрать другой раздел.', 'No exercises match your search. Try changing the search text or selecting a different section.')}</div>
        <button type="button" id="catalog-clear-search" style="padding: 12px 24px; background: var(--accent); color: var(--bg); border: none; border-radius: 12px; font-weight: 700; font-size: 15px; cursor: pointer; transition: transform 0.2s, background 0.2s; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">${L('Сбросить поиск', 'Clear search')}</button>
      </div>
    </div>
  `;

  const searchInput = content.querySelector('#catalog-search') as HTMLInputElement;
  const emptyState = content.querySelector('#catalog-empty-state') as HTMLElement;
  const clearSearchBtn = content.querySelector('#catalog-clear-search') as HTMLButtonElement;
  let activeDom = 'all';

  // #99: catalog card density (comfortable | compact), persisted like other UI prefs.
  const densityBtn = content.querySelector('#catalog-density-toggle') as HTMLButtonElement | null;
  const groupsContainer = content.querySelector('#catalog-groups-container') as HTMLElement | null;
  const DENSITY_ICON_COMFORTABLE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>';
  const DENSITY_ICON_COMPACT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>';
  let isDense = storage.getProfile().catalogDensity === 'compact';

  const applyDensity = () => {
    if (groupsContainer) groupsContainer.classList.toggle('is-dense', isDense);
    if (densityBtn) {
      densityBtn.setAttribute('aria-pressed', isDense ? 'true' : 'false');
      densityBtn.innerHTML = isDense ? DENSITY_ICON_COMPACT : DENSITY_ICON_COMFORTABLE;
    }
  };
  if (densityBtn) {
    bindPressPhysics(densityBtn);
    densityBtn.addEventListener('click', () => {
      isDense = !isDense;
      const p = storage.getProfile();
      p.catalogDensity = isDense ? 'compact' : 'comfortable';
      storage.setProfile(p);
      applyDensity();
    });
  }
  applyDensity();

  function updateVisibility() {
    const query = (searchInput?.value || '').toLowerCase().trim();
    let count = 0;
    
    let allMatches = 0;
    let discoveryMatches = 0;
    let quietMatches = 0;
    let coreMatches = 0;
    const domainMatches = new Map<string, number>();

    content.querySelectorAll('.domain-group').forEach(group => {
      let groupVisibleCount = 0;
      let groupMatchCount = 0;
      const groupDom = (group as HTMLElement).dataset.group;
      
      group.querySelectorAll('.trainer-card').forEach(card => {
        const el = card as HTMLElement;
        const isDiscovery = el.dataset.discovery === 'true';
        const isCore = el.dataset.core === 'true';
        const recency = el.dataset.recency;
        const isQuiet = recency === 'rested' || recency === 'quiet';
        const matchesSearch = query === '' || (el.dataset.search && el.dataset.search.includes(query));
        
        if (matchesSearch) {
          allMatches++;
          if (isDiscovery) discoveryMatches++;
          if (isQuiet) quietMatches++;
          if (isCore) coreMatches++;
          groupMatchCount++;
        }

        let matchesDom = false;
        if (activeDom === 'all') {
          matchesDom = true;
        } else if (activeDom === 'discovery') {
          matchesDom = isDiscovery;
        } else if (activeDom === 'quiet') {
          matchesDom = isQuiet;
        } else if (activeDom === 'core') {
          matchesDom = isCore;
        } else {
          matchesDom = activeDom === groupDom;
        }
        
        const show = matchesDom && matchesSearch;
        el.style.display = show ? '' : 'none';
        if (show) groupVisibleCount++;
      });
      
      if (groupDom) domainMatches.set(groupDom, groupMatchCount);
      group.classList.toggle('is-hidden', groupVisibleCount === 0);
      const countEl = group.querySelector('.domain-visible-count');
      if (countEl) countEl.textContent = groupVisibleCount.toString();
      count += groupVisibleCount;
    });

    content.querySelectorAll('.filter-chip').forEach(chip => {
      const c = chip as HTMLButtonElement;
      const dom = c.dataset.dom;
      let matches = 0;
      if (dom === 'all') matches = allMatches;
      else if (dom === 'discovery') matches = discoveryMatches;
      else if (dom === 'quiet') matches = quietMatches;
      else if (dom === 'core') matches = coreMatches;
      else if (dom) matches = domainMatches.get(dom) || 0;
      
      const countSpan = c.querySelector('.chip-count');
      if (countSpan) countSpan.textContent = matches.toString();
      
      c.disabled = matches === 0 && activeDom !== dom;
      c.style.opacity = (matches === 0 && activeDom !== dom) ? '0.4' : '1';
    });
    
    const countLabel = content.querySelector('#catalog-count-label');
    if (countLabel) {
      function pluralize(n: number, forms: [string, string, string]) {
        const n10 = n % 10;
        const n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return forms[0];
        if ([2, 3, 4].includes(n10) && ![12, 13, 14].includes(n100)) return forms[1];
        return forms[2];
      }
      const labelText = count === catalog.length 
        ? L(
            `${catalog.length} упражнений. Свободная практика — без влияния на Fokus Index.`,
            `${catalog.length} exercises total. Free practice — without affecting Fokus Index.`
          )
        : L(
            `Найдено ${count} ${pluralize(count, ['упражнение', 'упражнения', 'упражнений'])}.`,
            `Found ${count} ${count === 1 ? 'exercise' : 'exercises'}.`
          );
      countLabel.textContent = labelText;
    }
    
    if (emptyState) {
      if (count === 0) {
        emptyState.style.display = 'block';
        const icon = emptyState.querySelector('#empty-state-icon');
        const title = emptyState.querySelector('#empty-state-title');
        const desc = emptyState.querySelector('#empty-state-desc');
        const btn = emptyState.querySelector('#catalog-clear-search') as HTMLElement;
        if (activeDom === 'discovery' && query === '') {
          if (icon) icon.textContent = '🎉';
          if (title) title.textContent = L('Вы попробовали все упражнения!', 'You have tried all exercises!');
          if (desc) desc.textContent = L('Новых упражнений в каталоге сейчас нет — это нормально. Можно вернуться к знакомым блокам или открыть все разделы.', 'There are no new exercises in the catalog right now. You can return to familiar blocks or open all sections.');
          if (btn) btn.style.display = 'none';
        } else if (activeDom !== 'all' && query === '') {
          if (icon) icon.textContent = '📂';
          if (title) title.textContent = L('В этом разделе пусто', 'This section is empty');
          if (desc) desc.textContent = L('В выбранном домене сейчас нет упражнений по фильтру. Откройте «Все» или другой раздел.', 'No exercises in this domain match the current filter. Select "All" or another section.');
          if (btn) btn.style.display = 'none';
        } else {
          const searchEmpty = emptyPlanCopy('search');
          if (icon) icon.textContent = '🔍';
          if (title) title.textContent = searchEmpty.title;
          if (desc) desc.textContent = searchEmpty.body;
          if (btn) {
            btn.style.display = 'inline-block';
            btn.textContent = searchEmpty.cta;
          }
        }
      } else {
        emptyState.style.display = 'none';
      }
    }
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      activeDom = 'all';
      content.querySelectorAll('.filter-chip').forEach(c => {
        const el = c as HTMLButtonElement;
        const on = el.dataset.dom === 'all';
        el.classList.toggle('active', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
        el.tabIndex = on ? 0 : -1;
      });
      updateVisibility();
      if (searchInput) searchInput.focus();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', updateVisibility);
    searchInput.addEventListener('focus', () => {
      searchInput.style.borderColor = 'var(--accent)';
    });
    searchInput.addEventListener('blur', () => {
      searchInput.style.borderColor = 'var(--line)';
    });
  }

  const filterChips = () =>
    [...content.querySelectorAll('.filter-chip')] as HTMLButtonElement[];

  const markFilterChip = (active: HTMLButtonElement) => {
    for (const c of filterChips()) {
      const on = c === active;
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
    }
  };

  for (const chip of filterChips()) {
    chip.addEventListener('click', () => {
      activeDom = chip.dataset.dom || 'all';
      markFilterChip(chip);
      updateVisibility();
    });
    chip.addEventListener('keydown', (e: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
      const buttons = filterChips().filter((b) => !b.disabled);
      if (buttons.length === 0) return;
      const idx = buttons.indexOf(chip);
      if (idx < 0) return;
      e.preventDefault();
      let next = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % buttons.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = buttons.length - 1;
      const target = buttons[next];
      target.focus();
      target.click();
    });
  }
  markFilterChip(filterChips().find((c) => c.dataset.dom === 'all') || filterChips()[0]);

  content.querySelectorAll('.trainer-card').forEach(card => {
    const el = card as HTMLElement;
    const id = el.dataset.id;
    bindPressPhysics(el);
    el.addEventListener('pointerenter', () => { if (id) loadExercise(id); }, { once: true });
    el.addEventListener('focus', () => { if (id) loadExercise(id); }, { once: true });
    el.addEventListener('click', () => {
      if (id) navigateTo('session', { mode: 'practice', items: [{exerciseId: id}] });
    });
  });
}


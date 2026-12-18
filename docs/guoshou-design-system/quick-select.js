(function installQuickSelect() {
  'use strict';

  // 此函数也用于独立 HTML。沿用日期组件的区间计算、录入与校验。
  function mount(root = document, mountDate = window.GuoshouLinkedTime.mount) {
    const hosts = root.matches?.('[data-quick-select]') ? [root] : root.querySelectorAll('[data-quick-select]');
    hosts.forEach(host => {
      if (host.quickSelectApi) return;
      host.classList.add('gs-quick-select');
      const year = Number(new Intl.DateTimeFormat('en', {year:'numeric',timeZone:'Asia/Shanghai'}).format(new Date()));
      const primary = [['common','共同时段'],['year','近1年'],['three-years','近3年']];
      const intervals = [['month','近1月'],['three-months','近3月'],['six-months','近6月'],['five-years','近5年']];
      const years = [['year-to-date','今年以来'], ...[1,2,3].map(n => ['annual-' + (year - n), (year - n) + '年度'])];
      const names = new Map([...primary, ...intervals, ...years]);
      const button = ([key,label]) => '<button type="button" data-quick-key="' + key + '">' + label + '</button>';
      const heading = title => '<span class="gs-quick-heading">' + title + '</span>';
      host.innerHTML = '<div class="gs-quick-bar" role="group" aria-label="快捷时段">' + primary.map(button).join('')
        + '<button type="button" class="gs-quick-more" aria-expanded="false"><span>更多</span>'
        + '<svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M8.65851 3.26913L4.99313 6.73087L1.34143 3.26913"/></svg></button></div>'
        + '<div class="gs-quick-menu" role="group" aria-label="更多时段" hidden>'
        + '<div>' + heading('区间') + '<div class="gs-quick-options">' + intervals.map(button).join('') + '</div></div>'
        + '<div>' + heading('年度') + '<div class="gs-quick-options gs-quick-years">' + years.map(button).join('') + '</div></div>'
        + '<div class="gs-quick-custom">' + heading('自定义') + '</div></div>';

      const more = host.querySelector('.gs-quick-more');
      const menu = host.querySelector('.gs-quick-menu');
      const custom = host.querySelector('.gs-quick-custom');
      const presetButtons = [...host.querySelectorAll('[data-quick-key]')];
      const range = document.createElement('div');
      range.className = 'linked-time-widget';
      range.setAttribute('data-linked-time','');
      range.setAttribute('data-shortcuts','false');
      // 菜单与日历共用同一个外部点击边界。
      range.setAttribute('data-date-preview','');
      custom.append(range);
      const initial = host.dataset.selection;
      const validDate = value => /^\d{4}-\d\d-\d\d$/.test(value) &&
        Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
      const restore = initial === 'custom' && validDate(host.dataset.start) && validDate(host.dataset.end)
        && host.dataset.start <= host.dataset.end;
      if (restore) {
        range.dataset.ltState = 'committed';
        range.dataset.ltStart = host.dataset.start;
        range.dataset.ltEnd = host.dataset.end;
      }
      mountDate(range);
      const dates = range.linkedTimeApi;
      const calendar = range.querySelector('.lt-calendar');
      const field = range.querySelector('.lt-date-field');
      let selected;
      let revision = 0;

      function position() {
        if (menu.hidden) return;
        const left = host.getBoundingClientRect().left;
        menu.style.left = Math.max(12-left, Math.min(0, document.documentElement.clientWidth-12-left-menu.offsetWidth)) + 'px';
        if (calendar.hidden) return;
        const bounds = field.getBoundingClientRect();
        const below = window.innerHeight - bounds.bottom;
        const above = bounds.top;
        custom.classList.toggle('is-above', below < calendar.offsetHeight + 16 && above > below);
      }

      function toggle(open) {
        if (menu.hidden === !open) return;
        menu.hidden = !open;
        more.setAttribute('aria-expanded', String(open));
        more.querySelector('path').setAttribute('transform', open ? 'rotate(180 5 5)' : 'rotate(0 5 5)');
        if (open) {
          position();
          window.addEventListener('resize', position);
          document.addEventListener('pointerdown', outside);
          document.addEventListener('focusin', outside);
          document.addEventListener('keydown', escape);
        } else {
          dates.close();
          window.removeEventListener('resize', position);
          document.removeEventListener('pointerdown', outside);
          document.removeEventListener('focusin', outside);
          document.removeEventListener('keydown', escape);
        }
      }

      function outside(event) {
        if (host.contains(event.target)) return;
        if (host.closest('[data-catalog-id="quick-pill"]') &&
          event.target.closest('[data-catalog-id="quick-pill"] .actions, #code-dialog, #spec-dialog')) return;
        toggle(false);
      }

      function escape(event) {
        if (event.key !== 'Escape' || event.target.closest('#code-dialog, #spec-dialog')) return;
        event.preventDefault();
        toggle(false);
        more.focus({preventScroll:true});
      }

      function apply(selection, start, end, source, keepOpen = false) {
        const label = selection === 'custom' ? start + ' 至 ' + end : names.get(selection);
        selected = {selection,label,start,end,source,revision:++revision};
        Object.assign(host.dataset,{selection,start,end});
        presetButtons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.quickKey === selection)));
        const inMore = !primary.some(([key]) => key === selection);
        more.setAttribute('aria-pressed', String(inMore));
        more.querySelector('span').textContent = inMore ? label : '更多';
        if (!keepOpen) {
          const returnFocus = menu.contains(document.activeElement);
          toggle(false);
          if (returnFocus) more.focus({preventScroll:true});
        }
        host.dispatchEvent(new CustomEvent('timerangechange', {bubbles:true, detail:{...selected}}));
      }

      // 复用日期组件计算预设的起止日，内部清理不应触发用户清空行为。
      let calculating = false;
      function choosePreset(key, reset = false) {
        if (!names.has(key)) return false;
        calculating = true;
        let interval;
        try {
          if (!dates.select(key)) return false;
          interval = dates.getState().committed;
          dates.clear();
        } finally {
          calculating = false;
        }
        apply(key, interval.start, interval.end, reset ? 'clear' : 'shortcut', reset);
        return true;
      }

      range.addEventListener('timerangechange', event => {
        event.stopPropagation();
        if (calculating) return;
        const {start,end,source} = event.detail;
        if (source === 'clear') {
          // 等本次清空按钮的点击事件结束，再恢复共同时段并开始下一次录入。
          const previous = selected;
          queueMicrotask(() => {
            if (previous !== selected) return;
            if (selected?.selection === 'custom') choosePreset('common', true);
            if (menu.hidden) return;
            const input = range.querySelector('[data-lt-input="start"]');
            input.focus({preventScroll:true});
            if (calendar.hidden) input.click();
          });
        } else if (start && end) {
          apply('custom',start,end,'manual');
        }
      });
      more.addEventListener('click', () => toggle(menu.hidden));
      presetButtons.forEach(item => item.addEventListener('click', () => choosePreset(item.dataset.quickKey)));
      range.addEventListener('click', position);
      range.addEventListener('focusin', position);
      range.addEventListener('keydown', position);
      host.quickSelectApi = {
        getState: () => ({...selected}),
        close: () => toggle(false),
        select: key => choosePreset(key)
      };
      if (restore) apply('custom',host.dataset.start,host.dataset.end,'manual');
      else choosePreset(names.has(initial) ? initial : 'common');
    });
  }

  async function exportCode(component) {
    const url = document.querySelector('link[href*="quick-select.css"]')?.href || 'quick-select.css';
    const [response, dateCss] = await Promise.all([fetch(url), GuoshouLinkedTime.dateStyles()]);
    if (!response.ok) throw new Error('快捷选胶囊样式读取失败');
    const template = document.createElement('template');
    template.innerHTML = component.html;
    const saved = template.content.querySelector('[data-quick-select]').cloneNode(false);
    return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>快捷选胶囊</title><style>body{margin:24px}' + dateCss + '\n' + await response.text() + '</style></head><body>'
      + saved.outerHTML + '<script>(' + mount.toString() + ')(document,' + GuoshouLinkedTime.runtime.toString() + ');<\/script></body></html>';
  }

  window.GuoshouQuickSelect = {mount,exportCode};
  const linkedGroup = document.querySelector('#visual-panel-components [data-catalog-id="time-range"]');
  if (!linkedGroup || document.querySelector('[data-catalog-id="quick-pill"]')) return;
  const article = document.createElement('article');
  article.className = 'component-spec';
  article.dataset.catalogId = 'quick-pill';
  const sample = document.createElement('div');
  sample.className = 'individual-component-sample';
  sample.innerHTML = '<div class="gs-quick-select" data-quick-select></div>';
  article.append(sample);
  // 用快捷选胶囊接替旧的时段示例，保留日期组件已建立的顺序。
  linkedGroup.replaceWith(article);
  mount(sample);

  const specification = '<dl class="component-rule-list">' + [
    ['使用方式','常用时段可直接切换。自定义日期框放在「更多」面板底部，收起时仅在选中自定义区间后显示完整起止日。'],
    ['容器','默认 269 × 32 px，白底无描边，内边距 2 px，圆角 32 px，阴影 0 0 12px rgba(0,0,0,.08)。'],
    ['选项','高 28 px，左右内边距 12 px，圆角 22 px。苹方 14 px，行高 Auto，字间距 0。默认 #666666，选中 #333333 Medium，底色 #F2F3F5。'],
    ['更多','点击展开或收起，箭头为 10 × 10 px。面板距胶囊 8 px，宽 320 px，白底，1 px #EBEBEB 描边，圆角 12 px。'],
    ['切换时段','默认选中共同时段。选择区间或年度后，更多回显当前项。点击前三项中的任意一项恢复“更多”。'],
    ['自定义','点击输入框打开日历。选择起止日期后自动收起，胶囊完整显示两端日期。清空后恢复共同时段，可直接重选。点击外部或按 Esc 放弃未完成的选择。'],
    ['接入','监听 timerangechange，读取 selection、label、start、end 和 source。共同时段沿用示例日期范围。']
  ].map(([key,value]) => '<div><dt>' + key + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
  addIndividualActions(sample,'快捷选胶囊',specification,undefined,{
    exportCode, exportSvg: () => svgFor(sample.querySelector('[data-quick-select]'))
  });
  // 单一示例只有一个目录入口，无需再注册同名变体。
  const unit = sample.closest('.individual-component');
  unit.replaceWith(...unit.childNodes);
  const title = document.createElement('h3');
  title.textContent = '快捷选胶囊';
  article.querySelector('h4').replaceWith(title);
  styleComponentActions();
})();

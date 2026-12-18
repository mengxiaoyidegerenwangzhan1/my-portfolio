(function installSingleDatePicker() {
  function mountSingleDates(root) {
    function dateAt(year, month, day = 1) {
      const date = new Date(0);
      date.setFullYear(year, month, day);
      date.setHours(0, 0, 0, 0);
      return date;
    }

    function isoDate(date) {
      const pad = part => String(part).padStart(2, '0');
      return String(date.getFullYear()).padStart(4, '0') + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
    }

    function parseDate(value) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      const [year, month, day] = value.split('-').map(Number);
      const date = dateAt(year, month - 1, day);
      return isoDate(date) === value ? date : null;
    }

    root.querySelectorAll('.zc-single-date').forEach(picker => {
      const trigger = picker.querySelector('.zsd-trigger');
      const text = picker.querySelector('.zsd-value');
      const panel = picker.querySelector('.zsd-calendar');
      const heading = picker.querySelector('.zsd-heading');
      const days = picker.querySelector('.zsd-days');
      const input = picker.querySelector('input');
      const navButtons = [...panel.querySelectorAll('[data-step]')];
      const min = parseDate(picker.dataset.min) || dateAt(1, 0);
      const max = parseDate(picker.dataset.max) || dateAt(9999, 11, 31);
      const clampDate = date => date < min ? min : date > max ? max : date;
      const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'}).format(new Date());
      const currentDate = parseDate(today) || new Date();
      const monthOf = date => dateAt(date.getFullYear(), date.getMonth());
      const canBrowse = date => date >= monthOf(min) && date <= monthOf(max);
      let selected = parseDate(input.value);
      if (selected && (selected < min || selected > max)) selected = null;
      let view = monthOf(clampDate(selected || currentDate));

      function updateValue() {
        input.value = selected ? isoDate(selected) : '';
        text.textContent = input.value || '请选择日期';
        text.toggleAttribute('data-empty', !selected);
        trigger.setAttribute('aria-label', selected ? '选择日期，已选 ' + input.value : '请选择日期');
      }

      function render(focusDate) {
        const year = view.getFullYear();
        const month = view.getMonth();
        const leadingDays = view.getDay();
        heading.children[0].textContent = year + '年';
        heading.children[1].textContent = month + 1 + '月';
        navButtons.forEach(button => {
          button.disabled = !canBrowse(dateAt(year, month + Number(button.dataset.step)));
        });

        const preferred = focusDate || selected || clampDate(currentDate);
        const firstAvailable = preferred.getMonth() === month && preferred.getFullYear() === year
          ? preferred
          : clampDate(view);
        const tabStop = isoDate(firstAvailable);
        days.innerHTML = Array.from({length: 42}, (_, index) => {
          const date = dateAt(year, month, index - leadingDays + 1);
          const key = isoDate(date);
          const unavailable = date.getMonth() !== month || date < min || date > max;
          return '<button type="button" class="zsd-day' + (today === key ? ' is-today' : '') + '" data-day="' + key + '" aria-label="' + key
            + '" aria-pressed="' + (key === input.value) + '" tabindex="' + (key === tabStop ? 0 : -1) + '"'
            + (unavailable ? ' disabled' : '') + '><span>' + date.getDate() + '</span></button>';
        }).join('');
        if (focusDate) days.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
      }

      function close(returnFocus = false) {
        if (panel.hidden) return;
        panel.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (returnFocus) trigger.focus();
      }

      trigger.addEventListener('click', () => {
        if (!panel.hidden) {
          close();
          return;
        }
        view = monthOf(clampDate(selected || currentDate));
        panel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        render(selected || clampDate(currentDate));
      });

      panel.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || button.disabled) return;
        if (button.hasAttribute('data-step')) {
          view = dateAt(view.getFullYear(), view.getMonth() + Number(button.dataset.step));
          render();
          if (button.disabled) days.querySelector('[tabindex="0"]')?.focus();
          return;
        }
        if (!button.hasAttribute('data-day')) return;
        const previousValue = input.value;
        selected = parseDate(button.dataset.day);
        updateValue();
        render();
        close(true);
        if (input.value !== previousValue) input.dispatchEvent(new Event('change', {bubbles: true}));
      });

      picker.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !panel.hidden) {
          event.preventDefault();
          close(true);
          return;
        }
        const offset = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[event.key];
        const date = parseDate(event.target.dataset.day);
        if (!date || !offset) return;
        event.preventDefault();
        const next = clampDate(dateAt(date.getFullYear(), date.getMonth(), date.getDate() + offset));
        view = monthOf(next);
        render(next);
      });

      const actions = picker.closest('.individual-component')?.querySelector('.individual-component-heading .actions');
      picker.ownerDocument.addEventListener('pointerdown', event => {
        const target = event.target;
        if (picker.hasAttribute('data-date-preview') || !picker.getClientRects().length || target.closest('#spec-dialog, #code-dialog')) return;
        if (!picker.contains(target) && !actions?.contains(target)) close();
      });
      updateValue();
      render();
    });
  }

  function pickerMarkup(id, {value = '', expanded = false} = {}) {
    const icon = name => '<span class="lt-icon lt-icon-' + name + '" aria-hidden="true"></span>';
    const arrow = (name, label, step) => '<button type="button" class="lt-nav" data-step="' + step + '" aria-label="' + label + '">' + icon(name) + '</button>';
    return '<div class="linked-time-widget zc-single-date"' + (expanded ? ' data-date-preview' : '') + '>'
      + '<input type="hidden" name="date" value="' + value + '">'
      + '<button type="button" class="zsd-trigger" aria-controls="' + id + '" aria-expanded="' + expanded + '"><span class="zsd-value"></span>' + icon('calendar') + '</button>'
      + '<div class="lt-calendar zsd-calendar" id="' + id + '" role="group" aria-label="日期日历"' + (expanded ? '' : ' hidden') + '>'
      + '<div class="lt-month-head">' + arrow('prev-year', '上一年', -12) + arrow('prev-month', '上一月', -1)
      + '<div class="lt-year-month zsd-heading" aria-live="polite"><span></span><span></span></div>'
      + arrow('next-month', '下一月', 1) + arrow('next-year', '下一年', 12) + '</div>'
      + '<div class="lt-week" aria-hidden="true">' + [...'日一二三四五六'].map(day => '<span>' + day + '</span>').join('') + '</div>'
      + '<div class="lt-days zsd-days" role="group" aria-label="按周日至周六排列"></div></div></div>';
  }

  const timeRange = document.querySelector('#visual-panel-components [data-catalog-id="time-range"]');
  if (!timeRange) return;
  const article = document.createElement('article');
  article.className = 'component-spec';
  article.dataset.catalogId = 'single-date';
  article.innerHTML = '<div class="original-spec-heading"><h3>日期组件</h3></div>';
  timeRange.after(article);

  function sample(kind, makePicker) {
    const demo = document.createElement('div');
    demo.className = 'individual-component-sample';
    demo.innerHTML = '<div class="zsd-demo zsd-demo--' + kind + '">' + ['默认','下拉'].map((label, index) =>
      '<div class="zsd-example"><span class="zsd-example-label">' + label + '</span>' + makePicker(Boolean(index)) + '</div>'
    ).join('') + '</div>';
    article.append(demo);
    return demo;
  }

  // 示意移入效果。开始交互后只显示真实悬停，导出的组件不包含演示状态。
  function preview(demo) {
    const picker = demo.querySelector('[data-date-preview]');
    const day = picker.querySelector('[data-day="2026-12-25"],[data-lt-day="2026-12-25"]');
    day?.classList.add('is-demo-hover');
    const clearHover = () => day?.classList.remove('is-demo-hover');
    picker.addEventListener('pointerenter', clearHover, {once:true});
    const activate = () => {
      clearHover();
      picker.removeAttribute('data-date-preview');
    };
    picker.addEventListener('pointerdown', activate, {once:true});
    picker.addEventListener('focusin', activate, {once:true});
  }

  const range = sample('range', expanded =>
    '<div class="linked-time-widget" data-linked-time data-shortcuts="false" data-lt-state="committed"'
      + ' data-lt-start="2025-12-18" data-lt-end="2026-12-18"' + (expanded ? ' data-date-preview' : '') + '></div>'
  );
  const single = sample('single', expanded => pickerMarkup(expanded ? 'zsd-selected-panel' : 'zsd-default-panel', {value:'2026-12-18', expanded}));
  GuoshouLinkedTime.mount(range, host => ({expandEnd:host.hasAttribute('data-date-preview')}));
  mountSingleDates(single);
  preview(range);
  preview(single);

  // 同一组件的两个示例均可交互，导出时采用最后一次生效的选择。
  let currentRange = range.querySelector('[data-linked-time]');
  let currentSingle = single.querySelector('input[name="date"]');
  range.addEventListener('timerangechange', event => { currentRange = event.target; });
  single.addEventListener('change', event => { currentSingle = event.target; });

  async function exportSingle() {
    const css = await GuoshouLinkedTime.dateStyles(true);
    const value = currentSingle.value;
    return '<!doctype html>\n<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>单日期选框</title><style>body{margin:24px}' + css + '</style><body>'
      + pickerMarkup('zsd-export-panel',{value}) + '<script>(' + mountSingleDates.toString() + ')(document);<\/script></body></html>';
  }

  const common = [
    ['日历面板', '297 × 324 px，距选框 8 px，圆角 12 px。白底，1 px #EBEBEB 描边，阴影 0 4px 12px rgba(0,0,0,.08)。'],
    ['年月导航', '年月标题 16 px Medium。双箭头切换年份，单箭头切换月份。超出可选范围的方向置灰。'],
    ['星期与日期', '周日为首列，固定六周，七列等宽。每行高 32 px，间隔 6 px。相邻月份及范围外日期为 #CBCBCB。'],
    ['数字状态', '普通日期为 #666666。移入时仅数字变为 #FE7202，今天使用中等字重。'],
  ];
  const spec = rows => '<dl class="component-rule-list">' + rows.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
  const rangeSpec = spec([
    ['选框', '294 × 32 px，圆角 20 px。白底，1 px #EBEBEB 描边，左右内距 12 px。日期文字 14 px，颜色 #292929。'],
    ['图标', '左侧日历为 16 px，默认 #999999，展开 #333333。有值时右侧显示 14 px 清空图标。'],
    ...common,
    ['选中区间', '区间使用 #F9F9F9 浅灰底。起止日期使用 24 px 白色圆底，文字为 #292929 Medium。'],
    ['选择', '点击起始或结束日期可分别修改。首次选择起始日后自动切换至结束日。允许同日，结束日期不能早于开始日期。'],
    ['清空', '独立使用时清空两端日期。搭配快捷时段使用时恢复默认时段。点击外部或按 Esc 放弃未完成的选择。'],
    ['接入', '设置 data-shortcuts="false" 单独使用区间框。timerangechange 返回 start、end 和 source。']
  ]);
  const singleSpec = spec([
    ['选框', '160 × 32 px，圆角 20 px。日期文字 14 px，颜色 #292929。左右内距 12 px，右侧日历图标 16 px。'],
    ['展开', '默认白底无描边，图标 #999999。展开后显示 1 px #EBEBEB 描边，图标变为 #333333。'],
    ...common,
    ['选中日期', '24 px 浅灰色圆底 #F9F9F9，文字为 #292929 Medium。'],
    ['选择', '选中后按 YYYY-MM-DD 回填并收起。再次打开时定位到选中月份。支持方向键切换日期，点击外部或按 Esc 收起。'],
    ['接入', 'data-min 和 data-max 限定可选日期。选中值写入 name="date" 的隐藏输入框，改变时触发 change。']
  ]);
  const exportSvg = demo => svgFor(demo.querySelector('.zsd-demo'));
  addIndividualActions(range, '区间日期选框', rangeSpec, undefined, {exportCode: () => GuoshouLinkedTime.exportCode(currentRange.outerHTML), exportSvg});
  addIndividualActions(single, '单日期选框', singleSpec, undefined, {exportCode: exportSingle, exportSvg});
  styleComponentActions();
})();

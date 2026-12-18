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
      const monthOf = date => dateAt(date.getFullYear(), date.getMonth());
      const canBrowse = date => date >= monthOf(min) && date <= monthOf(max);
      let selected = parseDate(input.value);
      if (selected && (selected < min || selected > max)) selected = null;
      let view = monthOf(clampDate(selected || new Date()));

      function updateValue() {
        input.value = selected ? isoDate(selected) : '';
        text.textContent = input.value || '请选择日期';
        text.toggleAttribute('data-empty', !selected);
        trigger.setAttribute('aria-label', selected ? '选择日期，已选 ' + input.value : '请选择日期');
      }

      function render(focusDate) {
        const year = view.getFullYear();
        const month = view.getMonth();
        const leadingDays = (view.getDay() + 6) % 7;
        heading.children[0].textContent = year;
        heading.children[1].textContent = month + 1 + '月';
        navButtons.forEach(button => {
          button.disabled = !canBrowse(dateAt(year, month + Number(button.dataset.step)));
        });

        const preferred = focusDate || selected || clampDate(new Date());
        const firstAvailable = preferred.getMonth() === month && preferred.getFullYear() === year
          ? preferred
          : clampDate(view);
        const tabStop = isoDate(firstAvailable);
        days.innerHTML = Array.from({length: 42}, (_, index) => {
          const date = dateAt(year, month, index - leadingDays + 1);
          const key = isoDate(date);
          const unavailable = date.getMonth() !== month || date < min || date > max;
          return '<button type="button" class="zsd-day" data-day="' + key + '" aria-label="' + key
            + '" aria-pressed="' + (key === input.value) + '" tabindex="' + (key === tabStop ? 0 : -1) + '"'
            + (unavailable ? ' disabled' : '') + '>' + date.getDate() + '</button>';
        }).join('');
        if (focusDate) days.querySelector('[tabindex="0"]')?.focus();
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
        view = monthOf(clampDate(selected || new Date()));
        panel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        render(selected || clampDate(new Date()));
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
        if (!picker.getClientRects().length || target.closest('#spec-dialog, #code-dialog')) return;
        if (!picker.contains(target) && !actions?.contains(target)) close();
      });
      updateValue();
      render();
    });
  }

  function pickerMarkup(id, {value = '', expanded = false, max = ''} = {}) {
    const icon = name => '<span class="zsd-icon zsd-icon-' + name + '" aria-hidden="true"></span>';
    const arrow = (name, label, step) => '<button type="button" data-step="' + step + '" aria-label="' + label + '">' + icon(name) + '</button>';
    return '<div class="zc-single-date"' + (max ? ' data-max="' + max + '"' : '') + '>'
      + '<input type="hidden" name="date" value="' + value + '">'
      + '<button type="button" class="zsd-trigger" aria-controls="' + id + '" aria-expanded="' + expanded + '"><span class="zsd-value"></span>' + icon('calendar') + '</button>'
      + '<div class="zsd-calendar" id="' + id + '" role="group" aria-label="日期日历"' + (expanded ? '' : ' hidden') + '>'
      + '<div class="zsd-nav"><div class="zsd-arrows">' + arrow('prev-year', '上一年', -12) + arrow('prev-month', '上一月', -1)
      + '</div><div class="zsd-heading" aria-live="polite"><span></span><span></span></div><div class="zsd-arrows">'
      + arrow('next-month', '下一月', 1) + arrow('next-year', '下一年', 12) + '</div></div>'
      + '<div class="zsd-grid" role="group" aria-label="按周一至周日排列">'
      + [...'一二三四五六日'].map(day => '<span class="zsd-weekday" aria-hidden="true">' + day + '</span>').join('')
      + '<div class="zsd-days"></div></div></div></div>';
  }

  const timeRange = document.querySelector('#visual-panel-components [data-catalog-id="time-range"]');
  if (!timeRange) return;
  const stylesheet = document.querySelector('link[href^="single-date.css"]');
  const demo = document.createElement('div');
  demo.className = 'individual-component-sample';
  demo.innerHTML = '<div class="zsd-demo"><div class="zsd-example"><span class="zsd-example-label">默认</span>'
    + pickerMarkup('zsd-default-panel') + '</div><div class="zsd-example"><span class="zsd-example-label">选中 · 展开</span>'
    + pickerMarkup('zsd-selected-panel', {value: '2026-12-04', expanded: true, max: '2026-12-31'}) + '</div></div>';
  const article = document.createElement('article');
  article.className = 'component-spec';
  article.dataset.catalogId = 'single-date';
  article.innerHTML = '<div class="original-spec-heading"><h3>日期选择器</h3></div>';
  article.append(demo);
  timeRange.after(article);

  async function exportCode() {
    const response = await fetch(stylesheet.href);
    if (!response.ok) throw new Error('组件样式读取失败');
    let css = await response.text();
    const assets = [...new Set([...css.matchAll(/url\("(assets\/[^"]+\.svg)"\)/g)].map(match => match[1]))];
    const contents = await Promise.all(assets.map(async path => {
      const icon = await fetch(new URL(path, stylesheet.href));
      if (!icon.ok) throw new Error('日历图标读取失败');
      return 'data:image/svg+xml,' + encodeURIComponent(await icon.text());
    }));
    assets.forEach((path, index) => { css = css.replaceAll('"' + path + '"', '"' + contents[index] + '"'); });
    return '<!doctype html>\n<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>单日期选择器</title><style>body{margin:24px}' + css + '</style><body>'
      + pickerMarkup('zsd-export-panel') + '<script>(' + mountSingleDates.toString() + ')(document);<\/script></body></html>';
  }

  const rules = [
    ['选择框', '264 × 32px，圆角 20px。文字距外缘 12px，PingFang SC Regular 14px / 20px。默认显示「请选择日期」，占位文字和图标 #999999，描边 #EBEBEB。'],
    ['展开', '选择框描边 #FFBF8B，图标 #FE7202。面板与选择框相距 8px，原稿尺寸 264 × 296px，圆角 8px，内距 16px。'],
    ['周与日期', '周一为首列，固定六周。日期格 26 × 26px，间距 8px，圆角 4px。所选日期为 #FE7202 底、白字，相邻月份及范围外日期为 #CBCBCB。'],
    ['交互', '选中一天即按 YYYY-MM-DD 回填并收起。再次打开定位到所选月份，支持按月和按年切换。点击外部或按 Esc 收起。'],
    ['接入', '可设置 data-min、data-max 作为可选日期边界。日期值写入 name="date" 的隐藏输入框，改变时触发 change。'],
  ];
  const spec = '<dl class="component-rule-list">' + rules.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('')
    + '</dl>';
  addIndividualActions(demo, '单日期选择器', spec, undefined, {exportCode});
  mountSingleDates(demo);
  styleComponentActions();
})();

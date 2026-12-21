(() => {
  const root = document.getElementById('visual-panel-general');
  if (!root) return;
  // 色块、标注和复制值共用 design-tokens.css 中的同一变量。
  const groups = {
    content: [
      ['heading', '主要文字与图标', '标题、已填内容、选中项和激活图标'],
      ['secondary', '次要文字', '次级说明、普通选项和未选页签'],
      ['muted', '辅助文字与图标', '占位提示、字段标签和默认图标'],
      ['disabled', '禁用文字', '不可选的下拉项和弹窗内禁用的次按钮'],
    ],
    surface: [
      ['canvas', '页面背景', '页面底色和模块之间的留白'],
      ['surface', '内容背景', '卡片、输入框、下拉面板和弹窗'],
      ['filter-bg', '筛选框浅底', '指数对比页中的时段、日期、行业筛选框'],
      ['line', '分割线与描边', '日期面板、搜索框边线和页签分割线'],
    ],
    brand: [
      ['primary', '主色', '主按钮文字、复选标记和一级页签指示线'],
      ['primary-hover', '主色悬停', '主按钮文字和说明图标的悬停状态'],
      ['primary-bg', '主色浅底', '主按钮、主要标签和选中复选框的底色'],
      ['primary-border', '主色描边', '主按钮默认描边，复选框选中和半选描边'],
    ],
    states: [
      ['primary-hover-bg', '主按钮悬停底色', '胶囊页签的选中项也使用此色'],
      ['primary-hover-border', '主按钮悬停描边', '半透明橙色，复制值包含透明度'],
      ['checkbox-border', '复选框默认描边', '未选和禁用状态的外框'],
      ['line', '复选框禁用底色', '禁用时填充浅灰色'],
      ['primary-disabled-text', '主按钮禁用文字', '禁用主按钮的文字与图标'],
      ['primary-disabled-bg', '主按钮禁用底色', '禁用主按钮的背景'],
      ['primary-disabled-border', '主按钮禁用描边', '禁用主按钮的外框'],
      ['option-hover', '下拉项悬停底色', '整行铺满，两边不留空隙'],
      ['hover', '搜索结果高亮', '鼠标悬停或键盘定位的结果行'],
      ['day-hover', '日期悬停底色', '未选日期悬停时显示浅灰圆底'],
      ['day-range', '日期区间底色', '起止日之间的连续浅灰底色'],
      ['day-disabled', '不可选日期', '相邻月份和超出可选范围的日期'],
    ],
    series: [
      ['index-1', '指数系列 1', '第一条指数及其图例，沿用主色'],
      ['index-2', '指数系列 2', '第二条指数及其图例'],
      ['index-3', '指数系列 3', '第三条指数及其图例'],
      ['index-4', '指数系列 4', '第四条指数及其图例'],
    ],
    market: [
      ['positive', '上涨', '正收益和正涨幅，保留正号', '+22.64%'],
      ['negative', '下跌', '负收益和负涨幅，保留负号', '−3.64%'],
      ['benchmark', '比较基准', '与对比指数区分，图例标明基准名称'],
    ],
    feedback: [
      ['success', '成功提示', '操作完成或校验通过'],
      ['notice', '普通提示', '可恢复操作的提示二次确认'],
      ['warning', '警告提醒', '警告气泡、校验提示和警告二次确认'],
      ['danger', '错误提示', '操作失败或表单校验错误'],
    ],
  };
  const tokens = getComputedStyle(document.documentElement);
  for (const grid of root.querySelectorAll('[data-palette]')) {
    for (const [key, name, note, sample] of groups[grid.dataset.palette]) {
      const token = '--zc-' + key;
      const hex = tokens.getPropertyValue(token).trim().toUpperCase();
      if (!/^#[\dA-F]{6}([\dA-F]{2})?$/.test(hex)) continue;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'color-token-card';
      card.dataset.colorToken = token;
      card.style.setProperty('--swatch', 'var(' + token + ')');
      card.title = '复制 ' + hex;
      card.setAttribute('aria-label', '复制' + name + '色值 ' + hex + '，变量 ' + token);
      card.innerHTML = '<i aria-hidden="true"></i><b></b><code class="color-token-hex"></code>'
        + '<code class="color-token-name"></code><span></span>';
      const label = card.querySelector('b');
      label.textContent = name;
      if (sample) {
        const number = document.createElement('em');
        number.textContent = sample;
        label.append(number);
      }
      card.querySelector('.color-token-hex').textContent = hex;
      card.querySelector('.color-token-name').textContent = token;
      card.querySelector('span').textContent = note;
      grid.append(card);
    }
  }
  function showPalette() {
    const id = location.hash.slice(1);
    if (!['typography', 'interface-colors', 'brand-colors', 'component-colors'].includes(id)) return;
    const section = document.getElementById(id);
    if (root.hidden) document.getElementById('visual-tab-general').click();
    if (id === 'component-colors') section.open = true;
    requestAnimationFrame(() => section.scrollIntoView({block: 'start', behavior: 'instant'}));
  }
  window.addEventListener('hashchange', showPalette);
  showPalette();
  root.addEventListener('click', event => {
    const card = event.target.closest('button[data-color-token]');
    if (card) copy(card.querySelector('.color-token-hex').textContent);
  });
})();

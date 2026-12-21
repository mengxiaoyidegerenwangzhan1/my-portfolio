(function installComponentCodeExamples() {
  const dialog = document.getElementById('code-dialog');
  const title = document.getElementById('dialog-title');
  const description = dialog.querySelector('.dialog-head p');
  const toolbar = dialog.querySelector('.code-toolbar');
  const format = toolbar.querySelector('span');
  const copyButton = document.getElementById('copy-code');
  const downloadButton = document.getElementById('download-code');
  const text = document.getElementById('code-text');
  const originalDescription = description.textContent;
  const originalFormat = format.textContent;
  const base = new URL('.', document.currentScript.src).href;
  const asset = path => base + path;
  const stylesheet = path => '<link rel="stylesheet" href="' + asset(path) + '">';
  const script = path => '<script src="' + asset(path) + '"></script>';
  const sharedStyles = [
    stylesheet(document.querySelector('link[href^="design-tokens.css"]').getAttribute('href')),
    stylesheet('audit-components.css?v=20261218-gs-modal-checks'),
    '<style>*{box-sizing:border-box} body{margin:24px;font:14px/normal "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;letter-spacing:0} button{font:inherit}</style>',
  ].join('\n');

  function standalone(title, content) {
    return '<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<title>' + title + '</title>\n' + content + '\n</html>';
  }

  function dropdownExample(inlineTitle) {
    const titleMarkup = inlineTitle ? '\n      <span class="audit-field-label">分布</span>' : '';
    return {
      notes: [
        ['默认值', 'data-selection="0" 选中第一项，data-tree 提供可选项。'],
        ['事件', 'change 的 detail.value 是所选文字组成的数组。'],
      ],
      code: standalone(inlineTitle ? '普通下拉 · 内置标题' : '普通下拉', sharedStyles + [
        '',
        '<div class="audit-select-row">',
        '  <div id="distribution" class="audit-select"',
        '    data-tree=\'["申万行业分类","中信行业分类","板块分布"]\' data-selection="0">',
        '    <button type="button" class="audit-select-trigger"',
        '      aria-haspopup="listbox" aria-expanded="false" title="申万行业分类">' + titleMarkup,
        '      <span class="audit-select-value">申万行业分类</span>',
        '      <img src="' + asset('assets/audit/20df2.svg') + '" width="12" height="12" alt="">',
        '    </button>',
        '  </div>',
        '</div>',
        script('audit-components.js'),
        '<script>',
        '  const distribution = document.querySelector("#distribution");',
        '  auditRuntime(document, ' + JSON.stringify(base) + ');',
        '  distribution.addEventListener("change", ({ detail }) => {',
        '    const [value] = detail.value;',
        '    console.log(value);',
        '  });',
        '</script>',
      ].join('\n')),
    };
  }

  function dateExample(dateOnly) {
    const options = dateOnly ? 'data-shortcuts="false" data-lt-state="committed" data-lt-start="2025-12-18" data-lt-end="2026-12-18"' : 'data-default-shortcut="inception"';
    return {
      notes: [
        ['默认值', dateOnly ? '示例回填 2025-12-18 至 2026-12-18。移除 data-lt-state、data-lt-start 和 data-lt-end 即可默认留空。' : '组合组件默认选中「成立以来」。仅需日期区间时设 data-shortcuts="false"。'],
        ['配置', 'data-min、data-max 限制可选日期，格式为 YYYY-MM-DD。'],
        ['事件', 'timerangechange 返回已生效的 start、end 和 source。'],
      ],
      code: standalone(dateOnly ? '日期区间' : '时段快捷选择与日期区间', [
        stylesheet(document.querySelector('link[href^="linked-time.css"]').getAttribute('href')),
        '<div id="date-range" class="linked-time-widget" data-linked-time',
        '  data-inception="2001-12-18" ' + options + '></div>',
        script('linked-time.js?v=20261218-gs-type'),
        '<script>',
        '  const range = document.querySelector("#date-range");',
        '  range.addEventListener("timerangechange", ({ detail }) => {',
        '    const { start, end, source } = detail;',
        '    console.log({ start, end, source });',
        '  });',
        '  GuoshouLinkedTime.mount(range);',
        '</script>',
      ].join('\n')),
    };
  }

  const value = (amount, kind = 'neutral') => '<td class="audit-number audit-value-' + kind + '">' + amount + '</td>';
  const numericHeader = label => '<th class="audit-number-heading" scope="col">' + label + '</th>';
  const row = (cells, attributes = '') => '    <tr' + attributes + '>\n      ' + cells.join('\n      ') + '\n    </tr>';
  const nameCell = label => '<th scope="row">' + label + '</th>';
  const fundColumns = [numericHeader('华夏成长混合'), numericHeader('易方达沪深300ETF')];
  const selectionHeader = '<th class="audit-checkbox-cell" scope="col"><input type="checkbox" class="audit-checkbox" data-audit-select-all aria-label="全选"></th>';
  const checkCell = (key, name, checked = false) => '<td class="audit-checkbox-cell"><input type="checkbox" class="audit-checkbox" data-audit-row-select="' + key + '" aria-label="选择' + name + '"' + (checked ? ' checked' : '') + '></td>';
  const foldHeading = '<th scope="row"><button type="button" class="audit-row-heading" data-row-toggle="equity" aria-expanded="true">\n'
    + '        <img class="audit-arrow-open" src="' + asset('assets/table-reference/51fa3.svg') + '" width="14" height="14" alt="">\n'
    + '        <img class="audit-arrow-closed" src="' + asset('assets/table-reference/f4160.svg') + '" width="14" height="14" alt="">\n'
    + '        <span class="audit-row-label">股票资产</span>\n'
    + '      </button></th>';

  function tableExample(name, variant) {
    const headers = {
      comprehensive: ['<th scope="col">基金名称</th>', '<th scope="col">规模（万元）</th>'],
      numeric: fundColumns,
      'row-title': ['<th scope="col">指标</th>', ...fundColumns],
      folded: ['<th scope="col">分类</th>', ...fundColumns],
      'bottom-total': ['<th scope="col">分类</th>', ...fundColumns],
      'double-title': ['<th scope="col" colspan="2">分类</th>', ...fundColumns],
    }[variant];
    if (!headers) return null;
    const bodies = {
      comprehensive: [
        row([checkCell('000001', '华夏成长混合'), nameCell('华夏成长混合'), value('3222.00')]),
        row([checkCell('510300', '易方达沪深300ETF'), nameCell('易方达沪深300ETF'), value('5280.00')]),
      ],
      numeric: [
        row([checkCell('scale', '第一行', true), value('3222.00'), value('5280.00')]),
        row([checkCell('amount', '第二行'), value('135.00'), value('270.00')]),
      ],
      'row-title': [
        row([checkCell('return', '近1年收益率'), nameCell('近1年收益率'), value('12.21%', 'positive'), value('-0.65%', 'negative')]),
        row([checkCell('scale', '管理规模'), nameCell('管理规模'), value('3222.00'), value('5280.00')]),
      ],
      folded: [
        row([foldHeading, value('30.00%'), value('40.00%')], ' class="audit-total" data-node="equity"'),
        row([nameCell('银行'), value('10.00%'), value('15.00%')], ' class="audit-level-1" data-parent="equity"'),
        row([nameCell('电子'), value('20.00%'), value('25.00%')], ' class="audit-level-1" data-parent="equity"'),
      ],
      'bottom-total': [
        row([nameCell('银行'), value('10.00%'), value('15.00%')]),
        row([nameCell('电子'), value('20.00%'), value('25.00%')]),
        row([nameCell('汇总'), value('30.00%'), value('40.00%')], ' class="audit-total audit-shot-bottom-total"'),
      ],
      'double-title': [
        row(['<th scope="rowgroup" rowspan="2" class="audit-double-rowgroup">股票资产</th>', nameCell('银行'), value('10.00%'), value('15.00%')]),
        row([nameCell('电子'), value('20.00%'), value('25.00%')]),
      ],
    }[variant];
    const selectable = ['comprehensive', 'numeric', 'row-title'].includes(variant);
    const events = selectable ? [['tableselectionchange', 'selected']]
      : variant === 'folded' ? [['tablefoldchange', 'node, expanded']] : [];
    const config = selectable ? ['默认值', variant === 'numeric' ? '第一行预勾选，表头默认半选。' : '默认不勾选，表头支持全选。每行使用唯一的 data-audit-row-select。']
      : variant === 'folded' ? ['层级', 'data-parent 指向父行的 data-node。按钮用 aria-expanded 设置初始展开态。']
      : variant === 'bottom-total' ? ['结构', '将汇总行放在明细底部，使用 audit-total。']
      : ['结构', '使用 rowspan 将左侧一级行标题和两行明细关联。'];
    const notes = [config, ...events.map(([event, fields]) => ['事件', event + ' 的 detail 包含 ' + fields + '。'])];
    const tableClasses = variant === 'comprehensive' ? 'audit-table-comprehensive audit-table-selectable'
      : 'audit-table-numeric' + (selectable ? ' audit-table-selectable' : '');
    return {
      notes,
      code: standalone(name, [
        sharedStyles,
        stylesheet('table-cases.css?v=20261218-gs-type'),
        '<div class="audit-case-example">',
        '<div class="audit-table-scroll">',
        '  <table id="fund-table" class="audit-table audit-screenshot-table audit-table-case-' + variant + ' ' + tableClasses + '" aria-label="' + name + '">',
        '    <thead>',
        row(selectable ? [selectionHeader, ...headers] : headers, ' class="audit-table-header"'),
        '    </thead>',
        '    <tbody>',
        ...bodies,
        '    </tbody>',
        '  </table>',
        '</div>',
        '</div>',
        ...(events.length ? [
          script('audit-components.js'),
          '<script>',
          '  const table = document.querySelector("#fund-table");',
          '  auditRuntime(document);',
          ...events.flatMap(([event, fields]) => [
            '  table.addEventListener("' + event + '", ({ detail }) => {',
            '    const { ' + fields + ' } = detail;',
            '    console.log({ ' + fields + ' });',
            '  });',
          ]),
          '</script>',
        ] : []),
      ].join('\n')),
    };
  }

  function exampleFor({name, page, html}) {
    if (name === '加载态') return {
      format: 'Vue / TDesign',
      description: '在已注册 TDesign 加载组件的 Vue 项目中使用。可切换到「完整 HTML」独立运行。',
      notes: [
        ['尺寸', 'small，16 px 加载环，14 px 文案。'],
        ['颜色', '加载环使用黑白灰渐变，文字使用 #666666。']
      ],
      code: `<template>
  <t-loading class="zc-loading" text="加载中..." size="small" role="status" />
</template>

<style scoped>
.zc-loading {
  color: var(--zc-secondary, #666666);
}
.zc-loading :deep(.t-loading__gradient-conic) {
  background: conic-gradient(from 90deg, #FFFFFF, #999999 50%, #000000) !important;
}
@media (prefers-reduced-motion: reduce) {
  .zc-loading :deep(.t-icon-loading) { animation: none; }
}
</style>`
    };
    if (html.includes('data-quick-select')) return {
      notes: [
        ['默认项', '默认选中「共同时段」。也可用 data-selection="year" 或 "three-years" 指定近 1 年或近 3 年。'],
        ['自定义', '选择「更多」底部的起止日期，选完后胶囊显示完整日期。'],
        ['事件', '监听 timerangechange，读取选项、显示名称与实际起止日期。']
      ],
      code: standalone('快捷选胶囊', [
        stylesheet(document.querySelector('link[href^="linked-time.css"]').getAttribute('href')),
        stylesheet('quick-select.css?v=20261218-gs-pill-1'),
        '<div data-quick-select data-selection="common"></div>',
        script('linked-time.js?v=20261218-gs-type'),
        script('quick-select.js?v=20261218-gs-pill-2'),
        '<script>',
        '  const pill = document.querySelector("[data-quick-select]");',
        '  pill.addEventListener("timerangechange", ({detail}) => {',
        '    const {selection, label, start, end, source} = detail;',
        '    console.log({selection, label, start, end, source});',
        '  });',
        '  GuoshouQuickSelect.mount(pill);',
        '</script>'
      ].join('\n'))
    };
    if (name === '普通下拉' || name === '普通下拉 · 内置标题') return dropdownExample(name.endsWith('内置标题'));
    if (page === 'time' || html.includes('data-linked-time')) return dateExample(html.includes('data-shortcuts="false"'));
    const tableCase = html.match(/data-audit-case="([^"]+)"/)?.[1];
    if (tableCase === 'grouped-header') {
      const template = document.createElement('template');
      template.innerHTML = html;
      function formatMarkup(element, indent = '') {
        const markup = element.outerHTML;
        if (!element.matches('div, table, colgroup, thead, tbody, tr')) return indent + markup;
        return [
          indent + markup.slice(0, markup.indexOf('>') + 1),
          ...Array.from(element.children, child => formatMarkup(child, indent + '  ')),
          indent + '</' + element.localName + '>',
        ].join('\n');
      }
      return {
        format: 'HTML / CSS',
        notes: [['结构', '基金名称和基金代码用 rowspan="2" 跨两行，指标组用 colspan="3" 跨三列。表头和数据均左对齐。']],
        code: standalone(name, [
          sharedStyles,
          stylesheet('table-cases.css?v=20261218-gs-type'),
          formatMarkup(template.content.firstElementChild),
        ].join('\n')),
      };
    }
    return tableCase ? tableExample(name, tableCase) : null;
  }

  const tabs = document.createElement('div');
  tabs.className = 'code-example-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '代码示例类型');
  tabs.hidden = true;
  const panel = document.createElement('div');
  panel.id = 'code-example-panel';
  const notes = document.createElement('dl');
  notes.className = 'code-example-notes';
  notes.hidden = true;
  format.setAttribute('role', 'status');
  toolbar.before(tabs, panel);
  panel.append(notes, toolbar, text.parentElement);

  const buttons = ['最小接入示例', '完整 HTML'].map((label, index) => {
    const button = document.createElement('button');
    button.id = 'code-example-tab-' + index;
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => selectTab(index));
    tabs.append(button);
    return button;
  });
  let state = null;

  function render() {
    const latest = state;
    if (!latest) return;
    const quick = latest.tab === 0;
    const ready = quick || Boolean(latest.full);
    const failed = !quick && latest.failed;
    buttons.forEach((button, index) => {
      button.setAttribute('aria-selected', String(index === latest.tab));
      button.tabIndex = index === latest.tab ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', buttons[latest.tab].id);
    description.textContent = quick ? (latest.example.description || '复制示例可联网运行。项目接入时可将依赖和资源一起部署。') : originalDescription;
    notes.hidden = !quick;
    downloadButton.hidden = quick;
    downloadButton.disabled = !ready;
    copyButton.disabled = !ready;
    format.textContent = quick ? (latest.example.format || 'HTML / JavaScript') : ready ? originalFormat : failed ? '生成失败，点击「完整 HTML」重试' : '正在生成完整 HTML…';
    codeValue = quick ? latest.example.code : latest.full || '';
    text.textContent = codeValue;
    text.parentElement.hidden = !ready;
    text.parentElement.scrollTop = 0;
  }

  async function selectTab(tab) {
    const latest = state;
    if (!latest) return;
    latest.tab = tab;
    if (tab === 0 || latest.full || latest.loading) {
      render();
      return;
    }
    latest.loading = true;
    latest.failed = false;
    render();
    try {
      latest.full = await latest.makeHtml();
    } catch {
      latest.failed = true;
    } finally {
      latest.loading = false;
      if (state === latest) render();
    }
  }

  tabs.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || !state) return;
    event.preventDefault();
    const tab = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - state.tab;
    buttons[tab].focus();
    selectTab(tab);
  });

  function reset() {
    if (!state) return;
    state = null;
    tabs.hidden = true;
    notes.hidden = true;
    panel.removeAttribute('role');
    panel.removeAttribute('aria-labelledby');
    panel.removeAttribute('tabindex');
    description.textContent = originalDescription;
    format.textContent = originalFormat;
    copyButton.disabled = false;
    downloadButton.disabled = false;
    downloadButton.hidden = false;
    text.parentElement.hidden = false;
  }

  dialog.addEventListener('close', () => {
    if (!dialog.open) reset();
  });

  function open(component, makeHtml) {
    const example = exampleFor(component);
    if (!example) {
      reset();
      return false;
    }
    state = {example, makeHtml, tab: 0, full: '', loading: false, failed: false};
    dialog.setAttribute('aria-labelledby', title.id);
    title.textContent = component.name + ' · 开发代码';
    notes.replaceChildren(...example.notes.flatMap(([label, content]) => {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = content;
      return [term, detail];
    }));
    tabs.hidden = false;
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
    render();
    dialog.showModal();
    return true;
  }

  window.GuoshouComponentCodeExamples = {open};
})();


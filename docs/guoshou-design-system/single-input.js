(function installSingleInput() {
  const catalog = document.querySelector('#visual-panel-components #content');
  if (!catalog) return;

  const title = '单行输入框';

  function fieldMarkup(id, filled = false) {
    return `<div class="zc-single-input">
      <label for="${id}">组合名称</label>
      <input class="zsi-input" id="${id}" name="portfolioName" type="text"
        placeholder="请输入组合名称" autocomplete="off"${filled ? ' value="稳健组合"' : ''}>
    </div>`;
  }

  const article = document.createElement('article');
  article.className = 'component-spec';
  article.dataset.catalogId = 'single-input';
  article.innerHTML = `<div class="original-spec-heading"><h3>输入框</h3></div>`;

  const sample = document.createElement('div');
  sample.className = 'individual-component-sample';
  sample.innerHTML = `<div class="zsi-examples">
    <div><p class="zsi-example-state">默认</p>${fieldMarkup('zsi-default')}</div>
    <div><p class="zsi-example-state">已填写</p>${fieldMarkup('zsi-filled', true)}</div>
  </div>`;
  article.append(sample);

  const calendar = catalog.querySelector('[data-catalog-id="single-date"]');
  if (calendar) calendar.after(article);
  else catalog.append(article);

  const rules = [
    ['尺寸', '输入框宽度随容器，高 38px，圆角 99px，上下内距 8px，左右内距 12px。示例宽 472px。'],
    ['标签与文字', '标签和输入文字均为 PingFang SC Regular 14px / 20px，#333333。标签与输入框间距 8px。'],
    ['默认', '白底，1px #EAEAEA（85.1%）描边。输入框为空时显示 #999999 占位文字。'],
    ['移入与聚焦', '鼠标移入或通过鼠标、键盘聚焦时，使用单层 1px #FFBF8B 描边。'],
    ['已填写', '显示输入内容，离开后恢复默认描边。清空内容后重新显示占位文字。'],
  ];
  const specification = `<dl class="component-rule-list">${rules.map(([label, text]) =>
    `<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl>
    `;

  async function exportCode() {
    const stylesheet = document.querySelector('link[href^="single-input.css"]');
    const response = await fetch(stylesheet.href);
    if (!response.ok) throw new Error('单行输入框样式读取失败');
    const css = await response.text();
    return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>body{margin:24px}\n${css}</style>
<body><main class="zsi-examples">${fieldMarkup('portfolio-name')}</main></body>
</html>`;
  }

  addIndividualActions(sample, title, specification, undefined, { exportCode });
  styleComponentActions();
})();

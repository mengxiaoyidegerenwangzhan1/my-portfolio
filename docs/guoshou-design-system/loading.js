(function installLoading() {
  const markup = '<span class="zc-loading" role="status"><span class="zc-loading__ring" aria-hidden="true"></span>加载中...</span>';
  const section = document.createElement('article');
  section.id = 'component-loading';
  section.dataset.catalogId = 'loading';
  section.className = 'component-spec';
  section.innerHTML = '<div class="original-spec-heading"><h3>加载态</h3><div class="actions">' +
    '<button type="button" data-loading-action="svg">复制 SVG</button>' +
    '<button type="button" data-loading-action="spec">查看规范</button>' +
    '<button type="button" data-loading-action="code">查看代码</button>' +
    '</div></div>' + markup;
  document.getElementById('content').append(section);
  styleComponentActions();

  async function standalone() {
    const response = await fetch(document.querySelector('link[href^="loading.css"]').href);
    if (!response.ok) throw new Error('无法读取加载态样式');
    return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>加载态</title><style>body{margin:24px}\n' + await response.text() +
      '</style></head><body>' + markup + '</body></html>';
  }

  // 用四段连续的渐变圆弧导出，粘贴到设计工具时仍可编辑。
  function exportSvg() {
    const preview = section.querySelector('.zc-loading');
    const color = getComputedStyle(preview).color;
    const width = Math.ceil(preview.getBoundingClientRect().width);
    const points = [[14.75, 11], [8, 17.75], [1.25, 11], [8, 4.25], [14.75, 11]];
    const stops = ['#FFFFFF', '#CCCCCC', '#999999', '#4D4D4D', '#000000'];
    let defs = '', ring = '';
    for (let i = 0; i < 4; i++) {
      const [x, y] = points[i], [endX, endY] = points[i + 1];
      defs += '<linearGradient id="zc-arc-' + i + '" gradientUnits="userSpaceOnUse" x1="' + x + '" y1="' + y + '" x2="' + endX + '" y2="' + endY + '">' +
        '<stop stop-color="' + stops[i] + '"/>' +
        '<stop offset="1" stop-color="' + stops[i+1] + '"/></linearGradient>';
      ring += '<path d="M' + x + ' ' + y + 'A6.75 6.75 0 0 1 ' + endX + ' ' + endY + '" stroke="url(#zc-arc-' + i + ')" stroke-width="2.5" fill="none"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="22" viewBox="0 0 ' + width + ' 22">' +
      '<defs>' + defs + '</defs><g>' + ring + '</g>' +
      '<text x="20" y="16" font-size="14" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" fill="' + color + '">加载中...</text></svg>';
  }

  section.addEventListener('click', event => {
    const action = event.target.closest('[data-loading-action]')?.dataset.loadingAction;
    if (action === 'svg') copy(exportSvg());
    if (action === 'spec') {
      document.getElementById('spec-dialog-title').textContent = '加载态 · 设计规范';
      document.getElementById('spec-dialog-body').innerHTML =
        '<h3>尺寸与样式</h3><table><tbody>' +
        '<tr><td>加载环</td><td>小号，16 × 16 px，沿圆周从白色 #FFFFFF 经灰色 #999999 渐变到黑色 #000000。</td></tr>' +
        '<tr><td>提示文字</td><td>加载中...，14 px 常规，#666666，字间距 0。</td></tr>' +
        '<tr><td>排列</td><td>图标在左，文字在右，间距 4 px，垂直居中。</td></tr>' +
        '</tbody></table><h3>交互规则</h3><ol>' +
        '<li>数据请求期间显示，加载环每秒顺时针旋转一周，文字保持静止。</li>' +
        '<li>请求结束后隐藏，按结果显示数据、空状态或错误提示。</li>' +
        '<li>系统开启减少动态效果时，保留静态加载环和文字。</li></ol>';
      document.getElementById('spec-dialog').showModal();
    }
    if (action === 'code') {
      window.GuoshouComponentCodeExamples.open({name: '加载态', html: markup}, standalone);
    }
  });
})();

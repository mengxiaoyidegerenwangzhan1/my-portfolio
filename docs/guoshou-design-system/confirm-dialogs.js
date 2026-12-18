(function installConfirmDialogs() {
  const variants = [
    {
      kind: 'danger', name: '警告二次确认弹窗', action: '撤销',
      title: '确认撤销这笔申购交易吗？',
      body: '撤销后，该笔交易将从交易记录中移除，持仓份额将减少 <span class="gs-confirm-amount">4,477.5874份</span>。',
      height: 164, accent: '#F26173', tint: '#FFF3F5', edge: '#FFA9B3',
      use: '用于撤销交易等不可恢复的操作。说明会被移除的记录和受影响的份额。'
    },
    {
      kind: 'notice', name: '提示二次确认弹窗', action: '复制',
      title: '复制该版本配置？',
      body: '复制后将覆盖本次未保存的基金配置和现金权重。',
      height: 142, accent: '#FFB44B', tint: '#FFFBF3', edge: '#FFE2B4',
      use: '用于复制配置等需要提醒用户的操作。说明会被覆盖的内容。'
    }
  ];
  const imageFor = item => 'assets/messages/confirm-' + item.kind + '.png';
  function dialogHTML(item, mode, image = imageFor(item)) {
    const id = 'confirm-' + item.kind + '-' + mode;
    return `<dialog class="gs-confirm" data-kind="${item.kind}" aria-labelledby="${id}-title" aria-describedby="${id}-detail"${mode === 'standalone' ? '' : ' open'}>
      <div class="gs-confirm-content">
        <img alt="" width="18" height="22" src="${image}">
        <div>
          <p class="gs-confirm-title" id="${id}-title">${item.title}</p>
          <p class="gs-confirm-text" id="${id}-detail">${item.body}</p>
        </div>
      </div>
      <form method="dialog" class="gs-confirm-actions">
        <button type="submit" value="cancel">取消</button>
        <button type="submit" value="confirm">${item.action}</button>
      </form>
    </dialog>`;
  }
  function exampleHTML(item, mode, image) {
    return dialogHTML(item, mode, image) +
      '<div class="gs-confirm-result" hidden><span role="status"></span><button type="button">重新展示</button></div>';
  }

  // 站内直接展示两种样式，单独导出时使用原生模态框和键盘焦点管理。
  function bindConfirm(host, standalone) {
    const dialog = host.querySelector('.gs-confirm');
    const result = host.querySelector('.gs-confirm-result');
    const again = result.querySelector('button');
    const action = dialog.querySelector('[value="confirm"]').textContent;
    function open() {
      result.hidden = true;
      dialog.returnValue = '';
      if (standalone) dialog.showModal();
      else dialog.show();
    }
    dialog.addEventListener('keydown', event => {
      if (!standalone && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        dialog.close('cancel');
      }
    });
    dialog.addEventListener('close', () => {
      const confirmed = dialog.returnValue === 'confirm';
      result.querySelector('span').textContent = confirmed ? '已确认' + action + '（演示）' : '已取消';
      result.hidden = false;
      again.focus({preventScroll: true});
      host.dispatchEvent(new CustomEvent('confirmresult', {
        bubbles: true, detail: {kind: dialog.dataset.kind, confirmed}
      }));
    });
    again.addEventListener('click', open);
    if (standalone) open();
  }

  function rules(item) {
    const rows = [
      ['使用场景', item.use],
      ['弹窗', '示例 520 × ' + item.height + ' px，宽度随容器收窄，高度随内容变化。白底，圆角 16 px，投影 0 0 12 px 黑色 8%。'],
      ['布局', '左右 24 px，上下 20 px。图标与文字相距 8 px，标题与正文相距 8 px，正文与按钮相距 16 px。'],
      ['图标', '18 × 22 px 切图，内含直径 18 px 的感叹号图标，与标题首行居中对齐。'],
      ['标题与正文', '标题 16 px Medium，行高 22 px，#333333。正文 14 px Regular，行高 22 px，#666666，关键数值及单位为 #333333。'],
      ['操作区', '按钮靠右，间距 16 px。单个按钮 70 × 34 px，圆角 99 px。'],
      ['取消', '14 px Regular，文字 #666666，白底，描边 ' + (item.kind === 'danger' ? '#EBEBEB' : '#EAEAEA，透明度 85%') + '。'],
      [item.action, '14 px Medium，文字和图标 ' + item.accent + '，底色 ' + item.tint + '，描边 ' + item.edge + '。']
    ];
    return '<dl class="component-rule-list">' + rows.map(([key, value]) =>
      '<div><dt>' + key + '</dt><dd>' + value + '</dd></div>').join('') +
      '</dl><p class="component-rule-note">点击「取消」或在弹窗内按 Esc 放弃操作。点击「' + item.action + '」确认。示例只演示交互，不修改业务数据。</p>';
  }

  async function standaloneCode(item) {
    const [style, icon] = await Promise.all([
      fetch(document.querySelector('link[href^="confirm-dialogs.css"]').href),
      fetch(imageFor(item))
    ]);
    if (!style.ok || !icon.ok) throw new Error('弹窗资源读取失败');
    const data = 'data:image/png;base64,' + btoa(String.fromCharCode(...new Uint8Array(await icon.arrayBuffer())));
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${item.name}</title>
<style>
${await style.text()}
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f7f8fa; }
</style>
</head>
<body>
${exampleHTML(item, 'standalone', data)}
<script>
(${bindConfirm.toString()})(document.body, true);
<\/script>
</body></html>`;
  }

  async function exportDialog(item) {
    const temp = document.createElement('div');
    temp.style.cssText = 'position:fixed;left:-10000px;top:0;width:520px;';
    temp.innerHTML = dialogHTML(item, 'svg');
    document.body.append(temp);
    try { return await svgFor(temp.querySelector('.gs-confirm')); }
    finally { temp.remove(); }
  }

  const section = document.getElementById('component-modal');
  for (const item of variants) {
    const sample = document.createElement('div');
    sample.className = 'individual-component-sample';
    sample.innerHTML = '<div class="gs-confirm-sample">' + exampleHTML(item, 'demo') + '</div>';
    section.append(sample);
    bindConfirm(sample, false);
    addIndividualActions(sample, item.name, rules(item), undefined, {
      exportCode: () => standaloneCode(item),
      exportSvg: () => exportDialog(item)
    });
  }
  styleComponentActions();
})();

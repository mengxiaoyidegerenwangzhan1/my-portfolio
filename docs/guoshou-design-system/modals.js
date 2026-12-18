(function installTaskModal() {
  const promptPlaceholder = '描述这个定时任务要做的投研分析，\n例如:汇总隔夜市场要闻、北向资金与主要指数表现，结合估值水位，输出今日基金市场晨报与关注方向。';
  const requiredIcon = 'assets/messages/required.png';
  function panelMarkup(prefix, icon = requiredIcon) {
    const marker = `<img class="zc-task-required" alt="" aria-hidden="true" width="8" height="8" src="${icon}">`;
    const options = count => Array.from({length: count}, (_, i) => '<option value="' + String(i).padStart(2, '0') + '">' + String(i).padStart(2, '0') + '</option>').join('');
    return `<section class="zc-task-panel" aria-label="新建定时任务">
      <form class="zc-task-form" novalidate>
        <div class="zc-task-header"><h4 id="${prefix}-title">新建定时任务</h4><button class="zc-task-close" type="button" aria-label="关闭新建定时任务"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><g><rect x="11.8067" y="5.48624" width="1" height="8.93839" rx="0.5" transform="rotate(45 11.8067 5.48624)" fill="currentColor"/><rect x="12.5137" y="11.8066" width="1" height="8.93839" rx="0.5" transform="rotate(135 12.5137 11.8066)" fill="currentColor"/><circle cx="9" cy="9" r="8.5" stroke="currentColor"/></g></svg></button></div>
        <div class="zc-task-body">
          <div class="zc-task-field"><label class="zc-task-label" for="${prefix}-name">任务名称${marker}</label><input class="zc-task-control" id="${prefix}-name" name="name" required aria-describedby="${prefix}-name-error" placeholder="例如：每日基金市场晨报" autocomplete="off"><p class="zc-task-error" id="${prefix}-name-error" data-error="name" hidden></p></div>
          <div class="zc-task-field"><label class="zc-task-label" for="${prefix}-frequency">触发时间${marker}</label><div class="zc-task-trigger-row">
            <div class="zc-task-select-wrap"><select class="zc-task-control" id="${prefix}-frequency" name="frequency" aria-label="触发频率" required><option value="trading-day">每交易日</option><option value="daily">每天</option><option value="monday">每周一</option></select><svg aria-hidden="true" class="zc-task-select-arrow" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><g><path d="M3.08567 0.903605L6.78763 4.92026C6.85894 4.99763 6.8581 5.11703 6.78571 5.1934L3.08568 9.09647" stroke-linecap="round" stroke="currentColor"/></g></svg></div>
            <div class="zc-task-time-wrap"><input class="zc-task-control" id="${prefix}-time" name="time" role="combobox" aria-expanded="false" aria-haspopup="dialog" aria-controls="${prefix}-time-picker" aria-label="触发时刻" aria-describedby="${prefix}-time-error" inputmode="text" autocomplete="off" value="08:00" placeholder="HH:mm" required><button class="zc-task-clock" type="button" aria-label="选择触发时刻" aria-haspopup="dialog" aria-expanded="false" aria-controls="${prefix}-time-picker"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><g><circle cx="7" cy="7" r="6.5" stroke="currentColor"/><path d="M7.23633 3.89026C7.23633 3.61412 7.01247 3.39026 6.73633 3.39026C6.46019 3.39026 6.23633 3.61412 6.23633 3.89026L6.73633 3.89026L7.23633 3.89026ZM6.73633 3.89026L6.23633 3.89026L6.23633 7.70099L6.73633 7.70099L7.23633 7.70099L7.23633 3.89026L6.73633 3.89026Z" fill="currentColor"/><path d="M10.7038 8C10.9799 8 11.2038 7.77614 11.2038 7.5C11.2038 7.22386 10.9799 7 10.7038 7V7.5V8ZM10.7038 7.5V7L6.23695 7V7.5V8H10.7038V7.5Z" fill="currentColor"/></g></svg></button>
              <div class="zc-task-time-popover" id="${prefix}-time-picker" role="dialog" aria-label="选择时间" hidden><div class="zc-task-time-options"><label>小时<select class="zc-task-control" data-task-hour aria-label="小时">${options(24)}</select></label><span>:</span><label>分钟<select class="zc-task-control" data-task-minute aria-label="分钟">${options(60)}</select></label></div><button class="zc-task-button gs-primary" type="button" data-task-time-confirm>确定</button></div>
            </div></div><p class="zc-task-error" id="${prefix}-time-error" data-error="time" hidden></p></div>
          <div class="zc-task-field"><label class="zc-task-label" for="${prefix}-prompt">你希望投研助手做什么？</label><textarea class="zc-task-control zc-task-textarea" id="${prefix}-prompt" name="prompt" required aria-describedby="${prefix}-prompt-error" placeholder="${promptPlaceholder}"></textarea><p class="zc-task-error" id="${prefix}-prompt-error" data-error="prompt" hidden></p></div>
        </div>
        <div class="zc-task-footer"><button class="zc-task-button zc-task-button-secondary" type="button" data-task-cancel>取消</button><button class="zc-task-button gs-primary" type="submit">创建</button></div>
      </form></section>`;
  }

  function demoMarkup(icon = requiredIcon) {
    return '<div class="zc-task-demo"><div class="zc-task-preview">' + panelMarkup('task-preview', icon) + '</div><p class="zc-task-feedback" role="status" hidden></p></div>';
  }

  function taskModalRuntime(root = document) {
    // 按零字距下的实际换行情况切换排版，容器恢复足够宽度时用回单行。
    const wrapObserver = new ResizeObserver(entries => requestAnimationFrame(() => {
      for (const {target} of entries) {
        if (!target.clientWidth) continue;
        target.classList.remove('is-wrapped');
        const range = document.createRange();
        range.selectNodeContents(target);
        const rects = range.getClientRects();
        if (rects.length > 1 && rects[rects.length - 1].top >= rects[0].bottom - 1) {
          target.classList.add('is-wrapped');
        }
      }
    }));
    root.querySelectorAll('.zc-task-header h4, .zc-task-error, .zc-task-feedback').forEach(text => wrapObserver.observe(text));
    root.querySelectorAll('.zc-task-demo').forEach(host => {
      const preview = host.querySelector('.zc-task-preview .zc-task-panel');
      const feedback = host.querySelector('.zc-task-feedback');
      function bind(panel, onClose) {
        const form = panel.querySelector('form');
        const submit = form.querySelector('[type="submit"]');
        const time = form.elements.namedItem('time');
        const clock = panel.querySelector('.zc-task-clock');
        const popover = panel.querySelector('.zc-task-time-popover');
        const hour = panel.querySelector('[data-task-hour]');
        const minute = panel.querySelector('[data-task-minute]');
        const timeField = time.closest('.zc-task-time-wrap');
        let timer = null;
        function setTimeOpen(open) {
          popover.hidden = !open;
          time.setAttribute('aria-expanded', String(open));
          clock.setAttribute('aria-expanded', String(open));
        }
        function closeTime() { setTimeOpen(false); }
        function errorFor(name) {
          const value = form.elements.namedItem(name).value.trim();
          if (!value) return name === 'name' ? '请输入任务名称' : name === 'prompt' ? '请描述投研任务内容' : '请选择触发时刻';
          if (name === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return '请输入有效时间，例如 08:00';
          return '';
        }
        function validate(name) {
          const message = errorFor(name);
          const input = form.elements.namedItem(name);
          const error = form.querySelector('[data-error="' + name + '"]');
          input.setAttribute('aria-invalid', String(Boolean(message)));
          error.textContent = message;
          error.hidden = !message;
          return !message;
        }
        function cancelPending() { clearTimeout(timer); timer = null; submit.disabled = false; submit.textContent = '创建'; form.removeAttribute('aria-busy'); }
        function close(reason) { cancelPending(); closeTime(); onClose(reason); }
        panel.querySelector('.zc-task-close').addEventListener('click', () => close('cancel'));
        panel.querySelector('[data-task-cancel]').addEventListener('click', () => close('cancel'));
        function openTime(focusPicker) {
          if (popover.hidden) {
            const match = time.value.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
            hour.value = match ? match[1] : '08';
            minute.value = match ? match[2] : '00';
            setTimeOpen(true);
          }
          if (focusPicker) hour.focus();
        }
        // 点击文字也能选时间，直接输入时仍保留光标与手动编辑。
        time.addEventListener('click', () => openTime(false));
        time.addEventListener('input', closeTime);
        clock.addEventListener('click', () => popover.hidden ? openTime(true) : closeTime());
        function confirmTime() {
          time.value = hour.value + ':' + minute.value;
          feedback.hidden = true;
          validate('time');
          closeTime();
          time.focus({preventScroll: true});
        }
        panel.querySelector('[data-task-time-confirm]').addEventListener('click', confirmTime);
        document.addEventListener('pointerdown', event => {
          if (!timeField.contains(event.target) && !popover.hidden) closeTime();
        });
        timeField.addEventListener('focusout', event => {
          if (event.relatedTarget && !timeField.contains(event.relatedTarget)) closeTime();
        });
        time.addEventListener('keydown', event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openTime(true); }
          if (event.key === 'Enter' && !popover.hidden) { event.preventDefault(); confirmTime(); }
        });
        form.addEventListener('keydown', event => {
          if (event.key !== 'Escape') return;
          event.preventDefault(); event.stopPropagation();
          if (!popover.hidden) { closeTime(); time.focus({preventScroll: true}); }
          else close('cancel');
        });
        form.addEventListener('input', event => {
          feedback.hidden = true;
          const name = event.target.name;
          if (['name', 'time', 'prompt'].includes(name) && event.target.getAttribute('aria-invalid') === 'true') validate(name);
        });
        form.addEventListener('submit', event => {
          event.preventDefault();
          if (submit.disabled) return;
          feedback.hidden = true;
          closeTime();
          const names = ['name', 'time', 'prompt'];
          const validity = names.map(validate);
          if (validity.some(valid => !valid)) { form.elements.namedItem(names[validity.indexOf(false)]).focus(); return; }
          const detail = Object.fromEntries(['name', 'frequency', 'time', 'prompt'].map(name => [name, form.elements.namedItem(name).value.trim()]));
          submit.disabled = true; submit.textContent = '创建中…'; form.setAttribute('aria-busy', 'true');
          // A local demonstration only. Applications can handle taskcreate to save the task.
          timer = setTimeout(() => {
            cancelPending(); closeTime(); onClose('created');
            feedback.hidden = false; feedback.textContent = '演示任务“' + detail.name + '”创建成功';
            host.dispatchEvent(new CustomEvent('taskcreate', {bubbles: true, detail}));
          }, 650);
        });
        return {
          cancel: cancelPending,
          reset() { cancelPending(); closeTime(); form.reset(); form.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid')); form.querySelectorAll('.zc-task-error').forEach(error => { error.hidden = true; error.textContent = ''; }); }
        };
      }
      const inlineState = bind(preview, reason => {
        inlineState.reset();
        if (reason !== 'created') {
          feedback.hidden = false;
          feedback.textContent = '已取消，示例已恢复默认值';
        }
        if (preview.contains(document.activeElement)) document.activeElement.blur();
      });
    });
  }

  const section = document.createElement('article');
  section.className = 'component-spec'; section.dataset.catalogId = 'modal'; section.id = 'component-modal';
  section.innerHTML = '<div class="original-spec-heading"><h3>弹窗</h3></div><section class="individual-component"><div class="individual-component-heading"><h4>表单弹窗</h4><div class="actions"><button type="button" data-modal-action="svg">复制 SVG</button><button type="button" data-modal-action="spec">查看规范</button><button type="button" data-modal-action="code">查看代码</button></div></div>' + demoMarkup() + '</section>';
  document.getElementById('content').append(section);
  taskModalRuntime(section); styleComponentActions();
  section.addEventListener('click', async event => {
    const action = event.target.closest('[data-modal-action]')?.dataset.modalAction;
    if (!action) return;
    try {
      if (action === 'spec') {
        document.getElementById('spec-dialog-title').textContent = '表单弹窗 · 设计规范';
        const rows = [
          ['外框', '默认 520 × 446 px，圆角 16 px，白底无描边，投影 0 0 12 px 黑色 8%。校验提示出现时高度自适应。'],
          ['标题区', '高 51 px，左右 24 px，上 16 px，下 12 px。标题 16 px Semibold，字间距 0，单行行高自适应，换行后行高 26 px，#333333。关闭图标 18 × 18 px。'],
          ['正文', '左右 24 px，上下 16 px，字段间距 20 px，标签与控件相距 8 px。'],
          ['单行文字', 'PingFang SC Regular，14 px，行高自适应，字间距 0，正文 #333333，占位 #999999。'],
          ['辅助提示', '12 px，单行行高自适应，字间距 0。多行行高 22 px，字间距 0.5 px。'],
          ['必填标记', '任务名称、触发时间后各显示一个 #F26173 星号，与文字间距 4 px，垂直居中。使用 16 × 16 px 切图，显示为 8 × 8 px。'],
          ['任务名称', '472 × 38 px，圆角 99 px，1 px #EAEAEA 描边，透明度 85%。'],
          ['触发时间', '两列各 230 × 38 px，列间距 12 px。默认描边 #EBEBEB，移入时为 #D3D3D3。左侧箭头 10 px，右侧时钟 14 px。'],
          ['输入状态', '聚焦或展开时使用 1 px #999999 描边，图标变为 #333333。校验出错时仅保留 1 px #F26173 描边和下方提示。'],
          ['任务描述', '默认 472 × 100 px，窄屏时增高。圆角 12 px，1 px #EBEBEB 描边。左右内距 12 px，上下 8 px。正文及占位文字均为 14 px，行高 24 px，字间距 0.5 px。'],
          ['分割线', '标题区下方和操作区上方均为 1 px #EEEEEE。'],
          ['操作区', '高 63 px，左右 24 px，上 12 px，下 16 px。按钮靠右，间距 12 px，均为 70 × 34 px，圆角 99 px。'],
          ['取消', '白底，1 px #EBEBEB 描边，文字 #666666。移入底色 #F9F9F9。'],
          ['创建', '底色 #FFF4EB，1 px #FFC394 描边，文字 #FE7202，字重 500。']
        ];
        const behavior = [
          '可直接编辑示例。任务名称、触发时间和投研任务内容均需填写，触发时间已有默认值。',
          '点击时间文字或时钟均可展开，选择小时和分钟后点击确定回填。也可直接按 24 小时制输入时刻。',
          '点击取消、右上角关闭或按 Esc 可重置表单。时间选择面板展开时，按 Esc 先收起面板。',
          '点击创建时校验字段，错误提示显示在对应字段下方。提交期间禁用创建，防止重复点击。',
          '本示例仅模拟创建流程，成功后重置表单，并通过 taskcreate 事件传出数据。'
        ];
        document.getElementById('spec-dialog-body').innerHTML = '<h3>尺寸与样式</h3><table><tbody>' + rows.map(row => '<tr><td>' + row[0] + '</td><td>' + row[1] + '</td></tr>').join('') + '</tbody></table><h3>交互规则</h3><ol>' + behavior.map(item=>'<li>'+item+'</li>').join('') + '</ol>';
        document.getElementById('spec-dialog').showModal();
      } else if (action === 'code') {
        const [response, asset] = await Promise.all([
          fetch(document.querySelector('link[href^="modals.css"]').href),
          fetch(requiredIcon)
        ]);
        if (!response.ok || !asset.ok) throw new Error('弹窗资源读取失败');
        const embeddedIcon = 'data:image/png;base64,' + btoa(String.fromCharCode(...new Uint8Array(await asset.arrayBuffer())));
        codeValue = '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>新建定时任务 · 表单弹窗</title><style>' + await response.text() + await primaryButtonStyles() + '\nbody{margin:24px;background:#f2f3f5}.zc-task-demo{max-width:640px;margin:auto}</style></head><body>' + demoMarkup(embeddedIcon) + '<script>(' + taskModalRuntime.toString() + ')();<\/script></body></html>';
        document.getElementById('dialog-title').textContent = '表单弹窗 · 开发代码'; document.getElementById('code-text').textContent = codeValue; document.getElementById('code-dialog').showModal();
      } else {
        const temporary = document.createElement('div'); temporary.style.cssText = 'position:fixed;left:-10000px;top:0;width:520px;'; temporary.innerHTML = panelMarkup('task-export'); document.body.append(temporary);
        try { await copy(await svgFor(temporary.querySelector('.zc-task-panel'))); } finally { temporary.remove(); }
      }
    } catch (error) { toast('操作失败，请重试'); }
  });
})();

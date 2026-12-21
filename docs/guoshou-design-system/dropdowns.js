/* 国寿基金研究 · 级联 / 单选 / 多选 */
const GuoshouDropdowns = (() => {
  const icons = Object.fromEntries(['right','down','branch','branch-active','disabled','tick','check','dash']
    .map(name => [name, 'assets/dropdown/' + name + (name==='tick'?'.png':name==='down'?'.svg?v=20261218-dark':'.svg')]));

  // Figma 38:7426 / 38:7427. Keep the broom and the label on the same color.
  const clearContent = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.1997 6.90219L11.1774 4.89236C10.9979 4.53997 10.6415 4.32157 10.2462 4.32157H8.68522C8.67048 4.32157 8.65843 4.30951 8.65843 4.29477V1.75435C8.65843 1.33765 8.31943 1 7.90407 1H6.69818C6.28147 1 5.94382 1.33899 5.94382 1.75435V4.29477C5.94382 4.30951 5.93176 4.32157 5.91702 4.32157H4.35472C3.95945 4.32157 3.60304 4.53997 3.4235 4.89236L2.40117 6.90219C2.2779 7.14471 2.28862 7.42876 2.43065 7.66056C2.56865 7.88566 2.80447 8.02233 3.06575 8.03037C3.00144 9.38365 2.55258 10.7892 1.85718 11.7753C1.68969 12.0138 1.66825 12.322 1.80224 12.5806C1.93623 12.8392 2.20019 13 2.49228 13H10.5517C11.0206 13 11.436 12.6838 11.5593 12.2309C11.767 11.4739 11.9398 10.7852 11.9532 10.0214C11.9679 9.31666 11.834 8.66012 11.5512 8.03037C11.8058 8.01563 12.0349 7.8803 12.1703 7.66056C12.3123 7.42876 12.323 7.14471 12.1997 6.90219ZM3.06977 7.24252L4.0921 5.23269C4.14302 5.13354 4.24351 5.07191 4.35472 5.07191H5.91434C6.34311 5.07191 6.69148 4.72354 6.69148 4.29477V1.75435C6.69148 1.75301 6.69416 1.75033 6.6955 1.75033H7.90139C7.90273 1.75033 7.90541 1.75301 7.90541 1.75435V4.29477C7.90541 4.72354 8.25378 5.07191 8.68254 5.07191H10.2422C10.3534 5.07191 10.4539 5.13354 10.5048 5.23269L11.5271 7.24252C11.5298 7.24654 11.5338 7.25592 11.5258 7.26932C11.5177 7.28272 11.5084 7.28272 11.503 7.28272H3.09389C3.08853 7.28272 3.07915 7.28272 3.07111 7.26932C3.06307 7.25592 3.06709 7.24654 3.06977 7.24252ZM11.2042 10.008C11.1921 10.6847 11.0314 11.3251 10.8371 12.0326C10.8022 12.1599 10.6857 12.2497 10.553 12.2497H8.85673C9.00814 11.9509 9.10461 11.6601 9.16624 11.4297C9.26137 11.0719 9.30961 10.7128 9.30827 10.3845C9.30693 10.1554 9.10059 9.98124 8.87415 10.0174C8.69192 10.0469 8.55793 10.205 8.55793 10.3899C8.55927 10.962 8.36901 11.7057 7.9858 12.2497H5.56597C5.76964 11.9589 5.91568 11.6628 6.01617 11.4203C6.15016 11.0947 6.24931 10.7544 6.30023 10.4489C6.33775 10.2211 6.16088 10.0134 5.93042 10.0134C5.7482 10.0134 5.59143 10.1447 5.56061 10.3256C5.5231 10.548 5.4494 10.8307 5.32345 11.1349C5.18813 11.4645 4.95097 11.9134 4.57848 12.251H2.49362C2.48692 12.251 2.47754 12.251 2.4695 12.2363C2.46146 12.2215 2.46682 12.2148 2.47084 12.2095C2.86879 11.6454 3.2051 10.9433 3.44226 10.1809C3.65932 9.4828 3.78661 8.74855 3.81743 8.03305H10.7125C11.0568 8.65476 11.2176 9.30326 11.2042 10.008Z" fill="currentColor" stroke-width="0.3" stroke="currentColor"/></svg><span>清空</span>';

  function mount(root, kind, icons, clearContent) {
    const tree = [
    {label:'A股指数',children:[
      {label:'规模指数',children:[{label:'上证规模指数',children:['上证综指','上证180','上证50','上证380','科创50']},{label:'深证规模指数',children:['深证成指','深证100']},{label:'中证规模指数',children:['沪深300','中证500','中证1000']}]},
      {label:'行业指数',children:['申万行业指数','中证行业指数']},{label:'风格指数',disabled:true,children:['成长指数','价值指数']}]},
    {label:'债券指数',children:['中债综合指数','中证全债指数']},{label:'基金指数',children:['股票基金指数','混合基金指数']},{label:'商品指数',children:['商品综合指数']},{label:'港股指数',children:['恒生指数','恒生科技指数']}
  ];
    const sectors = ['申万行业分类','中证行业分类','中信行业分类','证监会行业分类','板块分布'];
    const cascade = kind === 'cascade', multi = kind === 'multi';
    // Both multi-selects share the same field, menu, chip measurement and keyboard handling.
    const variants = multi ? [
      {key:'type', title:'类型', choices:['货币型','股票型','债券型','混合型','指数型'], unit:'亿'},
      {key:'rank', title:'排名', choices:['1–10名','11–20名','21–50名','51–100名','101名以上'], unit:'名'}
    ] : [{key:kind, title:'基准'}];
    const icon = name => {
      const size = name === 'tick' ? ' width="14" height="14"' : '';
      return '<img src="' + icons[name] + '"' + size + ' alt="" draggable="false">';
    };
    const box = checked => '<span class="gs-dd-box">' + (checked ? icon('check') : '') + '</span>';
    const instance = ({key,title}) => `<div class="gs-dd-instance" data-mode="${key}">
      <div class="gs-dd-field"><span class="gs-dd-label">${title}</span><span class="gs-dd-contents"></span>
        <button type="button" class="gs-dd-toggle" aria-expanded="false"></button>
        <span class="gs-dd-arrow">${icon('right')}</span>
      </div>
      <div class="gs-dd-menu gs-dd-${kind}" role="${kind==='single'?'listbox':'group'}" aria-label="${title}选项" hidden></div>
    </div>`;
    root.dataset.kind = kind;
    root.innerHTML = `<div class="gs-dd-strip">${variants.map(instance).join('')}</div>`;
    const widgets = [];
    const levels = (path) => {
      let list = tree;
      return path.map(i => {
        const item = list[i];
        list = item.children;
        return item.label || item;
      });
    };
    for (const {key,title,choices,unit} of variants) {
      const host = root.querySelector('[data-mode="'+key+'"]');
      const rank = key === 'rank', empty = rank ? '不限' : '请选择';
      const find = s => host.querySelector(s);
      const trigger = find('.gs-dd-toggle'), text = find('.gs-dd-contents'), menu = find('.gs-dd-menu');
      let chosen = multi ? (rank ? [] : [0,1]) : cascade ? [0,0,0,0] : [0];
      let path = [...chosen], opened = false;
      let range = ['', ''], useRange = false, invalid = '';
      const labels = () => {
        if (cascade) return levels(chosen);
        if (!multi) return chosen.map(i => sectors[i]);
        const result = chosen.map(i => choices[i]);
        if (useRange && !invalid && range.some(Boolean)) {
          result.push((range[0] && range[1] ? range.join('–') : range[0] ? '≥'+range[0] : '≤'+range[1]) + unit);
        }
        return result;
      };
      function chip(name, index, hiddenNames) {
        const item = document.createElement('span');
        item.className = 'gs-dd-chip';
        const label = document.createElement('span');
        label.className = 'gs-dd-text';
        label.textContent = name;
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.remove = index;
        if (hiddenNames) button.dataset.overflow = '';
        item.title = button.title = hiddenNames || name;
        button.setAttribute('aria-label','移除'+button.title);
        button.innerHTML = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="9.53516" y="1.50195" width="1" height="11.3608" rx="0.5" transform="rotate(45 9.53516 1.50195)" fill="currentColor"/><rect x="10.499" y="9.53516" width="1" height="11.3608" rx="0.5" transform="rotate(135 10.499 9.53516)" fill="currentColor"/></svg>';
        item.append(label, button);
        return item;
      }
      // Use the rendered text, remove buttons and gaps. The count also needs
      // space, so only replace the tail if the full selection cannot fit.
      function fitChips(values = labels()) {
        if (!multi || !values.length) return;
        const right = text.getBoundingClientRect().right;
        const items = values.map((name, i) => chip(name, i));
        text.replaceChildren(...items);
        if (!text.clientWidth || items.at(-1).getBoundingClientRect().right <= right + .01) return;
        for (let i = items.length - 1; i >= 0; i--) {
          items[i].remove();
          const count = chip('+' + (values.length - i), i, values.slice(i).join('、'));
          text.append(count);
          if (!i || count.getBoundingClientRect().right <= right + .01) break;
          count.remove();
        }
      }
      function sync(notify=false) {
        const values = labels();
        const full = values.join(cascade?' / ':'、') || empty;
        trigger.title = full;
        trigger.setAttribute('aria-label', title+' '+full);
        if (!values.length) text.innerHTML = '<span class="gs-dd-empty">'+empty+'</span>';
        else if (!multi) text.innerHTML = '<span class="gs-dd-text">'+values.at(-1)+'</span>';
        else fitChips(values);
        host.dataset.value = JSON.stringify(values);
        if (notify) host.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value:values,field:key}}));
      }
      function drawColumns(focusLevel=-1) {
        let list = tree;
        const columns = [];
        for (let level=0;list;level++) {
          const rows = list.map((node,i) => {
            const selected = path[level]===i;
            const branch = node.disabled ? 'disabled' : selected ? 'branch-active' : 'branch';
            const symbol = node.children ? icon(branch) : selected ? icon('tick') : '';
            return `<button type="button" role="option" data-index="${i}" aria-selected="${selected}" class="gs-dd-row" ${node.disabled?'disabled':''}><span>${node.label||node}</span>${symbol}</button>`;
          }).join('');
          columns.push(`<div role="listbox" class="gs-dd-column" data-level="${level}" aria-label="第${level+1}级">${rows}</div>`);
          list = list[path[level]]?.children;
        }
        menu.innerHTML = columns.join('<div class="gs-dd-separator"></div>');
        if (focusLevel>=0) {
          const col = menu.querySelector('[data-level="'+focusLevel+'"]');
          (col.querySelector('[aria-selected="true"]') || col.querySelector('button:enabled')).focus({preventScroll:true});
          menu.scrollLeft = menu.scrollWidth;
        }
      }
      function drawMulti() {
        const rows = choices.map((name,i) => {
          const checked = chosen.includes(i);
          return `<button type="button" class="gs-dd-row" role="checkbox" aria-checked="${checked}" data-index="${i}">${box(checked)}<span>${name}</span></button>`;
        }).join('');
        const field = (name,i) => `<label class="gs-dd-amount">
          <input type="number" min="${rank?1:0}" step="${rank?1:'any'}" inputmode="${rank?'numeric':'decimal'}"
            aria-label="${rank ? (i?'结束名次':'起始名次') : name+'规模（亿）'}"
            placeholder="${rank?'第':name}" value="${range[i]}"><span>${unit}</span></label>`;
        menu.innerHTML = rows+`<div class="gs-dd-range">
          <button type="button" data-range role="checkbox" aria-checked="${useRange}" aria-label="${rank?'自定义排名区间':'按规模筛选'}">${box(useRange)}</button>
          ${field('最低',0)}${icon('dash')}${field('最高',1)}
          </div><div class="gs-dd-range-error" role="status" hidden></div>
          <div class="gs-dd-rule"></div><button type="button" class="gs-dd-clear" aria-label="清空${title}">${clearContent}</button>`;
        validate();
      }
      function validate() {
        const fields = [...menu.querySelectorAll('input')];
        invalid = '';
        if (useRange) {
          if (fields.some(f => !f.validity.valid)) invalid = rank ? '请输入大于或等于 1 的整数' : '请输入非负数';
          else if (range.every(Boolean) && Number(range[0])>Number(range[1]))
            invalid = rank ? '起始值不能大于结束值' : '最低规模不能高于最高规模';
        }
        fields.forEach(f => f.setAttribute('aria-invalid',String(!!invalid)));
        const check = find('[data-range]');
        check.setAttribute('aria-checked',String(useRange));
        check.innerHTML = box(useRange);
        find('.gs-dd-range').setAttribute('aria-invalid',String(!!invalid));
        find('.gs-dd-range-error').textContent = invalid;
        find('.gs-dd-range-error').hidden = !invalid;
      }
      function draw() {
        if (cascade) drawColumns();
        else if (multi) drawMulti();
        else menu.innerHTML = sectors.map((name,i) => {
          const checked = chosen.includes(i);
          return `<button type="button" role="option" class="gs-dd-row" data-index="${i}" aria-selected="${checked}"><span>${name}</span>${checked?icon('tick'):''}</button>`;
        }).join('');
      }
      function position() {
        if (!opened || multi) return;
        const left = host.getBoundingClientRect().left - root.getBoundingClientRect().left;
        menu.style.left = Math.min(0,root.clientWidth - left - menu.offsetWidth)+'px';
      }
      function show(next, initial=false) {
        opened = next;
        trigger.setAttribute('aria-expanded',String(next));
        find('.gs-dd-arrow').innerHTML = icon(next?'down':'right');
        menu.hidden = !next;
        if (next) {
          for (const peer of widgets) {
            if (!initial && peer.host !== host && peer.trigger.getAttribute('aria-expanded')==='true') peer.show(false);
          }
          path = [...chosen];
          draw();
          position();
        } else {
          delete host.dataset.active;
        }
      }
      function activate() {
        host.dataset.active = '';
      }
      function choose(row) {
        const i = +row.dataset.index;
        if (cascade) {
          const depth = +row.parentElement.dataset.level;
          path = [...path.slice(0,depth),i];
          let node = {children:tree};
          for (const index of path) node = node.children[index];
          if (node.children) {
            drawColumns(depth+1);
            position();
            return;
          }
          chosen = [...path];
        } else if (multi) {
          const selected = !chosen.includes(i);
          chosen = selected ? [...chosen,i] : chosen.filter(index => index !== i);
          row.setAttribute('aria-checked',String(selected));
          row.querySelector('.gs-dd-box').outerHTML = box(selected);
          sync(true);
          return;
        } else chosen = [i];
        sync(true);
        show(false);
        trigger.focus({preventScroll:true});
      }
      function remove(button) {
        const i = Number(button.dataset.remove);
        if (button.hasAttribute('data-overflow')) {
          chosen = chosen.slice(0,i);
          if (useRange && !invalid && range.some(Boolean)) {
            useRange = false;
            range = ['',''];
          }
        } else if (i<chosen.length) chosen.splice(i,1);
        else { useRange=false; range=['','']; }
        sync(true);
        if (opened) drawMulti();
        trigger.focus({preventScroll:true});
      }
      host.addEventListener('click', e => {
        const btn = e.target.closest('button');
        if (!btn || btn.disabled) return;
        activate();
        if (btn===trigger) show(!opened);
        else if (btn.matches('[data-remove]')) remove(btn);
        else if (btn.matches('[data-index]')) choose(btn);
        else if (btn.matches('[data-range]')) {
          useRange = !useRange;
          validate();
          sync(true);
          if (useRange && !range.some(Boolean)) find('input').focus();
        } else if (btn.matches('.gs-dd-clear')) {
          chosen = []; range = ['','']; useRange = false; invalid = '';
          drawMulti(); sync(true);
          find('.gs-dd-clear').focus({preventScroll:true});
        }
      });
      menu.addEventListener('pointerdown', activate);
      if (multi) menu.addEventListener('focusin', activate);
      menu.addEventListener('input', e => {
        if (!multi || !e.target.matches('input')) return;
        activate();
        range = Array.from(menu.querySelectorAll('input'), el=>el.value);
        useRange = range.some(Boolean) || e.target.validity.badInput;
        validate(); sync(true);
      });
      host.addEventListener('keydown', e => {
        if (e.key==='Escape' && opened) {
          e.preventDefault(); show(false); trigger.focus({preventScroll:true}); return;
        }
        if (e.target.matches('input')) {
          if (e.key==='Enter' && !invalid) {show(false);trigger.focus({preventScroll:true});}
          return;
        }
        if (!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
        activate();
        const row = e.target.closest('.gs-dd-row');
        if (e.target===trigger && ['ArrowDown','ArrowUp'].includes(e.key)) {
          e.preventDefault();
          if (!opened) show(true);
          const first = menu.querySelector('.gs-dd-column') || menu;
          (first.querySelector('[aria-selected="true"], [aria-checked="true"]') || first.querySelector('button:enabled'))?.focus();
        } else if (row) {
          e.preventDefault();
          const col = row.parentElement;
          if (e.key==='ArrowRight' && cascade) return choose(row);
          if (e.key==='ArrowLeft' && cascade) {
            const previous = col.previousElementSibling?.previousElementSibling;
            (previous?.querySelector('[aria-selected="true"]')||trigger).focus();
            return;
          }
          const rows = [...col.querySelectorAll('.gs-dd-row:enabled')];
          const i = rows.indexOf(row);
          const target = {Home:0,End:rows.length-1,ArrowUp:(i+rows.length-1)%rows.length,ArrowDown:(i+1)%rows.length}[e.key];
          rows[target]?.focus();
        }
      });
      widgets.push({host,show,position,trigger});
      sync(); show(true, true);
      if (multi) {
        // A tab may be hidden at mount time. Remeasure once visible and when
        // the content area or browser font metrics change.
        new ResizeObserver(() => fitChips()).observe(text);
        document.fonts?.ready.then(() => fitChips());
      }
    }
    // 首次展示时并排打开，便于对照两种区间。
    const dismiss = event => {
      for (const widget of widgets) {
        if (widget.host.contains(event.target) || event.target.closest('.actions')) continue;
        if (!widget.host.hasAttribute('data-active')) continue;
        if (multi && root.contains(event.target)) continue;
        widget.show(false);
      }
    };
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('focusin',dismiss);
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape') widgets.filter(w=>w.host.hasAttribute('data-active')).forEach(w=>w.show(false));
    });
    new ResizeObserver(()=>widgets.forEach(w=>w.position())).observe(root);
  }

  const specs = {
    single: ['单选下拉','200 × 32 px','200 × 178 px',[
      ['普通 / 移入','文字 #333333，移入底色 #F9F9F9'],
      ['选中','文字 #333333 Medium，右侧使用 14 × 14 px 橙色对勾（2 倍 PNG）']
    ], '选择一项后收起菜单并回填，重新展开时显示已选项。'],
    cascade: ['单选级联','200 × 32 px','591 × 176 px',[
      ['分支箭头','当前展开路径为 #333333，其他分支为 #999999，禁用分支保留浅灰色。'],
      ['四列宽度','160 / 144 / 147 / 135 px，分隔线 1 px，#EAEAEA'],
      ['选项背景','面板左右内边距为 0，行内左右各留 12 px。移入和选中时使用直角浅灰底 #F9F9F9，铺满整列。'],
      ['选中路径','文字 #333333 Medium，末级右侧使用 14 × 14 px 橙色对勾（2 倍 PNG）。'],
      ['未选 / 禁用','文字 #666666 / #D5D5D5']
    ], '点击父级查看子项，选中末级后回填名称。移入选框可查看完整路径，重新展开时恢复已选路径。'],
    multi: ['多选下拉','272 × 32 px','272 × 246 px',[
      ['复选框','14 × 14 px，圆角 4 px，默认描边 #C4C4C4'],
      ['选中','底色 #FFF4EB，描边 #FFC394，对勾 #FE7202'],
      ['回填','按选择顺序显示能完整放下的名称和删除按钮，不截断文字。放不下的选项合并为 +N，移入可查看名称。点击 × 移除对应项或折叠项。'],
      ['底部清空','图标 14 × 14 px，间距 4 px，文字 12 px Medium。默认 #666666，移入时图标与文字同步变为 #FF8B35。'],
      ['已选项关闭','12 × 12 px，默认 #C8C8C8，鼠标移入图标时为 #B4B4B4，移出恢复。'],
      ['规模区间','高度 30 px，数字使用 Roboto 14 px，单位为亿。允许非负小数，可只填最低或最高值。'],
      ['排名区间','输入大于或等于 1 的整数，单位为名。可只填一端。选择预设排名或输入自定义名次后立即回填。'],
      ['校验警告','输入不合法或起始值高于结束值时，输入框描边和 12 px 提示文字均为 #F26173。纠正后恢复。']
    ], '勾选后立即回填，菜单保持展开。点击「清空」只清除当前下拉框的勾选和区间，不影响另一个下拉框。']
  };

  async function exportCode(kind) {
    const style = await fetch(document.querySelector('link[href^="dropdowns.css"]').href);
    if (!style.ok) throw Error('下拉样式读取失败');
    const inline = {};
    await Promise.all(Object.entries(icons).map(async ([key,path])=>{
      const icon = await fetch(path);
      if (!icon.ok) throw Error('下拉图标读取失败');
      const mime = path.endsWith('.png') ? 'image/png' : 'image/svg+xml';
      const bytes = new Uint8Array(await icon.arrayBuffer());
      inline[key] = 'data:' + mime + ';base64,' + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
    }));
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${specs[kind][0]}</title>
<style>
body { margin:32px; background:#fff }
${await style.text()}
</style>
</head>
<body>
<div class="gs-dd-demo"></div>
<script>
(${mount.toString()})(document.querySelector('.gs-dd-demo'), '${kind}', ${JSON.stringify(inline)}, ${JSON.stringify(kind==='multi'?clearContent:'')});
<\/script>
</body>
</html>`;
  }

  function install(stack) {
    for (const [kind,[name,size,menu,details,note]] of Object.entries(specs)) {
      const rows = [
        ['选框',size+'，圆角 20 px，左右内边距 12 px，元素间距 8 px'],
        ['标题与占位','苹方 14 px Regular，行高 Auto，字间距 0。标题和占位文字 #999999，已填文字 #333333'],
        ['箭头','12 × 12 px，收起向右 #999999，展开向下 #333333'],
        ['菜单',menu+'，圆角 12 px，距选框 8 px，选项高 32 px'],
        ['边框与阴影','选框展开时和菜单均为 1 px #EBEBEB，阴影 0 0 12 px 黑色 8%'],
        ...details
      ];
      const spec = '<dl class="component-rule-list">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl><p class="component-rule-note">'+note+'</p>';
      const sample = document.createElement('div');
      sample.className = 'individual-component-sample';
      const demo = document.createElement('div');
      demo.className = 'gs-dd-demo';
      sample.append(demo);
      stack.append(sample);
      addIndividualActions(sample,name,spec,undefined,{
        exportCode:()=>exportCode(kind),
        exportSvg:()=>svgFor(demo.querySelector('.gs-dd-strip'))
      });
      mount(demo,kind,icons,clearContent);
    }
  }
  return {install,clearContent};
})();

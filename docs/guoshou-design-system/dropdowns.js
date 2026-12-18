/* 国寿基金研究 · 级联 / 单选 / 多选 */
const GuoshouDropdowns = (() => {
  const icons = Object.fromEntries(['right','down','branch','disabled','tick','check','dash','clear']
    .map(name => [name, 'assets/dropdown/' + name + (name==='tick'?'.png':'.svg')]));

  function mount(root, kind, icons) {
    const tree = [
    {label:'A股指数',children:[
      {label:'规模指数',children:[{label:'上证规模指数',children:['上证综指','上证180','上证50','上证380','科创50']},{label:'深证规模指数',children:['深证成指','深证100']},{label:'中证规模指数',children:['沪深300','中证500','中证1000']}]},
      {label:'行业指数',children:['申万行业指数','中证行业指数']},{label:'风格指数',disabled:true,children:['成长指数','价值指数']}]},
    {label:'债券指数',children:['中债综合指数','中证全债指数']},{label:'基金指数',children:['股票基金指数','混合基金指数']},{label:'商品指数',children:['商品综合指数']},{label:'港股指数',children:['恒生指数','恒生科技指数']}
  ];
    const sectors = ['申万行业分类','中证行业分类','中信行业分类','证监会行业分类','板块分布'];
    const types = ['货币型','股票型','债券型','混合型','指数型'];
    const cascade = kind === 'cascade', multi = kind === 'multi';
    const title = multi ? '类型' : '基准';
    const icon = name => {
      const size = name === 'tick' ? ' width="14" height="14"' : '';
      return '<img src="' + icons[name] + '"' + size + ' alt="" draggable="false">';
    };
    const box = checked => '<span class="gs-dd-box">' + (checked ? icon('check') : '') + '</span>';
    const instance = (mode) => `<div class="gs-dd-instance gs-dd-${mode}" data-mode="${mode}">
      <div class="gs-dd-field"><span class="gs-dd-label">${title}</span><span class="gs-dd-contents"></span>
        <button type="button" class="gs-dd-toggle" aria-expanded="false"></button>
        <span class="gs-dd-arrow">${icon('right')}</span>
      </div>
      <div class="gs-dd-menu gs-dd-${kind}" role="${kind==='single'?'listbox':'group'}" aria-label="${title}选项" hidden></div>
    </div>`;
    root.dataset.kind = kind;
    root.innerHTML = `<div class="gs-dd-strip"><div class="gs-dd-left">${instance('empty')}${kind==='single'?'':instance('filled')}</div>${instance('right')}</div>`;
    const widgets = [];
    const levels = (path) => {
      let list = tree;
      return path.map(i => {
        const item = list[i];
        list = item.children;
        return item.label || item;
      });
    };
    for (const host of root.querySelectorAll('.gs-dd-instance')) {
      const find = s => host.querySelector(s);
      const trigger = find('.gs-dd-toggle'), text = find('.gs-dd-contents'), menu = find('.gs-dd-menu');
      const example = host.dataset.mode === 'right', filled = host.dataset.mode !== 'empty';
      let chosen = !filled ? [] : multi ? [0,1,2,3] : cascade ? [0,0,0,0] : [0];
      let path = [...chosen], opened = false, preview = example;
      let range = ['', ''], useRange = false, invalid = '';
      const labels = () => {
        if (cascade) return levels(chosen);
        if (!multi) return chosen.map(i => sectors[i]);
        const result = chosen.map(i => types[i]);
        if (useRange && !invalid && range.some(Boolean)) {
          result.push(range[0] && range[1] ? range.join('–')+'亿' : range[0] ? '≥'+range[0]+'亿' : '≤'+range[1]+'亿');
        }
        return result;
      };
      function sync(notify=false) {
        const values = labels();
        const full = values.join(cascade?' / ':'、') || '请选择';
        trigger.title = full;
        trigger.setAttribute('aria-label', title+' '+full);
        if (!values.length) text.innerHTML = '<span class="gs-dd-empty">请选择</span>';
        else if (!multi) text.innerHTML = '<span class="gs-dd-text">'+values.at(-1)+'</span>';
        else {
          const visible = values.slice(0,2);
          if (values.length>2) visible.push('+'+(values.length-2));
          text.innerHTML = visible.map((name,i) => {
            const hint = i===2 ? values.slice(2).join('、') : name;
            const short = name==='股票型'?'股票':name;
            return `<span class="gs-dd-chip"><span class="gs-dd-text">${short}</span><button type="button" data-remove="${i}" title="${hint}" aria-label="移除${hint}">×</button></span>`;
          }).join('');
        }
        host.dataset.value = JSON.stringify(values);
        if (notify) host.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value:values}}));
      }
      function drawColumns(focusLevel=-1) {
        let list = tree;
        const columns = [];
        for (let level=0;list;level++) {
          const rows = list.map((node,i) => {
            const selected = path[level]===i;
            const symbol = node.children ? icon(node.disabled?'disabled':'branch') : selected?icon('tick'):'';
            const hover = preview && !level && i===3;
            return `<button type="button" role="option" data-index="${i}" aria-selected="${selected}" class="gs-dd-row${hover?' gs-dd-preview':''}" ${node.disabled?'disabled':''}><span>${node.label||node}</span>${symbol}</button>`;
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
        const rows = types.map((name,i) => {
          const checked = chosen.includes(i);
          return `<button type="button" class="gs-dd-row${preview && i===2?' gs-dd-preview':''}" role="checkbox" aria-checked="${checked}" data-index="${i}">${box(checked)}<span>${name}</span></button>`;
        }).join('');
        const field = (placeholder,i) => `<label class="gs-dd-amount"><input type="number" min="0" step="any" inputmode="decimal" aria-label="${placeholder}规模（亿）" placeholder="${placeholder}" value="${range[i]}"><span>亿</span></label>`;
        menu.innerHTML = rows+`<div class="gs-dd-range">
          <button type="button" data-range role="checkbox" aria-checked="${useRange}" aria-label="按规模筛选">${box(useRange)}</button>
          ${field('最低',0)}${icon('dash')}${field('最高',1)}
          </div><div class="gs-dd-range-error" role="status" hidden></div>
          <div class="gs-dd-rule"></div><button type="button" class="gs-dd-clear"><span>${icon('clear')}</span><span>清空</span></button>`;
        validate();
      }
      function validate() {
        const fields = [...menu.querySelectorAll('input')];
        invalid = '';
        if (useRange) {
          if (fields.some(f => f.validity.badInput || f.validity.rangeUnderflow)) invalid = '请输入非负数';
          else if (range.every(Boolean) && Number(range[0])>Number(range[1])) invalid = '最低规模不能高于最高规模';
        }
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
          return `<button type="button" role="option" class="gs-dd-row${preview && i===2?' gs-dd-preview':''}" data-index="${i}" aria-selected="${checked}"><span>${name}</span>${checked?icon('tick'):''}</button>`;
        }).join('');
      }
      function position() {
        if (!opened) return;
        const left = host.getBoundingClientRect().left - root.getBoundingClientRect().left;
        menu.style.left = Math.min(0,root.clientWidth - left - menu.offsetWidth)+'px';
      }
      function show(next) {
        opened = next;
        trigger.setAttribute('aria-expanded',String(next));
        find('.gs-dd-arrow').innerHTML = icon(next?'down':'right');
        menu.hidden = !next;
        if (next) {
          for (const peer of widgets) {
            if (peer.host !== host && peer.trigger.getAttribute('aria-expanded')==='true') peer.show(false);
          }
          path = [...chosen];
          draw();
          position();
        } else {
          delete host.dataset.active;
          preview = false;
        }
      }
      function interact() {
        if (!preview) return;
        preview = false;
        menu.querySelector('.gs-dd-preview')?.classList.remove('gs-dd-preview');
      }
      function activate() {
        interact();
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
      function remove(i) {
        if (i===2) {
          chosen = chosen.slice(0,2);
          useRange = false;
          range = ['',''];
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
        else if (btn.matches('[data-remove]')) remove(+btn.dataset.remove);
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
      menu.addEventListener('pointerenter', interact);
      menu.addEventListener('pointerdown', activate);
      menu.addEventListener('input', e => {
        if (!multi || !e.target.matches('input')) return;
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
      sync(); if (example) show(true);
    }
    // 展开态样例在首次交互前保留，便于并排核对默认态。
    const dismiss = event => {
      for (const widget of widgets) {
        if (!widget.host.hasAttribute('data-active') || widget.host.contains(event.target)) continue;
        if (event.target.closest('.actions')) continue;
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
    cascade: ['级联下拉','200 × 32 px','591 × 176 px',[
      ['四列宽度','160 / 144 / 147 / 135 px，分隔线 1 px，#EAEAEA'],
      ['选项背景','面板左右内边距为 0，行内左右各留 12 px。移入和选中时使用直角浅灰底 #F9F9F9，铺满整列。'],
      ['选中路径','文字 #333333 Medium，末级右侧使用 14 × 14 px 橙色对勾（2 倍 PNG）。'],
      ['未选 / 禁用','文字 #666666 / #D5D5D5']
    ], '点击父级查看子项，选中末级后回填名称。移入选框可查看完整路径，重新展开时恢复已选路径。'],
    single: ['单选下拉','200 × 32 px','200 × 178 px',[
      ['普通 / 移入','文字 #333333，移入底色 #F9F9F9'],
      ['选中','文字 #333333 Medium，右侧使用 14 × 14 px 橙色对勾（2 倍 PNG）']
    ], '选择一项后收起菜单并回填，重新展开时显示已选项。'],
    multi: ['多选下拉','240 × 32 px','240 × 246 px',[
      ['复选框','14 × 14 px，圆角 4 px，默认描边 #C4C4C4'],
      ['选中','底色 #FFF4EB，描边 #FFC394，对勾 #FE7202'],
      ['回填','最多显示两项，其余合并为 +N。点击 × 移除相应选项。'],
      ['规模区间','输入框高 30 px，数字使用 Roboto 14 px，单位为亿，可单独设置最低或最高值。']
    ], '勾选后立即回填，菜单保持展开。点击「清空」同时清除类型和规模区间。']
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
(${mount.toString()})(document.querySelector('.gs-dd-demo'), '${kind}', ${JSON.stringify(inline)});
<\/script>
</body>
</html>`;
  }

  function install(stack) {
    for (const [kind,[name,size,menu,details,note]] of Object.entries(specs)) {
      const rows = [
        ['选框',size+'，圆角 20 px，左右内边距 12 px，元素间距 8 px'],
        ['标题与占位','苹方 14 px Regular，行高 Auto，字间距 0。标题和占位文字 #999999，已填文字 #333333'],
        ['箭头','12 × 12 px，收起向右，展开向下'],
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
      mount(demo,kind,icons);
    }
  }
  return {install};
})();

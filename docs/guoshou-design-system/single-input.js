/* 输入 搜索 · 31:6509 */
(function installFundSearch() {
  const catalog = document.querySelector('#visual-panel-components #content');
  if (!catalog) return;
  const icons = {empty:'assets/search/empty.svg', filled:'assets/search/filled.svg', active:'assets/search/active.svg'};
  function mountSearch(root, icons) {
    // 前三行与画板占位内容保持一致，额外提供按名称、代码检索的演示数据。
    const funds = [
      ['中证5'+'0'.repeat(10), '012345'],
      ['中证5'+'0'.repeat(8), '012345'],
      ['中证5'+'0'.repeat(18), '012345'], // 保证较窄的系统数字字体也可展示省略态
      ['沪深300指数增强A', '012346'],
      ['沪深300指数增强C', '012347'],
      ['上证50指数基金A', '012348'],
      ['上证50指数基金C', '012349'],
      ['科创板50指数基金', '012350'],
      ['中证红利指数基金', '012351']
    ];
    function field(state, initial) {
      const id = 'gs-search-'+state;
      return `<div class="gs-search-instance gs-search-${state}">
        <div class="gs-search-field">
          <input type="text" role="combobox" aria-label="基金名称或代码" aria-expanded="false"
            aria-controls="${id}-results" aria-autocomplete="list" autocomplete="off"
            spellcheck="false" placeholder="输入基金名称/代码" value="${initial}">
          <button type="button" aria-label="搜索基金"><img width="20" height="20" alt="" src="${initial?icons.filled:icons.empty}"></button>
        </div>
        <div id="${id}-results" class="gs-search-results" role="listbox" aria-label="基金搜索结果" hidden></div>
      </div>`;
    }
    root.innerHTML = '<div class="gs-search-defaults">'+field('blank','')+field('filled','中证500')+'</div>'+field('example','中5');
    // 优先连续匹配，未命中时按输入顺序查找，例如「中5」可匹配「中证500」。
    function match(label, query) {
      const source = label.toLowerCase();
      const start = source.indexOf(query);
      if (start>=0) return Array.from(query,(_,i)=>i+start);
      const hits = [];
      let next = 0;
      for (const c of query) {
        const position = source.indexOf(c,next);
        if (position<0) return null;
        hits.push(position);
        next = position+1;
      }
      return hits;
    }
    function highlighted(label, positions) {
      const text = document.createDocumentFragment();
      for (let start=0;start<label.length;) {
        const hit = positions?.includes(start);
        let end = start+1;
        while (end<label.length && !!positions?.includes(end)===!!hit) end++;
        const piece = label.slice(start,end);
        if (hit) {
          const strong = document.createElement('strong');
          strong.textContent = piece;
          text.append(strong);
        } else text.append(piece);
        start = end;
      }
      return text;
    }
    const controls = [];
    for (const host of root.querySelectorAll('.gs-search-instance')) {
      const input = host.querySelector('input');
      const field = host.querySelector('.gs-search-field');
      const toggle = host.querySelector('button');
      const image = toggle.querySelector('img');
      const menu = host.querySelector('.gs-search-results');
      let current = -1, matches = [], composing = false, touched = false;
      function paint() {
        const open = !menu.hidden;
        host.classList.toggle('is-open',open);
        input.setAttribute('aria-expanded',String(open));
        image.src = open ? icons.active : (input.value ? icons.filled : icons.empty);
      }
      function close() {
        menu.hidden = true;
        input.removeAttribute('aria-activedescendant');
        current = -1;
        paint();
      }
      function highlight(index,scroll=false) {
        current = index;
        input.removeAttribute('aria-activedescendant');
        menu.querySelectorAll('.gs-search-row').forEach((row,i)=>{
          row.classList.toggle('is-current',i===index);
          row.setAttribute('aria-selected',String(i===index));
          if (index!==i) return;
          input.setAttribute('aria-activedescendant',row.id);
          if (!scroll) return;
          const top = row.offsetTop, bottom = top+row.offsetHeight;
          if (top<menu.scrollTop) menu.scrollTop=top;
          if (bottom>menu.scrollTop+menu.clientHeight) menu.scrollTop=bottom-menu.clientHeight;
        });
      }
      function draw(showAll=false, preview=false) {
        const query = input.value.trim().toLowerCase().replace(/\s+/g,'');
        if (!query && !showAll) { close(); return; }
        if (!preview) touched = true;
        for (const other of controls) if (other.host!==host) other.close();
        matches = [];
        menu.replaceChildren();
        for (const [name,code] of funds) {
          const byName = match(name,query);
          const byCode = byName ? null : match(code,query);
          if (!byName && !byCode) continue;
          const row = document.createElement('div');
          const index = matches.length;
          matches.push({name,code});
          row.className = 'gs-search-row';
          row.setAttribute('role','option');
          row.setAttribute('aria-label',name+' '+code);
          row.id = menu.id+'-'+index;
          row.title = name+'  '+code;
          row.dataset.index = index;
          const label = document.createElement('span');
          label.className = 'gs-search-name';
          label.append(highlighted(name,byName));
          const number = document.createElement('span');
          number.className = 'gs-search-code';
          number.append(highlighted(code,byCode));
          row.append(label,number);
          menu.append(row);
        }
        if (!matches.length) menu.innerHTML = '<div class="gs-search-empty" role="status">暂无匹配结果</div>';
        menu.hidden = false;
        menu.scrollTop = 0;
        paint();
        highlight(preview?1:-1);
      }
      function select(index) {
        const item = matches[index];
        if (!item) return;
        touched = true;
        input.value = item.name;
        input.title = item.name+'  '+item.code;
        input.focus({preventScroll:true});
        input.setSelectionRange(0,0);
        close();
        host.dispatchEvent(new CustomEvent('fund-select',{bubbles:true,detail:{...item}}));
      }
      function search() {
        input.removeAttribute('title');
        if (!composing) draw();
      }
      field.addEventListener('click',e=>{
        if (e.target.closest('button')) return;
        input.focus();
        if (menu.hidden && input.value.trim()) draw();
        else if (!menu.hidden) touched = true;
      });
      input.addEventListener('input',search);
      input.addEventListener('compositionstart',()=>{composing=true});
      input.addEventListener('compositionend',()=>{composing=false;search()});
      toggle.addEventListener('click',()=>{
        input.focus({preventScroll:true});
        if (menu.hidden) draw(true); else close();
      });
      menu.addEventListener('mousedown',e=>e.preventDefault());
      menu.addEventListener('pointermove',e=>{
        const row=e.target.closest('.gs-search-row');
        if (row && current!==+row.dataset.index) highlight(+row.dataset.index);
      });
      menu.addEventListener('pointerleave',()=>highlight(-1));
      menu.addEventListener('click',e=>{
        const row=e.target.closest('.gs-search-row');
        if (row) select(+row.dataset.index);
      });
      input.addEventListener('keydown',e=>{
        if (e.isComposing || composing) return;
        touched = true;
        if (e.key==='Escape') {close(); return;}
        if (e.key==='Tab') {close(); return;}
        if (e.key==='Enter') {
          e.preventDefault();
          if (menu.hidden) draw(true); else if (matches.length) select(Math.max(0,current));
          return;
        }
        if (e.key!=='ArrowDown' && e.key!=='ArrowUp') return;
        e.preventDefault();
        if (menu.hidden) draw(true);
        if (!matches.length) return;
        const count = matches.length;
        const next = e.key==='ArrowDown' ? (current+1)%count : current<=0 ? count-1 : current-1;
        highlight(next,true);
      });
      controls.push({host,close,active:()=>touched && !menu.hidden});
      if (host.classList.contains('gs-search-example')) draw(false,true);
    }
    function dismiss(event) {
      if (event.target.closest('.actions')) return;
      for (const item of controls) {
        if (item.host.contains(event.target)) continue;
        if (root.contains(event.target) || item.active()) item.close();
      }
    }
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('focusin',dismiss);
  }

  const article = document.createElement('article');
  article.className = 'component-spec';
  article.dataset.catalogId = 'single-input';
  article.innerHTML = '<div class="original-spec-heading"><h3>输入框</h3></div>';
  const sample = document.createElement('div');
  sample.className = 'individual-component-sample';
  const demo = document.createElement('div');
  demo.className = 'gs-search-demo';
  sample.append(demo);
  article.append(sample);
  const calendar = catalog.querySelector('[data-catalog-id="single-date"]');
  if (calendar) calendar.after(article);
  else catalog.append(article);
  const rules = [
    ['搜索框','240 × 32 px，圆角 99 px，左右内边距 12 px，纯白底，阴影 0 0 12 px 黑色 8%'],
    ['输入文字','苹方 14 px Regular，行高 Auto，字间距 0。常规文字 #333333，占位文字 #999999'],
    ['搜索图标','20 × 20 px，靠右对齐，与文字间隔 4 px。展开时图标加深，选框增加 1 px #EBEBEB 内描边。'],
    ['结果面板','宽 240 px，显示三条结果时总高 146 px，距选框 8 px。圆角 12 px，描边 1 px #EBEBEB，阴影 0 4 px 12 px 黑色 8%。'],
    ['选项','每项高 40 px，左右内边距 12 px，移入底色 #F7F8FA。'],
    ['名称和代码','名称可用宽度 152 px，超长省略。间隔 8 px，代码区宽 54 px，#666666，右对齐。匹配字符使用 Medium 字重。']
  ];
  const spec = '<dl class="component-rule-list">'+rules.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl><p class="component-rule-note">支持名称、代码和非连续字符搜索。用 ↑ ↓ 切换结果，按回车回填，按 Esc 收起。示例使用模拟数据。</p>';
  async function exportCode() {
    const response = await fetch(document.querySelector('link[href^="single-input.css"]').href);
    if (!response.ok) throw Error('搜索样式读取失败');
    const data = {};
    await Promise.all(Object.entries(icons).map(async ([key,url])=>{
      const file = await fetch(url);
      if (!file.ok) throw Error('搜索图标读取失败');
      data[key] = 'data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(await file.text())));
    }));
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>基金搜索</title>
<style>
body { margin:32px; background:#fff }
${await response.text()}
</style>
</head>
<body>
<div class="gs-search-demo"></div>
<script>
(${mountSearch.toString()})(document.querySelector('.gs-search-demo'),${JSON.stringify(data)});
<\/script>
</body>
</html>`;
  }
  addIndividualActions(sample,'搜索',spec,undefined,{exportCode,exportSvg:()=>svgFor(demo)});
  mountSearch(demo,icons);
  styleComponentActions();
})();

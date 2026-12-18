(function installMultiCascade() {
  'use strict';
  const INLINE_CSS = document.getElementById('multi-choice-style').textContent;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function multiCascadeData() {
    return [
      {label:'股票型',children:['普通股票型','行业股票型-科技','行业股票型-消费','行业股票型-医药卫生','行业股票型-制造','行业股票型-其他','被动指数股票型','增强指数股票型']},
      {label:'混合型',children:['偏股混合型','平衡混合型','偏债混合型','灵活配置型']},
      {label:'债券型',children:['纯债型','一级债基','二级债基','可转债型','指数债券型']},
      {label:'货币型',children:['普通货币型']},
      {label:'FOF',children:['股票型FOF','混合型FOF','债券型FOF','养老目标FOF']}
    ];
  }

  function multiCascadeIcon(name, color) {
    if(name==='remove')return '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="9.53516" y="1.50195" width="1" height="11.3608" rx="0.5" transform="rotate(45 9.53516 1.50195)" fill="'+color+'"/><rect x="10.499" y="9.53516" width="1" height="11.3608" rx="0.5" transform="rotate(135 10.499 9.53516)" fill="'+color+'"/></svg>';
    const paths = {
      right:'M4.25 9.75L7.75 6.25L4.25 2.75',
      down:'M2.5 4.5L6 8L9.5 4.5',
      branch:'M4.5 2.5L8 6L4.5 9.5'
    };
    return '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="'+paths[name]+'" stroke="'+color+'" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function multiCascadeRuntime(scope = document) {
    const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const data = multiCascadeData();
    const allIds = data.flatMap((group,g) => group.children.map((_,i) => g + '-' + i));
    scope.querySelectorAll('.zcm-cascader').forEach(widget => {
      if (widget.dataset.zcmMounted) return;
      widget.dataset.zcmMounted = 'true';
      let supplied = {};
      try { supplied = JSON.parse(widget.dataset.zcmState || '{}'); } catch (_) {}
      const selected = new Set((supplied.selected || []).filter(id => allIds.includes(id)));
      let active = Math.max(0,Math.min(data.length - 1,Number(supplied.active) || 0));
      let open = supplied.open === true;
      // Keep the open catalog example visible until its first interaction.
      let preview = open && scope !== document;
      let rendering = false;
      function ordered() { return allIds.filter(id => selected.has(id)); }
      function path(id) { const [g,i]=id.split('-').map(Number); return data[g].terminal ? data[g].label : data[g].label + ' / ' + data[g].children[i]; }
      function check(name,key,checked,mixed) {
        return '<input class="audit-checkbox" type="checkbox" aria-label="' + esc(name) + '" data-zcm-check="' + key + '"' + (checked?' checked':'') + (mixed?' data-zcm-mixed="true"':'') + '>';
      }
      function render(focus, scroll = widget.querySelector('.zcm-leaves')?.scrollTop || 0) {
        rendering = true;
        try {
          const ids=ordered();
          widget.dataset.zcmOpen=String(open);
          widget.dataset.zcmState=JSON.stringify({selected:ids,active,open});
          const first = ids[0];
          let option = '';
          if (first) {
            const label = esc(path(first));
            option = '<span class="zcm-value"><span class="zcm-value-label" title="'+label+'">'+label+'</span><button type="button" class="zcm-remove" aria-label="移除'+label+'" data-zcm-remove="'+first+'">'+multiCascadeIcon('remove','currentColor')+'</button></span>';
          }
          const hidden = ids.slice(1);
          const count = hidden.length ? '<span class="zcm-count" title="'+esc(hidden.map(path).join('\n'))+'">+'+hidden.length+'</span>' : '';
          const values = option+count || '<span class="zcm-placeholder">请选择</span>';
          const allSelected = ids.length === allIds.length;
          const someSelected = ids.length > 0 && !allSelected;
          const groups='<label class="zcm-row zcm-all'+(allSelected?' is-selected':'')+'">'+check('全部','all',allSelected,someSelected)+'<span>全部</span></label>'+data.map((group,g)=>{
            const count=group.children.filter((_,i)=>selected.has(g+'-'+i)).length;
            const expanded = open && active === g;
            const arrow = multiCascadeIcon('branch', expanded ? '#333333' : '#999999');
            return '<div class="zcm-row'+(expanded&&!group.terminal?' is-browsing':'')+(count?' is-selected':'')+'">'+check('选择'+group.label,'g'+g,count===group.children.length,count>0&&count<group.children.length)+'<button type="button" class="zcm-branch" data-zcm-branch="'+g+'" aria-label="'+(group.terminal?'选择':'展开')+esc(group.label)+'"'+(!group.terminal?' aria-expanded="'+expanded+'"':'')+'><span class="zcm-branch-label">'+esc(group.label)+'</span>'+(!group.terminal?'<span class="zcm-arrow">'+arrow+'</span>':'')+'</button></div>';
          }).join('');
          const leaves=data[active].children.map((label,i)=>{const id=active+'-'+i;return '<label class="zcm-row'+(selected.has(id)?' is-selected':'')+'">'+check('选择'+label,'l'+id,selected.has(id),false)+'<span class="zcm-leaf-label">'+esc(label)+'</span></label>';}).join('');
          widget.innerHTML='<div class="zcm-trigger"><button type="button" class="zcm-toggle" aria-label="基金类型，多选级联" aria-haspopup="dialog" aria-expanded="'+open+'"></button><span class="zcm-field-label">基金类型</span><div class="zcm-values">'+values+'</div><span class="zcm-collapse">'+multiCascadeIcon(open?'down':'right',open?'#333333':'#999999')+'</span></div><div class="zcm-menu" role="dialog" aria-label="基金类型选项"'+(open?'':' hidden')+'><div class="zcm-groups" role="group" aria-label="一级分类">'+groups+'</div><div class="zcm-divider"></div><div class="zcm-leaves" role="group" aria-label="'+esc(data[active].label)+'子级">'+leaves+'</div></div>';
          widget.querySelectorAll('[data-zcm-mixed]').forEach(input=>{input.indeterminate=true;});
          widget.querySelector('.zcm-leaves').scrollTop=scroll;
          if(focus)widget.querySelector(focus)?.focus({preventScroll:true});
        } finally {rendering=false;}
      }
      function emit() {
        const ids=ordered();
        widget.dispatchEvent(new CustomEvent('cascaderchange',{bubbles:true,detail:{values:ids,paths:ids.map(path),selected:ids.map(id=>{const[g,i]=id.split('-').map(Number);return {value:id,group:data[g].label,label:data[g].children[i]};})}}));
      }
      function toggleGroup(g) {
        const ids=data[g].children.map((_,i)=>g+'-'+i), next=!ids.every(id=>selected.has(id));
        ids.forEach(id=>next?selected.add(id):selected.delete(id));
      }
      function browse(groupIndex, focus) {
        active = groupIndex;
        render(focus, 0);
      }
      function close(focus) {if(open){open=false;render(focus?'.zcm-toggle':undefined);}}
      widget.addEventListener('change',event=>{
        const input=event.target.closest('[data-zcm-check]');if(!input)return;
        const key=input.dataset.zcmCheck;
        if(key==='all'){const next=input.checked;allIds.forEach(id=>next?selected.add(id):selected.delete(id));}
        else if(key[0]==='g')toggleGroup(Number(key.slice(1)));
        else {const id=key.slice(1);input.checked?selected.add(id):selected.delete(id);}
        render('[data-zcm-check="'+key+'"]');emit();
      });
      widget.addEventListener('click',event=>{
        const remove = event.target.closest('[data-zcm-remove]');
        if (remove) {
          selected.delete(remove.dataset.zcmRemove);
          render(selected.size ? '.zcm-remove' : '.zcm-toggle');
          emit();
          return;
        }
        if(event.target.closest('.zcm-trigger')){open=!open;render('.zcm-toggle');return;}
        const branch=event.target.closest('[data-zcm-branch]');
        if(branch){const g=Number(branch.dataset.zcmBranch);if(data[g].terminal){toggleGroup(g);render('[data-zcm-branch="'+g+'"]');emit();}else browse(g,'[data-zcm-branch="'+g+'"]');}
      });
      widget.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&open){event.preventDefault();event.stopPropagation();close(true);return;}
        if(event.target.closest('.zcm-toggle')&&event.key==='ArrowDown'){event.preventDefault();event.stopPropagation();open=true;render('[data-zcm-check="all"]');return;}
        const group=event.target.closest('.zcm-groups'), leaves=event.target.closest('.zcm-leaves');
        if(!group&&!leaves)return;
        if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
          event.preventDefault();event.stopPropagation();
          const list=Array.from((group||leaves).querySelectorAll(event.target.matches('input')?'input':'.zcm-branch'));
          const idx=list.indexOf(event.target), next=event.key==='Home'?0:event.key==='End'?list.length-1:Math.max(0,Math.min(list.length-1,idx+(event.key==='ArrowDown'?1:-1)));
          list[next]?.focus();
        }else if(group&&event.key==='ArrowRight'){
          event.preventDefault();
          event.stopPropagation();
          const branch = event.target.closest('.zcm-row')?.querySelector('[data-zcm-branch]');
          if (branch) browse(Number(branch.dataset.zcmBranch), '.zcm-leaves input');
          else widget.querySelector('.zcm-leaves input')?.focus();
        }else if(leaves&&event.key==='ArrowLeft'){event.preventDefault();event.stopPropagation();widget.querySelector('[data-zcm-branch="'+active+'"]')?.focus();}
      });
      const boundary=widget.closest('.zcm-component')||widget;
      const activate = () => { preview=false; };
      for (const name of ['pointerdown','focusin','keydown','click','change']) widget.addEventListener(name,activate,true);
      boundary.addEventListener('focusout',event=>{if(!preview&&!rendering&&event.relatedTarget&&!boundary.contains(event.relatedTarget))close(false);});
      document.addEventListener('pointerdown',event=>{if(!preview&&!boundary.contains(event.target))close(false);});
      render();
    });
  }

  function markup(state) {return '<div class="zcm-cascader" data-zcm-state="'+escape(JSON.stringify(state||{}))+'"></div>';}
  function state(widget) {return JSON.parse(widget.dataset.zcmState);}

  async function currentSvg(widget) {
    await document.fonts.ready;
    const open=state(widget).open;
    const icons={};
    if (open) {
      await Promise.all(['unchecked','checked','indeterminate'].map(async name=>{
        icons[name]=(await checkboxSvg(name)).replace(/<\/?svg[^>]*>/g,'');
      }));
    }
    const icon=(source,x,y)=>'<g fill="none" transform="translate('+x+' '+y+')">'+source+'</g>';
    const text=(x,y,label,color,weight=400)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="14" font-weight="'+weight+'">'+escape(label)+'</text>';
    const trigger = widget.querySelector('.zcm-trigger').getBoundingClientRect();
    const x = node => Math.round((node.getBoundingClientRect().left-trigger.left)*100)/100;
    const triggerWidth = Math.ceil(trigger.width);
    const svgWidth = (open ? Math.max(371,triggerWidth) : triggerWidth) + 24;
    const svgHeight = open ? 272 : 56;
    const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'+svgWidth+'" height="'+svgHeight+'" viewBox="-12 -12 '+svgWidth+' '+svgHeight+'"><defs><filter id="zcm-shadow" x="-12" y="-12" width="'+svgWidth+'" height="'+svgHeight+'" filterUnits="userSpaceOnUse"><feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#000" flood-opacity=".08"/></filter><clipPath id="zcm-right"><rect x="162" y="49" width="208" height="192"/></clipPath></defs><rect width="'+triggerWidth+'" height="32" rx="16" fill="white" filter="url(#zcm-shadow)"/>'];
    if (open) parts.push('<rect x=".5" y=".5" width="'+(triggerWidth-1)+'" height="31" rx="15.5" fill="none" stroke="#EBEBEB"/>');
    widget.querySelectorAll('.zcm-field-label,.zcm-value-label,.zcm-count,.zcm-placeholder').forEach(node => {
      parts.push(text(x(node),21,node.textContent,node.matches('.zcm-field-label,.zcm-placeholder')?'#999999':'#333333'));
    });
    const remove=widget.querySelector('.zcm-remove');
    if(remove) parts.push(icon(multiCascadeIcon('remove','#C8C8C8'),x(remove),10));
    parts.push(icon(multiCascadeIcon(open?'down':'right',open?'#333333':'#999999'),x(widget.querySelector('.zcm-collapse')),10));
    if(open){
      parts.push('<rect x="0" y="40" width="371" height="208" rx="12" fill="white" filter="url(#zcm-shadow)"/><rect x=".5" y="40.5" width="370" height="207" rx="11.5" fill="none" stroke="#EBEBEB"/>');
      const drawColumn=(column,left,width)=>{
        column.querySelectorAll('.zcm-row').forEach((row,i)=>{
          const y=49+i*32-column.scrollTop;
          if(y>=241||y+32<=49)return;
          const input=row.querySelector('input');
          const status=input.indeterminate?'indeterminate':input.checked?'checked':'unchecked';
          const active=row.classList.contains('is-browsing');
          const highlighted=active||row.classList.contains('is-selected');
          if(highlighted)parts.push('<rect x="'+left+'" y="'+y+'" width="'+width+'" height="32" fill="#F9F9F9"/>');
          parts.push(icon(icons[status],left+12,y+9),text(left+34,y+21,row.textContent,highlighted?'#333333':'#666666',highlighted?500:400));
          if(row.querySelector('.zcm-arrow'))parts.push(icon(multiCascadeIcon('branch',active?'#333333':'#999999'),left+width-24,y+10));
        });
      };
      drawColumn(widget.querySelector('.zcm-groups'),1,160);
      parts.push('<rect x="161" y="49" width="1" height="192" fill="#EAEAEA"/><g clip-path="url(#zcm-right)">');
      drawColumn(widget.querySelector('.zcm-leaves'),162,208);
      parts.push('</g>');
    }
    parts.push('</svg>');return parts.join('');
  }

  async function exportCode(widget){
    const content=markup(state(widget));
    const css=INLINE_CSS+'\n'+await checkboxCodeStyles();
    const runtime=[multiCascadeData.toString(),multiCascadeIcon.toString(),'('+multiCascadeRuntime.toString()+')();'].join('\n');
    return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>多选级联</title><style>'+css+'\nbody{margin:32px;background:#fff}</style></head><body>'+content+'<script>'+runtime+'<\/script></body></html>';
  }

  const host=document.querySelector('#visual-panel-components .select-control-demo');
  if(!host||document.getElementById('component-multi-cascade'))return;
  const rows=[
    ['选框','空状态 200 × 32 px，已选时按完整路径和计数扩宽。圆角 20 px，左右内边距 12 px，元素间距 8 px。'],
    ['标题与占位','基金类型、请选择使用 #999999。文字为苹方 14 px Regular，行高 Auto，字间距 0。'],
    ['回填','显示首项完整路径，文字 #333333 Regular。灰色删除图标宽 12 px，移除后下一项补位。其他路径合并为 +N，移入可查看。'],
    ['已选项关闭','12 × 12 px，默认 #C8C8C8，鼠标移入图标时为 #B4B4B4，移出恢复。'],
    ['箭头','触发器收起朝右 #999999，展开朝下 #333333。一级分类当前展开项右箭头为 #333333，其余为 #999999。箭头均为 12 × 12 px。'],
    ['菜单','371 × 208 px，圆角 12 px，距选框 8 px。上下内边距分别为 8 px 和 6 px，左右为 0。一级宽 160 px，分隔线 1 px #EAEAEA，二级宽 208 px，超过 6 行可滚动。'],
    ['边框与阴影','选框移入、聚焦或展开时与菜单均使用 1 px #EBEBEB 描边，阴影 0 0 12 px rgba(0,0,0,.08)。'],
    ['选项','每行高 32 px，左右内边距 12 px，复选框与文字间距 8 px。普通文字 #666666 Regular，当前展开及已选路径 #333333 Medium。移入、展开和已选行铺满直角浅灰底 #F9F9F9。'],
    ['复选框','14 × 14 px，圆角 4 px。未选白底、描边 #C4C4C4。选中和半选用 #FFF4EB 底、#FFC394 描边，勾和横线用 #FE7202。'],
    ['选择','点击父项文字或箭头浏览子级。勾选父项可选择或取消整组，部分子项选中时父项半选。勾选「全部」选择所有分类，点击半选框可补齐全选。'],
    ['键盘','Tab 移动焦点，空格勾选，← / → 切换栏，↑ / ↓ 和 Home / End 浏览。Esc、点击外部或焦点移出时收起。'],
    ['接入','监听 cascaderchange 读取 values、paths 和 selected。']
  ];
  const spec='<dl class="component-rule-list">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
  const sample=document.createElement('div');
  sample.className='individual-component-sample zcm-component-preview';
  sample.innerHTML=markup({open:true,active:0});
  const cascade=host.querySelector('.gs-dd-demo[data-kind="cascade"]')?.closest('.individual-component');
  if(cascade?.parentElement===host)cascade.after(sample);
  else host.append(sample);
  const widget=sample.querySelector('.zcm-cascader');
  addIndividualActions(sample,'多选级联',spec,undefined,{
    exportCode:()=>exportCode(widget),
    exportSvg:()=>currentSvg(widget)
  });
  const unit=sample.closest('.individual-component');
  unit.id='component-multi-cascade';
  unit.classList.add('zcm-component');
  multiCascadeRuntime(unit);
  styleComponentActions();
})();

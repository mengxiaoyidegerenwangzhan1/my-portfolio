(function improveDesignLibrary() {
  const componentPanel = document.getElementById('visual-panel-components');
  const componentTab = document.getElementById('visual-tab-components');
  const components = Array.from(componentPanel.querySelectorAll('.component-spec'));
  const directory = document.createElement('nav');
  directory.className = 'component-directory';
  directory.setAttribute('aria-label', '组件目录');
  directory.innerHTML = `
    <div class="component-directory-search">
      <input id="component-search" type="search" placeholder="搜索组件或变体" aria-label="搜索组件或变体" aria-controls="component-search-results" autocomplete="off">
    </div>
    <div class="directory-links"></div>
    <div id="component-search-results" class="component-search-results" hidden>
      <p class="component-search-status" role="status"></p>
      <ul></ul>
    </div>`;
  const directoryLinks = directory.querySelector('.directory-links');
  const searchInput = directory.querySelector('#component-search');
  const searchResults = directory.querySelector('.component-search-results');
  const searchStatus = searchResults.querySelector('.component-search-status');
  const searchList = searchResults.querySelector('ul');
  const componentIds = ['business-tags', 'tabs', 'select', 'table', 'buttons', 'time-range', 'back-top'];
  const entries = new Map();
  const usedIds = new Set(Array.from(document.querySelectorAll('[id]'), element => element.id));
  const cleanSearchText = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const categoryAliases = {
    'component-title-help': '说明移入 标题说明 问号 悬浮说明 tooltip',
    'component-business-tags': '标签 badge tag',
    'component-tabs': '页签 标签页 tabs 一级 二级 特殊 模块标题 胶囊',
    'component-single-input': '搜索框 搜索 输入 基金名称 代码 单行输入框 搜索联想 模糊搜索 combobox search input',
    'component-select': '选择框 选择器 下拉菜单 dropdown select',
    'component-table': '表格 table',
    'component-single-date': '日期选择器 单日期选择器 区间日期选择器 日期区间 日历 calendar date picker date range',
    'component-quick-pill': '快捷时间选择器 快捷选择胶囊 共同时段 时段快捷选择与日期区间 快捷时段 近1年 近3年 更多 自定义区间 自定义日期 日期范围 年度 日历 calendar date range quick select',
    'component-loading': '加载中 转圈 小号 等待 loading t-loading spinner',
    'component-modal': '对话框 表单弹窗 弹窗增改 新建定时任务 触发时间 modal dialog',
    'component-pagination': '分页器 pagination'
  };
  const variantAliases = {
    'component-title-help--说明单条移入': '持有收益概率 单条说明',
    'component-title-help--说明多条移入': '大类资产分布 多条说明',
    'component-business-tags--级联标签': '分级标签 层级标签 级联分类',
    'component-business-tags--单标签': '单级标签 一级主要 一级次要 二级主要 二级次要',
    'component-tabs--一级-tab': '下划线 Tab 主页签',
    'component-tabs--二级-tab-模块标题-tab': '模块内 Tab',
    'component-tabs--特殊-tab-胶囊-tab': '胶囊分段 Tab',
    'component-select--单选下拉': '普通下拉 内置标题 select',
    'component-select--单选级联': '级联下拉 级联选择器 联级下拉 内置标题 cascader',
    'component-select--多选下拉': '多选框 多选 复选框 multiselect',
    'component-multi-cascade': '多选级联选择器 级联多选 联级多选 多级下拉 cascader',
    'component-rank-multiselect': '分位数 多选排名',
    'component-modal--警告二次确认弹窗': '申购交易 撤销申购 撤销交易 危险操作 二次确认 警告弹窗',
    'component-modal--提示二次确认弹窗': '复制配置 复制版本 复制该版本配置 覆盖 提示弹窗 二次确认'
  };

  function anchorFor(group, title) {
    const slug = title.normalize('NFKC').toLowerCase().trim()
      .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    const base = group.id + '--' + slug;
    let id = base;
    for (let suffix = 2; usedIds.has(id); suffix++) id = base + '-' + suffix;
    usedIds.add(id);
    return id;
  }

  function makeLink(entry) {
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(entry.element.id);
    link.textContent = entry.title;
    return link;
  }

  function addCopyLink(entry) {
    const titleLine = document.createElement('div');
    titleLine.className = 'component-entry-title';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'component-copy-link';
    button.title = '复制链接';
    button.setAttribute('aria-label', '复制链接：' + entry.title);
    button.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 13 4-4m-4 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m0 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/></svg>';
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      url.hash = encodeURIComponent(entry.element.id);
      copy(url.href);
    });
    entry.heading.before(titleLine);
    titleLine.append(entry.heading, button);
  }

  components.forEach((component, index) => {
    component.id = 'component-' + (component.dataset.catalogId || componentIds[index]);
    const heading = component.querySelector('h3');
    const title = heading.textContent.trim();
    const group = {element: component, heading, title, group: component};
    entries.set(component.id, group);
    directoryLinks.append(makeLink(group));

    const examples = component.querySelectorAll('.individual-component');
    if (!examples.length) addCopyLink(group);
    examples.forEach(example => {
      const variantHeading = example.querySelector(':scope > .individual-component-heading :is(h3, h4)');
      if (!variantHeading) return;
      const variantTitle = variantHeading.textContent.trim();
      if (!example.id) example.id = anchorFor(component, variantTitle);
      const entry = {element: example, heading: variantHeading, title: variantTitle, group: component};
      entries.set(example.id, entry);
      addCopyLink(entry);
    });
  });

  componentPanel.prepend(directory);
  componentPanel.classList.add('has-component-directory');

  let navigationScrollY = null;
  let arrivalAnimation = null;

  function scrollOffset() {
    const headerHeight = document.querySelector('.topbar').getBoundingClientRect().height;
    const directoryHeight = window.matchMedia('(max-width: 1050px)').matches ? directory.getBoundingClientRect().height : 0;
    return Math.max(85, headerHeight + directoryHeight + 16);
  }

  function highlightComponent(id) {
    directoryLinks.querySelectorAll('a').forEach(link => {
      const active = link.hash === '#' + id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function visitComponentHash(moveFocus = false) {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (id === 'component-date') id = 'component-single-date--区间日期选框';
    if (id === 'component-quick' || id === 'component-time-range') id = 'component-quick-pill';
    if (id === 'component-business-tags--分级标签') id = 'component-business-tags--级联标签';
    if (id === 'component-business-tags--单级标签') id = 'component-business-tags--单标签';
    if (id === 'component-modal--通用表格') id = 'component-modal--表单弹窗';
    if (id === 'component-title-help--默认') id = 'component-title-help';
    if (id === 'component-single-input--单行输入框') id = 'component-single-input--搜索';
    if (id === 'component-single-date--单日期选择器') id = 'component-single-date--单日期选框';
    if (id === 'component-tabs--下划线-tab-一级-tab') id = 'component-tabs--一级-tab';
    if (id === 'component-tabs--模块内-tab') id = 'component-tabs--二级-tab-模块标题-tab';
    if (id === 'component-tabs--胶囊分段-tab') id = 'component-tabs--特殊-tab-胶囊-tab';
    if (['component-select--普通下拉', 'component-select--普通下拉-内置标题'].includes(id)) id = 'component-select--单选下拉';
    if (['component-select--级联下拉','component-select--级联选择器-内置标题','component-select--联级下拉'].includes(id)) id = 'component-select--单选级联';
    const entry = entries.get(id);
    if (!entry) return;
    const {element, group, heading} = entry;
    if (componentPanel.hidden) componentTab.click();
    requestAnimationFrame(() => {
      window.scrollTo({top: window.scrollY + element.getBoundingClientRect().top - scrollOffset(), behavior: 'instant'});
      navigationScrollY = window.scrollY;
      highlightComponent(group.id);
      if (moveFocus) {
        heading.tabIndex = -1;
        heading.focus({preventScroll: true});
      }
      arrivalAnimation?.cancel();
      arrivalAnimation = element.animate([
        {backgroundColor: '#FFECDC'},
        {backgroundColor: '#FFECDC', offset: 0.2},
        {backgroundColor: '#ffffff'}
      ], {
        duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 1600,
        easing: 'ease-out'
      });
    });
  }

  function searchComponents() {
    const tokens = searchInput.value.trim().split(/\s+/).map(cleanSearchText).filter(Boolean);
    const searching = tokens.length > 0;
    directoryLinks.hidden = searching;
    searchResults.hidden = !searching;
    searchList.replaceChildren();
    if (!searching) {
      searchStatus.textContent = '';
      return;
    }

    const matches = [];
    entries.forEach(entry => {
      const name = cleanSearchText(entry.title);
      const groupName = entries.get(entry.group.id).title;
      const keywords = cleanSearchText([
        entry.title, groupName, categoryAliases[entry.group.id], variantAliases[entry.element.id]
      ].filter(Boolean).join(' '));
      if (tokens.every(token => keywords.includes(token))) {
        matches.push({entry, groupName, direct: tokens.every(token => name.includes(token))});
      }
    });
    matches.sort((first, second) => Number(second.direct) - Number(first.direct));

    matches.forEach(({entry, groupName}) => {
      const item = document.createElement('li');
      const link = makeLink(entry);
      if (entry.title !== groupName) {
        const groupLabel = document.createElement('small');
        groupLabel.textContent = groupName;
        link.append(groupLabel);
      }
      item.append(link);
      searchList.append(item);
    });
    searchStatus.textContent = matches.length ? matches.length + ' 项结果' : '未找到匹配组件';
  }

  function navigateToLink(link, moveFocus) {
    if (searchInput.value) {
      searchInput.value = '';
      searchComponents();
    }
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    visitComponentHash(moveFocus);
  }

  directory.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateToLink(link, searchList.contains(link));
  });
  searchInput.addEventListener('input', searchComponents);
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      searchComponents();
    }
    if (event.key === 'Enter' && !event.isComposing) {
      const first = searchList.querySelector('a');
      if (first) navigateToLink(first, true);
    }
  });

  window.addEventListener('hashchange', () => visitComponentHash());
  let scrollFrame = 0;
  window.addEventListener('scroll', () => {
    if (scrollFrame || componentPanel.hidden) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (navigationScrollY !== null && Math.abs(window.scrollY - navigationScrollY) < 1) return;
      navigationScrollY = null;
      const passed = components.filter(component => component.getBoundingClientRect().top <= scrollOffset() + 8);
      highlightComponent((passed[passed.length - 1] || components[0]).id);
    });
  }, {passive: true});
  document.fonts.ready.then(() => visitComponentHash());

  const iconGrid = document.getElementById('icon-library-grid');
  const icons = Array.from(iconGrid.querySelectorAll('.icon-cell'));
  const searchBar = document.createElement('div');
  searchBar.className = 'icon-search-bar';
  searchBar.innerHTML = '<label for="icon-search">搜索图标</label><input id="icon-search" type="search" placeholder="输入中文用途或英文名称，例如 下载 / download" autocomplete="off"><button type="button" id="clear-icon-search">清空</button><span id="icon-search-count" role="status" aria-live="polite"></span>';
  iconGrid.before(searchBar);
  const empty = document.createElement('p');
  empty.className = 'icon-no-results';
  empty.textContent = '没有找到匹配的图标，请更换关键词。';
  empty.hidden = true;
  iconGrid.after(empty);

  const aliases = {
    download: '下载 保存 导出', upload: '上传 导入', search: '搜索 查找 放大镜',
    close: '关闭 取消 叉', delete: '删除 垃圾桶 清除', remove: '删除 移除 减少',
    edit: '编辑 修改 铅笔', document: '文档 文件', file: '文件 文档', folder: '文件夹 目录',
    user: '用户 个人 人员', avatar: '头像 用户', setting: '设置 配置 齿轮', tools: '工具 设置',
    home: '首页 主页 房子', house: '首页 房子', calendar: '日历 日期 时间', date: '日期 日历',
    time: '时间 时钟', clock: '时钟 时间', timer: '计时 时间', view: '查看 显示 眼睛',
    hide: '隐藏 不可见 眼睛', lock: '锁 锁定', unlock: '解锁', link: '链接 连接',
    refresh: '刷新 更新 重置', reload: '刷新', loading: '加载 等待', check: '勾 选中 确认 成功',
    select: '选择 选中', success: '成功 正确', warning: '警告 提醒', warn: '警告',
    error: '错误 失败', info: '信息 提示', question: '问题 帮助', help: '帮助 问题',
    bell: '通知 铃铛', notification: '通知 消息', message: '消息 对话', chat: '聊天 对话',
    mail: '邮箱 邮件', phone: '电话 手机', mobile: '手机 移动', location: '位置 地点 定位',
    map: '地图 位置', star: '星星 收藏 评分', collection: '收藏', heart: '心 喜欢 收藏',
    plus: '添加 新增 加号', add: '添加 新增 加号', minus: '减少 减号', more: '更多 省略号',
    arrow: '箭头 方向', left: '左 向左 上一页', right: '右 向右 下一页', top: '上 顶部 置顶',
    bottom: '下 底部', back: '返回 后退', sort: '排序', filter: '筛选 过滤',
    menu: '菜单 目录', grid: '网格 宫格', list: '列表', table: '表格', data: '数据 图表',
    chart: '图表 统计', pie: '饼图 环图', trend: '趋势 折线 增长', histogram: '柱状图 直方图',
    money: '金额 钱 财务', coin: '硬币 钱', wallet: '钱包 钱', shopping: '购物 购物车',
    copy: '复制', printer: '打印', print: '打印', share: '分享 转发', export: '导出 下载',
    expand: '展开', fold: '折叠 收起', full: '全屏', zoom: '缩放', picture: '图片 照片',
    camera: '相机 拍照', video: '视频', play: '播放', pause: '暂停', stop: '停止',
    sun: '太阳 晴天', moon: '月亮 夜晚', cloud: '云 多云', rain: '雨 下雨', wind: '风',
    light: '灯 光', key: '钥匙 密钥', connection: '连接 网络', wifi: '无线 网络',
    monitor: '显示器 屏幕', computer: '电脑', ticket: '票据', flag: '旗帜 标记',
    aim: '目标 定位', compass: '指南针', position: '定位 位置', rank: '排名 排序'
  };
  const normalize = value => value.toLowerCase().replace(/[\s_-]+/g, '');
  icons.forEach(icon => {
    const name = icon.querySelector('.icon-cell-name').textContent;
    const keywords = Object.entries(aliases).filter(([key]) => name.toLowerCase().includes(key)).map(([, values]) => values).join(' ');
    icon.dataset.searchText = normalize(name + ' ' + keywords);
    icon.setAttribute('aria-label', name);
  });
  const input = document.getElementById('icon-search');
  function filterIcons() {
    const query = normalize(input.value.trim());
    let visible = 0;
    icons.forEach(icon => {
      const matches = !query || icon.dataset.searchText.includes(query);
      icon.hidden = !matches;
      if (matches) visible++;
    });
    document.getElementById('icon-search-count').textContent = visible + ' / ' + icons.length + ' 个图标';
    empty.hidden = visible !== 0;
  }
  input.addEventListener('input', filterIcons);
  document.getElementById('clear-icon-search').addEventListener('click', () => {
    input.value = '';
    filterIcons();
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      input.value = '';
      filterIcons();
    }
  });
  filterIcons();
})();

/* Catalog: client-side search, facet filters, sorting and paging */
(function () {
  var D = window.SITE_DATA;
  if (!D) return;
  var PER_PAGE = 48;
  var params = new URLSearchParams(location.search);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function setParam(k, v) {
    if (v) params.set(k, v); else params.delete(k);
    params.delete('page');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params.toString() : '') + location.hash);
  }
  function fillSelect(id, items, current, allLabel) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '<option value="">' + esc(allLabel) + '</option>' +
      items.map(function (x) {
        return '<option value="' + esc(x.v) + '"' + (x.v === current ? ' selected' : '') + '>' + esc(x.label) + '</option>';
      }).join('');
  }
  function cats() {
    var zh = window.FittingX && window.FittingX.getLang() === 'zh';
    return D.categories.map(function (c) { return { v: c.slug, label: zh ? c.name_zh + ' / ' + c.name : c.name }; });
  }
  function subs(catSlug) {
    var zh = window.FittingX && window.FittingX.getLang() === 'zh';
    return D.subcategories.filter(function (s) { return !catSlug || s.cat_slug === catSlug; })
      .map(function (s) { return { v: s.slug, label: zh ? s.name_zh + ' / ' + s.name : s.name }; });
  }
  function card(p) {
    var zh = window.FittingX && window.FittingX.getLang() === 'zh';
    var cat = D.catBySlug[p.cat_slug] || {};
    var sub = D.subBySlug[p.sub_slug] || {};
    var sizes = p.sizes.slice(0, 8).map(function (s) { return '<span class="size-chip">' + esc(s) + '</span>'; }).join('');
    if (p.sizes.length > 8) sizes += '<span class="size-chip">+' + (p.sizes.length - 8) + '</span>';
    return '<a class="product-card" href="' + esc(p.page) + '">' +
      '<div class="pic"><span class="item-tag">' + esc(p.item) + '</span>' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy"></div>' +
      '<div class="body"><h3>' + esc(p.name) + '</h3>' +
      '<p class="meta">' + esc(zh ? (cat.name_zh || cat.name) + ' · ' + (sub.name_zh || sub.name) : cat.name + ' · ' + sub.name) + '</p>' +
      '<div class="sizes">' + sizes + '</div></div></a>';
  }
  function render() {
    var q = (params.get('q') || '').trim().toLowerCase();
    var cat = params.get('cat') || '';
    var sub = params.get('sub') || '';
    var size = params.get('size') || '';
    var sort = params.get('sort') || 'name';
    var page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
    var zh = window.FittingX && window.FittingX.getLang() === 'zh';

    document.getElementById('f-q').value = params.get('q') || '';
    fillSelect('f-cat', cats(), cat, zh ? 'All Categories / 全部分类' : 'All Categories');
    document.getElementById('f-cat').value = cat;
    fillSelect('f-sub', subs(cat), sub, zh ? 'All Subcategories / 全部分类' : 'All Subcategories');
    document.getElementById('f-sub').value = sub;
    fillSelect('f-size', D.sizes.map(function (s) { return { v: s.size, label: s.size }; }), size, zh ? 'All Sizes / 全部规格' : 'All Sizes');
    document.getElementById('f-size').value = size;
    document.getElementById('f-sort').value = sort;

    var list = D.products.filter(function (p) {
      if (cat && p.cat_slug !== cat) return false;
      if (sub && p.sub_slug !== sub) return false;
      if (size && p.sizes.indexOf(size) < 0) return false;
      if (q) {
        var hay = (p.name + ' ' + p.item + ' ' + p.id + ' ' + p.cat + ' ' + p.sub + ' ' + p.sizes.join(' ')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (sort === 'item') return a.item.localeCompare(b.item);
      if (sort === 'sizes') return b.size_count - a.size_count || a.name.localeCompare(b.name);
      if (sort === 'cat') return a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });

    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    var slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    document.getElementById('result-count').innerHTML = (zh
      ? '共找到 <strong>' + list.length + '</strong> 个产品（共 ' + D.products.length + ' 个）'
      : 'Showing <strong>' + list.length + '</strong> of ' + D.products.length + ' products');
    document.getElementById('grid').innerHTML = slice.length
      ? slice.map(card).join('')
      : '<div class="info-card" style="grid-column:1/-1">' + (zh ? '没有符合条件的产品，请调整筛选条件。' : 'No products match your filters. Try broadening your search.') + '</div>';

    var pager = document.getElementById('pager');
    if (pages <= 1) { pager.innerHTML = ''; return; }
    var html = '<button data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>‹</button>';
    var start = Math.max(1, page - 2), end = Math.min(pages, page + 2);
    if (start > 1) html += '<button data-page="1">1</button><span>…</span>';
    for (var i = start; i <= end; i++) html += '<button data-page="' + i + '"' + (i === page ? ' class="active"' : '') + '>' + i + '</button>';
    if (end < pages) html += '<span>…</span><button data-page="' + pages + '">' + pages + '</button>';
    html += '<button data-page="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + '>›</button>';
    pager.innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['f-q', 'f-cat', 'f-sub', 'f-size', 'f-sort'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var evt = (id === 'f-q') ? 'input' : 'change';
      el.addEventListener(evt, function () {
        var key = id.slice(2);
        setParam(key === 'q' ? 'q' : key, el.value.trim());
        if (key === 'cat') setParam('sub', '');
        render();
      });
    });
    var pager = document.getElementById('pager');
    pager.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-page]');
      if (!b || b.disabled) return;
      params.set('page', b.dataset.page);
      history.replaceState(null, '', location.pathname + '?' + params.toString());
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    var clear = document.getElementById('clear-filters');
    if (clear) clear.addEventListener('click', function () {
      location.href = 'catalog.html';
    });
    window.onLangChange = function () { render(); };
    render();
    if (location.hash === '#q') document.getElementById('f-q').focus();
  });
})();

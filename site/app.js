(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const step = Number(document.body.dataset.step || 0);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const PHONES = window.PHONES || [];
  const byId = id => PHONES.find(p => p.id === id);

  /* ================= trạng thái khảo sát ================= */
  const CHOICES = {
    budget: ['Dưới 5 triệu VNĐ', '5 - 10 triệu VNĐ', '10 - 15 triệu VNĐ', 'Trên 15 triệu VNĐ'],
    needs: ['Làm việc & Đa nhiệm', 'Chụp ảnh & Quay video', 'Chơi game & Đồ họa', 'Di chuyển & Dùng liên tục', 'Tác vụ cơ bản & Nghe gọi'],
    priority: ['Pin & Thời lượng sử dụng', 'Độ bền & Hỗ trợ lâu dài', 'Camera & Chất lượng ảnh', 'Hiệu năng & Đa nhiệm', 'Màn hình & Hiển thị', 'Gọn nhẹ & Dễ sử dụng'],
    os: ['Android', 'iOS (iPhone)', 'Cả Android & iOS'],
    user: ['Bản thân · Đi làm', 'Bố mẹ / Lớn tuổi']
  };
  const DEFAULTS = {
    budget: ['5 - 10 triệu VNĐ'], min: '', max: '',
    needs: ['Làm việc & Đa nhiệm', 'Chụp ảnh & Quay video'],
    priority: ['Pin & Thời lượng sử dụng', 'Độ bền & Hỗ trợ lâu dài'],
    os: ['Cả Android & iOS'], user: 'Bản thân · Đi làm'
  };
  /* Kịch bản demo theo slide và hai persona */
  const SCENARIOS = {
    slide: { demo: true, budget: ['10 - 15 triệu VNĐ'], needs: ['Chụp ảnh & Quay video', 'Làm việc & Đa nhiệm'], priority: ['Camera & Chất lượng ảnh', 'Pin & Thời lượng sử dụng'] },
    minh: { min: '7000000', max: '12000000', needs: ['Làm việc & Đa nhiệm'], priority: ['Pin & Thời lượng sử dụng', 'Hiệu năng & Đa nhiệm'], os: ['Android'] },
    me: { min: '4000000', max: '6000000', needs: ['Tác vụ cơ bản & Nghe gọi'], priority: ['Độ bền & Hỗ trợ lâu dài', 'Gọn nhẹ & Dễ sử dụng'], user: 'Bố mẹ / Lớn tuổi' }
  };

  /* Chỉ nhận giá trị hợp lệ (dữ liệu có thể đến từ link chia sẻ) */
  function clean(raw) {
    const s = { ...DEFAULTS };
    if (!raw || typeof raw !== 'object') return s;
    ['budget', 'needs', 'priority', 'os'].forEach(k => {
      if (Array.isArray(raw[k])) s[k] = raw[k].filter(v => CHOICES[k].includes(v)).slice(0, k === 'budget' || k === 'os' ? 1 : 2);
    });
    if (!s.budget.length) s.budget = DEFAULTS.budget;
    if (!s.os.length) s.os = DEFAULTS.os;
    ['min', 'max'].forEach(k => s[k] = /^\d{1,11}$/.test(raw[k]) ? String(raw[k]) : '');
    if (CHOICES.user.includes(raw.user)) s.user = raw.user;
    s.demo = raw.demo === true;
    return s;
  }
  let state = clean(store.get('it43'));
  const save = () => store.set('it43', state);

  /* ================= định dạng ================= */
  const money = n => Number(n).toLocaleString('vi-VN') + ' ₫';
  const date = d => d.split('-').reverse().join('/');
  const num = n => String(n).replace('.', ',');
  const isStale = d => (Date.parse(window.DATA_DATE) - Date.parse(d)) / 864e5 > 7;
  /* Giá thấp nhất còn mới (không quá 7 ngày) */
  const bestOffer = p => p.offers.filter(o => o[1] && !isStale(o[2])).sort((a, b) => a[1] - b[1])[0];
  const price = p => bestOffer(p)[1];

  /* ================= ngân sách ================= */
  const LIMIT = [2000000, 60000000];
  function budgetError(s) {
    if (s.min === '' && s.max === '') return '';
    if (s.max === '') return 'Cần nhập giá tối đa (MAX).';
    if (+s.max < LIMIT[0] || +s.max > LIMIT[1]) return `Ngân sách tối đa cần từ ${money(LIMIT[0])} đến ${money(LIMIT[1])}. Giá trị bạn nhập vẫn được giữ lại.`;
    if (s.min !== '' && +s.min > +s.max) return 'Giá tối thiểu không được lớn hơn giá tối đa.';
    return '';
  }
  function range(s) {
    if (s.max !== '' && !budgetError(s)) return [+s.min || 0, +s.max];
    return [[0, 5e6], [5e6, 10e6], [10e6, 15e6], [15e6, Infinity]][CHOICES.budget.indexOf(s.budget[0])];
  }
  const budgetText = s => s.max !== '' && !budgetError(s)
    ? (s.min !== '' ? `${money(s.min)} - ${money(s.max)}` : `Tối đa ${money(s.max)}`)
    : s.budget[0];

  /* ================= quy tắc gợi ý: lọc → chấm điểm → giải thích ================= */
  const KEYS = { 'Pin & Thời lượng sử dụng': 'pin', 'Độ bền & Hỗ trợ lâu dài': 'support', 'Camera & Chất lượng ảnh': 'camera', 'Hiệu năng & Đa nhiệm': 'perf', 'Màn hình & Hiển thị': 'screen', 'Gọn nhẹ & Dễ sử dụng': 'compact' };
  const LABEL = { camera: 'Camera', pin: 'Pin', perf: 'Hiệu năng', support: 'Hỗ trợ phần mềm', screen: 'Màn hình', compact: 'Gọn nhẹ' };
  const BASE = { camera: 20, pin: 20, perf: 20, support: 15, screen: 10 };
  function weights(s) {
    const picked = s.priority.map(v => KEYS[v]);
    const w = {};
    let left = 100;
    picked.forEach((k, i) => { w[k] = [35, 20][i]; left -= w[k]; });
    const rest = Object.keys(BASE).filter(k => !picked.includes(k));
    const total = rest.reduce((a, k) => a + BASE[k], 0);
    rest.forEach(k => w[k] = BASE[k] * left / total);
    return w;
  }
  const rankable = p => {
    const vals = Object.values(p.s);
    return vals.filter(v => v === null).length / vals.length <= .2;
  };
  const score = (p, w) => Math.round(Object.entries(w).reduce((a, [k, v]) => a + (p.s[k] || 0) * v, 0) / 10);
  const osOk = (p, s) => s.os[0] === CHOICES.os[2] || s.os[0].startsWith(p.os);

  const phrase = {
    camera: p => `${p.cam.includes('camera') ? '' : 'Camera '}${p.cam}, hợp nhu cầu chụp ảnh`,
    pin: p => `Pin ${p.battery.toLocaleString('vi-VN')} mAh${p.days ? `, dùng khoảng ${num(p.days)} ngày` : ''}`,
    perf: p => `${p.chip} · ${p.ram.split('/')[0]} RAM, mở nhiều ứng dụng vẫn mượt`,
    support: p => p.years ? `Được cập nhật phần mềm khoảng ${p.years} năm` : 'Được cập nhật phần mềm lâu dài',
    screen: p => `Màn hình ${p.display}`,
    compact: p => `Nặng ${p.weight} g, dễ cầm một tay`
  };
  function reasons(p, s) {
    const w = weights(s);
    const [lo, hi] = range(s);
    const out = [];
    if (price(p) >= lo && price(p) <= hi) out.push(`Trong ngân sách ${budgetText(s)} bạn chọn`);
    Object.keys(w).filter(k => p.s[k] >= 7).sort((a, b) => w[b] - w[a]).slice(0, 2).forEach(k => out.push(phrase[k](p)));
    if (out.length < 2) out.push(phrase.screen(p));
    return out;
  }
  function recommend(s) {
    const w = weights(s);
    const [lo, hi] = range(s);
    const pool = PHONES.filter(p => osOk(p, s) && !(s.demo && p.real));
    const scored = pool.filter(p => rankable(p) && bestOffer(p)).map(p => ({ p, score: score(p, w), price: price(p) }));
    const top = scored.filter(x => x.price >= lo && x.price <= hi).sort((a, b) => b.score - a.score || a.price - b.price).slice(0, 3);
    const over = scored.filter(x => x.price > hi && x.price <= hi * 1.15).sort((a, b) => a.price - b.price).slice(0, 2);
    const unranked = pool.filter(p => !rankable(p) && price(p) >= lo && price(p) <= hi);
    return { top, over, unranked, hi };
  }

  /* ================= khung trang ================= */
  const icon = d => `<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
  const phoneIcon = icon('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>');
  const active = { home: 0, quiz: 1, results: 1, phones: 1, detail: 1, compare: 2, criteria: 3 }[page];
  const links = [['index.html', 'Trang chủ'], ['budget.html', 'Tư vấn chọn máy'], ['compare.html', 'Ma trận so sánh'], ['criteria.html', 'Tiêu chí đánh giá']];
  if (page !== 'home') document.body.classList.add('inner-page');
  document.body.insertAdjacentHTML('afterbegin', `
    <header class="topbar"><nav class="nav">
      <a class="brand" href="index.html"><span class="logo">S</span><span><b>CHỌN MÁY<br>THÔNG MINH</b><small>SMARTPHONE ADVISOR •<br>IT43</small></span></a>
      <div class="menu">${links.map(([h, t], i) => `<a href="${h}"${i === active ? ' class="on"' : ''}>${t}</a>`).join('')}</div>
      <form class="search" action="results.html">${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}<input name="q" placeholder="Tìm kiếm điện thoại..." aria-label="Tìm kiếm điện thoại"></form>
      <a class="btn primary cta" href="budget.html">Khảo sát ngay</a>
    </nav></header>
    <div class="offline" hidden>Mất kết nối mạng. Lựa chọn của bạn vẫn được giữ. <button type="button">Thử lại</button></div>`);
  const offline = $('.offline');
  const net = () => offline.hidden = navigator.onLine;
  addEventListener('online', net); addEventListener('offline', net); net();
  $('button', offline).addEventListener('click', net);

  function toast(msg, bad) {
    $('.toast')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div class="toast${bad ? ' bad' : ''}" role="status">${esc(msg)}</div>`);
    setTimeout(() => $('.toast')?.remove(), 3500);
  }

  /* ================= khảo sát ================= */
  const STEPS = [['budget.html', 'Ngân sách'], ['needs.html', 'Nhu cầu'], ['priority.html', 'Ưu tiên'], ['os.html', 'Hệ điều hành'], ['review.html', 'Xem lại']];
  if (step) $('#progress').innerHTML = `
    <p class="crumb"><a href="index.html">Trang chủ</a> / <a href="budget.html">Tư vấn chọn máy</a> / ${STEPS[step - 1][1]}</p>
    <div class="progress-label"><span>BƯỚC ${step} / 5 · ${STEPS[step - 1][1]}</span><span>${step * 20}%</span></div>
    <div class="bars">${STEPS.map((_, i) => `<i${i < step ? ' class="on"' : ''}></i>`).join('')}</div>
    <div class="steps">${STEPS.map(([h, t], i) => `<a href="${h}" class="${i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''}"><em>${i + 1 < step ? '✓' : i + 1}</em>${t}</a>`).join('')}</div>`;

  const group = $('[data-group]');
  if (group) {
    const key = group.dataset.group;
    const max = Number(group.dataset.max);
    const cards = $$('.opt', group);
    const note = $('#custom-note');
    const noteText = note?.textContent;
    cards.forEach(c => { c.insertAdjacentHTML('afterbegin', '<span class="tag"></span>'); c.insertAdjacentHTML('beforeend', '<span class="state"></span>'); });
    const render = () => {
      const picked = state[key];
      cards.forEach(c => {
        const i = picked.indexOf(c.dataset.v);
        c.classList.toggle('sel', i > -1);
        c.setAttribute('aria-pressed', i > -1);
        $('.tag', c).textContent = i === 0 ? 'CHÍNH' : i === 1 ? 'PHỤ' : 'TÙY CHỌN';
        $('.state', c).textContent = i === 0 ? 'Lựa chọn chính' : i === 1 ? 'Lựa chọn phụ' : 'Chưa chọn';
      });
      const err = key === 'budget' ? budgetError(state) : '';
      $$('[data-picked]').forEach(el => el.textContent = key === 'budget' ? budgetText(state) : picked[0] || 'chưa chọn');
      const sum = $('#summary');
      if (sum) sum.innerHTML = `<b>Đã chọn: ${picked.length ? 1 : 0} chính · ${picked.length > 1 ? 1 : 0} phụ (${picked.length}/2)</b>Chính: ${picked[0] || '—'}<br>Phụ: ${picked[1] || '—'}`;
      if (note) { note.textContent = err || noteText; note.classList.toggle('error', !!err); }
      $$('[data-field]').forEach(i => i.classList.toggle('bad', !!err));
      $('#next').disabled = !!err || !picked.length;
    };
    cards.forEach(c => c.addEventListener('click', () => {
      const v = c.dataset.v;
      let picked = [...state[key]];
      if (max === 1) picked = [v];
      else if (picked.includes(v)) picked = picked.filter(x => x !== v);
      else if (picked.length < max) picked.push(v);
      else toast('Đã chọn đủ 2 mục. Bỏ một mục trước khi chọn mục mới.', true);
      state[key] = picked;
      state.demo = false;
      if (key === 'budget') { state.min = state.max = ''; $$('[data-field]').forEach(i => i.value = ''); }
      save(); render();
    }));
    $$('[data-field]').forEach(input => {
      input.value = state[input.dataset.field];
      input.addEventListener('input', () => { state.demo = false; state[input.dataset.field] = input.value.replace(/\D/g, ''); save(); render(); });
    });
    $('#next').addEventListener('click', () => location.href = $('#next').dataset.href);
    render();
  }

  const users = $$('.user');
  const renderUsers = () => users.forEach(u => {
    const on = u.dataset.v === state.user;
    u.classList.toggle('sel', on);
    $('span', u).textContent = on ? `Đã chọn${u.dataset.note}` : 'Chưa chọn';
  });
  users.forEach(u => u.addEventListener('click', () => { state.user = u.dataset.v; save(); renderUsers(); }));
  if (users.length) renderUsers();

  if (step === 5) {
    const text = {
      budget: budgetText(state),
      budgetNote: state.max !== '' ? 'Khoảng giá tùy chỉnh' : 'Khoảng giá có sẵn · Chưa dùng tùy chỉnh',
      need1: state.needs[0] || '—', need2: state.needs[1] || '—',
      pri1: state.priority[0] || '—', pri2: state.priority[1] || '—',
      os: state.os[0], user: state.user
    };
    $$('[data-out]').forEach(el => el.textContent = text[el.dataset.out]);
  }

  /* ================= trang chủ ================= */
  $$('.need').forEach(a => a.addEventListener('click', () => { state.needs = [a.dataset.v]; save(); }));
  $$('[data-scenario]').forEach(b => b.addEventListener('click', () => {
    state = clean({ ...DEFAULTS, ...SCENARIOS[b.dataset.scenario] });
    save(); store.set('it43-compare', []);
    location.href = 'results.html';
  }));

  /* ================= so sánh (tối đa 3) ================= */
  let chosen = store.get('it43-compare', []);
  chosen = Array.isArray(chosen) ? chosen.filter(byId).slice(0, 3) : [];
  let repaint = () => {};
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const id = b.dataset.add;
    if (chosen.includes(id)) chosen = chosen.filter(x => x !== id);
    else if (chosen.length >= 3) return toast('Chỉ so sánh tối đa 3 máy. Hãy bỏ một máy trước.', true);
    else chosen.push(id);
    store.set('it43-compare', chosen);
    repaint();
  });
  const addBtn = (id, cls = 'btn outline') => `<button type="button" class="${cls}" data-add="${id}">${chosen.includes(id) ? '✓ Bỏ khỏi so sánh' : '+ Thêm so sánh'}</button>`;

  /* ================= lưu & chia sẻ ================= */
  const shareLink = ids => new URL('share.html#d=' + encodeURIComponent(JSON.stringify({ s: state, ids })), location.href).href;
  const saveResult = ids => {
    const list = store.get('it43-saved', []);
    list.unshift({ at: new Date().toLocaleString('vi-VN'), title: `${budgetText(state)} · ${ids.map(i => byId(i).name).join(', ')}`, url: shareLink(ids) });
    store.set('it43-saved', list.slice(0, 10)) ? toast('Đã lưu kết quả trên trình duyệt này.') : toast('Không lưu được. Trình duyệt đang chặn bộ nhớ.', true);
    savedList();
  };
  const actions = () => `<div class="share-actions"><button type="button" class="btn outline" id="save">Lưu kết quả</button><button type="button" class="btn primary" id="share">Chia sẻ kết quả</button></div>`;
  function bindShare(ids) {
    $('#save')?.addEventListener('click', () => saveResult(ids()));
    $('#share')?.addEventListener('click', () => openShare(ids()));
  }
  function openShare(ids) {
    const url = shareLink(ids);
    const text = `Mình đang cân nhắc: ${ids.map(i => byId(i).name).join(', ')}. Xem giúp mình nhé (giá chỉ để tham khảo).`;
    $('dialog')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<dialog class="share">
      <h2>Chia sẻ cho người thân, bạn bè</h2>
      <p>Người nhận mở link sẽ thấy đúng tiêu chí và ${ids.length} máy bạn đang xem. Không cần đăng nhập.</p>
      <input readonly value="${esc(url)}" aria-label="Link chia sẻ">
      ${location.protocol === 'file:' ? '<p class="error">Bạn đang mở file trên máy nên link chỉ dùng được trên máy này. Sau khi đưa lên Render, link sẽ gửi được cho người khác.</p>' : ''}
      <div class="share-actions">
        <button type="button" class="btn primary" data-copy>Sao chép link</button>
        <a class="btn outline" href="mailto:?subject=${encodeURIComponent('Nhờ xem giúp điện thoại')}&body=${encodeURIComponent(text + '\n' + url)}">Gửi email</a>
        ${navigator.share ? '<button type="button" class="btn outline" data-native>Zalo / ứng dụng khác</button>' : ''}
        <a class="btn outline" href="${esc(url)}" target="_blank" rel="noopener">Xem như người nhận</a>
        <button type="button" class="btn ghost" data-close>Đóng</button>
      </div>
      <p class="status" role="status"></p>
    </dialog>`);
    const d = $('dialog');
    $('[data-close]', d).addEventListener('click', () => d.close());
    $('[data-copy]', d).addEventListener('click', async () => {
      const status = $('.status', d);
      try { await navigator.clipboard.writeText(url); status.textContent = '✓ Đã sao chép link.'; status.className = 'status'; }
      catch (e) { $('input', d).select(); status.textContent = 'Không sao chép tự động được. Link đã được bôi đen, hãy nhấn Ctrl+C.'; status.className = 'status error'; }
    });
    $('[data-native]', d)?.addEventListener('click', () => navigator.share({ title: 'Gợi ý điện thoại', text, url }).catch(() => {}));
    d.showModal();
  }
  function savedList() {
    const box = $('#saved');
    if (!box) return;
    const list = store.get('it43-saved', []);
    box.hidden = !list.length;
    box.innerHTML = `<h2>Kết quả đã lưu</h2><ul class="saved">${list.map(x => `<li><a href="${esc(x.url)}">${esc(x.title)}</a><small>${esc(x.at)}</small></li>`).join('')}</ul>`;
  }

  /* ================= khối hiển thị dùng chung ================= */
  const criteria = s => `<div class="criteria">${[['NGÂN SÁCH', budgetText(s)], ['NHU CẦU', s.needs.join(' · ') || '—'], ['ƯU TIÊN', s.priority.map(v => v.split(' & ')[0]).join(' › ') || '—'], ['HỆ ĐIỀU HÀNH', s.os[0]], ['NGƯỜI SỬ DỤNG', s.user]].map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>`;
  function card(x, s, { rank, over, readonly } = {}) {
    const p = x.p, o = bestOffer(p);
    return `<article class="phone${rank === 1 ? ' top' : ''}${over ? ' over' : ''}">
      <div class="badges"><span class="pill">${over ? 'Vượt ngân sách ' + money(x.price - over) : rank ? 'Gợi ý số ' + rank : 'Kết quả tìm kiếm'}</span><span class="pill grey">${p.real ? 'THAM KHẢO' : 'DEMO'}</span></div>
      <div class="ph"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
      <div class="title"><h3>${p.name}</h3>${x.score ? `<div class="score"><b>${x.score}</b><small>/100 phù hợp</small></div>` : ''}</div>
      <p class="price">${money(o[1])} · giá tham khảo</p>
      <p class="meta">${p.ram} · ${p.os} · ${o[0]}${p.real ? '' : ' (DEMO)'} · ${date(o[2])}</p>
      <ul class="pros">${reasons(p, s).map(r => `<li>${r}</li>`).join('')}</ul>
      <p class="con">! Cần cân nhắc: ${p.con}</p>
      ${readonly ? '' : `<a class="btn primary" href="detail.html?id=${p.id}">Xem chi tiết</a>${addBtn(p.id)}`}
    </article>`;
  }

  /* ================= kết quả ================= */
  if (page === 'results') {
    const q = (new URLSearchParams(location.search).get('q') || '').trim();
    const main = $('#view');
    const res = recommend(state);
    const found = q ? PHONES.filter(p => p.name.toLowerCase().includes(q.toLowerCase())) : [];
    const ids = () => chosen.length ? chosen : res.top.map(x => x.p.id);
    const [lo, hi] = range(state);
    repaint = () => {
      if (q) {
        main.innerHTML = `<p class="crumb"><a href="index.html">Trang chủ</a> / Tìm kiếm</p><h1>Kết quả cho “${esc(q)}” (${found.length})</h1>
          ${found.length ? `<div class="phones">${found.map(p => card({ p, price: price(p), score: rankable(p) ? score(p, weights(state)) : 0 }, state)).join('')}</div>`
            : '<p class="box">Không tìm thấy máy nào. Thử tên khác, ví dụ “Alpha”.</p>'}
          <p style="margin-top:16px"><a class="btn outline" href="results.html">← Về gợi ý theo tiêu chí</a> <a class="btn outline" href="phones.html">Xem tất cả điện thoại</a></p>`;
      } else {
        const why = !res.top.length ? `Không có máy ${state.os[0]} nào có giá ${lo ? 'từ ' + money(lo) + ' ' : ''}${hi < Infinity ? 'đến ' + money(hi) : 'trở lên'} trong dữ liệu mẫu.` : '';
        main.innerHTML = `<p class="crumb"><a href="index.html">Trang chủ</a> / <a href="review.html">Tư vấn</a> / Kết quả</p>
          <div class="head"><h1>${res.top.length ? res.top.length + ' điện thoại phù hợp nhất với bạn' : 'Chưa có máy phù hợp'}</h1>${res.top.length ? actions() : ''}</div>
          <p class="meta">Xếp theo điểm phù hợp với tiêu chí bạn chọn · giá tham khảo và dữ liệu DEMO, điểm do nhóm tự đánh giá</p>
          <section class="box"><div class="head"><h2>Tiêu chí của bạn</h2><a class="btn outline" href="review.html">Sửa tiêu chí</a></div>${criteria(state)}</section>
          ${why ? `<section class="box"><h2>Vì sao không có kết quả?</h2><p>${why}</p><p style="margin-top:12px">Gợi ý nới tiêu chí:</p><div class="share-actions"><a class="btn primary" href="budget.html">Tăng ngân sách</a><a class="btn outline" href="os.html">Chọn cả Android & iOS</a></div></section>` : ''}
          <div class="phones">${res.top.map((x, i) => card(x, state, { rank: i + 1 })).join('')}</div>
          ${res.over.length ? `<h2 class="sect">Ngoài ngân sách, để bạn tham khảo</h2><div class="phones">${res.over.map(x => card(x, state, { over: res.hi })).join('')}</div>` : ''}
          ${res.unranked.length ? `<p class="demo">Không xếp hạng vì thiếu trên 20% dữ liệu: ${res.unranked.map(p => p.name).join(', ')}.</p>` : ''}
          <p style="margin-top:24px"><a class="btn outline" href="phones.html">Xem tất cả ${PHONES.length} điện thoại →</a></p>
          <section class="box" id="saved" hidden></section>`;
      }
      $('#chosen').textContent = `Đã chọn ${chosen.length}/3 máy${chosen.length ? ': ' + chosen.map(i => byId(i).name).join(', ') : ''}`;
      $('#why').textContent = chosen.length < 2 ? 'Chọn thêm ít nhất ' + (2 - chosen.length) + ' máy để so sánh' : '';
      $('#go').disabled = chosen.length < 2;
      bindShare(ids);
      savedList();
    };
    $('#go').addEventListener('click', () => location.href = 'compare.html');
    $('#clear').addEventListener('click', () => { chosen = []; store.set('it43-compare', chosen); repaint(); });
    repaint();
  }

  /* ================= chi tiết ================= */
  if (page === 'detail') {
    const p = byId(new URLSearchParams(location.search).get('id')) || byId('alpha');
    const ok = rankable(p);
    const pts = ok ? score(p, weights(state)) : null;
    const na = 'Chưa có dữ liệu';
    const rows = [
      ['Camera', p.cam, p.s.camera === null ? na : p.s.camera >= 9 ? 'Chụp đêm và chụp người đang chuyển động ít bị nhòe' : p.s.camera >= 7 ? 'Đủ đẹp để lưu giữ và đăng mạng xã hội' : 'Đủ cho quét mã, chụp giấy tờ'],
      ['Pin', p.battery ? p.battery.toLocaleString('vi-VN') + ' mAh' : na, p.days ? `Khoảng ${num(p.days)} ngày dùng bình thường` : na],
      ['Sạc', p.watt ? p.watt + 'W' : na, p.minutes ? `Sạc đầy khoảng ${p.minutes} phút` : na],
      ['Hiệu năng', `${p.chip} · ${p.ram.split('/')[0]}`, p.s.perf >= 8 ? 'Mở nhiều ứng dụng vẫn mượt, chơi game tốt' : p.s.perf >= 6 ? 'Đủ cho việc hằng ngày' : 'Phù hợp nghe gọi, nhắn tin'],
      ['Màn hình', p.display, p.s.screen >= 8 ? 'Cuộn mượt, đọc ngoài trời rõ' : 'Đủ dùng trong nhà'],
      ['Trọng lượng', p.weight + ' g', p.weight <= 180 ? 'Dễ cầm một tay' : p.weight >= 210 ? 'Khá nặng khi cầm lâu' : 'Cầm vừa tay'],
      ['Cập nhật', p.years ? p.years + ' năm' : na, p.years ? `Dùng an toàn đến khoảng ${2026 + p.years - 2}` : na]
    ];
    document.title = p.name + ' · Chọn Máy Thông Minh';
    repaint = () => {
      $('#view').innerHTML = `<p class="crumb"><a href="index.html">Trang chủ</a> / <a href="results.html">Kết quả</a> / ${p.name}</p>
        <section class="box cols two">
          <figure><div class="ph tall"><img src="${p.img}" alt="${p.name}"></div><figcaption class="meta">${window.PHOTOS[p.id] ? `Ảnh: <a href="${esc(window.PHOTOS[p.id].source)}" target="_blank" rel="noopener">${esc(window.PHOTOS[p.id].author)}</a> · ${esc(window.PHOTOS[p.id].license)} · Wikimedia Commons` : 'Hình minh họa, không phải ảnh sản phẩm'}</figcaption></figure>
          <div>
            <span class="pill grey">${p.real ? 'THÔNG TIN THAM KHẢO' : 'DEMO'}</span>
            <h1>${p.name}</h1>
            <p class="meta">${p.ram} · ${p.os}</p>
            <p class="price">${money(price(p))} · giá tham khảo thấp nhất còn mới</p>
            <div class="why"><div class="score big"><b>${ok ? pts : '—'}</b><small>/100 phù hợp</small></div>
              <div><b>Vì sao phù hợp với bạn</b><ul class="pros">${ok ? reasons(p, state).map(r => `<li>${r}</li>`).join('') : '<li>Thiếu trên 20% dữ liệu nên không xếp hạng</li>'}</ul><p class="warn">! ${p.con}</p></div></div>
            <div class="share-actions">${addBtn(p.id, 'btn primary')}${ok ? actions() : ''}<a class="btn ghost" href="results.html">Quay lại kết quả</a></div>
          </div>
        </section>
        <section class="box"><h2>Thông số nói theo cách dùng</h2><table><thead><tr><th>Tiêu chí</th><th>Thông số</th><th>Ý nghĩa với bạn</th></tr></thead><tbody>${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></section>
        <section class="box"><h2>Giá theo nhà bán</h2><p class="meta">Giá tham khảo, có thể thay đổi. Hệ thống không bán hàng và không nhận hoa hồng.</p>
          <table><thead><tr><th>Nhà bán</th><th>Giá ${p.real ? 'tham khảo' : '(DEMO)'}</th><th>Nguồn</th><th>Ngày cập nhật</th></tr></thead><tbody>${p.offers.map(o => `<tr><th>${o[0]}</th><td>${o[1] ? money(o[1]) : 'Chưa có giá'}</td><td>${o[1] ? (p.real ? 'Tra cứu web, chưa xác nhận với nhà bán' : 'Website nhà bán (mẫu)') : 'Chưa thu thập được'}</td><td>${o[2] ? date(o[2]) : '—'}${o[2] && isStale(o[2]) ? ' <span class="stale">Giá cũ hơn 7 ngày, không dùng tính điểm</span>' : ''}</td></tr>`).join('')}</tbody></table></section>`;
      bindShare(() => [p.id]);
    };
    repaint();
  }

  /* ================= tất cả điện thoại ================= */
  if (page === 'phones') {
    const f = { brand: '', os: '', price: '', sort: 'up', q: '' };
    const BANDS = { '1': [0, 5e6], '2': [5e6, 10e6], '3': [10e6, 15e6], '4': [15e6, Infinity] };
    repaint = () => {
      const w = weights(state);
      const list = PHONES.filter(p => (!f.os || p.os === f.os)
        && (!f.brand || (p.brand || 'demo') === f.brand)
        && (!f.price || (price(p) >= BANDS[f.price][0] && price(p) < BANDS[f.price][1]))
        && p.name.toLowerCase().includes(f.q.toLowerCase()))
        .sort((a, b) => f.sort === 'up' ? price(a) - price(b) : price(b) - price(a));
      $('#count').textContent = `${list.length} máy · đã chọn so sánh ${chosen.length}/3`;
      $('#grid').innerHTML = list.length
        ? list.map(p => card({ p, price: price(p), score: rankable(p) ? score(p, w) : 0 }, state).replace('Kết quả tìm kiếm', p.os)).join('')
        : '<p class="box">Không có máy phù hợp với bộ lọc.</p>';
    };
    $$('[data-filter]').forEach(el => el.addEventListener('input', () => { f[el.dataset.filter] = el.value.trim(); repaint(); }));
    repaint();
  }

  /* ================= bảng so sánh ================= */
  const ROWS = {
    camera: ['Camera', p => p.cam, p => p.s.camera],
    pin: ['Pin', p => p.battery ? `${p.battery.toLocaleString('vi-VN')} mAh${p.days ? ` · ~${num(p.days)} ngày` : ''}` : '—', p => p.battery],
    perf: ['Hiệu năng', p => p.chip, p => p.s.perf],
    support: ['Cập nhật phần mềm', p => p.years ? p.years + ' năm' : '—', p => p.years],
    screen: ['Màn hình', p => p.display, p => p.s.screen],
    compact: ['Trọng lượng', p => p.weight + ' g', p => -p.weight],
    charge: ['Sạc', p => p.watt ? `${p.watt}W${p.minutes ? ` · ~${p.minutes} phút` : ''}` : '—', p => p.watt],
    ram: ['RAM / bộ nhớ', p => p.ram, p => parseInt(p.ram) * 1000 + parseInt(p.ram.split('/')[1])],
    os: ['Hệ điều hành', p => p.os, () => null],
    price: ['Giá thấp nhất', p => `${money(price(p))} · ${date(bestOffer(p)[2])}`, p => -price(p)]
  };
  function table(list, s, onlyDiff) {
    const pri = s.priority.map(v => KEYS[v]);
    const order = [...pri, ...Object.keys(ROWS).filter(k => !pri.includes(k))];
    const w = weights(s);
    return `<div class="scroll"><table class="compare"><thead><tr><th>Tiêu chí</th>${list.map(p => `<th><img class="thumb" src="${p.img}" alt=""><a href="detail.html?id=${p.id}">${p.name}</a><small>${money(price(p))} · ${rankable(p) ? score(p, w) + ' điểm' : 'không xếp hạng'}</small></th>`).join('')}</tr></thead><tbody>${order.map(k => {
      const [label, show, val] = ROWS[k];
      if (onlyDiff && new Set(list.map(show)).size === 1) return '';
      const vals = list.map(val);
      const nums = vals.filter(v => typeof v === 'number');
      const max = Math.max(...nums);
      const some = nums.length && nums.some(v => v !== max);
      const i = pri.indexOf(k);
      return `<tr><th>${label}${i > -1 ? `<small>Ưu tiên ${i + 1} · ${[35, 20][i]}%</small>` : ''}</th>${list.map((p, j) => some && vals[j] === max ? `<td class="best">✓ ${show(p)}</td>` : `<td>${show(p)}</td>`).join('')}</tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function verdicts(list) {
    const best = f => [...list].sort((a, b) => f(b) - f(a))[0];
    const items = [
      ['Nếu chụp ảnh là số 1', best(p => p.s.camera || 0), p => `camera ${p.cam}`],
      ['Nếu cần pin lâu', best(p => p.battery || 0), p => `pin ${p.battery.toLocaleString('vi-VN')} mAh${p.watt ? `, sạc ${p.watt}W` : ''}`],
      ['Nếu muốn tiết kiệm', best(p => -price(p)), p => `giá ${money(price(p))}`]
    ];
    return `<div class="cols">${items.map(([t, p, f]) => `<div class="tile"><b>${t}</b>Chọn <a href="detail.html?id=${p.id}"><b class="inline">${p.name}</b></a>: ${f(p)}. Đổi lại: ${p.con}.</div>`).join('')}</div>`;
  }

  if (page === 'compare') {
    let onlyDiff = true;
    repaint = () => {
      const list = chosen.map(byId);
      const rest = PHONES.filter(p => rankable(p) && !chosen.includes(p.id));
      const picker = chosen.length < 3 ? `<section class="box"><h2>${list.length < 2 ? 'Chọn máy để so sánh (cần ít nhất 2, tối đa 3)' : 'Thêm máy thứ 3'}</h2><div class="picker">${rest.map(p => `<button type="button" class="btn outline" data-add="${p.id}"><img class="mini" src="${p.img}" alt="">+ ${p.name.replace('Smartphone ', '')}</button>`).join('')}</div></section>` : '';
      $('#view').innerHTML = `<p class="crumb"><a href="index.html">Trang chủ</a> / <a href="results.html">Kết quả</a> / So sánh</p>
        <div class="head"><h1>So sánh ${list.length || ''} điện thoại</h1>${list.length >= 2 ? actions() : ''}</div>
        <p class="meta">Dòng tô xanh là máy tốt nhất ở tiêu chí đó. Tiêu chí bạn ưu tiên được đưa lên đầu. Dữ liệu tham khảo và DEMO.</p>
        ${list.length ? `<div class="picker" style="margin-top:16px">${list.map(p => `<button type="button" class="btn ghost" data-add="${p.id}">${p.name} ✕</button>`).join('')}</div>` : ''}
        ${list.length < 2 ? `<p class="box">Đã chọn ${list.length}/3 máy. Chọn thêm ít nhất ${2 - list.length} máy để xem bảng so sánh.</p>`
          : `<section class="box"><label class="toggle"><input type="checkbox" id="diff" ${onlyDiff ? 'checked' : ''}> Chỉ hiện điểm khác biệt</label>${table(list, state, onlyDiff)}</section>
             <section class="box"><h2>Máy nào hợp với bạn?</h2>${verdicts(list)}</section>`}
        ${picker}`;
      $('#diff')?.addEventListener('change', e => { onlyDiff = e.target.checked; repaint(); });
      bindShare(() => chosen);
    };
    repaint();
  }

  /* ================= trang người nhận ================= */
  if (page === 'share') {
    addEventListener('hashchange', () => location.reload());
    let data = null;
    try { data = JSON.parse(decodeURIComponent(location.hash.replace(/^#d=/, ''))); } catch (e) {}
    const ids = Array.isArray(data?.ids) ? [...new Set(data.ids)].filter(byId).slice(0, 3) : [];
    if (!ids.length) {
      $('#view').innerHTML = '<h1>Link chia sẻ không hợp lệ</h1><p class="box">Link bị thiếu hoặc đã bị cắt. Hãy nhờ người gửi sao chép lại.</p><p style="margin-top:16px"><a class="btn primary" href="budget.html">Tự làm khảo sát →</a></p>';
    } else {
      const s = clean(data.s);
      const list = ids.map(byId), w = weights(s);
      $('#view').innerHTML = `<span class="pill">Được chia sẻ với bạn</span>
        <h1>${ids.length > 1 ? ids.length + ' điện thoại đang được cân nhắc' : list[0].name}</h1>
        <p class="meta">Bạn đang xem bản chỉ đọc. Giá chỉ để tham khảo.</p>
        <section class="box"><h2>Tiêu chí của người gửi</h2>${criteria(s)}</section>
        <div class="phones">${list.map((p, i) => card({ p, price: price(p), score: rankable(p) ? score(p, w) : 0 }, s, { rank: i + 1, readonly: true })).join('')}</div>
        ${list.length > 1 ? `<section class="box"><h2>Điểm khác biệt</h2>${table(list, s, true)}</section>` : ''}
        <div class="share-actions"><button type="button" class="btn primary" id="adopt">Mở tiêu chí này để xem tiếp</button><a class="btn outline" href="budget.html">Tự làm khảo sát</a></div>`;
      $$('#view .compare a').forEach(a => a.removeAttribute('href'));
      $('#adopt').addEventListener('click', () => {
        state = s; save(); store.set('it43-compare', ids);
        location.href = ids.length > 1 ? 'compare.html' : 'detail.html?id=' + ids[0];
      });
    }
  }
})();

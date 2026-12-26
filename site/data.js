/* DỮ LIỆU MẪU (DEMO) – tên máy, thông số, điểm và giá đều giả định, không phải giá thị trường. */
window.DATA_DATE = '2026-11-10';

/* s: điểm thành phần 0–10 · offers: [nhà bán, giá (đồng) hoặc null, ngày cập nhật] */
window.PHONES = (() => {
  const offers = (price, stale) => [
    ['Nhà bán A', price, '2026-11-10'],
    ['Nhà bán B', price + 200000, '2026-11-09'],
    ['Nhà bán C', stale || price + 400000, stale ? '2026-11-01' : '2026-11-08'],
    ['Nhà bán D', null, null]
  ];
  const p = (id, name, os, ram, price, s, spec, con, stale) => ({ id, name, os, ram, s, ...spec, con, offers: offers(price, stale) });
  return [
    p('alpha', 'Smartphone Alpha Pro 5G', 'Android', '8GB/256GB', 13490000,
      { camera: 10, pin: 9, perf: 9, support: 9, screen: 9, compact: 7 },
      { cam: '50MP, chống rung OIS', battery: 5000, days: 1.5, watt: 25, minutes: 80, chip: 'Snapdragon 7+ Gen 2', display: '6,7" · 120Hz', weight: 190, years: 4 },
      'sạc 25W, lâu hơn máy cùng tầm giá', 12990000),
    p('beta', 'Smartphone Beta Plus', 'Android', '12GB/256GB', 14290000,
      { camera: 8, pin: 10, perf: 9, support: 9, screen: 9, compact: 5 },
      { cam: '50MP', battery: 5500, days: 2, watt: 67, minutes: 40, chip: 'Dimensity 8200', display: '6,8" · 120Hz', weight: 205, years: 4 },
      'nặng 205 g, cầm lâu hơi mỏi'),
    p('gamma', 'Smartphone Gamma Lite', 'Android', '8GB/128GB', 11190000,
      { camera: 8, pin: 9, perf: 8, support: 9.5, screen: 9, compact: 10 },
      { cam: '48MP', battery: 4700, days: 1, watt: 33, minutes: 60, chip: 'Snapdragon 6 Gen 1', display: '6,3" · 120Hz', weight: 172, years: 4 },
      'bộ nhớ 128GB, không có khe thẻ nhớ'),
    p('delta', 'Smartphone Delta Max', 'Android', '12GB/512GB', 18990000,
      { camera: 10, pin: 9, perf: 10, support: 10, screen: 10, compact: 4 },
      { cam: '200MP, OIS, tele 3x', battery: 5000, days: 1.5, watt: 45, minutes: 65, chip: 'Snapdragon 8 Gen 3', display: '6,8" · 120Hz', weight: 228, years: 7 },
      'to và nặng 228 g'),
    p('epsilon', 'Smartphone Epsilon One', 'Android', '4GB/128GB', 4290000,
      { camera: 5, pin: 9, perf: 4, support: 5, screen: 5, compact: 6 },
      { cam: '50MP', battery: 5000, days: 2, watt: 18, minutes: 120, chip: 'Helio G85', display: '6,6" · 90Hz', weight: 192, years: 2 },
      'mở nhiều ứng dụng sẽ chậm'),
    p('kappa', 'Smartphone Kappa Care', 'Android', '6GB/128GB', 4890000,
      { camera: 6, pin: 8, perf: 5, support: 7, screen: 6, compact: 8 },
      { cam: '50MP', battery: 5000, days: 2, watt: 25, minutes: 90, chip: 'Exynos 1280', display: '6,4" · 90Hz, loa kép, chế độ chữ to', weight: 180, years: 4 },
      'camera chụp tối còn nhiễu'),
    p('zeta', 'Smartphone Zeta SE', 'Android', '8GB/128GB', 6990000,
      { camera: 7, pin: 9, perf: 6, support: 7, screen: 7, compact: 7 },
      { cam: '64MP', battery: 5000, days: 2, watt: 33, minutes: 70, chip: 'Snapdragon 695', display: '6,5" · 120Hz', weight: 185, years: 3 },
      'chơi game nặng không mượt'),
    p('eta', 'Smartphone Eta Neo', 'Android', '8GB/256GB', 9490000,
      { camera: 8, pin: 8, perf: 8, support: 8, screen: 8, compact: 8 },
      { cam: '50MP, OIS', battery: 4800, days: 1.5, watt: 44, minutes: 55, chip: 'Dimensity 7200', display: '6,4" · 120Hz', weight: 178, years: 4 },
      'không có chống nước'),
    p('theta', 'Smartphone Theta Power', 'Android', '8GB/256GB', 8290000,
      { camera: 6, pin: 10, perf: 7, support: 6, screen: 7, compact: 4 },
      { cam: '50MP', battery: 6000, days: 2.5, watt: 45, minutes: 75, chip: 'Dimensity 7050', display: '6,7" · 120Hz', weight: 215, years: 2 },
      'nặng 215 g, cập nhật phần mềm ngắn'),
    p('iota', 'Smartphone Iota (iOS)', 'iOS', '6GB/128GB', 15990000,
      { camera: 9, pin: 7, perf: 10, support: 10, screen: 8, compact: 10 },
      { cam: '48MP, OIS', battery: 3300, days: 1, watt: 20, minutes: 90, chip: 'Chip A-series', display: '6,1" · 60Hz', weight: 171, years: 6 },
      'pin chỉ đủ khoảng 1 ngày'),
    p('lambda', 'Smartphone Lambda Pro (iOS)', 'iOS', '8GB/256GB', 24990000,
      { camera: 10, pin: 9, perf: 10, support: 10, screen: 10, compact: 6 },
      { cam: '48MP, OIS, tele 5x', battery: 4400, days: 1.5, watt: 27, minutes: 80, chip: 'Chip A-series Pro', display: '6,7" · 120Hz', weight: 221, years: 7 },
      'giá cao, nặng 221 g'),
    /* thiếu trên 20% dữ liệu → không được xếp hạng */
    p('mu', 'Smartphone Mu X', 'Android', '8GB/128GB', 7490000,
      { camera: null, pin: null, perf: 7, support: null, screen: 7, compact: 7 },
      { cam: 'Chưa có dữ liệu', battery: null, days: null, watt: null, minutes: null, chip: 'Dimensity 6080', display: '6,6" · 90Hz', weight: 190, years: null },
      'thiếu dữ liệu pin, camera')
  ];
})();

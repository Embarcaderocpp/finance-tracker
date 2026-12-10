"use strict";

const icons = {
  logo: '<path fill="currentColor" stroke="none" d="M1 18 10 4h4L5 18zm7 0 9-14h4l-9 14zm7 0 7-11v7l-3 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
  arrow: '<path d="M6 17 18 5M8 5h10v10"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 17h6"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="14" rx="4"/><path d="M5 6V5l12-3v4m4 5h-5v4h5"/>',
  chart: '<path d="M4 20V12m7 8V4m7 16V9" stroke-width="2.5"/>',
  basket: '<path d="m3 9 2 11h14l2-11zM8 10l4-7 4 7m-6 3v4m4-4v4"/>',
  cup: '<path d="M4 6h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 7h2a3 3 0 0 1 0 6h-2M3 21h16"/>',
  taxi: '<path d="m3 12 3-7h12l3 7v7H3zM4 12h16m-14 3h2m8 0h2"/>',
  bag: '<path d="M4 8h16l-1 13H5zM8 9V7a4 4 0 0 1 8 0v2"/>',
  work: '<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4h8v3M3 12q9 5 18 0"/>',
  music:
    '<path d="M8 17V6l12-3v11M8 7l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>',
};
function icon(name) {
  return (
    '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">' +
    icons[name] +
    "</svg>"
  );
}
const types = {
  food: ["Продукты", "basket", "#d9edbd"],
  cafe: ["Кафе", "cup", "#edcfaa"],
  travel: ["Транспорт", "taxi", "#f5e278"],
  shop: ["Покупки", "bag", "#ded5f2"],
  media: ["Подписки", "music", "#bedbd7"],
  salary: ["Зарплата", "work", "#cedbd4"],
  other: ["Прочее", "wallet", "#dddcd5"],
};
const monthShort = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];
const monthFull = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];
const rub = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const fmt = (n) => rub.format(n);
const money = (n) => fmt(n / 100) + " ₽";
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => d.toISOString().slice(0, 10);
const stamp = (year, month, day) => new Date(Date.UTC(year, month, day));
const dateOf = (t) => new Date(t + "T00:00:00Z");
const safe = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const seeds = [];
const monthlySpend = [31640, 45200, 35400, 64350, 38780, 48560];
const monthlyIncome = [72000, 76000, 80500, 84200, 85000, 92400];
monthlySpend.forEach((value, i) => {
  const post = (day, title, cat, amount, kind) =>
    seeds.push({
      date: "2026-" + pad(i + 1) + "-" + pad(day),
      title,
      cat,
      amount: amount * 100,
      kind,
    });
  const allocations = [
    [2, "Перекрёсток", "food", 0.14],
    [5, "Яндекс Плюс", "media", 0.012],
    [9, "Lamoda", "shop", 0.26],
    [13, "Лента", "food", 0.18],
    [17, "Кофемания", "cafe", 0.08],
    [21, "Метро", "travel", 0.065],
    [24, "Ozon", "shop", 0.13],
    [26, "Яндекс Go", "travel", 0.052],
    [27, "Surf Coffee", "cafe", 0.025],
  ];
  let used = 0;
  allocations.forEach(([d, t, c, p]) => {
    const amount = Math.round(value * p);
    used += amount;
    post(d, t, c, amount, "expense");
  });
  post(28, "ВкусВилл", "food", value - used, "expense");
  post(10, "Аванс", "salary", Math.round(monthlyIncome[i] * 0.4), "income");
  post(
    25,
    "Зарплата",
    "salary",
    monthlyIncome[i] - Math.round(monthlyIncome[i] * 0.4),
    "income",
  );
});
const key = "spektr.operations.v1";
function readSaved() {
  try {
    const entries = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(entries)
      ? entries.filter(
          (x) =>
            x &&
            Number.isSafeInteger(x.amount) &&
            x.amount > 0 &&
            typeof x.title === "string" &&
            typeof x.date === "string" &&
            /^\d{4}-\d\d-\d\d$/.test(x.date) &&
            Object.prototype.hasOwnProperty.call(types, x.cat) &&
            ["expense", "income"].includes(x.kind),
        )
      : [];
  } catch {
    return [];
  }
}
let saved = readSaved(),
  rows = [];
function refresh() {
  rows = [...seeds, ...saved].sort((a, b) => b.date.localeCompare(a.date));
}
refresh();
const current = () => dateOf(rows[0].date);
const months = (count) =>
  Array.from({ length: count }, (_, i) =>
    stamp(
      current().getUTCFullYear(),
      current().getUTCMonth() - count + 1 + i,
      1,
    ),
  );
const monthKey = (d) => iso(d).slice(0, 7);
const inMonth = (d, kind) =>
  rows.filter((r) => r.kind === kind && r.date.startsWith(monthKey(d)));
const sum = (arr) => arr.reduce((v, r) => v + r.amount, 0);
const total = (d, k) => sum(inMonth(d, k));
const state = { screen: "home", period: 2, kind: "expense", month: 5 };
const app = document.querySelector("#app"),
  sheet = document.querySelector("#sheet");
const round = (action, symbol, label) =>
  '<button class="round" data-act="' +
  action +
  '" aria-label="' +
  label +
  '">' +
  icon(symbol) +
  "</button>";
function change(a, b) {
  if (!b) return "—";
  const v = ((a - b) / b) * 100;
  return (v >= 0 ? "+" : "−") + fmt(Math.abs(Math.round(v * 10) / 10)) + "%";
}
function tag(text) {
  return '<div class="kicker">' + text + "</div>";
}
function tile(kind, label, light) {
  const [prev, now] = months(2),
    n = total(now, kind),
    p = total(prev, kind);
  return (
    '<button class="tile ' +
    (light ? "lime" : "") +
    '" data-act="' +
    kind +
    '"><div class="delta"><span class="disc">' +
    icon(n >= p ? "up" : "down") +
    "</span>" +
    change(n, p) +
    '</div><div><div class="figure">' +
    fmt(n / 100) +
    ' <span class="unit">₽</span></div><div class="tilefoot">' +
    tag(label) +
    icon("arrow") +
    "</div></div></button>"
  );
}
function entries(list, count) {
  return (
    '<div class="list">' +
    (list.length
      ? list
          .slice(0, count)
          .map((r) => {
            const [category, symbol, color] = types[r.cat],
              d = dateOf(r.date);
            return (
              '<button class="entry" data-act="item" data-id="' +
              rows.indexOf(r) +
              '"><span class="mark" style="background:' +
              color +
              '">' +
              icon(symbol) +
              "</span><span><strong>" +
              safe(r.title) +
              "</strong><small>" +
              d.getUTCDate() +
              " " +
              monthShort[d.getUTCMonth()] +
              " · " +
              category +
              '</small></span><span class="mononum ' +
              (r.kind === "income" ? "pos" : "") +
              '">' +
              (r.kind === "income" ? "+" : "−") +
              money(r.amount) +
              "</span></button>"
            );
          })
          .join("")
      : '<p class="empty">В этом месяце операций пока нет.</p>') +
    "</div>"
  );
}
function chart(points, labels, light) {
  const w = 336,
    h = 163,
    xmin = 39,
    xmax = 325,
    top = 15,
    base = 136;
  const span = Math.max(100, Math.max(...points)) / 3;
  const scale = 10 ** Math.floor(Math.log10(span));
  const max = 3 * scale * Math.ceil(span / scale);
  const xy = points.map((v, i) => [
    xmin + ((xmax - xmin) * i) / Math.max(1, points.length - 1),
    base - ((base - top) * v) / max,
  ]);
  let path = "M" + xy[0].join(" ");
  for (let i = 1; i < xy.length; i++) {
    const [x0, y0] = xy[i - 1],
      [x1, y1] = xy[i],
      mid = (x0 + x1) / 2;
    path += " C" + mid + " " + y0 + " " + mid + " " + y1 + " " + x1 + " " + y1;
  }
  const line = light ? "#30351c" : "#efff79",
    grid = light ? "#bdc963" : "#353731";
  const spot = light ? xy.length - 1 : points.indexOf(Math.max(...points));
  const [cx, cy] = xy[spot];
  let svg =
    '<svg class="plot" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" role="img" aria-label="' +
    safe(labels.map((label, i) => label + " " + money(points[i])).join(", ")) +
    '"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#eaff69" stop-opacity=".64"/><stop offset="1" stop-color="#eaff69" stop-opacity=".015"/></linearGradient></defs>';
  for (let i = 0; i < 4; i++) {
    const y = top + ((base - top) * i) / 3,
      v = (max * (1 - i / 3)) / 100;
    svg +=
      '<path stroke="' +
      grid +
      '" stroke-dasharray="3 4" d="M' +
      xmin +
      " " +
      y +
      "H" +
      xmax +
      '"/><text x="0" y="' +
      (y + 3) +
      '">' +
      (v >= 1000 ? fmt(Math.round(v / 100) / 10) + "к" : fmt(Math.round(v))) +
      "</text>";
  }
  xy.forEach(([x], i) => {
    if (!light)
      svg +=
        '<path stroke="' +
        grid +
        '" stroke-dasharray="3 5" d="M' +
        x +
        " " +
        top +
        "V" +
        base +
        '"/>';
    if (labels.length <= 7 || i % 2 === 1)
      svg +=
        '<text x="' +
        x +
        '" y="156" text-anchor="middle">' +
        labels[i] +
        "</text>";
  });
  if (!light)
    svg +=
      '<path fill="url(#wash)" d="' +
      path +
      " L" +
      xmax +
      " " +
      base +
      "H" +
      xmin +
      'Z"/><path stroke="#b3b69f" d="M' +
      cx +
      " " +
      top +
      "V" +
      base +
      '"/>';
  return (
    svg +
    '<path d="' +
    path +
    '" stroke="' +
    line +
    '" stroke-width="2" ' +
    (light ? 'stroke-dasharray="5 5"' : "") +
    ' fill="none"/><circle cx="' +
    cx +
    '" cy="' +
    cy +
    '" r="4.3" fill="#171916" stroke="' +
    (light ? line : "#f4f5ea") +
    '" stroke-width="1.7"/></svg>'
  );
}
function buckets() {
  const now = current(),
    p = state.period;
  if (p >= 2) {
    const m = months(p === 2 ? 6 : 12);
    return [
      m.map((d) => total(d, "expense")),
      m.map((d) => monthShort[d.getUTCMonth()]),
    ];
  }
  const n = p === 0 ? 7 : 6,
    step = p === 0 ? 1 : 5,
    end = dateOf(iso(now));
  const days = Array.from(
    { length: n },
    (_, i) => new Date(+end - (n - i - 1) * step * 86400000),
  );
  return [
    days.map((d) =>
      sum(
        rows.filter(
          (r) =>
            r.kind === "expense" &&
            r.date <= iso(d) &&
            r.date > iso(new Date(+d - step * 86400000)),
        ),
      ),
    ),
    days.map((d) => pad(d.getUTCDate()) + "." + pad(d.getUTCMonth() + 1)),
  ];
}
function home() {
  const [values, labels] = buckets();
  return (
    "<header><h1>Мои финансы</h1>" +
    round("add", "plus", "Добавить операцию") +
    '</header><div class="cards">' +
    tile("income", "Доходы", true) +
    tile("expense", "Расходы", false) +
    '</div><section><h2>Динамика расходов</h2><div class="pills">' +
    ["7 дней", "30 дней", "6 мес", "1 год"]
      .map(
        (v, i) =>
          '<button class="chip ' +
          (i === state.period ? "on" : "") +
          '" data-act="period" aria-pressed="' +
          (i === state.period) +
          '" data-id="' +
          i +
          '">' +
          v +
          "</button>",
      )
      .join("") +
    '</div><div class="spread meterhead"><span class="amount">' +
    money(Math.max(...values)) +
    '</span><span class="micro">Пик за период</span></div>' +
    chart(values, labels, false) +
    '</section><section><div class="sectionline"><h2>Операции</h2><button class="micro" data-act="all">Все ↗</button></div>' +
    entries(rows, 3) +
    "</section>"
  );
}
function details() {
  const now = current(),
    items = inMonth(now, "expense"),
    value = sum(items);
  const endDay = now.getUTCDate(),
    days = Array.from(
      { length: 6 },
      (_, i) => 1 + Math.round(((endDay - 1) * i) / 5),
    );
  const cats = Object.keys(types)
    .map((c) => [c, sum(items.filter((r) => r.cat === c))])
    .sort((a, b) => b[1] - a[1]);
  const vals = months(6).map((m) => total(m, "expense"));
  return (
    "<header><h1>Расходы</h1>" +
    round("home", "back", "К обзору") +
    "</header>" +
    tag("Потрачено за месяц") +
    '<div class="detailtotal mononum">' +
    fmt(value / 100) +
    ' <span class="unit">₽</span></div><div class="chartcard">' +
    tag("Расходы нарастающим итогом") +
    chart(
      days.map((d) => sum(items.filter((r) => +r.date.slice(8) <= d))),
      days.map((d) => pad(d) + "." + pad(now.getUTCMonth() + 1)),
      true,
    ) +
    '</div><div class="detailgrid"><div class="stack"><div class="smalltile">' +
    tag("В день в среднем") +
    '<div class="amount">' +
    money(Math.round(value / endDay)) +
    '</div></div><div class="smalltile">' +
    tag("Операций") +
    '<div class="amount">' +
    items.length +
    '</div></div></div><button class="ice" data-act="analytics"><div class="spread"><strong>Полугодие</strong>' +
    icon("arrow") +
    '</div><div class="spark" aria-hidden="true">' +
    vals
      .map(
        (v) =>
          '<i style="height:' +
          Math.max(2, (100 * v) / Math.max(1, ...vals)) +
          '%"></i>',
      )
      .join("") +
    '</div></button></div><section class="ribbon">' +
    tag("Больше всего расходов") +
    "<strong>" +
    types[cats[0][0]][0] +
    "</strong><p>" +
    money(cats[0][1]) +
    " · " +
    fmt(value ? Math.round((cats[0][1] / value) * 100) : 0) +
    "% за месяц</p></section>"
  );
}
function analytics() {
  const m = months(6),
    i = state.month,
    d = m[i],
    k = state.kind,
    values = m.map((v) => total(v, k)),
    list = inMonth(d, k);
  const prev = stamp(d.getUTCFullYear(), d.getUTCMonth() - 1, 1);
  return (
    "<header><h1>Аналитика</h1>" +
    round("add", "plus", "Добавить операцию") +
    '</header><div class="pills segment">' +
    [
      ["income", "Доходы"],
      ["expense", "Расходы"],
    ]
      .map(
        ([key, v]) =>
          '<button class="chip ' +
          (key === k ? "on" : "") +
          '" aria-pressed="' +
          (key === k) +
          '" data-act="kind" data-id="' +
          key +
          '">' +
          v +
          "</button>",
      )
      .join("") +
    '</div><div class="barbox"><div class="spread"><div class="delta"><span class="disc">' +
    icon(values[i] >= total(prev, k) ? "up" : "down") +
    "</span>" +
    change(values[i], total(prev, k)) +
    '</div><span class="micro">К прошлому месяцу</span></div><div class="highlight mononum">' +
    money(values[i]) +
    "<small>" +
    monthFull[d.getUTCMonth()] +
    '</small></div><div class="bars">' +
    values
      .map(
        (v, j) =>
          '<button class="barbtn ' +
          (i === j ? "selected" : "") +
          '" data-act="month" data-id="' +
          j +
          '" aria-pressed="' +
          (i === j) +
          '" aria-label="' +
          monthFull[m[j].getUTCMonth()] +
          " " +
          money(v) +
          '"><span class="bar" style="height:' +
          Math.max(1, (82 * v) / Math.max(1, ...values)) +
          '%"></span><span class="bar-caption">' +
          monthShort[m[j].getUTCMonth()].toUpperCase() +
          "</span></button>",
      )
      .join("") +
    '</div></div><section><div class="sectionline"><h2>Операции</h2><span class="micro">' +
    monthFull[d.getUTCMonth()] +
    " " +
    d.getUTCFullYear() +
    "</span></div>" +
    entries(list, list.length) +
    "</section>"
  );
}
const nav = [
  ["home", "home", "Обзор"],
  ["detail", "wallet", "Расходы"],
  ["analytics", "chart", "Аналитика"],
];
function render() {
  const now = current();
  app.innerHTML =
    '<div class="shell"><div class="top"><div class="brand">' +
    icon("logo") +
    'СПЕКТР</div><div class="date">' +
    monthFull[now.getUTCMonth()] +
    " / " +
    now.getUTCFullYear() +
    "</div></div>" +
    { home, detail: details, analytics }[state.screen]() +
    '</div><nav class="nav" aria-label="Разделы">' +
    nav
      .map(
        ([page, symbol, label]) =>
          '<button class="navbtn ' +
          (page === state.screen ? "active" : "") +
          '" ' +
          (page === state.screen ? 'aria-current="page"' : "") +
          ' data-act="' +
          page +
          '"><span>' +
          icon(symbol) +
          "</span>" +
          label +
          "</button>",
      )
      .join("") +
    "</nav>";
}
function show(title, html) {
  sheet.innerHTML =
    '<div class="spread"><h2>' +
    safe(title) +
    "</h2>" +
    round("close", "close", "Закрыть") +
    "</div>" +
    html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function add() {
  show(
    "Новая операция",
    '<form id="new"><label>Тип<select name="kind"><option value="expense">Расход</option><option value="income">Доход</option></select></label><label>Название<input name="title" required maxlength="45" placeholder="Например, продукты"></label><label>Сумма, ₽<input name="amount" required inputmode="decimal" placeholder="0,00" maxlength="12"></label><label>Дата<input name="date" type="date" min="2000-01-01" max="2099-12-31" required value="' +
      iso(current()) +
      '"></label><label>Категория<select name="cat">' +
      Object.entries(types)
        .map(([v, [s]]) => '<option value="' + v + '">' + s + "</option>")
        .join("") +
      '</select></label><div class="formerr" role="alert"></div><button class="submit">Сохранить</button></form>',
  );
}
document.addEventListener("submit", (e) => {
  if (e.target.id !== "new") return;
  e.preventDefault();
  const form = e.target,
    data = new FormData(form),
    raw = data.get("amount").trim().replace(",", "."),
    amount = Math.round(Number(raw) * 100),
    title = data.get("title").trim(),
    err = form.querySelector(".formerr");
  if (
    !title ||
    !/^\d+(\.\d{1,2})?$/.test(raw) ||
    amount < 1 ||
    amount > 9999999999
  ) {
    err.textContent = "Укажите название и сумму от 0,01 до 99 999 999,99 ₽.";
    return;
  }
  const updated = [
    ...saved,
    {
      amount,
      title,
      cat: data.get("cat"),
      kind: data.get("kind"),
      date: data.get("date"),
    },
  ];
  try {
    localStorage.setItem(key, JSON.stringify(updated));
  } catch {
    err.textContent = "Не удалось сохранить операцию на устройстве.";
    return;
  }
  saved = updated;
  refresh();
  sheet.close();
  state.screen = "home";
  render();
  window.scrollTo(0, 0);
});
document.addEventListener("change", (e) => {
  if (e.target.name === "kind" && e.target.form)
    e.target.form.elements.cat.value =
      e.target.value === "income" ? "salary" : "food";
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-act]");
  if (!button) return;
  const { act, id } = button.dataset;
  if (act === "close") {
    sheet.close();
    return;
  }
  if (act === "add") {
    add();
    return;
  }
  if (act === "all") {
    show("Все операции", entries(rows, rows.length));
    return;
  }
  if (act === "item") {
    const r = rows[Number(id)];
    show(
      r.title,
      '<p class="monohero">' +
        (r.kind === "income" ? "+" : "−") +
        money(r.amount) +
        '</p><p class="note">' +
        types[r.cat][0] +
        " · " +
        dateOf(r.date).toLocaleDateString("ru-RU", { timeZone: "UTC" }) +
        "</p>",
    );
    return;
  }
  if (act === "period") state.period = Number(id);
  else if (act === "kind") state.kind = id;
  else if (act === "month") state.month = Number(id);
  else {
    if (act === "income") {
      state.kind = "income";
      state.month = 5;
      state.screen = "analytics";
    } else {
      state.screen = act === "expense" ? "detail" : act;
      if (state.screen === "analytics") {
        state.kind = "expense";
        state.month = 5;
      }
    }
    window.scrollTo(0, 0);
  }
  render();
});
window.goBack = () => {
  if (sheet.open) {
    sheet.close();
    return true;
  }
  if (state.screen !== "home") {
    state.screen = "home";
    render();
    window.scrollTo(0, 0);
    return true;
  }
  return false;
};
const initial = new URLSearchParams(location.search).get("screen");
if (nav.some(([s]) => s === initial)) state.screen = initial;
render();
window.addEventListener("storage", (event) => {
  if (event.key === key) {
    saved = readSaved();
    refresh();
    render();
  }
});

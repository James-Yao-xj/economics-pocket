const $ = (s) => document.querySelector(s),
  main = $("main"),
  nav = $("nav"),
  sheet = $("dialog");
const paths = {
  home: "M3 10 12 3l9 7v10H15v-7H9v7H3Z",
  book: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  me: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z",
  star: "m12 2 3.2 6.5 7.2 1-5.2 5.1 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.2-5.1 7.2-1Z",
  wrong: "M6 3h13v18H5V3h1M3 8h4M3 16h4m3-7 5 6m0-6-5 6",
  next: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  check: "m4 12 5 5L20 6",
  cross: "m6 6 12 12M18 6 6 18",
  chart: "M4 20V10h4v10Zm6 0V4h4v16Zm6 0V8h4v12Z",
  calc: "M5 2H19V22H5ZM8 7H16M9 12h.5m5 0h.5M9 17h.5m5 0h.5",
  edit: "m4 16 13-13 4 4-13 13-5 1Zm10-10 4 4",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  flame: "M12 2q1 6-5 9l-1-4C-3 24 25 28 20 11q-1-5-8-9Z",
  shuffle:
    "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",
};
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
const key = "econ-pocket-1",
  date = (offset = 0) => {
    let d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString("sv-SE");
  };
let s = { goal: 10, records: {}, days: {}, vol: "上册" },
  bank,
  all,
  byId,
  run,
  tab = "home",
  filter = "全部",
  query = "",
  timer;
try {
  Object.assign(s, JSON.parse(localStorage.getItem(key)));
} catch {}
function toast(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2000);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    toast("无法保存，请检查浏览器存储空间");
  }
}
const rec = (q) => s.records[q.id] || {},
  done = (q) => !!rec(q).result,
  wrong = (q) => rec(q).result === "wrong",
  star = (q) => rec(q).star;
const today = () => Object.keys(s.days[date()] || {}).length;
function streak() {
  let i = s.days[date()] ? 0 : 1,
    n = 0;
  while (s.days[date(-i++)]) n++;
  return n;
}
const groups = ["概念选择题", "应用题", "计算题"];
const pdf =
  '<a class="pdf" href="economics.pdf?v=original16b" download="经济学原理-计算题原题与参考解.pdf">' +
  icon("down") +
  "计算大题不会？看这！</a>";
const bar = (p) =>
  '<div class="track"><i style="width:' +
  Math.min(100, p * 100) +
  '%"></i></div>';
const btn = (a, t, c = "", label = "") =>
  '<button class="' +
  c +
  '" data-a="' +
  a +
  '" ' +
  (label ? 'aria-label="' + label + '"' : "") +
  ">" +
  t +
  "</button>";
function page(t) {
  preview.disconnect();
  $("#toast").textContent = "";
  tab = t;
  run = null;
  nav.hidden = false;
  nav.innerHTML = ["home", "book", "me"]
    .map((v, i) =>
      btn(v, icon(v) + ["学习", "题库", "我的"][i], tab === v ? "active" : ""),
    )
    .join("");
  if (t === "home") home();
  if (t === "book") library();
  if (t === "me") profile();
  scrollTo(0, 0);
}
function home() {
  let n = today();
  main.innerHTML =
    "<header><h1>经济学原理</h1>" +
    btn("me", icon("flame") + "连续学习 " + streak() + " 天", "streak") +
    "</header>" +
    '<section class="hero"><img src="bird.svg?v=pop1" alt=""><div class="daily">' +
    btn("goal", "今日目标 " + icon("edit")) +
    '<div class="score">' +
    n +
    " <small>/ " +
    s.goal +
    " 题</small></div>" +
    bar(n / s.goal) +
    "</div>" +
    btn(
      "daily",
      (n >= s.goal ? "再练一组" : n ? "继续练习" : "开始练习") + icon("arrow"),
      "primary",
    ) +
    "</section>" +
    '<div class="pairs">' +
    [
      ["wrong", "错题本", wrong],
      ["star", "我的收藏", star],
    ]
      .map(([a, t, f]) =>
        btn(
          a,
          "<i>" +
            icon(a) +
            "</i><span>" +
            t +
            "<small>" +
            all.filter(f).length +
            " 题</small></span>",
          a,
        ),
      )
      .join("") +
    "</div>" +
    '<header><h2>分册练习</h2><div class="seg">' +
    ["上册", "下册"]
      .map((v) => btn(v, v, s.vol === v ? "selected" : ""))
      .join("") +
    "</div></header>" +
    '<div class="rows">' +
    groups
      .map((g, i) => {
        let qs = all.filter((q) => q.group === s.vol + " · " + g),
          count = qs.filter(done).length;
        return btn(
          "group" + i,
          "<i>" +
            icon(["book", "chart", "calc"][i]) +
            "</i><span>" +
            g +
            bar(count / qs.length) +
            "</span><small>" +
            count +
            " / " +
            qs.length +
            "</small>" +
            icon("next"),
          "row",
        );
      })
      .join("") +
    "</div>" +
    pdf;
}
function profile() {
  let total = all.filter(done).length,
    good = total - all.filter(wrong).length;
  main.innerHTML =
    '<header><h1>我的学习</h1></header><section class="stats"><h2>累计完成 ' +
    total +
    " / " +
    all.length +
    "</h2>" +
    bar(total / all.length) +
    "<p>已掌握 " +
    good +
    " 题　·　待复习 " +
    (total - good) +
    ' 题</p></section><h2>近七天</h2><div class="week">' +
    Array.from({ length: 7 }, (_, i) => {
      let d = date(i - 6),
        n = Object.keys(s.days[d] || {}).length;
      return (
        "<div><b>" +
        n +
        '</b><i style="height:' +
        Math.max(3, 68 * Math.min(n / s.goal, 1)) +
        'px"></i>' +
        (i === 6 ? "今天" : d.slice(-2) + "日") +
        "</div>"
      );
    }).join("") +
    '</div><div class="rows">' +
    btn("goal", "每日目标　" + s.goal + " 题" + icon("next"), "row") +
    btn("wrong", "错题本" + icon("next"), "row") +
    btn("star", "我的收藏" + icon("next"), "row") +
    "</div>" +
    pdf +
    '<p class="note">每天重复练同一道题只计一次。学习进度仅保存在当前浏览器，与原站分开记录。</p>';
}
function library() {
  main.innerHTML =
    "<header><h1>全部题库</h1>" +
    btn("shuffle", icon("shuffle") + "随机练习", "text") +
    '</header><label class="search">' +
    icon("search") +
    '<input type="search" placeholder="搜索题号、上1、下5 或关键词" aria-label="搜索题库"></label><div class="filters">' +
    ["全部", "未练习", "错题", "收藏", "计算题"]
      .map((v) => btn("f" + v, v, filter === v ? "selected" : ""))
      .join("") +
    '</div><div id="list"></div>';
  const input = $("input");
  input.value = query;
  input.oninput = () => {
    query = input.value;
    list();
  };
  list();
}
function filtered() {
  const term = query.trim().normalize("NFKC").replace(/\s/g, "");
  return all.filter(
    (q) =>
      ({
        全部: true,
        未练习: !done(q),
        错题: wrong(q),
        收藏: star(q),
        计算题: q.kind === "essay",
      })[filter] &&
      (/^[上下]?\d+$/.test(term)
        ? q.id === term.replace("上", "e").replace("下", "l")
        : (q.title + q.text + q.group)
            .replace(/\s/g, "")
            .toLowerCase()
            .includes(term.toLowerCase())),
  );
}
function title(q) {
  return q.kind === "essay"
    ? q.group[0] + q.number + " · " + q.title
    : "第 " + q.number + " 题 · " + q.group;
}
const preview = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        target.replaceChildren(
          rich(byId[target.dataset.id].body.replaceAll("$$", "$")),
        );
        preview.unobserve(target);
      }
  },
  { rootMargin: "400px" },
);
function list() {
  preview.disconnect();
  let qs = filtered(),
    list = $("#list");
  list.innerHTML = "<small>共 " + qs.length + " 题</small>";
  qs.forEach((q) => {
    const el = document.createElement("button");
    el.className = "item";
    el.dataset.a = "q" + q.id;
    el.innerHTML =
      "<small>" +
      title(q) +
      (star(q) ? "　★" : "") +
      '</small><b class="' +
      (wrong(q) ? "red" : "") +
      '">' +
      (done(q) ? (wrong(q) ? "待复习" : "已掌握") : "") +
      "</b>";
    const p = document.createElement("p");
    p.textContent = q.title;
    el.append(p);
    list.append(el);
    if (q.body.includes("$")) {
      p.dataset.id = q.id;
      preview.observe(p);
    } else p.textContent = q.body;
  });
  if (!qs.length)
    list.insertAdjacentHTML(
      "beforeend",
      '<p class="empty">没有匹配的题目，试试其他筛选条件。</p>',
    );
}
function shuffle(qs) {
  for (let i = qs.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [qs[i], qs[j]] = [qs[j], qs[i]];
  }
  return qs;
}
function start(qs, name) {
  if (!qs.length) {
    toast(
      name === "错题本"
        ? "还没有错题，先练一组吧"
        : name === "我的收藏"
          ? "点题目右上角的星标即可收藏"
          : "当前没有可练习的题目",
    );
    return;
  }
  run = {
    ids: qs.map((q) => q.id),
    pos: 0,
    name,
    answers: {},
    origin: tab,
    y: scrollY,
  };
  history.pushState({ quiz: true }, "", "#practice");
  show();
}
function show() {
  $("#toast").textContent = "";
  preview.disconnect();
  nav.hidden = true;
  scrollTo(0, 0);
  const q = byId[run.ids[run.pos]],
    a = run.answers[q.id],
    essay = q.kind === "essay";
  main.innerHTML =
    '<div class="quiz"><header>' +
    btn("exit", icon("back"), "square", "退出练习") +
    "<strong>" +
    run.name +
    "　" +
    (run.pos + 1) +
    " / " +
    run.ids.length +
    "</strong>" +
    btn(
      "mark",
      icon("star"),
      "square " + (star(q) ? "marked" : ""),
      star(q) ? "取消收藏" : "收藏",
    ) +
    "</header>" +
    bar((run.pos + (a ? 1 : 0)) / run.ids.length) +
    "<article><small>" +
    title(q) +
    '</small><div id="body"></div><div id="opts"></div><div id="result" aria-live="polite"></div></article><footer></footer></div>';
  $("#body").append(contextBlock(bank, q), rich(q.body));
  if (essay) {
    $("#opts").innerHTML =
      '<textarea placeholder="写下思路或计算过程，自动保存…" aria-label="草稿"></textarea>' +
      pdf;
    $("textarea").value = rec(q).draft || "";
    $("textarea").oninput = (e) => {
      s.records[q.id] = { ...rec(q), draft: e.target.value };
      save();
    };
  } else
    q.options.forEach((o, i) => {
      let k = "ABCD"[i],
        el = document.createElement("button");
      el.dataset.a = "ans" + k;
      el.innerHTML = "<b>" + k + "</b>";
      el.append(rich(o));
      $("#opts").append(el);
    });
  feedback();
}
function feedback() {
  let q = byId[run.ids[run.pos]],
    a = run.answers[q.id],
    essay = q.kind === "essay",
    revealed = a || run.reveal;
  const footer = $("footer");
  footer.innerHTML =
    btn("prev", icon("back"), "square", "上一题") +
    (revealed && !a
      ? btn("bad", "没掌握", "secondary") + btn("good", "已掌握", "primary")
      : btn(
          "next",
          a
            ? run.pos === run.ids.length - 1
              ? "查看结果"
              : "下一题"
            : essay
              ? "查看参考解"
              : "跳过",
          a || essay ? "primary" : "secondary",
        ));
  footer.firstChild.disabled = !run.pos;
  if (!revealed) return;
  $(".quiz .track i").style.width =
    ((run.pos + 1) / run.ids.length) * 100 + "%";
  for (const el of $("#opts").children) {
    if (essay) break;
    let k = el.dataset.a.slice(-1);
    el.disabled = true;
    if (k === q.answer || k === a.pick) {
      el.className = k === q.answer ? "correct" : "incorrect";
      el.insertAdjacentHTML(
        "beforeend",
        icon(k === q.answer ? "check" : "cross"),
      );
    }
  }
  const result = $("#result");
  result.innerHTML =
    '<h3 class="' +
    (a && !a.ok ? "red" : "") +
    '">' +
    (essay
      ? "参考解答"
      : a.ok
        ? "回答正确"
        : "正确答案 " + q.answer + "　·　已加入错题本") +
    "</h3>";
  result.append(explain(q));
  const offset = result.getBoundingClientRect().top;
  if (essay) result.scrollIntoView({ block: "start" });
  else if (offset > innerHeight - 235)
    scrollBy({
      top: offset - innerHeight + 235,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
}
function answer(ok, pick) {
  let q = byId[run.ids[run.pos]];
  if (run.answers[q.id]) return;
  run.answers[q.id] = { ok, pick };
  s.records[q.id] = { ...rec(q), result: ok ? "correct" : "wrong" };
  (s.days[date()] ??= {})[q.id] = true;
  save();
  feedback();
  if (q.kind === "essay") advance();
}
function advance() {
  run.reveal = false;
  if (++run.pos < run.ids.length) {
    show();
    return;
  }
  let a = Object.values(run.answers),
    good = a.filter((v) => v.ok).length;
  main.innerHTML =
    '<section class="end"><img src="bird.svg?v=pop1" alt=""><h1>本组练习结束</h1><p>掌握 ' +
    good +
    "　·　待复习 " +
    (a.length - good) +
    "　·　跳过 " +
    (run.ids.length - a.length) +
    "</p>" +
    btn("exit", "完成", "primary") +
    (good < run.ids.length ? btn("again", "再练未掌握的题", "secondary") : "") +
    "</section>";
  scrollTo(0, 0);
}
window.onpopstate = () => {
  if (run) {
    let y = run.y;
    page(tab);
    scrollTo(0, y);
  } else if (location.hash) history.replaceState(null, "", location.pathname);
};
document.onclick = (e) => {
  const el = e.target.closest("[data-a]");
  if (!el) return;
  let a = el.dataset.a;
  if (["home", "me", "book"].includes(a)) return page(a);
  if (a === "goal") {
    sheet.innerHTML =
      "<header><h2>每日目标</h2>" +
      btn("close", icon("cross"), "square", "关闭") +
      "</header>" +
      [5, 10, 20, 30, 50]
        .map((v) =>
          btn(
            "goal" + v,
            v + " 题" + (v === s.goal ? icon("check") : ""),
            "row",
          ),
        )
        .join("");
    return sheet.showModal();
  }
  if (a === "close") return sheet.close();
  if (a.startsWith("goal")) {
    s.goal = +a.slice(4);
    save();
    sheet.close();
    return page(tab);
  }
  if (a === "上册" || a === "下册") {
    s.vol = a;
    save();
    return home();
  }
  if (a === "daily") {
    const pool = all.filter((q) => q.options),
      n = today();
    const qs = shuffle(pool).sort((a, b) => rank(a) - rank(b));
    function rank(q) {
      return s.days[date()]?.[q.id] ? 3 : wrong(q) ? 0 : done(q) ? 2 : 1;
    }
    return start(qs.slice(0, n >= s.goal ? s.goal : s.goal - n), "每日练习");
  }
  if (a === "wrong" || a === "star")
    return start(
      all.filter(a === "wrong" ? wrong : star),
      a === "wrong" ? "错题本" : "我的收藏",
    );
  if (a.startsWith("group")) {
    let g = groups[+a.slice(-1)],
      qs = all.filter((q) => q.group === s.vol + " · " + g);
    return start(qs.some((q) => !done(q)) ? qs.filter((q) => !done(q)) : qs, g);
  }
  if (a.startsWith("f")) {
    filter = a.slice(1);
    return library();
  }
  if (a === "shuffle")
    return start(shuffle(filtered()).slice(0, s.goal), "随机练习");
  if (a.startsWith("q"))
    return start(
      filtered().slice(filtered().findIndex((q) => q.id === a.slice(1))),
      "题库练习",
    );
  if (!run) return;
  if (a === "exit") return history.back();
  if (a === "again") {
    run.ids = run.ids.filter((id) => !run.answers[id]?.ok);
    run.pos = 0;
    run.answers = {};
    return show();
  }
  let q = byId[run.ids[run.pos]];
  if (a === "mark") {
    s.records[q.id] = { ...rec(q), star: !star(q) };
    save();
    el.classList.toggle("marked", star(q));
    el.setAttribute("aria-label", star(q) ? "取消收藏" : "收藏");
    return toast(star(q) ? "已收藏" : "已取消收藏");
  }
  if (a === "prev") {
    run.reveal = false;
    run.pos--;
    return show();
  }
  if (a === "next") {
    if (q.kind === "essay" && !run.answers[q.id]) {
      run.reveal = true;
      return feedback();
    }
    return advance();
  }
  if (a === "good" || a === "bad") return answer(a === "good");
  if (a.startsWith("ans")) answer(a.slice(-1) === q.answer, a.slice(-1));
};
fetch("questions.json")
  .then((r) => r.json())
  .then((data) => {
    bank = data;
    all = data.questions;
    all.forEach((q, i) => (q.guideFile = "abc"[Math.floor(i / 138)]));
    byId = Object.fromEntries(all.map((q) => [q.id, q]));
    if (location.hash) history.replaceState(null, "", location.pathname);
    page("home");
  })
  .catch(() => {
    main.innerHTML =
      '<p>题库加载失败，请检查网络。</p><button onclick="location.reload()">重新加载</button>';
  });

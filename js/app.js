/* =====================================================================
   Thiệp cưới Hiền & Lộc — toàn bộ tương tác.
   CHỈNH SỬA NHANH: xem khối CONFIG ngay bên dưới.
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * CONFIG — chỉnh ở đây
   * ------------------------------------------------------------------ */

  // Ngày giờ tổ chức (theo giờ VN +07:00). Đổi cho đúng ngày cưới của bạn.
  var TARGET_DATE = "2027-01-17T11:00:00+07:00";
  var TARGET_NOTE_DONE = "Hôm nay là ngày vui của Thanh Hiền & Đình Lộc. Hẹn gặp bạn nhé!";

  // Google Form (tuỳ chọn). Để trống url -> site tự chuyển sang chế độ
  // "sao chép lời nhắn". Khi có form, điền url + mã entry của từng câu hỏi.
  var RSVP_FORM = {
    url: "",
    fields: { name: "", count: "", events: "", phone: "", note: "" }
  };

  // Câu chuyện (carousel Album). type: "img" hoặc "video".
  // Với video: { type:"video", src:"album/axx.mp4", poster:"album/axx.jpg", cap:"..." }
  var STORY = [
    { type: "img", src: "album/a01.jpg", cap: "Nơi mình bắt đầu gặp nhau." },
    { type: "img", src: "album/a02.jpg", cap: "Những cuộc hẹn đầu tiên." },
    { type: "img", src: "album/a03.jpg", cap: "Thương nhau qua từng mùa." },
    { type: "img", src: "album/a04.jpg", cap: "Cùng nhau đi qua tháng năm." },
    { type: "img", src: "album/a05.jpg", cap: "Một chương mới, cùng nhau." },
    { type: "img", src: "album/a06.jpg", cap: "Từ nay, đường dài có đôi." }
  ];

  // Album ảnh cưới: danh sách [tên-file, width, height]. File gốc wed/<ten>.jpg,
  // thumbnail wed/<ten>t.jpg. Bố cục tự lặp: full-width, rồi cặp ảnh so le.
  var GAL = [
    ["ALB01.png", 480, 720], ["ALB02.png", 480, 720], ["ALB03.png", 480, 720],
     ["ALB11.png", 480, 720], ["ALB12.png", 480, 720], ["ALB13.png", 480, 720],
    ["ALB05.png", 480, 720], ["ALB04.png", 480, 720], ["ALB06.png", 480, 720],
    ["ALB07.png", 480, 720], ["ALB08.png", 480, 720], ["ALB09.png", 480, 720],
    ["ALB10.JPG", 480, 720]
  ];

  // Cẩm nang: ăn gì / địa điểm. Nội dung mẫu — thay bằng gợi ý của bạn.
  function mapUrl(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
  var DISHES = [
    {
      id: "an-sang", name: "Món ăn sáng", what: "Vài quán ăn sáng gần địa điểm tổ chức. [Nội dung mẫu — cập nhật sau.]",
      spots: [
        { n: "[Tên quán 1]", a: "[Địa chỉ quán 1]", q: "Vietnam" },
        { n: "[Tên quán 2]", a: "[Địa chỉ quán 2]", t: "[Ghi chú nhỏ]", q: "Vietnam" }
      ]
    },
    {
      id: "dac-san", name: "Đặc sản địa phương", what: "Một vài món đặc trưng nên thử. [Nội dung mẫu — cập nhật sau.]",
      spots: [
        { n: "[Tên quán]", a: "[Địa chỉ]", q: "Vietnam" }
      ]
    },
    {
      id: "ca-phe", name: "Cà phê, nghỉ chân", what: "Chỗ ngồi nhẹ nhàng chờ đến giờ tiệc. [Nội dung mẫu — cập nhật sau.]",
      spots: [
        { n: "[Tên quán cà phê]", a: "[Địa chỉ]", q: "Vietnam" }
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
  * Disable
  * ------------------------------------------------------------------ */

  const params = new URLSearchParams(window.location.search);
  if (params.get('guests') === 'nha-gai') {
    document.querySelector('.rv.event.e2').style.display = 'none';
    document.querySelector('#r-ev-2').closest('label.chip').style.display = 'none';
    document.querySelector('#r-ev-3').closest('label.chip').style.display = 'none';
  }

  if (params.get('guests') === 'nha-trai') {
    document.querySelector('.rv.event.e1').style.display = 'none';
    document.querySelector('.rv.event.e2 .num').textContent = '01';
    document.querySelector('#r-ev-1').closest('label.chip').style.display = 'none';
    document.querySelector('#r-ev-3').closest('label.chip').style.display = 'none';
  } 



  /* ------------------------------------------------------------------ *
    * Send wedding
    * ------------------------------------------------------------------ */

  const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbyPM6-dj5jdgbN_rSNuA1VKyO5_joIfTbu-uABRVQEU5TP5NlL96pJGEqk4oq57TsqBiw/exec'
  const isSheetsConfigured = Boolean(SHEETS_URL);
  async function postToSheet(payload) {
    if (!SHEETS_URL) throw new Error('Chưa cấu hình Google Sheet (VITE_SHEETS_URL).')
    const res = await fetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || 'Gửi không thành công, vui lòng thử lại.')
    }
    return data
  }
  function submitWish({ name, message }) {
    return postToSheet({ type: 'wish', name, message })
  }
  function submitRsvpWedding({ name, guests, message, phone, events }) {
    console.log(JSON.stringify({ type: 'wedding', name, guests, message, phone, events }) + "DONE");
    return postToSheet({ type: 'wedding', name, guests, message, phone, events })
  }
  function submitRsvp({ name, guests, message }) {
    return postToSheet({ type: 'rsvp', name, guests, message })
  }
  async function fetchWishes() {
    if (!SHEETS_URL) return []
    const url = `${SHEETS_URL}?type=guestbook&t=${Date.now()}`
    const res = await fetch(url, { redirect: 'follow' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || 'Không tải được sổ lưu bút.')
    }
    return Array.isArray(data.wishes) ? data.wishes : []
  }
  function timeAgo(input) {
    const then = input instanceof Date ? input : new Date(input)
    if (isNaN(then.getTime())) return ''
    const sec = Math.max(0, Math.floor((Date.now() - then.getTime()) / 1000))
    if (sec < 60) return 'vừa xong'
    const min = Math.floor(sec / 60)
    if (min < 60) return `${min} phút trước`
    const hour = Math.floor(min / 60)
    if (hour < 24) return `${hour} giờ trước`
    const day = Math.floor(hour / 24)
    if (day < 30) return `${day} ngày trước`
    const month = Math.floor(day / 30)
    if (month < 12) return `${month} tháng trước`
    return `${Math.floor(month / 12)} năm trước`
  }


  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Cover + nhạc ---------- */
  var cover = $("cover");
  var music = $("music"), musicBtn = $("openBtn"), wantMusic = false;
  function setFab(on) { musicBtn.classList.toggle("on", on); musicBtn.setAttribute("aria-label", on ? "Tắt nhạc" : "Bật nhạc"); }
  function playMusic() { var pr; try { pr = music.play(); } catch (e) { } if (pr && pr.then) { pr.then(function () { setFab(true); }, function () { setFab(false); }); } }
  music.addEventListener("pause", function () { setFab(false); });
  music.addEventListener("play", function () { setFab(true); });
  musicBtn.addEventListener("click", function () { if (music.paused) { wantMusic = true; playMusic(); } else { wantMusic = false; music.pause(); } });

  
  $("mo-hop-qua").onclick = function () {
    document.getElementById("lixi").classList.remove("hidden");
  }
  $("dong-hop-qua").onclick = function () {
    document.getElementById("lixi").classList.add("hidden");
  }

  function openCard(instant) {
    musicBtn.hidden = false;
    document.body.classList.remove("locked");
    if (instant) { cover.style.transition = "none"; cover.classList.add("gone"); cover.hidden = true; return; }
    cover.classList.add("opening");
    if (window.__petals) window.__petals.burst();
    setTimeout(function () { cover.classList.add("gone"); }, 380);
    setTimeout(function () { cover.hidden = true; }, 1600);
  }
  var startOnGuide = location.hash === "#cam-nang" || location.hash === "#album-cuoi";
  if (startOnGuide) { openCard(true); } else { document.body.classList.add("locked"); }
  $("openBtn").addEventListener("click", function () { openCard(false); playMusic(); });

  /* Tự mở nhạc khi người dùng truy cập trang.
     Trình duyệt thường chặn autoplay có tiếng trước khi có tương tác, nên:
     (1) thử phát ngay khi tải trang; (2) nếu bị chặn, phát ở lần tương tác
     đầu tiên (chạm/cuộn/bấm phím) bất kỳ trên trang. */
  function autoMusic() { if (wantMusic && music.paused) playMusic(); }
  var KICK_EVENTS = ["pointerdown", "touchstart", "keydown"];
  function removeKick() { KICK_EVENTS.forEach(function (ev) { document.removeEventListener(ev, onKick); }); }
  function onKick() { autoMusic(); if (!music.paused) removeKick(); }
  KICK_EVENTS.forEach(function (ev) { document.addEventListener(ev, onKick, { passive: true }); });
  autoMusic();

  /* ---------- Đếm ngược ---------- */
  var target = new Date(TARGET_DATE).getTime();
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function setDial(id, v) {
    var el = $(id); if (el.textContent === String(v)) return;
    el.textContent = v; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
  }
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) { $("dials").hidden = true; $("cd-note").textContent = TARGET_NOTE_DONE; return; }
    var sec = Math.floor(diff / 1000), m = Math.floor(sec / 60);
    setDial("cd-d", Math.floor(m / 1440));
    setDial("cd-h", pad(Math.floor((m % 1440) / 60)));
    setDial("cd-m", pad(m % 60));
    setDial("cd-s", pad(sec % 60));
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Film ---------- */
  // var film = $("film"), playFilm = $("playFilm"), musicWasOn = false;
  // playFilm.addEventListener("click", function () {
  //   film.controls = true; playFilm.hidden = true;
  //   var pr; try { pr = film.play(); } catch (e) {} if (pr && pr.catch) pr.catch(function () {});
  // });
  // film.addEventListener("play", function () { musicWasOn = !music.paused; if (musicWasOn) music.pause(); });
  // function filmStop() { if (musicWasOn && wantMusic) { musicWasOn = false; playMusic(); } }
  // film.addEventListener("pause", filmStop);
  // film.addEventListener("ended", function () { filmStop(); playFilm.hidden = false; film.controls = false; });

  /* ---------- Hiện dần khi cuộn ---------- */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
  } else { document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- Cánh hoa rơi ---------- */
  (function () {
    var cv = $("petals"); if (!cv.getContext || matchMedia("(prefers-reduced-motion: reduce)").matches) { cv.hidden = true; return; }
    var cx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), ps = [], ambient = 22, until = 0;
    var COLORS = ["#f0c2cbc3", "#eea9b2", "#f39ba5f3", "#f7c1e0", "#cfaabc", "#f4b2d5"];
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    function make(top) {
      return {
        x: Math.random() * W, y: top ? -20 - Math.random() * H * 0.3 : Math.random() * H, r: 6 + Math.random() * 8, a: Math.random() * 6.28,
        va: (Math.random() - .5) * 0.04, vy: 0.5 + Math.random() * 0.9, sw: Math.random() * 6.28, vs: 0.01 + Math.random() * 0.02,
        c: COLORS[Math.floor(Math.random() * COLORS.length)], o: 0.55 + Math.random() * 0.4
      };
    }
    for (var i = 0; i < 18; i++) ps.push(make(false));
    function draw(p) {
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = p.o; cx.fillStyle = p.c;
      cx.beginPath(); cx.moveTo(0, -p.r);
      cx.bezierCurveTo(p.r * 0.9, -p.r * 0.6, p.r * 0.7, p.r * 0.7, 0, p.r);
      cx.bezierCurveTo(-p.r * 0.7, p.r * 0.7, -p.r * 0.9, -p.r * 0.6, 0, -p.r);
      cx.fill(); cx.restore();
    }
    var running = true;
    function frame() {
      if (!running) return;
      cx.clearRect(0, 0, W, H);
      var tgt = Date.now() < until ? 70 : (document.body.classList.contains("locked") ? 22 : ambient);
      if (ps.length < tgt && Math.random() < 0.5) ps.push(make(true));
      for (var i = ps.length - 1; i >= 0; i--) {
        var p = ps[i]; p.sw += p.vs; p.x += Math.sin(p.sw) * 0.7; p.y += p.vy; p.a += p.va;
        if (p.y > H + 30) { if (ps.length > tgt) ps.splice(i, 1); else { ps[i] = make(true); } continue; }
        draw(p);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(function () { ambient = 9; }, 12000);
    document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) requestAnimationFrame(frame); });
    window.__petals = { burst: function () { until = Date.now() + 3500; for (var i = 0; i < 30; i++) { var p = make(false); p.y = H * 0.55 + (Math.random() - .5) * 80; p.x = W / 2 + (Math.random() - .5) * 120; p.vy = -1.5 - Math.random() * 2; ps.push(p); } setTimeout(function () { ps.forEach(function (p) { if (p.vy < 0) p.vy = 0.6 + Math.random(); }); }, 700); } };
  })();

  /* ---------- Carousel câu chuyện ---------- */
  // var track = $("storyTrack"), storyItems = [];
  // STORY.forEach(function (p, i) {
  //   var f = document.createElement("article"); f.className = "sc";
  //   var b = document.createElement("button"); b.type = "button"; b.className = "media"; b.setAttribute("aria-label", "Xem lớn: " + p.cap);
  //   if (p.type === "video") {
  //     var v = document.createElement("video");
  //     v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
  //     v.preload = "none"; v.poster = p.poster || ""; v.src = p.src; v.setAttribute("aria-hidden", "true");
  //     b.appendChild(v);
  //     var tag = document.createElement("span"); tag.className = "live"; tag.innerHTML = "<i></i>Video"; b.appendChild(tag);
  //   } else {
  //     var img = document.createElement("img"); img.src = p.src; img.alt = p.cap; img.loading = i < 2 ? "eager" : "lazy"; b.appendChild(img);
  //   }
  //   var m = document.createElement("div"); m.className = "meta";
  //   var n = document.createElement("span"); n.className = "num"; n.textContent = (i < 9 ? "0" : "") + (i + 1);
  //   var c = document.createElement("p"); c.className = "cap"; c.textContent = p.cap;
  //   m.appendChild(n); m.appendChild(c);
  //   f.appendChild(b); f.appendChild(m); track.appendChild(f); storyItems.push(f);
  //   b.addEventListener("click", function () { openLb(STORY, i); });
  // });
  // var storyIdx = 0;
  // function storyStep() { var a = storyItems[0], b = storyItems[1]; return b ? (b.offsetLeft - a.offsetLeft) : track.clientWidth; }
  // function setStory(i) {
  //   storyIdx = Math.max(0, Math.min(STORY.length - 1, i));
  //   $("storyCount").textContent = (storyIdx < 9 ? "0" : "") + (storyIdx + 1) + " / " + (STORY.length < 10 ? "0" : "") + STORY.length;
  //   $("storyBar").style.width = ((storyIdx + 1) / STORY.length * 100) + "%";
  //   $("storyPrev").disabled = storyIdx === 0; $("storyNext").disabled = storyIdx === STORY.length - 1;
  // }
  // var stTimer = null;
  // track.addEventListener("scroll", function () {
  //   if (stTimer) cancelAnimationFrame(stTimer);
  //   stTimer = requestAnimationFrame(function () { setStory(Math.round(track.scrollLeft / storyStep())); });
  // }, { passive: true });
  // function goStory(i) { track.scrollTo({ left: storyItems[Math.max(0, Math.min(STORY.length - 1, i))].offsetLeft - storyItems[0].offsetLeft, behavior: "smooth" }); }
  // $("storyPrev").addEventListener("click", function () { goStory(storyIdx - 1); });
  // $("storyNext").addEventListener("click", function () { goStory(storyIdx + 1); });
  // setStory(0);
  // if ("IntersectionObserver" in window) {
  //   var vio = new IntersectionObserver(function (es) {
  //     es.forEach(function (e) { var v = e.target.querySelector("video"); if (!v) return;
  //       if (e.intersectionRatio > 0.6) { var pr; try { pr = v.play(); } catch (x) {} if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); });
  //   }, { threshold: [0, 0.6, 1] });
  //   storyItems.forEach(function (f) { if (f.querySelector("video")) vio.observe(f); });
  // }

  /* ---------- Album ảnh cưới ---------- */
  var GAL_PICK = GAL.map(function (g) { return g[0]; });
  var GAL_DIM = {}; GAL.forEach(function (g) { GAL_DIM[g[0]] = g; });
  var GAL_ITEMS = GAL_PICK.map(function (n, i) { return { type: "img", src: "wed/" + n, cap: (i + 1) + " / " + GAL_PICK.length }; });
  var galBuilt = false;
  function buildGallery() {
    if (galBuilt) return; galBuilt = true;
    var gg = $("galGrid");
    var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" }) : null;
    GAL_PICK.forEach(function (n, i) {
      var full = (i % 3) === 0, low = (i % 3) === 2;   /* 1 ảnh full-width, rồi cặp ảnh so le */
      var g = GAL_DIM[n] || [n, 480, 720];
      var b = document.createElement("button"); b.type = "button"; b.className = full ? "full" : (low ? "low" : ""); b.setAttribute("aria-label", "Xem ảnh " + (i + 1));
      var img = document.createElement("img"); img.src = "wed/" + n + (full ? "" : ""); img.width = g[1]; img.height = g[2]; img.alt = "Ảnh cưới " + (i + 1); img.loading = i < 3 ? "eager" : "lazy"; img.decoding = "async";
      b.appendChild(img); gg.appendChild(b);
      if (io) io.observe(img); else img.classList.add("in");
      b.addEventListener("click", function () { openLb(GAL_ITEMS, i); });
    });
    var c = document.createElement("p"); c.className = "gal-sign"; c.textContent = "Thanh Hiền & Đình Lộc · 2027"; gg.appendChild(c);
  }

  /* ---------- Lightbox ---------- */
  var lb = $("lb"), lbList = STORY, lbi = 0, lastFocus = null, lbImg = $("lbImg"), lbVid = $("lbVid");
  function showLb(i) {
    lbi = (i + lbList.length) % lbList.length; var it = lbList[lbi];
    if (it.type === "video") { lbImg.hidden = true; lbVid.hidden = false; lbVid.poster = it.poster || ""; lbVid.src = it.src; var pr; try { pr = lbVid.play(); } catch (x) { } if (pr && pr.catch) pr.catch(function () { }); }
    else { lbVid.pause(); lbVid.hidden = true; lbVid.removeAttribute("src"); lbImg.hidden = false; lbImg.src = it.src; lbImg.alt = it.cap; }
    $("lbCap").textContent = it.cap;
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; $("lbClose").focus(); }
  }
  function openLb(list, i) { lbList = list; showLb(i); }
  function closeLb() { lb.hidden = true; lbVid.pause(); document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  $("lbClose").onclick = closeLb;
  $("lbPrev").onclick = function () { showLb(lbi - 1); };
  $("lbNext").onclick = function () { showLb(lbi + 1); };
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") showLb(lbi - 1); else if (e.key === "ArrowRight") showLb(lbi + 1);
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) showLb(lbi + (dx < 0 ? 1 : -1)); tx = null; });

  /* ---------- RSVP ---------- */
  var form = $("rsvpForm");
  function buildMsg(d) {
    var s = "Gửi Thanh Hiền & Đình Lộc,\nMình là " + d.name + ".\n";
    if (d.events === "Rất tiếc, không thể tham dự") { s += "Rất tiếc mình không thể tham dự ngày vui, chúc hai bạn trăm năm hạnh phúc!\n"; }
    else { s += "Mình xác nhận tham dự: " + d.events + ", tổng cộng " + d.countLabel + ".\n"; }
    if (d.phone) s += "Số điện thoại: " + d.phone + "\n";
    if (d.note) s += "Lời nhắn: " + d.note + "\n";
    return s.trim();
  }
  function showDone(d) {
    form.hidden = true; $("rsvpDone").hidden = false;
    var absent = d.events === "Rất tiếc, không thể tham dự";
    $("doneTitle").textContent = absent ? "Cảm ơn bạn đã báo cho chúng mình" : "Cảm ơn bạn, " + d.name + "!";
    var useForm = !!(RSVP_FORM.url && RSVP_FORM.fields.name);
    if (useForm) {
      var f = RSVP_FORM.fields, parts = ["usp=pp_url"];
      [["name", d.name], ["count", d.countLabel], ["events", d.events], ["phone", d.phone], ["note", d.note]].forEach(function (p) {
        if (f[p[0]] && p[1]) parts.push(f[p[0]] + "=" + encodeURIComponent(p[1]));
      });
      $("formLink").href = RSVP_FORM.url + (RSVP_FORM.url.indexOf("?") > -1 ? "&" : "?") + parts.join("&");
      $("doneText").textContent = "Bước cuối cùng: bấm nút bên dưới để gửi xác nhận đến Thanh Hiền & Đình Lộc.";
      $("doneForm").hidden = false; $("doneCopy").hidden = true;
    } else {
      $("doneText").textContent = absent ? "Thanh Hiền & Đình Lộc vẫn rất vui vì nhận được lời hồi đáp của bạn." : "Thanh Hiền & Đình Lộc rất mong được gặp bạn.";
      $("msgBox").textContent = buildMsg(d);
      $("doneForm").hidden = true; $("doneCopy").hidden = false;
    }
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("r-err"), name = $("r-name").value.trim();
    var ev = form.querySelector("input[name=events]:checked");
    if (!name) { err.textContent = "Bạn điền giúp chúng mình họ và tên nhé."; err.hidden = false; $("r-name").focus(); return; }
    if (!ev) { err.textContent = "Bạn chọn giúp sự kiện sẽ tham dự nhé."; err.hidden = false; return; }
    err.hidden = true;
    var sel = $("r-count");
    var d = {
      name: name, events: ev.value, count: sel.value, countLabel: sel.options[sel.selectedIndex].text,
      phone: $("r-phone").value.trim(), note: $("r-note").value.trim()
    };
    console.log("" + JSON.stringify(d));
    submitRsvpWedding({
      name: name, guests: sel.options[sel.selectedIndex].text, message: $("r-note").value.trim(),
      phone: $("r-phone").value.trim(), events: ev.value
    });
    store("rsvp-hl", JSON.stringify(d));
    showDone(d);
  });
  // $("editRsvp").addEventListener("click", function () { $("rsvpDone").hidden = true; form.hidden = false; $("r-name").focus(); });
  // $("copyMsg").addEventListener("click", function () {
  //   var t = $("msgBox").textContent, btn = this;
  //   function selectIt() { var r = document.createRange(); r.selectNodeContents($("msgBox")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Đã chọn, bạn nhấn Sao chép nhé"; }
  //   try {
  //     navigator.clipboard.writeText(t).then(function () { btn.textContent = "Đã sao chép"; setTimeout(function () { btn.textContent = "Sao chép lời nhắn"; }, 2200); }, selectIt);
  //   } catch (e) { selectIt(); }
  // });
  (function restore() {
    var raw = store("rsvp-hl"); if (!raw) return;
    try {
      var d = JSON.parse(raw);
      $("r-name").value = d.name || ""; $("r-count").value = d.count || "1"; $("r-phone").value = d.phone || ""; $("r-note").value = d.note || "";
      var r = form.querySelector('input[name=events][value="' + (d.events || "").replace(/"/g, '') + '"]'); if (r) r.checked = true;
    } catch (e) { }
  })();

/*copy*/
   document.getElementById('copy-stk').addEventListener('click', async function () {
    const btn = this;
    const stk = document.getElementById('so-tk').textContent.trim();
    let ok = true;

    try {
      await navigator.clipboard.writeText(stk);
    } catch (e) {
      // Dự phòng khi không có HTTPS hoặc trình duyệt chặn clipboard
      const input = document.createElement('textarea');
      input.value = stk;
      document.body.appendChild(input);
      input.select();
      ok = document.execCommand('copy');
      input.remove();
    }

    btn.textContent = ok ? 'Đã chép ✓' : 'Chưa chép được';
    setTimeout(() => btn.textContent = 'Sao chép', 2000);
  });

  /*tai file*/
// document.getElementById('tai-file').addEventListener('click', async function (e) {
//   e.preventDefault(); // không cho trình duyệt mở ảnh
 

//      try {
//     const res = await fetch("https://hien-loc-wedding-invitation.info/img/QR.png");
//     if (!res.ok) throw new Error('HTTP ' + res.status);
//     const blob = await res.blob();

//     const blobUrl = URL.createObjectURL(
//       new Blob([blob], { type: 'application/octet-stream' })
//     );
//     const a = document.createElement('a');
//     a.href = blobUrl;
//     a.download = 'QR.png';
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
//   } catch (err) {
//     console.warn('Không tải được ảnh QR:', err);
//     alert('Lỗi: ' + err.message);
//   }
// });

  /* ---------- Cẩm nang ---------- */
  // var dishesEl = $("dishes"), toc = $("toc");
  // DISHES.forEach(function (g) {
  //   var a = document.createElement("a"); a.href = "#" + g.id; a.textContent = g.name; a.addEventListener("click", function (e) { e.preventDefault(); document.getElementById(g.id).scrollIntoView({ behavior: "smooth" }); }); toc.appendChild(a);
  //   var s = document.createElement("div"); s.className = "dish"; s.id = g.id;
  //   var h = document.createElement("h3"); h.textContent = g.name; s.appendChild(h);
  //   var w = document.createElement("p"); w.className = "what"; w.textContent = g.what; s.appendChild(w);
  //   if (g.spots && g.spots.length) {
  //     var list = document.createElement("div"); list.className = "spots";
  //     g.spots.forEach(function (sp) {
  //       var row = document.createElement("div"); row.className = "spot";
  //       var info = document.createElement("div");
  //       var st = document.createElement("strong"); st.textContent = sp.n; info.appendChild(st);
  //       var ad = document.createElement("span"); ad.textContent = sp.a; info.appendChild(ad);
  //       if (sp.t) { var tg = document.createElement("span"); tg.className = "tagline"; tg.textContent = sp.t; info.appendChild(tg); }
  //       if (sp.phone) {
  //         var cp = document.createElement("button"); cp.type = "button"; cp.className = "copy-num"; cp.textContent = "Sao chép số điện thoại";
  //         cp.addEventListener("click", function () { var b = this; try { navigator.clipboard.writeText(sp.phone).then(function () { b.textContent = "Đã sao chép"; }, function () { b.textContent = sp.phone; }); } catch (e) { b.textContent = sp.phone; } });
  //         info.appendChild(cp);
  //       }
  //       var ml = document.createElement("a"); ml.className = "map-link"; ml.href = mapUrl(sp.q); ml.target = "_blank"; ml.rel = "noopener"; ml.setAttribute("aria-label", "Mở bản đồ: " + sp.n);
  //       ml.innerHTML = '<svg><use href="#i-pin"/></svg>';
  //       row.appendChild(info); row.appendChild(ml); list.appendChild(row);
  //     });
  //     s.appendChild(list);
  //   }
  //   dishesEl.appendChild(s);
  // });
  // [["di-lai", "Di chuyển"], ["thoi-tiet", "Thời tiết"]].forEach(function (x) {
  //   var a = document.createElement("a"); a.href = "#" + x[0]; a.textContent = x[1];
  //   a.addEventListener("click", function (e) { e.preventDefault(); document.getElementById(x[0]).scrollIntoView({ behavior: "smooth" }); }); toc.appendChild(a);
  // });

  /* ---------- Điều hướng giữa các "trang" (hash) ---------- */
  var mainEl = $("main"), mainScroll = 0;
  var VIEWS = { "album-cuoi": $("gallery") };
  function viewKey() { var h = location.hash.slice(1); return VIEWS[h] ? h : null; }
  function showView(k) {
    if (!mainEl.hidden) mainScroll = window.scrollY;
    mainEl.hidden = true;
    Object.keys(VIEWS).forEach(function (x) { VIEWS[x].hidden = x !== k; });
    document.body.classList.add("guide-mode"); window.scrollTo(0, 0);
    if (k === "album-cuoi") buildGallery();
  }
  function showMain() { Object.keys(VIEWS).forEach(function (x) { VIEWS[x].hidden = true; }); mainEl.hidden = false; document.body.classList.remove("guide-mode"); window.scrollTo(0, mainScroll); }
  function route() { var k = viewKey(); if (k) showView(k); else if (mainEl.hidden) showMain(); }
  window.addEventListener("hashchange", route);
  function goMain() { if (viewKey()) { (history.length > 1 && !startOnGuide) ? history.back() : (location.hash = ""); } else showMain(); }
  [ "galBack", "galBack2"].forEach(function (id) { $(id).addEventListener("click", goMain); });
  route();
})();

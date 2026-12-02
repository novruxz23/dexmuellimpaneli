// ── Günəş menyusu: dərs başlat · 1-ci dərs · sınaq · əsas AI · API açarları ──
// Bu fayl build.py ilə ən sonda yığılır; app.js-dəki S, post, cmd, save, toast, beep, esc, MODELS, PROVS,
// lessonNow, $ və window.xclick zəncirindən istifadə edir.
(() => {
  const MNAME = { algoritmika: "Alqoritmika", steam: "Steam", informatika: "İnformatika" };
  const K_MODE = "dexSqMode", K_PC = "dexSqPc";
  const lget = (k, d) => { try { return localStorage.getItem(k) || d } catch (e) { return d } };
  const lput = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  let MODE = lget(K_MODE, "algoritmika");
  if (!MNAME[MODE]) MODE = "algoritmika";

  const mopts = sel => Object.entries(MNAME).map(([k, t]) => `<option value="${k}"${k === sel ? " selected" : ""}>${t}</option>`).join("");

  window.sunExtra = function () {
    const box = $("#sqx");
    if (!box || !S) return;
    const s = S.settings, pcs = S.pcs || [], online = pcs.filter(p => p.online);
    const savedPc = lget(K_PC, "");
    const pcId = (pcs.find(p => p.id === savedPc) || online[0] || pcs[0] || {}).id || "";
    const cm = (s.models || []).find(m => m.scope === "class" && m.target === S.class.code);
    const cur = cm ? cm.model : "";
    const inList = MODELS.some(([id]) => id === cur);

    const modelOpts = `<option value=""${cur ? "" : " selected"}>Standart (kompüterdəki model)</option>`
      + (cur && !inList ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : "")
      + MODELS.map(([id, l]) => `<option value="${esc(id)}"${id === cur ? " selected" : ""}>${esc(l)}</option>`).join("");

    const pcOpts = pcs.length
      ? pcs.map(p => `<option value="${esc(p.id)}"${p.id === pcId ? " selected" : ""}>${esc(p.name)}${p.online ? "" : " (oflayn)"}</option>`).join("")
      : `<option value="">(kompüter qoşulmayıb)</option>`;

    const keys = PROVS.map(([k, t]) => {
      const kk = (s.keys && s.keys[k]) || {};
      return `<div class="sqk"><div class="sqkh"><b>${esc(t)}</b><span class="mu">${kk.set ? "təyin olunub · …" + esc(kk.tail) : "açar yoxdur"}</span></div>`
        + `<div class="row" style="gap:6px"><input class="in" type="password" id="sq-k-${k}" autocomplete="off" placeholder="${kk.set ? "yeni açar yazsan əvəz olunur" : "açarı bura yapışdır"}">`
        + `<button class="bt pr" data-a="sqks" data-k="${k}">Saxla</button>${kk.set ? `<button class="bt" data-a="sqkc" data-k="${k}">Sil</button>` : ""}</div></div>`;
    }).join("");

    box.innerHTML =
      `<div class="sqs"><h5>Dərs</h5>`
      + `<div class="opt"><div class="tx"><b>Rejim</b></div><select class="in" data-sq="mode" aria-label="Dərs rejimi">${mopts(MODE)}</select></div>`
      + `<div class="row sqb"><button class="bt pr" data-a="sqstart">Dərs başlat</button><button class="bt pr" data-a="sqfirst">1-ci dərsi başlat</button></div>`
      + `<div class="row sqb"><button class="bt" data-a="sqend">Dərsi bitir</button></div>`
      + `<p class="mu sqn">“Dərs başlat” cədvəldəki cari dərsi, “1-ci dərsi başlat” isə vaxtdan asılı olmayaraq dərhal 1-ci dərsi bütün sinifdə başladır. Alqoritmika/Steam seçilsə, şagirdlər DexBrowser-dan çıxa bilməz.</p></div>`
      + `<div class="sqs"><h5>Test (bir kompüterdə)</h5>`
      + `<div class="opt"><div class="tx"><b>Kompüter</b></div><select class="in" data-sq="pc" aria-label="Test kompüteri">${pcOpts}</select></div>`
      + `<div class="row sqb"><button class="bt pr" data-a="sqtest">Test: 1-ci dərs</button><button class="bt" data-a="sqtestend">Testi bitir</button></div>`
      + `<p class="mu sqn">Seçilən kompüterdə 1-ci dərs başlayır və DexBrowser açılır; sinfin qalanına toxunulmur. Bitirmək üçün “Testi bitir”.</p></div>`
      + `<div class="sqs"><h5>DeX-in əsas AI-ı</h5>`
      + `<select class="in" data-sq="model" style="width:100%" aria-label="Əsas model">${modelOpts}</select>`
      + `<p class="mu sqn">Bütün sinif üçün əsas model. Kompüter və ya şagird üçün ayrıca təyinat varsa, o üstün gəlir (Parametrlər → AI).</p></div>`
      + `<div class="sqs"><h5>API açarları</h5>${keys}</div>`;
  };

  async function startClass(mode, label) {
    const r = await post("/api/teacher/settings", { safeMode: true, lessonMode: mode });
    if (r.ok) { S = r; lastSig = ""; render(true); toast(`Dərs başladı: ${MNAME[mode]}${label ? " · " + label : ""}`); beep(720) }
    else toast("Saxlanmadı, yenidən cəhd et");
  }

  async function act(a, t) {
    if (!a.startsWith("sq")) return false;
    const k = t.dataset.k;
    try {
      if (a === "sqstart") {
        const L = lessonNow();
        if (!L.running) { toast("Hazırda cədvəldə dərs yoxdur. Dərhal başlatmaq üçün “1-ci dərsi başlat” düyməsini işlət"); return true }
        if (MODE !== "informatika" && !confirm(`${L.running.n}-ci dərs (${MNAME[MODE]}) bütün sinifdə başlasın?`)) return true;
        await startClass(MODE, `${L.running.n}-ci dərs`);
      } else if (a === "sqfirst") {
        if (MODE !== "informatika" && !confirm(`1-ci dərs (${MNAME[MODE]}) indi bütün sinifdə başlasın? Şagirdlər DexBrowser-dan çıxa bilməyəcək.`)) return true;
        await startClass(MODE, "1-ci dərs");
      } else if (a === "sqend") {
        const r = await post("/api/teacher/settings", { safeMode: false, lessonMode: "" });
        if (r.ok) { S = r; lastSig = ""; render(true); toast("Dərs bitirildi, məhdudiyyətlər götürüldü"); beep(440) }
      } else if (a === "sqtest" || a === "sqtestend") {
        const sel = $('#sunp [data-sq="pc"]'), pc = sel ? sel.value : "";
        if (!pc) { toast("Əvvəlcə qoşulmuş kompüter seçin"); return true }
        const p = (S.pcs || []).find(x => x.id === pc);
        if (a === "sqtest") await cmd(pc, "startLesson", { mode: MODE, lesson: 1 }, `Test başladı: ${p ? p.name : pc} · ${MNAME[MODE]}`);
        else await cmd(pc, "endLesson", {}, `Test bitdi: ${p ? p.name : pc}`);
      } else if (a === "sqks") {
        const inp = $("#sq-k-" + k), v = inp ? inp.value.trim() : "";
        if (!v) { toast("Açarı yazın"); return true }
        await save({ keys: { [k]: v } }, "Açar saxlandı və kompüterlərə göndərilir");
        sunExtra();
      } else if (a === "sqkc") {
        await save({ keys: { [k]: null } }, "Açar silindi");
        sunExtra();
      } else return false;
    } catch (e) { toast("Göndərilmədi, yenidən cəhd et") }
    return true;
  }

  // zəncir: əvvəlki xclick-lər qalır, yalnız “sq…” əməllərini biz tuturuq
  const prev = window.xclick;
  window.xclick = function (a, t, e, id, i, k) {
    if (a && a.startsWith("sq")) { act(a, t); return true }
    return prev ? prev(a, t, e, id, i, k) : false;
  };

  // seçimlər (select) dəyişəndə
  document.addEventListener("change", async e => {
    const el = e.target.closest ? e.target.closest("[data-sq]") : null;
    if (!el || !S) return;
    const w = el.dataset.sq;
    if (w === "mode") { MODE = el.value; lput(K_MODE, MODE); beep(560) }
    else if (w === "pc") { lput(K_PC, el.value); beep(560) }
    else if (w === "model") {
      const code = S.class.code, rest = (S.settings.models || []).filter(m => !(m.scope === "class" && m.target === code));
      const models = el.value ? [...rest, { scope: "class", target: code, model: el.value }] : rest;
      await save({ models }, el.value ? "Əsas AI dəyişdirildi" : "Əsas AI standarta qaytarıldı");
      sunExtra();
    }
  });
})();

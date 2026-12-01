/* ============================================================
   📷 キャストの写真（2026/12/2 店長：シフトアプリにもキャストの写真を）
   ・キャスト一覧・赤い枠「やること」・紫の「入れる待ち」の名前の横に、小さい写真
   ・写真は公式HPの一覧用の小さい写真（キャスト台帳の在籍番号から。サクラムーン → ラナ → … の順で、最初にあるお店）
   ・見えている分だけ読みこむ（loading=lazy）。写真がない子は出さない
   ・使い方：CastPhoto.img(シフトの名前) → <img data-cp="名前">（写真の住所は、台帳を読んだあとに入る）
   ============================================================ */
(function(){
  const SITE = { sakuramoon: "sakura-moon", lana_uguisu: "josou-lana", lana_kinshi: "lana-kinshicho", peachmoon: "peach-m", dressgarden: "dress-garden-shibuya", cutie: "cutie-josou", gyakuanal: "gyaku-anal-club" };
  const ORDER = ["sakuramoon", "lana_uguisu", "lana_kinshi", "peachmoon", "dressgarden", "cutie", "gyakuanal"];
  let map = null, loading = false;
  const norm = s => String(s || "").normalize("NFKC").replace(/\s/g, "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function urlOf(c){
    const st = c.stores || {};
    for(const k of ORDER){ const no = st[k] && String(st[k].siteNo || "").trim(); if(no && /^\d+$/.test(no)) return `https://www.${SITE[k]}.com/galpic/gal180x240-${no}.jpg`; }
    return "";
  }
  async function load(){
    if(map || loading) return; loading = true;
    try{
      const cl = (typeof ShiftDB !== "undefined" && ShiftDB.client) || null; if(!cl){ loading = false; setTimeout(load, 1500); return; }
      const { data, error } = await cl.from("master_casts").select("official_name,temp_name,shift_name,aliases,stores,status");
      if(error) throw error;
      map = {};
      (data || []).filter(c => c.status !== "left").forEach(c => { const u = urlOf(c); if(!u) return; [c.shift_name, c.official_name, c.temp_name, ...(c.aliases || [])].forEach(n => { if(n && !map[norm(n)]) map[norm(n)] = u; }); });
      fill(document);
    }catch(e){ console.warn("CastPhoto", e); map = null; }
    loading = false;
  }
  function fill(root){
    if(!map) return;
    const list = [...(root.querySelectorAll ? root : document).querySelectorAll("img[data-cp]:not([data-cpd])")]; if(root.matches && root.matches("img[data-cp]:not([data-cpd])")) list.push(root);
    list.forEach(im => {
      im.dataset.cpd = "1";
      const u = map[norm(im.dataset.cp)];
      if(u){ im.src = u; im.onerror = () => { im.style.display = "none"; }; } else im.style.display = "none";
    });
  }
  window.CastPhoto = {
    img(name, size){ const z = size || 28; return `<img class="cp-ph" data-cp="${esc(name)}" alt="" loading="lazy" style="width:${z}px;height:${Math.round(z * 4 / 3)}px;object-fit:cover;object-position:top;border-radius:6px;vertical-align:middle;flex:none;background:#f3eef0">`; },
    fill, load
  };
  new MutationObserver(ms => { if(!map) return; ms.forEach(m => m.addedNodes.forEach(n => { if(n.nodeType === 1) fill(n); })); }).observe(document.documentElement, { childList: true, subtree: true });
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(load, 300)); else setTimeout(load, 300);
})();

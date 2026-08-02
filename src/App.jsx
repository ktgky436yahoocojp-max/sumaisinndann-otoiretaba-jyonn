import { useState } from "react";

// ============================================================
// 効果音（Web Audio API）- コンポーネント外で定義
// ============================================================
let _beatCtx = null;
let _beatTimer = null;
let _beatRunning = false;

function startBeat() {
  if (_beatRunning) return;
  try {
    _beatCtx = new (window.AudioContext || window.webkitAudioContext)();
    _beatRunning = true;

    const bpm = 128;
    const interval = (60 / bpm) * 1000;

    let beat = 0;
    function tick() {
      if (!_beatRunning || !_beatCtx) return;
      const t = _beatCtx.currentTime;

      // キック（1・3拍）
      if (beat % 2 === 0) {
        const osc = _beatCtx.createOscillator();
        const g = _beatCtx.createGain();
        osc.connect(g); g.connect(_beatCtx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.start(t); osc.stop(t + 0.25);
      }

      // スネア（2・4拍）
      if (beat % 2 === 1) {
        const buf = _beatCtx.createBuffer(1, _beatCtx.sampleRate * 0.1, _beatCtx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.3;
        const s = _beatCtx.createBufferSource();
        s.buffer = buf;
        const g = _beatCtx.createGain();
        g.gain.setValueAtTime(0.3, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        s.connect(g); g.connect(_beatCtx.destination);
        s.start(t);
      }

      // ハイハット（毎拍）
      const hBuf = _beatCtx.createBuffer(1, _beatCtx.sampleRate * 0.05, _beatCtx.sampleRate);
      const hd = hBuf.getChannelData(0);
      for (let i = 0; i < hd.length; i++) hd[i] = (Math.random() * 2 - 1) * 0.15;
      const hs = _beatCtx.createBufferSource();
      hs.buffer = hBuf;
      const hg = _beatCtx.createGain();
      hg.gain.setValueAtTime(0.2, t);
      hg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      hs.connect(hg); hg.connect(_beatCtx.destination);
      hs.start(t);

      beat++;
      _beatTimer = setTimeout(tick, interval);
    }
    tick();
  } catch(e) { console.log("Beat error:", e); }
}

function stopBeat() {
  _beatRunning = false;
  if (_beatTimer) clearTimeout(_beatTimer);
  _beatTimer = null;
  if (_beatCtx) {
    try { _beatCtx.close(); } catch(e) {}
    _beatCtx = null;
  }
}

function playFanfare() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const play = (freq, start, dur, vol = 0.3, type = "square") => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, ctx.currentTime + start);
      g.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    };
    // パパーン！ファンファーレ
    play(523, 0.0, 0.12); // C
    play(659, 0.0, 0.12); // E
    play(784, 0.0, 0.12); // G
    play(523, 0.15, 0.12);
    play(659, 0.15, 0.12);
    play(784, 0.15, 0.12);
    play(1047, 0.30, 0.5, 0.4); // 高C
    play(784,  0.30, 0.5, 0.2);
    play(659,  0.30, 0.5, 0.15);
  } catch(e) { console.log("Fanfare error:", e); }
}


const LINE_URL = "https://line.me/R/ti/p/@148cciyn";
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700;800&family=Yomogi&display=swap');* { box-sizing:border-box; margin:0; padding:0; }`;

// ============================================================
// 5カテゴリ×6問＝30問
// 各項目にlevel（1:便利屋 2:リフォーム 3:専門家）を付与
// ============================================================
const CATEGORIES = [
  {
    id:"shitsu", emoji:"🏠", title:"室内の困りごと",
    color:"#7c3aed", bg:"#f5f3ff", border:"#c4b5fd", dark:"#5b21b6",
    grad:"linear-gradient(135deg,#7c3aed,#db2777)",
    items:[
      {text:"網戸が破れている・外れやすい", level:1},
      {text:"ドアや引き戸の建て付けが悪い（閉まりにくい・隙間がある）", level:1},
      {text:"壁紙（クロス）が剥がれている・汚れが目立つ", level:1},
      {text:"押し入れ・収納の扉が壊れている", level:1},
      {text:"電球・照明が切れたまま放置されている", level:1},
      {text:"床がきしむ・へこんでいる箇所がある", level:2},
    ],
  },
  {
    id:"soto", emoji:"🌿", title:"外回りの困りごと",
    color:"#16a34a", bg:"#f0fdf4", border:"#86efac", dark:"#15803d",
    grad:"linear-gradient(135deg,#16a34a,#0ea5e9)",
    items:[
      {text:"庭の草木が伸びすぎて管理が大変", level:1},
      {text:"雨樋が詰まっている・壊れている", level:1},
      {text:"フェンス・門扉がゆがんでいる", level:1},
      {text:"駐車場・玄関まわりの雑草が気になる", level:1},
      {text:"外壁にひび割れ・汚れが目立つ", level:2},
      {text:"屋根瓦がずれている・雨漏りがある", level:3},
    ],
  },
  {
    id:"setsubi", emoji:"🔧", title:"設備の困りごと",
    color:"#d97706", bg:"#fefce8", border:"#fcd34d", dark:"#b45309",
    grad:"linear-gradient(135deg,#d97706,#ef4444)",
    items:[
      {text:"エアコンのフィルターが詰まっている・効きが悪い", level:1},
      {text:"換気扇・レンジフードの汚れがひどい", level:1},
      {text:"水栓・蛇口の部品交換が必要", level:1},
      {text:"インターホンが壊れている", level:1},
      {text:"給湯器の調子が悪い・古くなっている", level:2},
      {text:"電気設備（コンセント・分電盤）に不安がある", level:3},
    ],
  },
  {
    id:"mizu", emoji:"🚿", title:"水回りの困りごと",
    color:"#0ea5e9", bg:"#f0f9ff", border:"#bae6fd", dark:"#0369a1",
    grad:"linear-gradient(135deg,#0ea5e9,#7c3aed)",
    items:[
      {text:"浴室・洗面台のコーキング（シール）が劣化している", level:1},
      {text:"排水の流れが悪い・詰まり気味", level:1},
      {text:"浴室・トイレのタイルにひびがある", level:2},
      {text:"洗面台・キッチンの水漏れがある", level:2},
      {text:"トイレの水が止まらない・流れが悪い", level:2},
      {text:"配管から異音・悪臭がする", level:3},
    ],
  },
  {
    id:"anzen", emoji:"🛡️", title:"安全・快適の困りごと",
    color:"#ef4444", bg:"#fef2f2", border:"#fca5a5", dark:"#b91c1c",
    grad:"linear-gradient(135deg,#ef4444,#f97316)",
    items:[
      {text:"廊下・階段・浴室に手すりをつけたい", level:1},
      {text:"玄関・室内の段差が気になる", level:1},
      {text:"防犯面が不安（鍵・窓・センサーライトなど）", level:1},
      {text:"結露がひどい・カビが気になる", level:2},
      {text:"断熱が悪く夏暑い・冬寒い", level:2},
      {text:"耐震性が不安・大規模リフォームを検討したい", level:3},
    ],
  },
];

// レベル判定（チェック内容から最適な紹介先を判定）
function getRecommendations(checks) {
  const checkedItems = [];
  CATEGORIES.forEach(cat => {
    cat.items.forEach((item, idx) => {
      if (checks[cat.id]?.[idx]) {
        checkedItems.push({ ...item, category: cat.title, emoji: cat.emoji });
      }
    });
  });

  const lv1 = checkedItems.filter(i => i.level === 1);
  const lv2 = checkedItems.filter(i => i.level === 2);
  const lv3 = checkedItems.filter(i => i.level === 3);

  const results = [];

  if (lv1.length > 0) {
    results.push({
      level: 1,
      emoji: "🔵",
      title: "便利屋・ハウスクリーニング",
      subtitle: "家工房・ベンリーなどにお任せできます",
      color: "#2563eb",
      bg: "#eff6ff",
      border: "#bfdbfe",
      items: lv1,
      action: "まずLINEで無料相談",
      desc: "軽作業・清掃・小修繕はすぐに対応できます。相見積もりも不要で、気軽に依頼できます。",
    });
  }

  if (lv2.length > 0) {
    results.push({
      level: 2,
      emoji: "🟡",
      title: "リフォーム業者",
      subtitle: "内装・設備・水回りの専門業者が必要です",
      color: "#d97706",
      bg: "#fefce8",
      border: "#fcd34d",
      items: lv2,
      action: "見積もり依頼をする",
      desc: "中規模工事は専門のリフォーム業者への依頼が必要です。複数社からの見積もりをおすすめします。",
    });
  }

  if (lv3.length > 0) {
    results.push({
      level: 3,
      emoji: "🔴",
      title: "専門家による診断が必要",
      subtitle: "建築士・マンション管理士などへの相談を推奨",
      color: "#dc2626",
      bg: "#fef2f2",
      border: "#fca5a5",
      items: lv3,
      action: "専門家に相談する",
      desc: "構造・電気・配管などの専門領域です。放置すると安全リスクになります。早急な専門家診断をおすすめします。",
    });
  }

  return { results, lv1, lv2, lv3, checkedItems };
}

function ProgressBar({ cur, total }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12, width:"100%", maxWidth:540 }}>
      <div style={{ flex:1, height:8, background:"#e5e7eb", borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${(cur/total)*100}%`, background:"linear-gradient(90deg,#16a34a,#0ea5e9)", borderRadius:99, transition:"width 0.4s" }} />
      </div>
      <span style={{ fontSize:13, color:"#6b7280", whiteSpace:"nowrap" }}>{cur} / {total}</span>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("top");
  const [catIdx, setCatIdx] = useState(0);
  const [checks, setChecks] = useState(
    Object.fromEntries(CATEGORIES.map(c => [c.id, new Array(c.items.length).fill(false)]))
  );

  const cat = CATEGORIES[catIdx];
  const checkedCount = Object.values(checks).flat().filter(Boolean).length;

  function toggle(catId, idx) {
    setChecks(prev => ({
      ...prev,
      [catId]: prev[catId].map((v, i) => i === idx ? !v : v)
    }));
  }

  function next() {
    if (catIdx < CATEGORIES.length - 1) {
      setCatIdx(catIdx + 1);
      window.scrollTo({ top: 0 });
    } else {
      stopBeat();
      setScreen("result");
      window.scrollTo({ top: 0 });
      setTimeout(playFanfare, 500);
    }
  }

  function prev() {
    if (catIdx > 0) {
      setCatIdx(catIdx - 1);
      window.scrollTo({ top: 0 });
    } else {
      setScreen("top");
    }
  }

  function restart() {
    stopBeat();
    setScreen("top");
    setCatIdx(0);
    setChecks(Object.fromEntries(CATEGORIES.map(c => [c.id, new Array(c.items.length).fill(false)])));
    window.scrollTo({ top: 0 });
  }

  const wrap = { minHeight:"100vh", fontFamily:"'M PLUS Rounded 1c',sans-serif", display:"flex", flexDirection:"column", alignItems:"center", padding:"20px 16px 60px", background:"linear-gradient(160deg,#f0fdf4 0%,#eff6ff 100%)" };
  const card = { width:"100%", maxWidth:540, background:"#fff", borderRadius:24, border:"2.5px solid #e2e8f0", boxShadow:"4px 6px 0px #e2e8f0", padding:"28px 24px" };

  // ── TOP
  if (screen === "top") return (
    <div style={wrap}><style>{FONTS}</style>
      <div style={{ width:"100%", maxWidth:540 }}>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ display:"inline-block", position:"relative", marginBottom:18 }}>
            <div style={{ background:"#fff", border:"2.5px solid #16a34a", borderRadius:20, padding:"6px 22px", fontSize:20, fontWeight:900, color:"#16a34a", fontFamily:"'Yomogi',cursive", boxShadow:"2px 3px 0px #86efac" }}>まず診断</div>
            <div style={{ position:"absolute", bottom:-12, left:"50%", transform:"translateX(-50%)", width:0, height:0, borderLeft:"10px solid transparent", borderRight:"10px solid transparent", borderTop:"12px solid #16a34a" }}/>
          </div>
          <div style={{ fontSize:52, marginTop:14, marginBottom:8 }}>🔧</div>
          <h1 style={{ fontFamily:"'Yomogi',cursive", fontSize:24, color:"#374151", lineHeight:1.4, marginBottom:4 }}>住まいの困りごと診断</h1>
          <div style={{ textAlign:"right", marginBottom:8 }}><span style={{ fontSize:10, color:"#9ca3af" }}>マンション管理士監修</span></div>
          <p style={{ fontSize:14, color:"#6b7280", lineHeight:1.8, marginBottom:12 }}>
            気になる困りごとをチェックするだけで<br/>最適な専門家を自動でご案内します
          </p>
          <div style={{ display:"flex", justifyContent:"center", gap:8, flexWrap:"wrap" }}>
            <span style={{ background:"#fef9c3", border:"1.5px solid #fde047", borderRadius:20, padding:"4px 12px", fontSize:12, color:"#854d0e", fontWeight:800 }}>🆓 完全無料</span>
            <span style={{ background:"#f0fdf4", border:"1.5px solid #86efac", borderRadius:20, padding:"4px 12px", fontSize:12, color:"#15803d", fontWeight:800 }}>約3分</span>
            <span style={{ background:"#eff6ff", border:"1.5px solid #bfdbfe", borderRadius:20, padding:"4px 12px", fontSize:12, color:"#1d4ed8", fontWeight:800 }}>業者自動判定</span>
          </div>
        </div>

        <div style={card}>
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
            {[
              ["🔵","便利屋・ハウスクリーニング","軽作業・清掃・小修繕"],
              ["🟡","リフォーム業者","内装・設備・水回り工事"],
              ["🔴","専門家診断","構造・電気・配管などの専門領域"],
            ].map(([em,lb,sub])=>(
              <div key={lb} style={{ display:"flex", alignItems:"center", gap:12, background:"#f8fafc", borderRadius:12, border:"1.5px dashed #e2e8f0", padding:"10px 14px" }}>
                <span style={{ fontSize:22 }}>{em}</span>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:"#374151" }}>{lb}</div>
                  <div style={{ fontSize:11, color:"#9ca3af" }}>{sub}</div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => { startBeat(); setCatIdx(0); setScreen("check"); window.scrollTo({top:0}); }}
            style={{ width:"100%", padding:"16px", background:"linear-gradient(135deg,#16a34a,#0ea5e9)", color:"#fff", borderRadius:16, border:"none", fontSize:17, fontWeight:800, fontFamily:"'M PLUS Rounded 1c',sans-serif", boxShadow:"0 4px 0 #15803d", cursor:"pointer" }}>
            🔍 困りごとを診断する
          </button>
        </div>
        <p style={{ textAlign:"center", fontSize:12, color:"#d1d5db", marginTop:20 }}>※ 当てはまる項目にチェックを入れてください。複数選択可。</p>
      </div>
    </div>
  );

  // ── CHECK
  if (screen === "check") return (
    <div style={wrap}><style>{FONTS}</style>
      <div style={{ width:"100%", maxWidth:540 }}>
        <ProgressBar cur={catIdx + 1} total={CATEGORIES.length} />
        <div style={{ width:"100%", maxWidth:540, background:"#fff", borderRadius:24, border:`2.5px solid ${cat.border}`, boxShadow:`4px 6px 0px ${cat.border}`, padding:"28px 24px", marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
            <span style={{ fontSize:32 }}>{cat.emoji}</span>
            <div>
              <div style={{ fontSize:11, color:"#9ca3af" }}>{catIdx + 1} / {CATEGORIES.length}</div>
              <h2 style={{ fontFamily:"'Yomogi',cursive", fontSize:22, color:cat.color }}>{cat.title}</h2>
            </div>
          </div>
          <p style={{ fontSize:13, color:"#6b7280", marginBottom:16 }}>当てはまる項目をすべてチェックしてください</p>

          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24 }}>
            {cat.items.map((item, idx) => {
              const checked = checks[cat.id][idx];
              const levelColors = { 1:"#2563eb", 2:"#d97706", 3:"#dc2626" };
              const levelLabels = { 1:"便利屋", 2:"リフォーム", 3:"専門家" };
              return (
                <button key={idx} onClick={() => toggle(cat.id, idx)}
                  style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"12px 14px", background:checked ? cat.bg : "#f9fafb", border:`2px solid ${checked ? cat.color : "#e5e7eb"}`, borderRadius:12, cursor:"pointer", textAlign:"left", transition:"all 0.15s" }}>
                  <div style={{ width:24, height:24, borderRadius:6, border:`2.5px solid ${checked ? cat.color : "#d1d5db"}`, background:checked ? cat.color : "transparent", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", marginTop:1 }}>
                    {checked && <span style={{ color:"#fff", fontSize:14, fontWeight:900 }}>✓</span>}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, color:checked ? cat.color : "#374151", fontWeight:checked ? 700 : 400, lineHeight:1.5 }}>{item.text}</div>
                    <span style={{ fontSize:10, color:levelColors[item.level], background:"#fff", border:`1px solid ${levelColors[item.level]}`, borderRadius:10, padding:"1px 6px", marginTop:4, display:"inline-block", fontWeight:700 }}>{levelLabels[item.level]}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ background:cat.bg, borderRadius:12, padding:"10px 14px", marginBottom:20, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:13, color:cat.dark, fontWeight:700 }}>このカテゴリのチェック数</span>
            <span style={{ fontSize:20, fontWeight:900, color:cat.color, fontFamily:"'Yomogi',cursive" }}>{checks[cat.id].filter(Boolean).length} / {cat.items.length}</span>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={prev} style={{ flex:1, padding:"12px", background:"#fff", color:"#6b7280", borderRadius:14, border:"2px solid #e5e7eb", fontSize:14, fontWeight:700, cursor:"pointer" }}>← 戻る</button>
            <button onClick={next} style={{ flex:2, padding:"12px", background:cat.grad, color:"#fff", borderRadius:14, border:"none", fontSize:15, fontWeight:800, boxShadow:`0 3px 0 ${cat.dark}`, cursor:"pointer" }}>
              {catIdx < CATEGORIES.length - 1 ? "次へ →" : "結果を見る 🎯"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── RESULT
  if (screen !== "result") return null;

  const { results, checkedItems } = getRecommendations(checks);
  const lineUrl = LINE_URL + "?oatext=" + encodeURIComponent("困りごと相談");
  const hasAny = checkedItems.length > 0;

  return (
    <div style={wrap}><style>{FONTS}</style>
      <div style={{ width:"100%", maxWidth:540 }}>

        {/* 総合結果 */}
        <div style={{ width:"100%", maxWidth:540, background: hasAny ? "#fefce8" : "#f0fdf4", border:`2.5px solid ${hasAny ? "#fcd34d" : "#86efac"}`, boxShadow:`4px 6px 0px ${hasAny ? "#fcd34d" : "#86efac"}`, borderRadius:24, padding:"28px 24px", textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>{hasAny ? "🔧" : "✅"}</div>
          <div style={{ fontSize:13, color:"#6b7280", marginBottom:4 }}>診断結果</div>
          <div style={{ fontSize:30, fontWeight:900, color: hasAny ? "#92400e" : "#15803d", fontFamily:"'Yomogi',cursive", lineHeight:1.2, marginBottom:8 }}>
            {hasAny ? `${checkedItems.length}つの困りごとが見つかりました` : "困りごとは見当たりません"}
          </div>
          {hasAny && (
            <div style={{ display:"flex", justifyContent:"center", gap:8, flexWrap:"wrap", marginTop:8 }}>
              {results.map(r => (
                <span key={r.level} style={{ fontSize:13, fontWeight:800, color:r.color, background:r.bg, border:`1.5px solid ${r.border}`, borderRadius:20, padding:"4px 12px" }}>
                  {r.emoji} {r.title}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 紹介先ごとの結果 */}
        {results.map(r => (
          <div key={r.level} style={{ width:"100%", maxWidth:540, background:r.bg, border:`2.5px solid ${r.border}`, boxShadow:`4px 6px 0px ${r.border}`, borderRadius:24, padding:"24px", marginBottom:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <span style={{ fontSize:28 }}>{r.emoji}</span>
              <div>
                <div style={{ fontSize:17, fontWeight:800, color:r.color, fontFamily:"'Yomogi',cursive" }}>{r.title}</div>
                <div style={{ fontSize:12, color:"#6b7280" }}>{r.subtitle}</div>
              </div>
            </div>
            <p style={{ fontSize:13, color:"#374151", lineHeight:1.7, marginBottom:14 }}>{r.desc}</p>

            {/* 該当項目一覧 */}
            <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:16 }}>
              {r.items.map((item, i) => (
                <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:8, background:"rgba(255,255,255,0.8)", borderRadius:10, padding:"8px 12px" }}>
                  <span style={{ color:r.color, flexShrink:0 }}>⚠️</span>
                  <div>
                    <div style={{ fontSize:13, color:"#374151", lineHeight:1.5 }}>{item.text}</div>
                    <div style={{ fontSize:11, color:"#9ca3af" }}>{item.emoji} {item.category}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* LINE導線 */}
        <a href={lineUrl} target="_blank" rel="noopener noreferrer"
          style={{ display:"block", width:"100%", maxWidth:540, background:"linear-gradient(135deg,#06c755,#00a040)", border:"2px solid #04a844", boxShadow:"4px 6px 0px #027a30", borderRadius:20, padding:"20px 22px", marginBottom:20, textDecoration:"none" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
            <span style={{ fontSize:24 }}>📮</span>
            <div>
              <div style={{ fontSize:11, color:"#d1fae5", fontWeight:700 }}>無料相談</div>
              <div style={{ fontSize:17, fontWeight:800, color:"#fff", lineHeight:1.3 }}>困りごとをLINEで相談する</div>
            </div>
          </div>
          <div style={{ background:"#fff", borderRadius:14, padding:"16px", textAlign:"center" }}>
            {["どの業者に頼めばいいか","費用の目安はいくらか","優先順位はどれか"].map((t, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#374151", fontWeight:700, marginBottom:6, justifyContent:"center" }}>
                <span style={{ color:"#06c755" }}>✓</span> {t}
              </div>
            ))}
            <div style={{ height:1, background:"#e5e7eb", margin:"12px 0" }} />
            <div style={{ fontSize:15, fontWeight:800, color:"#06c755" }}>🆓 LINEで無料相談受付中</div>
            <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>お友だち追加だけ・料金一切なし</div>
          </div>
        </a>

        {/* 専門家紹介CTA */}
        <div style={{ width:"100%", maxWidth:540, background:"linear-gradient(135deg,#1f2937,#374151)", border:"2.5px solid #4b5563", boxShadow:"4px 6px 0px #111827", borderRadius:24, padding:"28px 24px", marginBottom:20 }}>
          <div style={{ textAlign:"center", marginBottom:16 }}>
            <div style={{ fontSize:36, marginBottom:8 }}>🔎</div>
            <h3 style={{ fontFamily:"'Yomogi',cursive", fontSize:19, color:"#fff", marginBottom:8 }}>まとめて解決したい方へ</h3>
            <p style={{ fontSize:13, color:"#d1d5db", lineHeight:1.7 }}>困りごとの整理から業者手配まで<br/><b style={{ color:"#fbbf24" }}>マンション管理士が一括サポート</b>します</p>
          </div>
          <div style={{ background:"rgba(255,255,255,0.08)", borderRadius:12, padding:"12px 16px", marginBottom:16 }}>
            <div style={{ fontSize:12, color:"#9ca3af", marginBottom:8 }}>こんな方におすすめ</div>
            {["業者選びが面倒・何社も連絡したくない","どこから手をつければいいかわからない","費用の相場を第三者に確認したい"].map((t, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#fff", fontWeight:700, marginBottom:i<2?6:0 }}>
                <span style={{ color:"#fbbf24" }}>✅</span> {t}
              </div>
            ))}
          </div>
          <a href={LINE_URL} target="_blank" rel="noopener noreferrer"
            style={{ display:"block", width:"100%", padding:"15px 15px 12px", background:"linear-gradient(135deg,#f59e0b,#ef4444)", borderRadius:14, boxShadow:"0 3px 0 #92400e", textDecoration:"none", textAlign:"center" }}>
            <div style={{ color:"#fff", fontSize:16, fontWeight:800, fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:8 }}>🔎 まとめて相談する</div>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"rgba(255,255,255,0.9)", borderRadius:10, padding:"8px 12px" }}>
              <span style={{ fontSize:16 }}>💬</span>
              <span style={{ fontSize:13, color:"#374151", fontWeight:700 }}>LINEお友だちから <span style={{ background:"#fef9c3", padding:"1px 6px", borderRadius:4 }}>「相談」</span> と送ってください</span>
            </div>
          </a>
        </div>

        <button onClick={restart} style={{ width:"100%", maxWidth:540, padding:"12px", background:"#fff", color:"#16a34a", borderRadius:14, border:"2px solid #86efac", fontSize:14, fontWeight:700, cursor:"pointer" }}>🔄 もう一度診断する</button>
      </div>
    </div>
  );
}

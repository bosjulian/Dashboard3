import { useState, useEffect } from "react";

// ─── Zone definitions ────────────────────────────────────────────────────────
const RUN_ZONES = [
  { zone: 1, label: "Easy", desc: "Recovery · warm-up/cool-down", bpm: "< 129 bpm", color: "#60a5fa" },
  { zone: 2, label: "Steady", desc: "Endurance · comfortabel", bpm: "131–161 bpm", color: "#22c55e" },
  { zone: 3, label: "Moderately Hard", desc: "Aerobic · langere runs", bpm: "163–177 bpm", color: "#eab308" },
  { zone: 4, label: "Hard", desc: "Threshold · uitdagend", bpm: "179–193 bpm", color: "#f97316" },
  { zone: 5, label: "Very Hard", desc: "VO2 Max · korte intensieve inspanning", bpm: "195+ bpm", color: "#ef4444" },
];

const initialData = {
  weight: [
    { date: "Ma", kg: 77.2 }, { date: "Di", kg: 77.4 }, { date: "Wo", kg: 77.3 },
    { date: "Do", kg: 77.6 }, { date: "Vr", kg: 77.5 }, { date: "Za", kg: 77.8 }, { date: "Zo", kg: null },
  ],
  today: { weight: "", calories: "", protein: "", carbs: "", fat: "", sleep: "", energy: 0 },
  nutritionMode: "bulk",
  nutritionTargets: { calories: 3000, protein: 165, carbs: 340, fat: 80 },
  nutritionLog: [
    { date: "Ma", calories: 2980, protein: 158, carbs: 330, fat: 78 },
    { date: "Di", calories: 3050, protein: 171, carbs: 345, fat: 82 },
    { date: "Wo", calories: 2900, protein: 160, carbs: 320, fat: 75 },
    { date: "Do", calories: 3100, protein: 168, carbs: 352, fat: 85 },
    { date: "Vr", calories: 2850, protein: 155, carbs: 318, fat: 73 },
    { date: "Za", calories: 3200, protein: 175, carbs: 365, fat: 88 },
    { date: "Zo", calories: null, protein: null, carbs: null, fat: null },
  ],
  tasks: [
    { id: 1, text: "WWPCO Project Charter afronden", done: false, priority: "high" },
    { id: 2, text: "PP3 presentatie slides maken", done: false, priority: "high" },
    { id: 3, text: "Lean bulk log invullen", done: true, priority: "medium" },
    { id: 4, text: "Bouldering sessie", done: false, priority: "low" },
    { id: 5, text: "Hardlopen – 5km", done: true, priority: "medium" },
  ],
  training: {
    thisWeek: ["Ma: Rug/Biceps", "Wo: Boulderen", "Vr: Borst/Triceps"],
    nextSession: "Schouders & Core",
  },
  sleep: [
    { day: "Ma", hrs: 7.5 }, { day: "Di", hrs: 6.8 }, { day: "Wo", hrs: 7.2 },
    { day: "Do", hrs: 8.0 }, { day: "Vr", hrs: 6.5 }, { day: "Za", hrs: 7.8 }, { day: "Zo", hrs: null },
  ],
  goals: [
    { label: "Gewichtsdoel (78.5 kg)", current: 77.8, target: 78.5, unit: "kg" },
    { label: "Wekelijkse kcal gem.", current: 2950, target: 3000, unit: "kcal" },
    { label: "Workouts deze week", current: 2, target: 4, unit: "x" },
    { label: "Slaap gem. (7.5u doel)", current: 7.3, target: 7.5, unit: "u" },
  ],
  runs: [
    { id: 1, date: "02/05", zone: 2, distance: 5.2, time: "35:10", pace: "6:45", notes: "Comfortabel gevoel" },
    { id: 2, date: "05/05", zone: 1, distance: 3.0, time: "22:00", pace: "7:20", notes: "Recovery run" },
    { id: 3, date: "08/05", zone: 3, distance: 7.5, time: "47:30", pace: "6:20", notes: "Iets zwaarder" },
  ],
};

const C = {
  bg: "#0a0a0a", surface: "#111111", surface2: "#181818", border: "#1f1f1f",
  green: "#22c55e", red: "#ef4444", yellow: "#eab308", blue: "#60a5fa", orange: "#f97316",
  text: "#f5f5f5", muted: "#555555", muted2: "#333333",
};

const statusColor = (pct) => pct >= 0.85 ? C.green : pct >= 0.6 ? C.yellow : C.red;
const macroColors = { calories: C.green, protein: C.blue, carbs: C.yellow, fat: C.orange };

const inp = {
  width: "100%", background: C.surface2, border: `1px solid ${C.border}`,
  borderRadius: 8, padding: "9px 12px", color: C.text, fontSize: 13,
  outline: "none", boxSizing: "border-box",
};

function Card({ children, style }) {
  return <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, ...style }}>{children}</div>;
}
function STitle({ children }) {
  return <div style={{ fontSize: 10, letterSpacing: "0.15em", color: C.muted, textTransform: "uppercase", marginBottom: 14, fontFamily: "monospace" }}>{children}</div>;
}
function ProgressBar({ value, max, color, height = 6 }) {
  const pct = Math.min(value / max, 1);
  const col = color || statusColor(pct);
  return (
    <div style={{ background: C.muted2, borderRadius: 4, height, overflow: "hidden" }}>
      <div style={{ width: `${pct * 100}%`, height: "100%", background: col, borderRadius: 4, transition: "width 0.6s ease", boxShadow: `0 0 8px ${col}88` }} />
    </div>
  );
}
function Btn({ onClick, children, style = {} }) {
  return <button onClick={onClick} style={{ background: C.green, border: "none", borderRadius: 8, padding: "10px 16px", color: "#000", fontWeight: 700, fontSize: 12, cursor: "pointer", letterSpacing: "0.05em", ...style }}>{children}</button>;
}

function WeightChart({ data }) {
  const known = data.filter(d => d.kg !== null);
  if (!known.length) return null;
  const min = Math.min(...known.map(d => d.kg)) - 0.3;
  const max = Math.max(...known.map(d => d.kg)) + 0.3;
  const H = 80, W = 100;
  const pts = data.map((d, i) => ({ x: (i / (data.length - 1)) * W, y: d.kg !== null ? H - ((d.kg - min) / (max - min)) * H : null, ...d }));
  const vis = pts.filter(p => p.y !== null);
  const path = vis.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 80 }}>
        <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.green} stopOpacity="0.3" /><stop offset="100%" stopColor={C.green} stopOpacity="0" /></linearGradient></defs>
        <path d={`${path} L ${vis.at(-1).x} ${H} L ${vis[0].x} ${H} Z`} fill="url(#wg)" />
        <path d={path} fill="none" stroke={C.green} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => p.y !== null && <circle key={i} cx={p.x} cy={p.y} r="2" fill={C.green} />)}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {data.map((d, i) => <span key={i} style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>{d.date}</span>)}
      </div>
    </div>
  );
}

function NutritionChart({ log, targets, macro }) {
  const col = macroColors[macro];
  const maxVal = targets[macro] * 1.25;
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 80 }}>
      {log.map((d, i) => {
        const val = d[macro];
        const pct = val !== null ? val / maxVal : 0;
        const onTarget = val !== null && val >= targets[macro] * 0.9 && val <= targets[macro] * 1.1;
        const barCol = val === null ? C.muted2 : onTarget ? col : val > targets[macro] * 1.1 ? C.orange : C.red;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            {val !== null && <span style={{ fontSize: 8, color: C.muted, fontFamily: "monospace" }}>{val >= 1000 ? `${(val/1000).toFixed(1)}k` : val}</span>}
            <div style={{ width: "100%", flex: 1, display: "flex", alignItems: "flex-end" }}>
              <div style={{ width: "100%", height: val !== null ? `${Math.max(pct * 60, 4)}px` : 4, background: barCol, borderRadius: "3px 3px 0 0", opacity: val !== null ? 1 : 0.2, transition: "height 0.5s", boxShadow: val !== null ? `0 0 6px ${barCol}66` : "none" }} />
            </div>
            <span style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>{d.date}</span>
          </div>
        );
      })}
    </div>
  );
}

function SleepChart({ data }) {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 60 }}>
      {data.map((d, i) => {
        const pct = d.hrs !== null ? d.hrs / 9 : 0;
        const col = d.hrs !== null ? (d.hrs >= 7 ? C.green : d.hrs >= 6 ? C.yellow : C.red) : C.muted2;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{ width: "100%", height: `${pct * 52}px`, background: col, borderRadius: "3px 3px 0 0", opacity: d.hrs !== null ? 1 : 0.2, transition: "height 0.5s", boxShadow: d.hrs !== null ? `0 0 6px ${col}66` : "none" }} />
            <span style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>{d.day}</span>
          </div>
        );
      })}
    </div>
  );
}

function PaceChart({ runs }) {
  if (runs.length < 2) return <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: "20px 0" }}>Voeg meer runs toe voor een grafiek</div>;
  const toSec = p => { const [m, s] = p.split(":").map(Number); return m * 60 + s; };
  const secs = runs.map(r => toSec(r.pace));
  const minS = Math.min(...secs) - 15, maxS = Math.max(...secs) + 15;
  const H = 80, W = 100;
  const pts = runs.map((r, i) => ({ x: (i / (runs.length - 1)) * W, y: H - ((toSec(r.pace) - minS) / (maxS - minS)) * H, zone: r.zone }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 80 }}>
        <path d={path} fill="none" stroke={C.muted2} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => {
          const zCol = RUN_ZONES[runs[i].zone - 1]?.color || C.green;
          return <circle key={i} cx={p.x} cy={p.y} r="3.5" fill={zCol} style={{ filter: `drop-shadow(0 0 4px ${zCol})` }} />;
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {runs.map((r, i) => <span key={i} style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>{r.date}</span>)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
        {runs.map((r, i) => <span key={i} style={{ fontSize: 9, color: RUN_ZONES[r.zone - 1]?.color, fontFamily: "monospace" }}>{r.pace}</span>)}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem("dashboard_data");
      return saved ? JSON.parse(saved) : initialData;
    } catch {
      return initialData;
    }
  });
  const [activeTab, setActiveTab] = useState("home");

  // Auto-opslaan in localStorage bij elke wijziging
  useEffect(() => {
    try {
      localStorage.setItem("dashboard_data", JSON.stringify(data));
    } catch {}
  }, [data]);
  const [newTask, setNewTask] = useState("");
  const [logInput, setLogInput] = useState(data.today);
  const [activeMacro, setActiveMacro] = useState("calories");
  const [showNutrSettings, setShowNutrSettings] = useState(false);
  const [nutrDraft, setNutrDraft] = useState({ ...data.nutritionTargets, mode: data.nutritionMode });
  const [runForm, setRunForm] = useState({ zone: 2, distance: "", time: "", pace: "", notes: "" });
  const [showRunZones, setShowRunZones] = useState(false);

  const tabs = [
    { id: "home", icon: "⌂", label: "Home" },
    { id: "nutrition", icon: "◈", label: "Voeding" },
    { id: "training", icon: "◉", label: "Training" },
    { id: "running", icon: "▷", label: "Lopen" },
    { id: "tasks", icon: "☑", label: "Taken" },
  ];

  const toggleTask = id => setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  const addTask = () => {
    if (!newTask.trim()) return;
    setData(d => ({ ...d, tasks: [...d.tasks, { id: Date.now(), text: newTask.trim(), done: false, priority: "medium" }] }));
    setNewTask("");
  };
  const logToday = () => {
    setData(d => {
      const newWeight = logInput.weight ? [...d.weight.slice(0, 6), { date: "Zo", kg: parseFloat(logInput.weight) }] : d.weight;
      const newLog = logInput.calories
        ? [...d.nutritionLog.slice(0, 6), { date: "Zo", calories: +logInput.calories || null, protein: +logInput.protein || null, carbs: +logInput.carbs || null, fat: +logInput.fat || null }]
        : d.nutritionLog;
      return { ...d, weight: newWeight, nutritionLog: newLog, today: logInput };
    });
  };
  const saveNutrSettings = () => {
    setData(d => ({ ...d, nutritionMode: nutrDraft.mode, nutritionTargets: { calories: +nutrDraft.calories, protein: +nutrDraft.protein, carbs: +nutrDraft.carbs, fat: +nutrDraft.fat } }));
    setShowNutrSettings(false);
  };
  const addRun = () => {
    if (!runForm.distance || !runForm.time || !runForm.pace) return;
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2,"0")}/${String(now.getMonth()+1).padStart(2,"0")}`;
    setData(d => ({ ...d, runs: [...d.runs, { id: Date.now(), date: dateStr, ...runForm, zone: +runForm.zone }] }));
    setRunForm({ zone: 2, distance: "", time: "", pace: "", notes: "" });
  };

  const todayDone = data.tasks.filter(t => t.done).length;
  const taskPct = todayDone / data.tasks.length;
  const latestWeight = data.weight.filter(d => d.kg !== null).at(-1)?.kg;
  const avgSleep = +(data.sleep.filter(d => d.hrs !== null).reduce((a,b) => a+b.hrs, 0) / data.sleep.filter(d => d.hrs !== null).length).toFixed(1);

  const modeConfig = {
    bulk: { label: "Lean Bulk 🔺", color: C.green, bg: `${C.green}18` },
    cut: { label: "Cut 🔻", color: C.red, bg: `${C.red}18` },
    maintain: { label: "Maintain ◆", color: C.blue, bg: `${C.blue}18` },
  };
  const mode = modeConfig[data.nutritionMode];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", maxWidth: 420, margin: "0 auto", paddingBottom: 80 }}>

      {/* Header */}
      <div style={{ padding: "24px 20px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 11, color: C.muted, letterSpacing: "0.1em", fontFamily: "monospace" }}>JULIAN · DASHBOARD</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 2, letterSpacing: "-0.02em" }}>
            {new Date().toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "short" })}
          </div>
        </div>
        <div style={{ padding: "4px 10px", borderRadius: 20, background: mode.bg, border: `1px solid ${mode.color}44`, fontSize: 11, color: mode.color, fontWeight: 600 }}>
          {mode.label}
        </div>
      </div>

      <div style={{ padding: "16px 16px 0" }}>

        {/* ── HOME ── */}
        {activeTab === "home" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { label: "Gewicht", value: latestWeight ? `${latestWeight}kg` : "—", icon: "⚖", col: C.green },
                { label: "Slaap gem.", value: `${avgSleep}u`, icon: "◑", col: avgSleep >= 7 ? C.green : C.yellow },
                { label: "Taken", value: `${todayDone}/${data.tasks.length}`, icon: "✓", col: taskPct >= 0.8 ? C.green : taskPct >= 0.5 ? C.yellow : C.red },
              ].map((s, i) => (
                <Card key={i} style={{ padding: "14px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: s.col, letterSpacing: "-0.02em" }}>{s.value}</div>
                  <div style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>{s.label}</div>
                </Card>
              ))}
            </div>
            <Card>
              <STitle>Gewicht deze week</STitle>
              <WeightChart data={data.weight} />
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <input type="number" placeholder="Gewicht vandaag (kg)" value={logInput.weight} onChange={e => setLogInput({ ...logInput, weight: e.target.value })} style={{ ...inp, flex: 1 }} />
                <Btn onClick={logToday}>LOG</Btn>
              </div>
            </Card>
            <Card><STitle>Slaap deze week</STitle><SleepChart data={data.sleep} /></Card>
            <Card>
              <STitle>Taken vandaag</STitle>
              <ProgressBar value={todayDone} max={data.tasks.length} />
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {data.tasks.slice(0, 4).map(t => (
                  <div key={t.id} onClick={() => toggleTask(t.id)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "5px 0" }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${t.done ? C.green : C.muted}`, background: t.done ? C.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" }}>
                      {t.done && <span style={{ fontSize: 10, color: "#000", fontWeight: 700 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, color: t.done ? C.muted : C.text, textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* ── NUTRITION ── */}
        {activeTab === "nutrition" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Mode badge + settings toggle */}
            <Card style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: "0.1em" }}>MODUS</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: mode.color, marginTop: 2 }}>{mode.label}</div>
                </div>
                <button onClick={() => setShowNutrSettings(s => !s)} style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 12px", color: C.text, cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>
                  {showNutrSettings ? "SLUITEN ✕" : "⚙ INSTELLINGEN"}
                </button>
              </div>
            </Card>

            {/* Settings panel */}
            {showNutrSettings && (
              <Card>
                <STitle>Voedingsinstellingen</STitle>
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 8 }}>MODUS KIEZEN</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["bulk", "cut", "maintain"].map(m => (
                      <button key={m} onClick={() => setNutrDraft(d => ({ ...d, mode: m }))} style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: `1px solid ${nutrDraft.mode === m ? modeConfig[m].color : C.border}`, background: nutrDraft.mode === m ? modeConfig[m].bg : C.surface2, color: nutrDraft.mode === m ? modeConfig[m].color : C.muted, cursor: "pointer", fontSize: 11, fontWeight: 600, textTransform: "capitalize", transition: "all 0.2s" }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                {[
                  { key: "calories", label: "Calorieën (kcal)", col: C.green },
                  { key: "protein", label: "Eiwit (g)", col: C.blue },
                  { key: "carbs", label: "Koolhydraten (g)", col: C.yellow },
                  { key: "fat", label: "Vetten (g)", col: C.orange },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: f.col, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 5 }}>{f.label.toUpperCase()}</div>
                    <input type="number" value={nutrDraft[f.key]} onChange={e => setNutrDraft(d => ({ ...d, [f.key]: e.target.value }))} style={{ ...inp, borderColor: `${f.col}44` }} />
                  </div>
                ))}
                <Btn onClick={saveNutrSettings} style={{ width: "100%", marginTop: 4 }}>OPSLAAN</Btn>
              </Card>
            )}

            {/* Macro targets today */}
            <Card>
              <STitle>Doelen vandaag</STitle>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { key: "calories", label: "Calorieën", unit: "kcal", col: C.green },
                  { key: "protein", label: "Eiwit", unit: "g", col: C.blue },
                  { key: "carbs", label: "Koolhydraten", unit: "g", col: C.yellow },
                  { key: "fat", label: "Vetten", unit: "g", col: C.orange },
                ].map(m => {
                  const val = logInput[m.key] ? +logInput[m.key] : null;
                  const target = data.nutritionTargets[m.key];
                  return (
                    <div key={m.key} style={{ background: C.surface2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace", marginBottom: 6 }}>{m.label.toUpperCase()}</div>
                      <div style={{ fontSize: 19, fontWeight: 700, color: m.col, letterSpacing: "-0.02em" }}>
                        {val ?? "—"}<span style={{ fontSize: 10, color: C.muted, fontWeight: 400 }}> {m.unit}</span>
                      </div>
                      <div style={{ fontSize: 10, color: C.muted, marginBottom: 6 }}>/ {target} {m.unit}</div>
                      <ProgressBar value={val || 0} max={target} color={m.col} height={4} />
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Log today */}
            <Card>
              <STitle>Vandaag loggen</STitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { key: "calories", label: "Calorieën (kcal)", ph: "bijv. 3050" },
                  { key: "protein", label: "Eiwit (g)", ph: "bijv. 165" },
                  { key: "carbs", label: "Koolhydraten (g)", ph: "bijv. 340" },
                  { key: "fat", label: "Vetten (g)", ph: "bijv. 80" },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 10, color: macroColors[f.key], fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 4 }}>{f.label.toUpperCase()}</div>
                    <input type="number" placeholder={f.ph} value={logInput[f.key]} onChange={e => setLogInput({ ...logInput, [f.key]: e.target.value })} style={{ ...inp, borderColor: logInput[f.key] ? macroColors[f.key] + "55" : C.border }} />
                  </div>
                ))}
                <div style={{ marginTop: 2 }}>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 6 }}>ENERGIE (1–5)</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[1,2,3,4,5].map(n => (
                      <button key={n} onClick={() => setLogInput({ ...logInput, energy: n })} style={{ flex: 1, padding: "8px 0", borderRadius: 8, border: `1px solid ${logInput.energy >= n ? C.green : C.border}`, background: logInput.energy >= n ? `${C.green}22` : C.surface2, color: logInput.energy >= n ? C.green : C.muted, cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s" }}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <Btn onClick={logToday} style={{ width: "100%", marginTop: 4 }}>OPSLAAN</Btn>
              </div>
            </Card>

            {/* History chart */}
            <Card>
              <STitle>Geschiedenis deze week</STitle>
              <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                {["calories","protein","carbs","fat"].map(m => (
                  <button key={m} onClick={() => setActiveMacro(m)} style={{ flex: 1, padding: "6px 0", borderRadius: 6, border: `1px solid ${activeMacro === m ? macroColors[m] : C.border}`, background: activeMacro === m ? `${macroColors[m]}22` : C.surface2, color: activeMacro === m ? macroColors[m] : C.muted, cursor: "pointer", fontSize: 9, fontWeight: 700, fontFamily: "monospace", textTransform: "uppercase" }}>
                    {m === "calories" ? "kcal" : m}
                  </button>
                ))}
              </div>
              <NutritionChart log={data.nutritionLog} targets={data.nutritionTargets} macro={activeMacro} />
              <div style={{ marginTop: 10, display: "flex", gap: 14, fontSize: 10, color: C.muted }}>
                <span style={{ color: macroColors[activeMacro] }}>● Op doel</span>
                <span style={{ color: C.red }}>● Te laag</span>
                <span style={{ color: C.orange }}>● Te hoog</span>
              </div>
            </Card>
          </div>
        )}

        {/* ── TRAINING ── */}
        {activeTab === "training" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Card>
              <STitle>Volgende sessie</STitle>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.green, letterSpacing: "-0.02em", padding: "8px 0 4px" }}>{data.training.nextSession}</div>
            </Card>
            <Card>
              <STitle>Deze week getraind</STitle>
              <ProgressBar value={data.training.thisWeek.length} max={4} />
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                {data.training.thisWeek.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: C.surface2, borderRadius: 8, border: `1px solid ${C.border}` }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.green }} />
                    <span style={{ fontSize: 13 }}>{s}</span>
                  </div>
                ))}
                {Array.from({ length: Math.max(0, 4 - data.training.thisWeek.length) }).map((_, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: C.surface2, borderRadius: 8, border: `1px solid ${C.border}`, opacity: 0.3 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.muted }} />
                    <span style={{ fontSize: 13, color: C.muted }}>Nog in te plannen</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <STitle>Workout toevoegen</STitle>
              <div style={{ display: "flex", gap: 8 }}>
                <input type="text" placeholder="bijv. Borst/Triceps" id="newworkout" style={{ ...inp, flex: 1 }} />
                <Btn onClick={() => {
                  const el = document.getElementById("newworkout");
                  if (!el.value.trim()) return;
                  const day = ["Zo","Ma","Di","Wo","Do","Vr","Za"][new Date().getDay()];
                  setData(d => ({ ...d, training: { ...d.training, thisWeek: [...d.training.thisWeek, `${day}: ${el.value.trim()}`] } }));
                  el.value = "";
                }} style={{ padding: "10px 16px", fontSize: 16 }}>+</Btn>
              </div>
            </Card>
          </div>
        )}

        {/* ── RUNNING ── */}
        {activeTab === "running" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Zone reference card */}
            <Card style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showRunZones ? 14 : 0 }}>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: C.muted, textTransform: "uppercase", fontFamily: "monospace" }}>Hartslag zones</div>
                <button onClick={() => setShowRunZones(s => !s)} style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 10px", color: C.muted, cursor: "pointer", fontSize: 10, fontFamily: "monospace" }}>
                  {showRunZones ? "VERBERG" : "TOON"}
                </button>
              </div>
              {showRunZones && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {RUN_ZONES.map(z => (
                    <div key={z.zone} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: C.surface2, borderRadius: 8, border: `1px solid ${z.color}33` }}>
                      <div style={{ width: 30, height: 30, borderRadius: 7, background: `${z.color}22`, border: `1px solid ${z.color}55`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: z.color }}>Z{z.zone}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: z.color }}>{z.label}</div>
                        <div style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{z.desc}</div>
                      </div>
                      <div style={{ fontSize: 10, fontFamily: "monospace", color: z.color, whiteSpace: "nowrap", flexShrink: 0 }}>{z.bpm}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Pace chart */}
            {data.runs.length >= 2 && (
              <Card>
                <STitle>Tempo over tijd (min/km)</STitle>
                <PaceChart runs={data.runs} />
                <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {RUN_ZONES.map(z => (
                    <div key={z.zone} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: z.color }} />
                      <span style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>Z{z.zone}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Run history */}
            <Card>
              <STitle>Runs ({data.runs.length})</STitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {data.runs.slice().reverse().map(r => {
                  const z = RUN_ZONES[r.zone - 1];
                  return (
                    <div key={r.id} style={{ background: C.surface2, borderRadius: 10, padding: "12px 14px", border: `1px solid ${z.color}33` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: r.notes ? 8 : 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 26, height: 26, borderRadius: 6, background: `${z.color}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: z.color }}>Z{r.zone}</span>
                          </div>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: z.color }}>{z.label}</div>
                            <div style={{ fontSize: 10, color: C.muted }}>{r.date} · {z.bpm}</div>
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>{r.pace} <span style={{ fontSize: 10, color: C.muted, fontWeight: 400 }}>min/km</span></div>
                          <div style={{ fontSize: 10, color: C.muted }}>{r.distance} km · {r.time}</div>
                        </div>
                      </div>
                      {r.notes && <div style={{ fontSize: 11, color: C.muted, paddingTop: 6, borderTop: `1px solid ${C.border}` }}>{r.notes}</div>}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Add run form */}
            <Card>
              <STitle>Run toevoegen</STitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 8 }}>ZONE SELECTEREN</div>
                  <div style={{ display: "flex", gap: 5 }}>
                    {RUN_ZONES.map(z => (
                      <button key={z.zone} onClick={() => setRunForm(f => ({ ...f, zone: z.zone }))} style={{ flex: 1, padding: "9px 0", borderRadius: 7, border: `1px solid ${runForm.zone === z.zone ? z.color : C.border}`, background: runForm.zone === z.zone ? `${z.color}22` : C.surface2, color: runForm.zone === z.zone ? z.color : C.muted, cursor: "pointer", fontSize: 12, fontWeight: 700, transition: "all 0.2s" }}>
                        Z{z.zone}
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 10, color: RUN_ZONES[runForm.zone-1].color, fontFamily: "monospace" }}>
                    {RUN_ZONES[runForm.zone-1].bpm} · {RUN_ZONES[runForm.zone-1].desc}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    { key: "distance", label: "KM", ph: "5.2" },
                    { key: "time", label: "TIJD", ph: "35:10" },
                    { key: "pace", label: "MIN/KM", ph: "6:45" },
                  ].map(f => (
                    <div key={f.key}>
                      <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace", marginBottom: 4 }}>{f.label}</div>
                      <input type="text" placeholder={f.ph} value={runForm[f.key]} onChange={e => setRunForm(rf => ({ ...rf, [f.key]: e.target.value }))} style={{ ...inp, padding: "8px 10px", fontSize: 12 }} />
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 4 }}>NOTITIES</div>
                  <input type="text" placeholder="Hoe voelde het?" value={runForm.notes} onChange={e => setRunForm(f => ({ ...f, notes: e.target.value }))} style={inp} />
                </div>
                <Btn onClick={addRun} style={{ width: "100%" }}>RUN OPSLAAN</Btn>
              </div>
            </Card>
          </div>
        )}

        {/* ── TASKS ── */}
        {activeTab === "tasks" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Card>
              <STitle>Voortgang</STitle>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 8 }}>
                {todayDone}<span style={{ color: C.muted, fontWeight: 400 }}>/{data.tasks.length}</span>
                <span style={{ fontSize: 13, color: taskPct >= 0.8 ? C.green : C.yellow, marginLeft: 10, fontWeight: 600 }}>{Math.round(taskPct * 100)}%</span>
              </div>
              <ProgressBar value={todayDone} max={data.tasks.length} />
            </Card>
            <Card>
              <STitle>Taken</STitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {data.tasks.map(t => (
                  <div key={t.id} onClick={() => toggleTask(t.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}>
                    <div style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${t.done ? C.green : C.muted}`, background: t.done ? C.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" }}>
                      {t.done && <span style={{ fontSize: 11, color: "#000", fontWeight: 900 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, flex: 1, color: t.done ? C.muted : C.text, textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
                    <div style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: t.priority === "high" ? `${C.red}22` : t.priority === "medium" ? `${C.yellow}22` : `${C.muted}22`, color: t.priority === "high" ? C.red : t.priority === "medium" ? C.yellow : C.muted, fontFamily: "monospace" }}>
                      {t.priority}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <input type="text" placeholder="Nieuwe taak..." value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} style={{ ...inp, flex: 1 }} />
                <Btn onClick={addTask} style={{ padding: "10px 16px", fontSize: 16 }}>+</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 420, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", padding: "8px 0 12px" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0" }}>
            <span style={{ fontSize: 18, opacity: activeTab === t.id ? 1 : 0.3, transition: "opacity 0.2s" }}>{t.icon}</span>
            <span style={{ fontSize: 9, letterSpacing: "0.08em", color: activeTab === t.id ? C.green : C.muted, fontFamily: "monospace", fontWeight: activeTab === t.id ? 700 : 400, transition: "color 0.2s" }}>
              {t.label.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
import { useState } from "react";

/* ─── Zone definitions ─────────────────────────────────────────────────────── */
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

function App() {
  const [data, setData] = useState(initialData);

  return (
    <div style={{ color: C.text, background: C.bg, minHeight: "100vh", padding: 20 }}>
      <h1>Dashboard werkt 🎉</h1>
      <p>Je JSX is correct ingeladen in Vercel.</p>
    </div>
  );
}

export default App;
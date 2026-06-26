import React, { useState, useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Home,
  Activity,
  CalendarDays,
  BookOpen,
  Baby,
  Heart,
  Timer,
  Scale,
  Gauge,
  Plus,
  RotateCcw,
  Play,
  Square,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square as SquareIcon,
  Trash2,
  Copy,
  Smile,
  Frown,
  Meh,
  Angry,
  Laugh,
  ClipboardList,
  Sparkles,
  Stethoscope,
  Brain,
  X,
  Check,
} from "lucide-react";

/* ----------------------------- LocalStorage ----------------------------- */

const STORAGE_KEYS = {
  week: "preg_week",
  kicks: "preg_kicks",
  contractions: "preg_contractions",
  weights: "preg_weights",
  pressures: "preg_pressures",
  checklists: "preg_checklists",
  lmp: "preg_lmp",
  moods: "preg_moods",
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* ignore quota errors */
  }
}

function useLocalState(key, fallback) {
  const [state, setState] = useState(() => loadJSON(key, fallback));
  useEffect(() => {
    saveJSON(key, state);
  }, [key, state]);
  return [state, setState];
}

/* --------------------------------- Utils --------------------------------- */

function formatTime(date) {
  const d = new Date(date);
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatDateTime(date) {
  return `${formatDate(date)} ${formatTime(date)}`;
}

function isSameDay(a, b) {
  const d1 = new Date(a);
  const d2 = new Date(b);
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function msToClock(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function durationLabel(ms) {
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m === 0) return `${s} сек`;
  return `${m} мин ${s} сек`;
}

/* ------------------------------ Week dataset ------------------------------ */

const WEEK_DATA = [
  { w: 1, size: 0.1, weight: 0, fruit: "Маковое зёрнышко", emoji: "🌱" },
  { w: 2, size: 0.2, weight: 0, fruit: "Кунжутное семя", emoji: "🌱" },
  { w: 3, size: 0.2, weight: 0, fruit: "Кунжутное семя", emoji: "🌱" },
  { w: 4, size: 0.4, weight: 0, fruit: "Семечко мака", emoji: "🌱" },
  { w: 5, size: 0.5, weight: 0, fruit: "Зерно кунжута", emoji: "🌱" },
  { w: 6, size: 0.6, weight: 1, fruit: "Чечевица", emoji: "🫘" },
  { w: 7, size: 1.3, weight: 1, fruit: "Черника", emoji: "🫐" },
  { w: 8, size: 1.6, weight: 1, fruit: "Малина", emoji: "🍇" },
  { w: 9, size: 2.3, weight: 2, fruit: "Виноградина", emoji: "🍇" },
  { w: 10, size: 3.1, weight: 4, fruit: "Клубника", emoji: "🍓" },
  { w: 11, size: 4.1, weight: 7, fruit: "Лайм", emoji: "🍋" },
  { w: 12, size: 5.4, weight: 14, fruit: "Слива", emoji: "🍑" },
  { w: 13, size: 7.4, weight: 23, fruit: "Стручок горошка", emoji: "🫛" },
  { w: 14, size: 8.7, weight: 43, fruit: "Лимон", emoji: "🍋" },
  { w: 15, size: 10.1, weight: 70, fruit: "Яблоко", emoji: "🍎" },
  { w: 16, size: 11.6, weight: 100, fruit: "Авокадо", emoji: "🥑" },
  { w: 17, size: 13, weight: 140, fruit: "Груша", emoji: "🍐" },
  { w: 18, size: 14.2, weight: 190, fruit: "Сладкий перец", emoji: "🫑" },
  { w: 19, size: 15.3, weight: 240, fruit: "Помидор", emoji: "🍅" },
  { w: 20, size: 25.6, weight: 300, fruit: "Банан", emoji: "🍌" },
  { w: 21, size: 26.7, weight: 360, fruit: "Морковь", emoji: "🥕" },
  { w: 22, size: 27.8, weight: 430, fruit: "Кабачок", emoji: "🥒" },
  { w: 23, size: 28.9, weight: 500, fruit: "Манго", emoji: "🥭" },
  { w: 24, size: 30, weight: 600, fruit: "Кукуруза", emoji: "🌽" },
  { w: 25, size: 34.6, weight: 660, fruit: "Цветная капуста", emoji: "🥦" },
  { w: 26, size: 35.6, weight: 760, fruit: "Баклажан", emoji: "🍆" },
  { w: 27, size: 36.6, weight: 875, fruit: "Брокколи", emoji: "🥦" },
  { w: 28, size: 37.6, weight: 1000, fruit: "Баклажан крупный", emoji: "🍆" },
  { w: 29, size: 38.6, weight: 1150, fruit: "Тыква мини", emoji: "🎃" },
  { w: 30, size: 39.9, weight: 1300, fruit: "Капуста", emoji: "🥬" },
  { w: 31, size: 41.1, weight: 1500, fruit: "Кокос", emoji: "🥥" },
  { w: 32, size: 42.4, weight: 1700, fruit: "Дайкон", emoji: "🥕" },
  { w: 33, size: 43.7, weight: 1900, fruit: "Ананас", emoji: "🍍" },
  { w: 34, size: 45, weight: 2150, fruit: "Дыня канталупа", emoji: "🍈" },
  { w: 35, size: 46.2, weight: 2380, fruit: "Дыня медовая", emoji: "🍈" },
  { w: 36, size: 47.4, weight: 2620, fruit: "Папайя", emoji: "🍈" },
  { w: 37, size: 48.6, weight: 2860, fruit: "Швейцарский мангольд", emoji: "🥬" },
  { w: 38, size: 49.8, weight: 3080, fruit: "Лук-порей", emoji: "🥬" },
  { w: 39, size: 50.7, weight: 3290, fruit: "Маленький арбуз", emoji: "🍉" },
  { w: 40, size: 51.2, weight: 3460, fruit: "Большая тыква", emoji: "🎃" },
];

function getWeekInfo(week) {
  return WEEK_DATA.find((d) => d.w === week) || WEEK_DATA[0];
}

/* --------------------------------- Layout --------------------------------- */

const TABS = [
  { id: "home", label: "Главная", icon: Home },
  { id: "trackers", label: "Трекеры", icon: Activity },
  { id: "planner", label: "Планировщик", icon: CalendarDays },
  { id: "library", label: "Библиотека", icon: BookOpen },
];

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm shadow-rose-100 border border-rose-100/60 p-4 ${className}`}>
      {children}
    </div>
  );
}

function SectionTitle({ children, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      {Icon && <Icon size={18} className="text-rose-500" />}
      <h2 className="text-sm font-semibold text-gray-700 tracking-wide">{children}</h2>
    </div>
  );
}

/* --------------------------------- Dashboard -------------------------------- */

function Dashboard({ week, setWeek, goTo }) {
  const info = getWeekInfo(week);

  const today = new Date();
  const kicksToday = useLocalKicksCountForToday();
  const lastWeight = useLastWeightDelta();
  const lastPressure = useLastPressure();

  return (
    <div className="space-y-4 fade-in">
      <Card>
        <div className="flex items-center justify-between mb-2">
          <SectionTitle icon={Baby}>Неделя беременности</SectionTitle>
          <span className="text-xs text-gray-400">{formatDate(today)}</span>
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={() => setWeek(Math.max(1, week - 1))}
            className="w-9 h-9 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 active:scale-95 transition"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="text-center">
            <div className="text-4xl font-bold text-rose-500 leading-none">{week}</div>
            <div className="text-xs text-gray-400 mt-1">из 40 недель</div>
          </div>
          <button
            onClick={() => setWeek(Math.min(40, week + 1))}
            className="w-9 h-9 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 active:scale-95 transition"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <input
          type="range"
          min={1}
          max={40}
          value={week}
          onChange={(e) => setWeek(Number(e.target.value))}
          className="w-full mt-4 accent-rose-500"
        />
      </Card>

      <Card className="bg-gradient-to-br from-rose-50 to-white">
        <SectionTitle icon={Sparkles}>Малыш на этой неделе</SectionTitle>
        <div className="flex items-center gap-4">
          <div className="text-5xl">{info.emoji}</div>
          <div>
            <div className="text-sm text-gray-500">Размером как</div>
            <div className="text-lg font-semibold text-gray-800">{info.fruit}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white rounded-xl p-3 border border-rose-100">
            <div className="text-xs text-gray-400">Рост</div>
            <div className="text-xl font-bold text-gray-800">{info.size} см</div>
          </div>
          <div className="bg-white rounded-xl p-3 border border-rose-100">
            <div className="text-xs text-gray-400">Вес</div>
            <div className="text-xl font-bold text-gray-800">
              {info.weight >= 1000 ? `${(info.weight / 1000).toFixed(2)} кг` : `${info.weight} г`}
            </div>
          </div>
        </div>
      </Card>

      <div>
        <SectionTitle icon={Activity}>Быстрые виджеты на сегодня</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <QuickWidget
            icon={Heart}
            label="Толчки сегодня"
            value={`${kicksToday}`}
            color="text-rose-500"
            onClick={() => goTo("trackers", "kicks")}
          />
          <QuickWidget
            icon={Timer}
            label="Схватки"
            value="Открыть"
            color="text-amber-500"
            onClick={() => goTo("trackers", "contractions")}
          />
          <QuickWidget
            icon={Scale}
            label="Вес"
            value={lastWeight ?? "—"}
            color="text-sky-500"
            onClick={() => goTo("trackers", "weight")}
          />
          <QuickWidget
            icon={Gauge}
            label="Давление"
            value={lastPressure ?? "—"}
            color="text-violet-500"
            onClick={() => goTo("trackers", "pressure")}
          />
        </div>
      </div>
    </div>
  );
}

function QuickWidget({ icon: Icon, label, value, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl border border-rose-100/60 shadow-sm shadow-rose-100 p-4 text-left active:scale-95 transition"
    >
      <Icon size={20} className={color} />
      <div className="text-xs text-gray-400 mt-2">{label}</div>
      <div className="text-base font-semibold text-gray-800">{value}</div>
    </button>
  );
}

function useLocalKicksCountForToday() {
  const [kicks] = useLocalState(STORAGE_KEYS.kicks, []);
  return kicks.filter((t) => isSameDay(t, new Date())).length;
}

function useLastWeightDelta() {
  const [weights] = useLocalState(STORAGE_KEYS.weights, []);
  if (weights.length === 0) return null;
  const sorted = [...weights].sort((a, b) => new Date(a.date) - new Date(b.date));
  const last = sorted[sorted.length - 1];
  return `${last.value} кг`;
}

function useLastPressure() {
  const [pressures] = useLocalState(STORAGE_KEYS.pressures, []);
  if (pressures.length === 0) return null;
  const sorted = [...pressures].sort((a, b) => new Date(a.date) - new Date(b.date));
  const last = sorted[sorted.length - 1];
  return `${last.sys}/${last.dia}`;
}

/* --------------------------------- Trackers --------------------------------- */

function Trackers({ subTab, setSubTab }) {
  const subTabs = [
    { id: "kicks", label: "Толчки", icon: Heart },
    { id: "contractions", label: "Схватки", icon: Timer },
    { id: "weight", label: "Вес", icon: Scale },
    { id: "pressure", label: "Давление", icon: Gauge },
  ];

  return (
    <div className="space-y-4 fade-in">
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                active ? "bg-rose-500 text-white shadow shadow-rose-200" : "bg-white text-gray-500 border border-rose-100"
              }`}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === "kicks" && <KickCounter />}
      {subTab === "contractions" && <ContractionTimer />}
      {subTab === "weight" && <WeightMonitor />}
      {subTab === "pressure" && <PressureDiary />}
    </div>
  );
}

function KickCounter() {
  const [kicks, setKicks] = useLocalState(STORAGE_KEYS.kicks, []);
  const todayKicks = useMemo(
    () =>
      kicks
        .filter((t) => isSameDay(t, new Date()))
        .sort((a, b) => new Date(b) - new Date(a)),
    [kicks]
  );

  function addKick() {
    setKicks([...kicks, new Date().toISOString()]);
  }

  function resetToday() {
    setKicks(kicks.filter((t) => !isSameDay(t, new Date())));
  }

  return (
    <Card>
      <SectionTitle icon={Heart}>Счётчик толчков</SectionTitle>
      <div className="flex flex-col items-center py-3">
        <button
          onClick={addKick}
          className="relative w-32 h-32 rounded-full bg-rose-500 text-white flex flex-col items-center justify-center active:scale-95 transition shadow-lg shadow-rose-200"
        >
          <span className="absolute inset-0 rounded-full pulse-ring" />
          <Plus size={28} />
          <span className="text-sm font-medium mt-1">Толчок</span>
        </button>
        <div className="mt-4 text-3xl font-bold text-gray-800">{todayKicks.length}</div>
        <div className="text-xs text-gray-400">толчков сегодня</div>
      </div>

      <button
        onClick={resetToday}
        className="w-full flex items-center justify-center gap-1.5 text-sm text-rose-500 border border-rose-200 rounded-xl py-2 active:scale-95 transition"
      >
        <RotateCcw size={15} />
        Сбросить за сегодня
      </button>

      <div className="mt-4">
        <div className="text-xs text-gray-400 mb-2">История за сегодня</div>
        {todayKicks.length === 0 ? (
          <EmptyState text="Пока нет записей" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {todayKicks.map((t, i) => (
              <span key={i} className="text-xs bg-rose-50 text-rose-600 px-2.5 py-1.5 rounded-full">
                {formatTime(t)}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function ContractionTimer() {
  const [contractions, setContractions] = useLocalState(STORAGE_KEYS.contractions, []);
  const [running, setRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setNow(Date.now()), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  function start() {
    setStartTime(Date.now());
    setNow(Date.now());
    setRunning(true);
  }

  function stop() {
    const end = Date.now();
    const duration = end - startTime;
    const prevEnd = contractions.length > 0 ? new Date(contractions[contractions.length - 1].end).getTime() : null;
    const interval = prevEnd ? startTime - prevEnd : null;
    setContractions([...contractions, { start: new Date(startTime).toISOString(), end: new Date(end).toISOString(), duration, interval }]);
    setRunning(false);
    setStartTime(null);
  }

  function resetAll() {
    setContractions([]);
  }

  const sorted = [...contractions].sort((a, b) => new Date(b.start) - new Date(a.start));

  const alert = useMemo(() => {
    const lastFew = contractions.slice(-4);
    if (lastFew.length < 3) return false;
    const intervalsUnder5 = lastFew.filter((c) => c.interval !== null && c.interval < 5 * 60 * 1000);
    return intervalsUnder5.length >= 3;
  }, [contractions]);

  return (
    <Card>
      <SectionTitle icon={Timer}>Таймер схваток</SectionTitle>

      {alert && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-sm font-medium fade-in">
          <AlertTriangle size={18} className="shrink-0" />
          Интервалы между схватками стабильно меньше 5 минут — срочно в роддом!
        </div>
      )}

      <div className="flex flex-col items-center py-3">
        <div className="text-4xl font-mono font-bold text-gray-800 mb-3">
          {running ? msToClock(now - startTime) : "00:00"}
        </div>
        {!running ? (
          <button
            onClick={start}
            className="flex items-center gap-2 bg-rose-500 text-white px-8 py-3 rounded-full font-medium active:scale-95 transition shadow-lg shadow-rose-200"
          >
            <Play size={18} fill="white" />
            Старт схватки
          </button>
        ) : (
          <button
            onClick={stop}
            className="flex items-center gap-2 bg-gray-800 text-white px-8 py-3 rounded-full font-medium active:scale-95 transition shadow-lg shadow-gray-300"
          >
            <Square size={18} fill="white" />
            Стоп
          </button>
        )}
      </div>

      <button
        onClick={resetAll}
        className="w-full flex items-center justify-center gap-1.5 text-sm text-rose-500 border border-rose-200 rounded-xl py-2 active:scale-95 transition"
      >
        <Trash2 size={15} />
        Очистить историю
      </button>

      <div className="mt-4 space-y-2">
        <div className="text-xs text-gray-400 mb-1">История схваток</div>
        {sorted.length === 0 ? (
          <EmptyState text="Пока нет записей" />
        ) : (
          sorted.map((c, i) => (
            <div key={i} className="flex items-center justify-between bg-rose-50/60 rounded-xl px-3 py-2 text-sm">
              <div className="text-gray-700 font-medium">{formatTime(c.start)}</div>
              <div className="text-gray-500">Длительность: {durationLabel(c.duration)}</div>
              <div className="text-gray-400 text-xs">
                {c.interval !== null ? `Интервал ${durationLabel(c.interval)}` : "—"}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function WeightMonitor() {
  const [weights, setWeights] = useLocalState(STORAGE_KEYS.weights, []);
  const [value, setValue] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const sorted = useMemo(() => [...weights].sort((a, b) => new Date(b.date) - new Date(a.date)), [weights]);

  function addEntry() {
    const num = parseFloat(value);
    if (!num || num <= 0) return;
    setWeights([...weights, { value: num, date: new Date(date).toISOString() }]);
    setValue("");
  }

  function removeEntry(idx) {
    const target = sorted[idx];
    setWeights(weights.filter((w) => w !== target));
  }

  return (
    <Card>
      <SectionTitle icon={Scale}>Монитор веса</SectionTitle>
      <div className="flex gap-2 mb-4">
        <input
          type="number"
          inputMode="decimal"
          placeholder="Вес, кг"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300"
        />
        <button
          onClick={addEntry}
          className="bg-rose-500 text-white rounded-xl px-3.5 py-2 active:scale-95 transition"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <EmptyState text="Нет данных о весе" />
        ) : (
          sorted.map((w, i) => {
            const prev = sorted[i + 1];
            const delta = prev ? +(w.value - prev.value).toFixed(1) : null;
            return (
              <div key={i} className="flex items-center justify-between bg-rose-50/60 rounded-xl px-3 py-2 text-sm">
                <div className="text-gray-700 font-medium">{w.value} кг</div>
                <div className="text-gray-400 text-xs">{formatDate(w.date)}</div>
                {delta !== null ? (
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      delta > 0 ? "bg-amber-100 text-amber-600" : delta < 0 ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta} кг
                  </span>
                ) : (
                  <span className="text-xs text-gray-300">первая запись</span>
                )}
                <button onClick={() => removeEntry(i)} className="text-gray-300 hover:text-red-400">
                  <X size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

function PressureDiary() {
  const [pressures, setPressures] = useLocalState(STORAGE_KEYS.pressures, []);
  const [sys, setSys] = useState("");
  const [dia, setDia] = useState("");

  const sorted = useMemo(() => [...pressures].sort((a, b) => new Date(b.date) - new Date(a.date)), [pressures]);

  function addEntry() {
    const s = parseInt(sys, 10);
    const d = parseInt(dia, 10);
    if (!s || !d) return;
    setPressures([...pressures, { sys: s, dia: d, date: new Date().toISOString() }]);
    setSys("");
    setDia("");
  }

  function removeEntry(idx) {
    const target = sorted[idx];
    setPressures(pressures.filter((p) => p !== target));
  }

  function statusFor(s, d) {
    if (s >= 140 || d >= 90) return { label: "Повышено", cls: "bg-red-100 text-red-600" };
    if (s < 90 || d < 60) return { label: "Понижено", cls: "bg-amber-100 text-amber-600" };
    return { label: "Норма", cls: "bg-emerald-100 text-emerald-600" };
  }

  return (
    <Card>
      <SectionTitle icon={Gauge}>Дневник давления</SectionTitle>
      <div className="flex gap-2 mb-4">
        <input
          type="number"
          inputMode="numeric"
          placeholder="Сист."
          value={sys}
          onChange={(e) => setSys(e.target.value)}
          className="w-20 border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300"
        />
        <span className="self-center text-gray-300">/</span>
        <input
          type="number"
          inputMode="numeric"
          placeholder="Диаст."
          value={dia}
          onChange={(e) => setDia(e.target.value)}
          className="w-20 border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300"
        />
        <button
          onClick={addEntry}
          className="flex-1 bg-rose-500 text-white rounded-xl px-3.5 py-2 active:scale-95 transition flex items-center justify-center gap-1"
        >
          <Plus size={18} />
          Добавить
        </button>
      </div>

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <EmptyState text="Нет записей давления" />
        ) : (
          sorted.map((p, i) => {
            const status = statusFor(p.sys, p.dia);
            return (
              <div key={i} className="flex items-center justify-between bg-rose-50/60 rounded-xl px-3 py-2 text-sm">
                <div className="text-gray-700 font-medium">
                  {p.sys}/{p.dia}
                </div>
                <div className="text-gray-400 text-xs">{formatDateTime(p.date)}</div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${status.cls}`}>{status.label}</span>
                <button onClick={() => removeEntry(i)} className="text-gray-300 hover:text-red-400">
                  <X size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

function EmptyState({ text }) {
  return <div className="text-sm text-gray-400 text-center py-6">{text}</div>;
}

/* --------------------------------- Planner --------------------------------- */

const DEFAULT_CHECKLISTS = {
  hospitalBag: {
    title: "Сумка в роддом",
    items: [
      "Паспорт и обменная карта",
      "Полис ОМС",
      "Родовой сертификат",
      "Тапочки и носки",
      "Халат / ночная рубашка",
      "Послеродовые прокладки",
      "Одноразовые трусы",
      "Зубная щётка и паста",
      "Расчёска, резинки для волос",
      "Телефон и зарядка",
      "Вода и лёгкий перекус",
      "Послеродовой бандаж",
    ],
  },
  babyKit: {
    title: "Приданое для малыша",
    items: [
      "Распашонки и боди (5-6 шт)",
      "Шапочки (2-3 шт)",
      "Носочки и царапки",
      "Пелёнки тонкие и тёплые",
      "Подгузники для новорождённых",
      "Влажные салфетки",
      "Конверт / комбинезон на выписку",
      "Автокресло",
      "Соска и бутылочка",
      "Крем от опрелостей",
    ],
  },
  doctorQuestions: {
    title: "Список вопросов врачу",
    items: [
      "Какие анализы нужно сдать к следующему визиту?",
      "Норма прибавки веса для моего срока?",
      "Какие признаки требуют срочного обращения?",
      "Можно ли продолжать текущие физические нагрузки?",
      "Когда планировать дату госпитализации?",
      "Какое обезболивание возможно при родах?",
    ],
  },
};

function Planner() {
  const [checklists, setChecklists] = useLocalState(STORAGE_KEYS.checklists, {});
  const [lmp, setLmp] = useLocalState(STORAGE_KEYS.lmp, "");

  function getChecked(listId) {
    return checklists[listId] || {};
  }

  function toggleItem(listId, idx) {
    const current = getChecked(listId);
    setChecklists({
      ...checklists,
      [listId]: { ...current, [idx]: !current[idx] },
    });
  }

  return (
    <div className="space-y-4 fade-in">
      <DueDateCalculator lmp={lmp} setLmp={setLmp} />
      {Object.entries(DEFAULT_CHECKLISTS).map(([id, list]) => (
        <ChecklistCard
          key={id}
          listId={id}
          title={list.title}
          items={list.items}
          checked={getChecked(id)}
          onToggle={(idx) => toggleItem(id, idx)}
        />
      ))}
    </div>
  );
}

function ChecklistCard({ title, items, checked, onToggle }) {
  const doneCount = items.filter((_, idx) => checked[idx]).length;
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <SectionTitle icon={ClipboardList}>{title}</SectionTitle>
        <span className="text-xs text-gray-400">
          {doneCount}/{items.length}
        </span>
      </div>
      <div className="w-full h-1.5 bg-rose-50 rounded-full mb-3 overflow-hidden">
        <div
          className="h-full bg-rose-400 transition-all"
          style={{ width: `${items.length ? (doneCount / items.length) * 100 : 0}%` }}
        />
      </div>
      <div className="space-y-1.5">
        {items.map((item, idx) => {
          const isChecked = !!checked[idx];
          return (
            <button
              key={idx}
              onClick={() => onToggle(idx)}
              className="w-full flex items-center gap-2.5 text-left px-2.5 py-2 rounded-lg hover:bg-rose-50/60 transition"
            >
              {isChecked ? (
                <CheckSquare size={18} className="text-rose-500 shrink-0" />
              ) : (
                <SquareIcon size={18} className="text-gray-300 shrink-0" />
              )}
              <span className={`text-sm ${isChecked ? "text-gray-400 line-through" : "text-gray-700"}`}>{item}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function DueDateCalculator({ lmp, setLmp }) {
  const dueDate = useMemo(() => {
    if (!lmp) return null;
    return addDays(new Date(lmp), 280);
  }, [lmp]);

  const currentWeek = useMemo(() => {
    if (!lmp) return null;
    const diffDays = Math.floor((startOfDay(new Date()) - startOfDay(new Date(lmp))) / 86400000);
    return Math.max(1, Math.min(40, Math.floor(diffDays / 7) + 1));
  }, [lmp]);

  const daysLeft = useMemo(() => {
    if (!dueDate) return null;
    return Math.max(0, Math.ceil((startOfDay(dueDate) - startOfDay(new Date())) / 86400000));
  }, [dueDate]);

  return (
    <Card>
      <SectionTitle icon={CalendarDays}>Календарь родов</SectionTitle>
      <label className="text-xs text-gray-400">Дата последних месячных (первый день)</label>
      <input
        type="date"
        value={lmp}
        onChange={(e) => setLmp(e.target.value)}
        className="w-full mt-1.5 border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300"
      />
      {dueDate && (
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-rose-50 rounded-xl p-3">
            <div className="text-xs text-gray-400">ПДР</div>
            <div className="text-base font-bold text-rose-600">{formatDate(dueDate)}</div>
          </div>
          <div className="bg-rose-50 rounded-xl p-3">
            <div className="text-xs text-gray-400">Осталось дней</div>
            <div className="text-base font-bold text-rose-600">{daysLeft}</div>
          </div>
          <div className="bg-rose-50 rounded-xl p-3 col-span-2">
            <div className="text-xs text-gray-400">Текущая акушерская неделя</div>
            <div className="text-base font-bold text-rose-600">{currentWeek} неделя</div>
          </div>
        </div>
      )}
    </Card>
  );
}

/* --------------------------------- Library --------------------------------- */

const MOODS = [
  { id: "great", label: "Прекрасно", icon: Laugh, color: "text-emerald-500" },
  { id: "good", label: "Хорошо", icon: Smile, color: "text-lime-500" },
  { id: "neutral", label: "Нейтрально", icon: Meh, color: "text-amber-500" },
  { id: "bad", label: "Тяжело", icon: Frown, color: "text-orange-500" },
  { id: "awful", label: "Плохо", icon: Angry, color: "text-red-500" },
];

const KNOWLEDGE_ARTICLES = [
  {
    title: "Как справиться с тревогой перед родами",
    category: "Психология",
    icon: Brain,
    excerpt: "Практические техники дыхания и переключения внимания, которые помогают снизить уровень стресса в третьем триместре.",
  },
  {
    title: "Питание во втором триместре",
    category: "Здоровье",
    icon: Stethoscope,
    excerpt: "Какие нутриенты особенно важны с 13 по 27 неделю и как сбалансировать рацион без лишних калорий.",
  },
  {
    title: "Развитие слуха и зрения малыша",
    category: "Развитие малыша",
    icon: Baby,
    excerpt: "С какой недели малыш слышит голос мамы и реагирует на свет — и как это использовать для бондинга.",
  },
  {
    title: "Партнёрские роды: что нужно знать",
    category: "Психология",
    icon: Heart,
    excerpt: "Как подготовить партнёра к родам и распределить роли, чтобы поддержка была максимально полезной.",
  },
  {
    title: "Норма прибавки веса по триместрам",
    category: "Здоровье",
    icon: Scale,
    excerpt: "Ориентиры по неделям и когда стоит обсудить динамику веса с врачом дополнительно.",
  },
  {
    title: "Шевеления плода: когда бить тревогу",
    category: "Развитие малыша",
    icon: Activity,
    excerpt: "Какая активность считается нормой на разных сроках и зачем вести счётчик толчков.",
  },
];

function Library({ week }) {
  const [moods, setMoods] = useLocalState(STORAGE_KEYS.moods, []);
  const [note, setNote] = useState("");
  const [selectedMood, setSelectedMood] = useState(null);
  const [exportText, setExportText] = useState("");
  const [copied, setCopied] = useState(false);

  const todayEntry = useMemo(() => moods.find((m) => isSameDay(m.date, new Date())), [moods]);

  useEffect(() => {
    if (todayEntry) {
      setSelectedMood(todayEntry.mood);
      setNote(todayEntry.note);
    }
  }, [todayEntry]);

  function saveMood() {
    if (!selectedMood) return;
    const others = moods.filter((m) => !isSameDay(m.date, new Date()));
    setMoods([...others, { mood: selectedMood, note, date: new Date().toISOString() }]);
  }

  function buildExport() {
    const kicks = loadJSON(STORAGE_KEYS.kicks, []);
    const contractions = loadJSON(STORAGE_KEYS.contractions, []);
    const weights = loadJSON(STORAGE_KEYS.weights, []);
    const pressures = loadJSON(STORAGE_KEYS.pressures, []);

    let text = `Отчёт по беременности — неделя ${week}\nДата отчёта: ${formatDate(new Date())}\n\n`;

    text += `=== ТОЛЧКИ (${kicks.length} всего) ===\n`;
    if (kicks.length === 0) text += "Нет записей\n";
    else {
      [...kicks]
        .sort((a, b) => new Date(b) - new Date(a))
        .slice(0, 50)
        .forEach((k) => (text += `${formatDateTime(k)}\n`));
    }

    text += `\n=== СХВАТКИ (${contractions.length} всего) ===\n`;
    if (contractions.length === 0) text += "Нет записей\n";
    else {
      [...contractions]
        .sort((a, b) => new Date(b.start) - new Date(a.start))
        .forEach((c) => {
          text += `${formatDateTime(c.start)} — длительность ${durationLabel(c.duration)}${
            c.interval !== null ? `, интервал ${durationLabel(c.interval)}` : ""
          }\n`;
        });
    }

    text += `\n=== ВЕС (${weights.length} записей) ===\n`;
    if (weights.length === 0) text += "Нет записей\n";
    else {
      [...weights]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach((w) => (text += `${formatDate(w.date)} — ${w.value} кг\n`));
    }

    text += `\n=== ДАВЛЕНИЕ (${pressures.length} записей) ===\n`;
    if (pressures.length === 0) text += "Нет записей\n";
    else {
      [...pressures]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach((p) => (text += `${formatDateTime(p.date)} — ${p.sys}/${p.dia}\n`));
    }

    setExportText(text);
    setCopied(false);
  }

  async function copyExport() {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4 fade-in">
      <Card>
        <SectionTitle icon={Smile}>Дневник состояний</SectionTitle>
        <div className="flex justify-between mb-3">
          {MOODS.map((m) => {
            const Icon = m.icon;
            const active = selectedMood === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMood(m.id)}
                className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl transition ${
                  active ? "bg-rose-50 scale-105" : ""
                }`}
              >
                <Icon size={26} className={m.color} />
                <span className="text-[10px] text-gray-400">{m.label}</span>
              </button>
            );
          })}
        </div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Заметка о сегодняшнем дне..."
          rows={3}
          className="w-full border border-rose-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300 resize-none"
        />
        <button
          onClick={saveMood}
          className="w-full mt-2 bg-rose-500 text-white rounded-xl py-2 text-sm font-medium active:scale-95 transition flex items-center justify-center gap-1.5"
        >
          <Check size={16} />
          Сохранить
        </button>
      </Card>

      <div>
        <SectionTitle icon={BookOpen}>База знаний</SectionTitle>
        <div className="grid grid-cols-1 gap-3">
          {KNOWLEDGE_ARTICLES.map((a, i) => {
            const Icon = a.icon;
            return (
              <Card key={i} className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-rose-500" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-rose-400 font-semibold">{a.category}</div>
                  <div className="text-sm font-semibold text-gray-800 mt-0.5">{a.title}</div>
                  <div className="text-xs text-gray-500 mt-1 leading-relaxed">{a.excerpt}</div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <SectionTitle icon={ClipboardList}>Экспорт данных</SectionTitle>
        <button
          onClick={buildExport}
          className="w-full bg-gray-800 text-white rounded-xl py-2 text-sm font-medium active:scale-95 transition mb-3"
        >
          Сформировать отчёт для врача
        </button>
        {exportText && (
          <div>
            <textarea
              readOnly
              value={exportText}
              rows={10}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono outline-none resize-none bg-gray-50"
            />
            <button
              onClick={copyExport}
              className="w-full mt-2 flex items-center justify-center gap-1.5 border border-rose-200 text-rose-500 rounded-xl py-2 text-sm font-medium active:scale-95 transition"
            >
              <Copy size={15} />
              {copied ? "Скопировано!" : "Скопировать в буфер"}
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ----------------------------------- App ----------------------------------- */

function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [trackerSubTab, setTrackerSubTab] = useState("kicks");
  const [week, setWeek] = useLocalState(STORAGE_KEYS.week, 20);

  function goTo(tab, subTab) {
    setActiveTab(tab);
    if (subTab) setTrackerSubTab(subTab);
  }

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col">
      <header className="px-4 pt-5 pb-3 flex items-center gap-2">
        <div className="w-9 h-9 rounded-xl bg-rose-500 flex items-center justify-center">
          <Baby size={18} className="text-white" />
        </div>
        <div>
          <div className="text-base font-bold text-gray-800 leading-none">Мой дневник</div>
          <div className="text-xs text-gray-400">беременности</div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-24 overflow-y-auto">
        {activeTab === "home" && <Dashboard week={week} setWeek={setWeek} goTo={goTo} />}
        {activeTab === "trackers" && <Trackers subTab={trackerSubTab} setSubTab={setTrackerSubTab} />}
        {activeTab === "planner" && <Planner />}
        {activeTab === "library" && <Library week={week} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-rose-100 safe-bottom">
        <div className="flex justify-between px-2 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl transition ${
                  active ? "tab-active" : "text-gray-400"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                <span className="text-[11px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);

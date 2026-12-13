import { useState, useEffect, useRef } from "react";
import {
  Wifi, ChevronDown, BellRing,
  Utensils, CalendarClock, HeartPulse, Bot, Home,
  Droplets, Package, CheckCircle2, AlertTriangle,
  Plus, Trash2, Send, Zap, Clock, Weight, Syringe,
  FileText, Cat, Dog, Loader2,
  X, ShieldCheck, TrendingUp, Activity, Sparkles,
  PawPrint, PhoneCall, Calendar, RotateCcw, Scale,
  Crown, Lock, LogIn, LogOut, CreditCard, Mail,
  ArrowRight, Lightbulb, WifiOff, RefreshCw, Check, Radio
} from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, "0");
const fmtTime = (d) =>
  `${pad(d.getHours() % 12 || 12)}:${pad(d.getMinutes())} ${d.getHours() >= 12 ? "PM" : "AM"}`;
const fmtFull = (d) =>
  `${fmtTime(d)}, ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

// ─── Compatible 3rd-Party Smart Feeders (Software-First Ecosystem) ──────────
const COMPATIBLE_DEVICES = [
  {
    id: "petkit-solo",
    name: "PetKit Fresh Element Solo",
    shortName: "PetKit Solo",
    brand: "PetKit",
    protocol: "Wi-Fi 2.4GHz · Cloud API",
    signal: "-48 dBm",
    features: ["Food & Water Control", "Load-Cell Bowl Sensor", "Schedule Sync"],
  },
  {
    id: "xiaomi-2",
    name: "Xiaomi Smart Pet Feeder 2",
    shortName: "Xiaomi Feeder 2",
    brand: "Xiaomi Home",
    protocol: "Wi-Fi / MiIoT Bridge",
    signal: "-52 dBm",
    features: ["Precision Gram Dispense", "Bowl Weight Telemetry", "Tank Alerts"],
  },
  {
    id: "tuya-generic",
    name: "Generic Tuya Wi-Fi Feeder",
    shortName: "Tuya Wi-Fi Feeder",
    brand: "Tuya Smart",
    protocol: "Tuya Cloud v3.3",
    signal: "-58 dBm",
    features: ["Universal Kibble Relay", "Water Reservoir Sync", "Auto-Feed Cache"],
  },
];

// ─── Initial Pets & State Data ──────────────────────────────────────────────
const INIT_PETS = [
  { id: 1, name: "Bella", breed: "Golden Retriever", species: "Dog", emoji: "🐕", weight: 24.5, age: "2 Years", kcal: 850, icon: Dog },
  { id: 2, name: "Milo",  breed: "British Shorthair", species: "Cat", emoji: "🐈", weight: 5.2,  age: "3 Years", kcal: 320, icon: Cat },
];

const INITIAL_PET_DATA = {
  1: {
    foodLevel: 78,
    waterLevel: 90,
    fedToday: 120,
    waterToday: 450,
    bowlFood: 40,
    bowlStatus: "ready", // 'empty' | 'ready' | 'leftovers'
    caloriesConsumed: 420,
    schedules: [
      { id: 101, label: "Breakfast",       time: "08:00", ampm: "AM", portion: 100, active: true },
      { id: 102, label: "Lunch",           time: "01:30", ampm: "PM", portion: 80,  active: true },
      { id: 103, label: "Afternoon Snack", time: "04:00", ampm: "PM", portion: 50,  active: false },
      { id: 104, label: "Dinner",          time: "07:00", ampm: "PM", portion: 100, active: true },
    ],
    vaccines: [
      { id: 201, name: "Rabies Booster",  due: "Due in 5 Days",   done: false, lastDone: "Nov 2025" },
      { id: 202, name: "DHPP Combo",      due: "Completed",        done: true,  lastDone: "Mar 2026" },
      { id: 203, name: "Leptospirosis",   due: "Due in 23 Days",   done: false, lastDone: "Dec 2025" },
      { id: 204, name: "Bordetella",      due: "Completed",        done: true,  lastDone: "Apr 2026" },
      { id: 205, name: "Influenza H3N8",  due: "Due in 60 Days",   done: false, lastDone: "Jan 2026" },
    ],
    records: [
      { id: 301, date: "Nov 10, 2026", type: "Vet Visit",    note: "Annual checkup – all clear. Weight 24.5 kg." },
      { id: 302, date: "Sep 03, 2026", type: "Prescription", note: "Apoquel 16mg – 1 tab daily for 14 days." },
      { id: 303, date: "Jul 20, 2026", type: "Allergy Note", note: "Mild skin reaction to chicken-based kibble." },
      { id: 304, date: "Mar 15, 2026", type: "Vaccination",  note: "DHPP combo administered. Next in 1 year." },
    ],
    activity: [
      { id: 400, time: "08:20 AM, Nov 20", label: "Bella ate 80g in bowl (+280 kcal)", amount: "+280 kcal", type: "eat" },
      { id: 401, time: "08:02 AM, Nov 20", label: "Auto-feed: Breakfast", amount: "100g", type: "auto" },
      { id: 402, time: "07:58 AM, Nov 19", label: "Auto-feed: Dinner",    amount: "100g", type: "auto" },
      { id: 403, time: "04:00 PM, Nov 19", label: "Remote feed by Owner", amount: "50g",  type: "remote" },
    ],
  },
  2: {
    foodLevel: 65,
    waterLevel: 82,
    fedToday: 60,
    waterToday: 180,
    bowlFood: 15,
    bowlStatus: "leftovers",
    caloriesConsumed: 180,
    schedules: [
      { id: 501, label: "Morning Feed", time: "07:30", ampm: "AM", portion: 35, active: true },
      { id: 502, label: "Noon Nibble",  time: "01:00", ampm: "PM", portion: 25, active: true },
      { id: 503, label: "Evening Feed", time: "06:30", ampm: "PM", portion: 35, active: true },
    ],
    vaccines: [
      { id: 601, name: "FVRCP Booster", due: "Due in 12 Days",  done: false, lastDone: "Nov 2025" },
      { id: 602, name: "Rabies Core",   due: "Completed",        done: true,  lastDone: "Feb 2026" },
      { id: 603, name: "FeLV Vaccine",  due: "Due in 45 Days",   done: false, lastDone: "Dec 2025" },
    ],
    records: [
      { id: 701, date: "Oct 18, 2026", type: "Vet Visit",    note: "Dental cleaning and weight check (5.2 kg)." },
      { id: 702, date: "Jun 04, 2026", type: "Prescription", note: "Revolution Plus flea & tick topical prevention." },
      { id: 703, date: "Feb 12, 2026", type: "Vaccination",  note: "Rabies booster administered." },
    ],
    activity: [
      { id: 800, time: "07:45 AM, Nov 20", label: "Milo ate 20g in bowl (+70 kcal)", amount: "+70 kcal", type: "eat" },
      { id: 801, time: "07:30 AM, Nov 20", label: "Auto-feed: Morning Feed", amount: "35g", type: "auto" },
      { id: 802, time: "06:30 PM, Nov 19", label: "Auto-feed: Evening Feed", amount: "35g", type: "auto" },
    ],
  },
};

// ─── Reusable Components ─────────────────────────────────────────────────────
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-stone-100 ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ icon: Icon, iconClass = "text-amber-500", children }) => (
  <h2 className="text-base font-bold text-stone-800 flex items-center gap-2 mb-4">
    <Icon size={16} className={iconClass} />
    {children}
  </h2>
);

const Badge = ({ children, variant = "green" }) => {
  const styles = {
    green:  "bg-emerald-50 text-emerald-700 border border-emerald-200",
    amber:  "bg-amber-50  text-amber-700  border border-amber-200",
    red:    "bg-red-50    text-red-700    border border-red-200",
    blue:   "bg-blue-50   text-blue-700   border border-blue-200",
    teal:   "bg-teal-50   text-teal-700   border border-teal-200",
    gray:   "bg-stone-100 text-stone-500  border border-stone-200",
    purple: "bg-purple-50 text-purple-700 border border-purple-200",
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${styles[variant]}`}>
      {children}
    </span>
  );
};

const Toggle = ({ active, onChange }) => (
  <button
    onClick={onChange}
    className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0 ${
      active ? "bg-amber-500" : "bg-stone-200"
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
        active ? "translate-x-5" : "translate-x-0"
      }`}
    />
  </button>
);

// ─── Toast ───────────────────────────────────────────────────────────────────
const Toast = ({ msg, type = "success", onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [onClose]);

  const bg =
    type === "error"
      ? "bg-red-600"
      : type === "warning"
      ? "bg-amber-600"
      : type === "water"
      ? "bg-teal-600"
      : type === "info"
      ? "bg-blue-600"
      : "bg-emerald-600";

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] animate-slide-down">
      <div className={`${bg} text-white text-sm font-medium px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 min-w-80`}>
        {type === "error" || type === "warning" ? (
          <AlertTriangle size={18} className="shrink-0" />
        ) : type === "water" ? (
          <Droplets size={18} className="shrink-0" />
        ) : (
          <CheckCircle2 size={18} className="shrink-0" />
        )}
        <span className="flex-1">{msg}</span>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 transition-opacity">
          <X size={15} />
        </button>
      </div>
    </div>
  );
};

// ─── Emergency Modal ──────────────────────────────────────────────────────────
const EmergencyModal = ({ pet, onDismiss }) => {
  const [contacted, setContacted] = useState(false);
  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md animate-slide-down">
        <div className="bg-red-600 px-6 py-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center animate-pulse">
            <BellRing size={22} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold">🚨 Urgent Health Alert</p>
            <p className="text-red-200 text-sm">PetPal AI Telemetry · Just now</p>
          </div>
        </div>
        <div className="px-6 py-5 space-y-4">
          <p className="text-stone-800 font-semibold">Abnormal Eating Behavior Detected!</p>
          <p className="text-stone-600 text-sm leading-relaxed">
            {pet.name} has skipped{" "}
            <span className="text-red-600 font-bold">2 consecutive meals</span> and bowl activity
            is <span className="text-red-600 font-bold">0%</span> for the last{" "}
            <span className="text-red-600 font-bold">14 hours</span>. This may indicate illness,
            stress, or a physical obstruction. Immediate attention is recommended.
          </p>
          <div className="flex gap-2 items-center text-sm text-stone-500 bg-red-50 rounded-xl px-4 py-3">
            <AlertTriangle size={15} className="text-red-500 shrink-0" />
            <span>AI Confidence: 94% — Pattern deviates significantly from baseline</span>
          </div>
          {contacted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700 font-medium flex items-center gap-2">
              <CheckCircle2 size={16} /> Connecting to nearest vet clinic for {pet.name}... Stand by.
            </div>
          ) : (
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setContacted(true)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <PhoneCall size={15} /> Contact Vet
              </button>
              <button
                onClick={onDismiss}
                className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold py-3 rounded-xl transition-colors"
              >
                Dismiss
              </button>
            </div>
          )}
          {contacted && (
            <button onClick={onDismiss} className="w-full text-stone-400 text-xs py-1 hover:text-stone-600">
              Dismiss alert
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Sign In / Create Account Modal (Demo UI) ────────────────────────────────
const SignInModal = ({ onSignIn, onDismiss, promptReason }) => {
  const [authMode, setAuthMode] = useState("signin"); // 'signin' | 'signup'
  const [email, setEmail] = useState("alex.rivera@petpal.app");
  const [password, setPassword] = useState("petpal2026");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignIn({
      name: "Alex Rivera",
      email: email.trim() || "alex.rivera@petpal.app",
      initials: "AR",
    });
  };

  return (
    <div className="fixed inset-0 z-[220] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md animate-slide-down">
        <div className="bg-gradient-to-r from-amber-500 to-[#E07A5F] px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <PawPrint size={20} />
            </div>
            <div>
              <p className="font-bold text-base">
                {authMode === "signin" ? "Sign In to PetPal" : "Create PetPal Account"}
              </p>
              <p className="text-amber-100 text-xs">Cloud sync for schedules, AI & smart feeders</p>
            </div>
          </div>
          <button onClick={onDismiss} className="text-white/80 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {promptReason && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs font-medium text-amber-800 flex items-center gap-2">
              <Crown size={14} className="text-amber-600 shrink-0" />
              <span>{promptReason}</span>
            </div>
          )}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMode("signin")}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                authMode === "signin" ? "bg-white text-stone-800 shadow-sm" : "text-stone-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("signup")}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                authMode === "signup" ? "bg-white text-stone-800 shadow-sm" : "text-stone-500"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authMode === "signup" && (
              <div>
                <label className="text-xs font-semibold text-stone-600 mb-1 block">Full Name</label>
                <input
                  defaultValue="Alex Rivera"
                  className="w-full text-sm border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                  placeholder="Alex Rivera"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-amber-200 text-sm"
            >
              {authMode === "signin" ? "Sign In as Alex Rivera" : "Create Account & Continue"}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-stone-200" />
            <span className="shrink mx-3 text-[11px] font-semibold text-stone-400 uppercase">or</span>
            <div className="flex-grow border-t border-stone-200" />
          </div>

          <button
            type="button"
            onClick={() =>
              onSignIn({
                name: "Alex Rivera",
                email: "alex.rivera@gmail.com",
                initials: "AR",
              })
            }
            className="w-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 font-semibold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2.5 shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Demo Checkout Confirmation Modal ────────────────────────────────────────
const CheckoutModal = ({ billingCycle, user, onConfirm, onDismiss }) => {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [processing, setProcessing] = useState(false);

  const isYearly = billingCycle === "yearly";
  const priceLabel = isYearly ? "2,000 THB / year" : "199 THB / month";

  const handleConfirm = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onConfirm();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-[230] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md animate-slide-down">
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Crown size={20} />
            </div>
            <div>
              <p className="font-bold text-base">Confirm PetPal Premium</p>
              <span className="inline-block mt-1 bg-white/20 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                Interactive Pitch Demo — No Real Charge
              </span>
            </div>
          </div>
          <button onClick={onDismiss} className="text-white/80 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Account</span>
              <span className="text-xs font-bold text-stone-800">{user?.name || "Alex Rivera"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Selected Plan</span>
              <span className="text-xs font-bold text-amber-700">
                PetPal Premium ({isYearly ? "Yearly" : "Monthly"})
              </span>
            </div>
            {isYearly && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">Annual Savings</span>
                <Badge variant="green">Save 388 THB/year</Badge>
              </div>
            )}
            <div className="pt-2 border-t border-amber-200/70 flex items-center justify-between">
              <span className="text-sm font-bold text-stone-800">Total Due Today</span>
              <span className="text-lg font-black text-amber-600">{priceLabel}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-stone-600 mb-2">Payment Method</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  paymentMethod === "card"
                    ? "border-amber-500 bg-amber-50/60 ring-2 ring-amber-200"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                }`}
              >
                <CreditCard size={16} className="text-amber-600 mb-1" />
                <p className="text-xs font-bold text-stone-800">Visa •••• 4242</p>
                <p className="text-[10px] text-stone-400">Instant activation</p>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("promptpay")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  paymentMethod === "promptpay"
                    ? "border-amber-500 bg-amber-50/60 ring-2 ring-amber-200"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                }`}
              >
                <Sparkles size={16} className="text-blue-600 mb-1" />
                <p className="text-xs font-bold text-stone-800">PromptPay QR</p>
                <p className="text-[10px] text-stone-400">Thai Banking App</p>
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleConfirm}
              disabled={processing}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-amber-200 text-sm flex items-center justify-center gap-2"
            >
              {processing ? (
                <><Loader2 size={16} className="animate-spin" /> Activating...</>
              ) : (
                <><Crown size={16} /> Confirm & Activate Premium</>
              )}
            </button>
            <button
              onClick={onDismiss}
              disabled={processing}
              className="bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold px-4 py-3 rounded-xl transition-colors text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Reusable Premium Plans Comparison Section ────────────────────────────────
const PremiumPlansSection = ({ billingCycle, setBillingCycle, isPremium, onSubscribe }) => {
  const isYearly = billingCycle === "yearly";

  const freeFeatures = [
    "Basic Reminders",
    "Meal Schedule Management",
    "Single Pet Profile",
    "Connect 1 Compatible Wi-Fi Feeder",
  ];

  const premiumFeatures = [
    "Advanced Health & Calorie Tracking",
    "Unlimited Additional Pet Profiles",
    "Enhanced Dr. Paws AI Diagnostics & Priority Insights",
    "Multi-Device Smart Feeder Sync",
  ];

  return (
    <div className="space-y-6">
      {/* Header & Billing Toggle */}
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
          <Crown size={13} className="text-amber-600" />
          PetPal Membership Plans
        </div>
        <h2 className="text-2xl font-black text-stone-800">
          Software-First Pet Care, Scaled for Every Home
        </h2>
        <p className="text-sm text-stone-500 max-w-xl">
          Start free with any compatible 3rd-party Wi-Fi feeder, or upgrade to PetPal Premium for AI diagnostics, unlimited pets, and multi-device sync.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="inline-flex items-center gap-2 bg-stone-100 p-1.5 rounded-2xl border border-stone-200 mt-1">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              !isYearly ? "bg-white text-stone-800 shadow-sm" : "text-stone-500 hover:text-stone-700"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              isYearly ? "bg-white text-stone-800 shadow-sm" : "text-stone-500 hover:text-stone-700"
            }`}
          >
            <span>Yearly</span>
            <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Save 388 THB/year
            </span>
          </button>
        </div>
      </div>

      {/* Side-by-Side Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Free Plan */}
        <Card className="p-6 flex flex-col justify-between border-stone-200">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-stone-700">Free Plan</span>
              {!isPremium ? <Badge variant="gray">Current Plan</Badge> : <Badge variant="gray">Starter</Badge>}
            </div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-3xl font-black text-stone-800">0 THB</span>
              <span className="text-sm text-stone-400 font-medium">/ forever</span>
            </div>
            <p className="text-xs text-stone-500 mb-6">
              Essential smart feeder control and daily meal scheduling for one pet.
            </p>

            <div className="space-y-3 mb-6">
              {freeFeatures.map((feat) => (
                <div key={feat} className="flex items-start gap-2.5 text-sm text-stone-700">
                  <div className="w-5 h-5 rounded-full bg-stone-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} className="text-stone-600" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            disabled
            className="w-full py-3 rounded-xl font-semibold text-sm bg-stone-100 text-stone-500 cursor-default"
          >
            {!isPremium ? "Active on Free Plan" : "Included in Premium"}
          </button>
        </Card>

        {/* PetPal Premium */}
        <div className="relative bg-gradient-to-b from-amber-50/80 via-white to-white rounded-2xl shadow-lg border-2 border-amber-400 p-6 flex flex-col justify-between">
          <div className="absolute -top-3 right-6 bg-gradient-to-r from-amber-500 to-[#E07A5F] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">
            MOST POPULAR
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-amber-800 flex items-center gap-1.5">
                <Crown size={16} className="text-amber-500" />
                PetPal Premium
              </span>
              {isPremium && <Badge variant="green">👑 Active Member</Badge>}
            </div>

            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-black text-stone-900">
                {isYearly ? "2,000 THB" : "199 THB"}
              </span>
              <span className="text-sm text-stone-500 font-medium">
                {isYearly ? "/ year" : "/ month"}
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-600 mb-5">
              {isYearly
                ? "Just ~167 THB/month — Save 388 THB/year vs monthly!"
                : "Or switch to Yearly for 2,000 THB/year (Save 388 THB/year)"}
            </p>

            <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
              Everything in Free, plus:
            </p>
            <div className="space-y-3 mb-6">
              {premiumFeatures.map((feat) => (
                <div key={feat} className="flex items-start gap-2.5 text-sm text-stone-800 font-medium">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} className="text-amber-700" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {isPremium ? (
            <div className="w-full py-3 rounded-xl font-bold text-sm bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center gap-2">
              <Crown size={16} /> 👑 PetPal Premium Active
            </div>
          ) : (
            <button
              onClick={onSubscribe}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-[#E07A5F] hover:opacity-95 text-white shadow-lg shadow-amber-200 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Crown size={16} /> Subscribe Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Premium Modal Wrapper ────────────────────────────────────────────────────
const PremiumModal = ({ billingCycle, setBillingCycle, isPremium, onSubscribe, onDismiss }) => (
  <div className="fixed inset-0 z-[210] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
    <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative animate-slide-down">
      <button
        onClick={onDismiss}
        className="absolute top-5 right-5 w-9 h-9 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl flex items-center justify-center text-stone-500 transition-colors"
        aria-label="Close Premium modal"
      >
        <X size={18} />
      </button>
      <PremiumPlansSection
        billingCycle={billingCycle}
        setBillingCycle={setBillingCycle}
        isPremium={isPremium}
        onSubscribe={onSubscribe}
      />
    </div>
  </div>
);

// ─── Add New Pet Modal ────────────────────────────────────────────────────────
const AddPetModal = ({ onSave, onDismiss }) => {
  const [form, setForm] = useState({
    name: "",
    species: "Dog",
    breed: "",
    age: "1 Year",
    weight: "10.0",
    kcal: "600",
    emoji: "🐕",
  });

  const emojis = ["🐕", "🐶", "🐩", "🐈", "🐱", "🐾", "🐇", "🦊"];

  const handleSpeciesChange = (species) => {
    const defaultEmoji = species === "Cat" ? "🐈" : species === "Rabbit" ? "🐇" : "🐕";
    const defaultKcal = species === "Cat" ? "300" : "650";
    const defaultWeight = species === "Cat" ? "4.5" : "15.0";
    setForm((f) => ({
      ...f,
      species,
      emoji: defaultEmoji,
      kcal: defaultKcal,
      weight: defaultWeight,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.breed.trim()) return;
    onSave({
      ...form,
      weight: parseFloat(form.weight) || 10.0,
      kcal: parseInt(form.kcal) || 600,
    });
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md animate-slide-down">
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <PawPrint size={20} />
            </div>
            <div>
              <p className="font-bold text-base">Add New Pet</p>
              <p className="text-amber-100 text-xs">Create profile &amp; sync with PetPal</p>
            </div>
          </div>
          <button onClick={onDismiss} className="text-white/80 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-stone-600 mb-1 block">Pet Name</label>
            <input
              required
              className="w-full text-sm border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
              placeholder="e.g. Coco, Luna, Charlie"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-600 mb-1.5 block">Species</label>
            <div className="grid grid-cols-3 gap-2">
              {["Dog", "Cat", "Other"].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => handleSpeciesChange(s)}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    form.species === s
                      ? "bg-amber-500 text-white shadow-md shadow-amber-200"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {s === "Dog" ? "🐶 Dog" : s === "Cat" ? "🐱 Cat" : "🐾 Other"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Breed</label>
              <input
                required
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                placeholder="e.g. Corgi, Siamese"
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Age</label>
              <input
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                placeholder="e.g. 1 Year, 8 Mos"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Target Kcal/day</label>
              <input
                type="number"
                min="100"
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                value={form.kcal}
                onChange={(e) => setForm({ ...form, kcal: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-600 mb-1.5 block">Avatar Emoji</label>
            <div className="flex gap-2">
              {emojis.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setForm({ ...form, emoji: em })}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all ${
                    form.emoji === em
                      ? "bg-amber-100 ring-2 ring-amber-500 scale-110"
                      : "bg-stone-50 hover:bg-stone-100"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-amber-200 text-sm"
            >
              Add Pet Profile
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold py-3 rounded-xl transition-colors text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Reschedule Vaccine Modal ─────────────────────────────────────────────────
const RescheduleVaccineModal = ({ vaccine, pet, onSave, onDismiss }) => {
  const [mode, setMode] = useState("days"); // 'days' | 'date'
  const [days, setDays] = useState(30);
  const [customDate, setCustomDate] = useState("");
  const [notes, setNotes] = useState("");

  const presetDays = [14, 30, 90, 180, 365];

  const handleSave = () => {
    let dueString;
    if (mode === "days") {
      dueString = `Due in ${days} Days`;
    } else {
      if (!customDate) return;
      const d = new Date(customDate);
      dueString = `Due ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
    }
    onSave(vaccine.id, dueString, notes);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md animate-slide-down">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Calendar size={20} />
            </div>
            <div>
              <p className="font-bold text-base">Reschedule Vaccine Dose</p>
              <p className="text-blue-100 text-xs">{vaccine.name} · {pet.name}</p>
            </div>
          </div>
          <button onClick={onDismiss} className="text-white/80 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-stone-50 rounded-xl p-3 flex justify-between items-center text-xs">
            <span className="text-stone-500">Current Status:</span>
            <Badge variant={vaccine.done ? "green" : "amber"}>{vaccine.due}</Badge>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-600 mb-1.5 block">Schedule Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("days")}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  mode === "days"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                In [X] Days
              </button>
              <button
                type="button"
                onClick={() => setMode("date")}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  mode === "date"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Specific Calendar Date
              </button>
            </div>
          </div>

          {mode === "days" ? (
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1.5 block">
                Next booster interval:
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {presetDays.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      days === d
                        ? "bg-blue-100 text-blue-700 font-bold border border-blue-300"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    {d === 365 ? "1 Year (365d)" : `${d} Days`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-stone-500">Or custom days:</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  className="w-24 text-xs border border-stone-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
                  value={days}
                  onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-stone-600 mb-1 block">Select Date</label>
              <input
                type="date"
                className="w-full text-xs border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-stone-600 mb-1 block">Optional Clinic Notes</label>
            <input
              className="w-full text-xs border border-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
              placeholder="e.g. Scheduled with Dr. Vance at Westside Vet"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-all shadow-lg shadow-blue-200 text-sm"
            >
              Update Schedule
            </button>
            <button
              onClick={onDismiss}
              className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Tab: HOME (Pet Care Overview Hub) ────────────────────────────────────────
const HomeTab = ({
  pet,
  data,
  user,
  isPremium,
  connectedDevice,
  onGoToTab,
  onOpenSignIn,
  onOpenPremium,
}) => {
  const calorieTarget = pet.kcal || 850;
  const caloriesConsumed = data.caloriesConsumed || 0;
  const caloriePercent = Math.min(100, Math.round((caloriesConsumed / calorieTarget) * 100));

  const nextMeal = data.schedules.find((s) => s.active);
  const nextVaccine = data.vaccines.find((v) => !v.done);

  const dailyTip =
    caloriePercent < 50
      ? `${pet.name} has logged ${caloriesConsumed} of ${calorieTarget} kcal so far today. Make sure upcoming scheduled meals stay on track for steady energy.`
      : nextVaccine
      ? `${pet.name}'s ${nextVaccine.name} is ${nextVaccine.due.toLowerCase()}. Booking ahead keeps immunity seamless—check the Health tab anytime.`
      : `${pet.name} is right on target with ${caloriesConsumed} kcal and up-to-date vaccines. Keep fresh water topped up!`;

  return (
    <div className="space-y-6">
      {/* ── Welcome & Pet Summary Banner ── */}
      <Card className="p-6 bg-gradient-to-r from-white via-amber-50/40 to-orange-50/40 border-amber-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl shadow-sm shrink-0 border border-amber-200/60">
              {pet.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {user ? `Welcome back, ${user.name}` : "Welcome to PetPal"}
                </p>
                {isPremium ? (
                  <Badge variant="amber">👑 PetPal Premium</Badge>
                ) : (
                  <Badge variant="gray">Free Plan</Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-black text-stone-800">{pet.name}</h2>
                <Badge variant="teal">{pet.species}</Badge>
                <Badge variant="green">Active Profile</Badge>
              </div>
              <p className="text-sm text-stone-500 mt-1">
                {pet.breed} · {pet.age} · {pet.weight} kg · Target {pet.kcal} kcal/day
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!user && (
              <button
                onClick={onOpenSignIn}
                className="flex items-center gap-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
              >
                <LogIn size={14} className="text-amber-600" />
                Sign In to Sync
              </button>
            )}
            {!isPremium && (
              <button
                onClick={onOpenPremium}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-[#E07A5F] hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-amber-200"
              >
                <Crown size={14} />
                Upgrade to Premium
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* ── Today's Snapshot Cards (4-card grid) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Calories Eaten Today */}
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Calories Eaten Today</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
                <TrendingUp size={15} className="text-amber-600" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-stone-800">{caloriesConsumed}</span>
              <span className="text-xs font-semibold text-stone-400">/ {calorieTarget} kcal</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${caloriePercent}%` }}
              />
            </div>
            <p className="text-[11px] text-stone-400 mt-1.5">{caloriePercent}% of daily goal</p>
          </div>
        </Card>

        {/* 2. Next Scheduled Meal */}
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Next Scheduled Meal</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
                <CalendarClock size={15} className="text-blue-600" />
              </div>
            </div>
            {nextMeal ? (
              <>
                <p className="text-lg font-black text-stone-800 truncate">{nextMeal.time} {nextMeal.ampm}</p>
                <p className="text-xs font-semibold text-stone-500 mt-0.5 truncate">
                  {nextMeal.label} · {nextMeal.portion}g portion
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-stone-500">No Active Meals</p>
                <p className="text-xs text-stone-400 mt-0.5">Enable a slot in Schedule</p>
              </>
            )}
          </div>
          <button
            onClick={() => onGoToTab("sched")}
            className="mt-3 text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start"
          >
            Manage Schedule <ArrowRight size={12} />
          </button>
        </Card>

        {/* 3. Next Vaccine Due */}
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Next Vaccine Due</span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center">
                <Syringe size={15} className="text-purple-600" />
              </div>
            </div>
            {nextVaccine ? (
              <>
                <p className="text-lg font-black text-stone-800 truncate">{nextVaccine.name}</p>
                <p className="text-xs font-semibold text-amber-600 mt-0.5">{nextVaccine.due}</p>
              </>
            ) : (
              <>
                <p className="text-lg font-black text-emerald-700">All Up to Date</p>
                <p className="text-xs text-stone-400 mt-0.5">No pending boosters</p>
              </>
            )}
          </div>
          <button
            onClick={() => onGoToTab("health")}
            className="mt-3 text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 self-start"
          >
            View Health Vault <ArrowRight size={12} />
          </button>
        </Card>

        {/* 4. Connected Feeder Status */}
        <Card className={`p-5 flex flex-col justify-between ${connectedDevice ? "border-emerald-200 bg-emerald-50/20" : "border-amber-200 bg-amber-50/20"}`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Connected Feeder</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${connectedDevice ? "bg-emerald-100" : "bg-amber-100"}`}>
                {connectedDevice ? (
                  <Wifi size={15} className="text-emerald-600" />
                ) : (
                  <WifiOff size={15} className="text-amber-600" />
                )}
              </div>
            </div>
            {connectedDevice ? (
              <>
                <p className="text-base font-black text-emerald-700 leading-snug">
                  Connected ({connectedDevice.shortName})
                </p>
                <p className="text-xs text-emerald-600 font-medium flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  Ready for remote control
                </p>
              </>
            ) : (
              <>
                <p className="text-base font-black text-stone-800 leading-snug">
                  Not Connected — Tap to Pair
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Works with PetKit, Xiaomi &amp; Tuya
                </p>
              </>
            )}
          </div>
          <button
            onClick={() => onGoToTab("devices")}
            className={`mt-3 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 self-start transition-colors ${
              connectedDevice
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-amber-500 hover:bg-amber-600 text-white"
            }`}
          >
            {connectedDevice ? "Open Smart Devices" : "Pair Smart Feeder"}
            <ArrowRight size={12} />
          </button>
        </Card>
      </div>

      {/* ── Dr. Paws Daily Health Tip + Recent Care & Feeding Activity Log ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Dr. Paws Daily Health Tip */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 bg-gradient-to-br from-blue-50 via-indigo-50/70 to-white border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Lightbulb size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Dr. Paws Daily Health Tip</p>
                  <p className="text-[11px] text-blue-500">Personalized for {pet.name}</p>
                </div>
              </div>
              <Sparkles size={16} className="text-blue-400" />
            </div>

            <p className="text-sm text-stone-700 leading-relaxed mb-4">
              {dailyTip}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-blue-100">
              <span className="text-[11px] font-semibold text-blue-600">24/7 AI Vet Assistant</span>
              <button
                onClick={() => onGoToTab("ai")}
                className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Bot size={14} /> Ask Dr. Paws AI
              </button>
            </div>
          </Card>

          {/* Software-First Platform Highlight Card */}
          <Card className="p-5 border-stone-200 bg-stone-50/70">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                <Wifi size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-800">Universal 3rd-Party Hardware Sync</p>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  PetPal connects directly to your existing Wi-Fi smart feeder—no proprietary hardware lock-in.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Recent Care & Feeding Activity Log */}
        <div className="lg:col-span-7">
          <Card className="p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle icon={Activity} iconClass="text-blue-500">
                Recent Care &amp; Feeding Activity Log
              </SectionTitle>
              <span className="text-xs text-stone-400 -mt-4">{pet.name}'s timeline</span>
            </div>
            <div className="divide-y divide-stone-50">
              {data.activity.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    a.type === "water"
                      ? "bg-teal-50"
                      : a.type === "eat"
                      ? "bg-emerald-50"
                      : a.type === "remote"
                      ? "bg-amber-50"
                      : "bg-blue-50"
                  }`}>
                    {a.type === "water" ? (
                      <Droplets size={15} className="text-teal-600" />
                    ) : a.type === "eat" ? (
                      <Utensils size={15} className="text-emerald-600" />
                    ) : a.type === "remote" ? (
                      <Zap size={15} className="text-amber-500" />
                    ) : (
                      <CalendarClock size={15} className="text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-700 truncate">{a.label}</p>
                    <p className="text-xs text-stone-400">{a.time}</p>
                  </div>
                  <Badge variant={
                    a.type === "water"
                      ? "teal"
                      : a.type === "eat"
                      ? "green"
                      : a.type === "remote"
                      ? "amber"
                      : "blue"
                  }>
                    {a.amount}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ─── Tab: SMART DEVICES (3rd-Party Pairing + Full Dispenser Controls) ─────────
const SmartDevicesTab = ({
  pet,
  data,
  connectedDevice,
  onConnectDevice,
  onDisconnectDevice,
  isPremium,
  onOpenPremium,
  onFeed,
  onDispenseWater,
  onRefillFood,
  onRefillWater,
  onPetAteAll,
  onPetAteHalf,
  onFeedError,
  onWaterError,
  onNotifyInfo,
}) => {
  const [scanning, setScanning] = useState(false);
  const [pairingDevice, setPairingDevice] = useState(null);

  const [foodPortion, setFoodPortion] = useState("Medium (100g)");
  const [waterPortion, setWaterPortion] = useState("200ml");
  const [dispensingFood, setDispensingFood] = useState(false);
  const [dispensingWater, setDispensingWater] = useState(false);

  const foodPortions = ["Small (50g)", "Medium (100g)", "Large (150g)"];
  const foodGrams = { "Small (50g)": 50, "Medium (100g)": 100, "Large (150g)": 150 };

  const waterPortions = ["100ml", "200ml", "300ml"];

  const handleScanAgain = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 800);
  };

  const handleStartPair = (device) => {
    setPairingDevice(device);
    setTimeout(() => {
      setPairingDevice(null);
      onConnectDevice(device);
    }, 1000);
  };

  const handleFeed = () => {
    if (dispensingFood || dispensingWater) return;
    const g = foodGrams[foodPortion];

    if (data.foodLevel <= 0) {
      onFeedError("❌ Food Tank Empty! Cannot dispense. Please refill the dispenser.");
      return;
    }

    setDispensingFood(true);
    setTimeout(() => {
      setDispensingFood(false);
      onFeed(g);
    }, 1500);
  };

  const handleWater = () => {
    if (dispensingFood || dispensingWater) return;

    if (data.waterLevel <= 0) {
      onWaterError("❌ Water Reservoir Empty! Cannot dispense. Please refill the reservoir.");
      return;
    }

    setDispensingWater(true);
    setTimeout(() => {
      setDispensingWater(false);
      onDispenseWater(waterPortion);
    }, 1500);
  };

  // ── 1. Pairing Animation State ──
  if (pairingDevice) {
    return (
      <Card className="p-10 max-w-xl mx-auto text-center space-y-5 border-amber-200 bg-gradient-to-b from-white to-amber-50/40 animate-slide-down">
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-amber-200 animate-ping opacity-40" />
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200 relative">
            <Wifi size={28} className="text-white animate-pulse" />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-black text-stone-800">Pairing via Wi-Fi...</h2>
          <p className="text-sm text-stone-500 mt-1">
            Connecting PetPal Cloud Bridge to <strong className="text-stone-700">{pairingDevice.name}</strong>
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-100 px-4 py-2 rounded-full">
          <Loader2 size={14} className="animate-spin" />
          Syncing tank sensors &amp; load-cell telemetry...
        </div>
      </Card>
    );
  }

  // ── 2. Unconnected Setup Screen (For Presentation Demo) ──
  if (!connectedDevice) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="p-6 sm:p-8 border-amber-100 bg-gradient-to-br from-white via-amber-50/20 to-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-100 to-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center shrink-0">
                <Radio size={26} className="text-amber-600" />
              </div>
              <div>
                <h2 className="text-xl font-black text-stone-800">Connect Your Smart Feeder</h2>
                <p className="text-sm text-stone-500 mt-0.5">
                  PetPal works with any compatible 3rd-party Wi-Fi pet feeder or water dispenser.
                </p>
              </div>
            </div>
            <button
              onClick={handleScanAgain}
              disabled={scanning}
              className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-colors self-start sm:self-auto"
            >
              <RefreshCw size={14} className={scanning ? "animate-spin text-amber-600" : ""} />
              {scanning ? "Scanning Wi-Fi..." : "Scan Again"}
            </button>
          </div>

          <div className="pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Scan for Nearby Wi-Fi Devices ({COMPATIBLE_DEVICES.length} Found)
              </p>
              <div className="flex items-center gap-1.5">
                <Badge variant="purple">Live Demo Simulation</Badge>
                <Badge variant="blue">Universal Cloud API</Badge>
              </div>
            </div>

            {scanning ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 size={28} className="animate-spin text-amber-500 mx-auto" />
                <p className="text-sm font-semibold text-stone-600">Scanning local 2.4GHz Wi-Fi &amp; smart home bridges...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {COMPATIBLE_DEVICES.map((device) => (
                  <div
                    key={device.id}
                    className="p-4 rounded-2xl border border-stone-200 bg-white hover:border-amber-300 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Wifi size={18} className="text-amber-600" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-stone-800 text-sm">{device.name}</p>
                          <Badge variant="green">{device.signal}</Badge>
                        </div>
                        <p className="text-xs text-stone-400 mt-0.5">{device.protocol}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {device.features.map((f) => (
                            <span
                              key={f}
                              className="text-[10px] font-semibold bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartPair(device)}
                      className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-amber-200 transition-all active:scale-95 whitespace-nowrap self-end sm:self-center"
                    >
                      Connect Device
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // ── 3. Connected State: Full Dispenser Controls, Sensors & Activity Log ──
  const { foodLevel, waterLevel, activity, fedToday, waterToday, bowlFood, caloriesConsumed, bowlStatus } = data;

  const foodBarColor =
    foodLevel === 0 ? "#ef4444" : foodLevel <= 25 ? "#f59e0b" : "#E07A5F";

  const waterBarColor =
    waterLevel === 0 ? "#ef4444" : waterLevel <= 25 ? "#f59e0b" : "#14b8a6";

  const calorieTarget = pet.kcal || 850;
  const caloriePercent = Math.min(100, Math.round(((caloriesConsumed || 0) / calorieTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Connected Device Bar with Disconnect / Switch Device button */}
      <Card className="p-4 sm:p-5 border-emerald-200 bg-gradient-to-r from-emerald-50/50 via-white to-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
              <Wifi size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-stone-800 text-sm sm:text-base">{connectedDevice.name}</p>
                <Badge variant="green">Online</Badge>
                <Badge variant="purple">Live Demo Simulation</Badge>
                {isPremium && <Badge variant="amber">👑 Multi-Device Sync Ready</Badge>}
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Paired with {pet.name}'s profile · {connectedDevice.protocol} · Signal {connectedDevice.signal}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
            <button
              onClick={() => {
                if (!isPremium) {
                  onOpenPremium();
                } else {
                  onNotifyInfo("👑 Multi-Device Smart Feeder Sync is active on your PetPal Premium plan!");
                }
              }}
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 transition-colors flex items-center gap-1.5"
            >
              {isPremium ? <Crown size={13} className="text-amber-600" /> : <Lock size={13} className="text-amber-600" />}
              Sync 2nd Feeder
            </button>
            <button
              onClick={onDisconnectDevice}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <WifiOff size={13} className="text-stone-500" />
              Disconnect / Switch Device
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ── LEFT column (Tank Sensors & Remote Dispense Controls) ── */}
        <div className="lg:col-span-6 space-y-6">
          {/* Device Status & Tank Sensors */}
          <Card className="p-6">
            <SectionTitle icon={Wifi} iconClass="text-blue-500">Smart Bowl Status &amp; Tank Sensors</SectionTitle>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-semibold text-stone-800">{connectedDevice.shortName} · {pet.name}'s Feeder</p>
                <p className="text-sm text-emerald-600 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block animate-pulse" />
                  Connected via Wi-Fi · Signal Strong ({connectedDevice.signal})
                </p>
              </div>
              <Badge variant="green">Online</Badge>
            </div>

            <div className="space-y-5">
              {/* Food Tank */}
              <div className="bg-stone-50/70 p-4 rounded-xl border border-stone-100">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-stone-700 font-semibold flex items-center gap-1.5">
                      <Package size={15} className="text-amber-600" /> Food Tank Level
                    </span>
                    <span className={`text-xs font-bold ${foodLevel === 0 ? "text-red-600" : foodLevel <= 25 ? "text-amber-600" : "text-stone-800"}`}>
                      ({foodLevel}%)
                    </span>
                  </div>
                  <button
                    onClick={onRefillFood}
                    className="text-xs bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold px-2.5 py-1 rounded-lg border border-amber-200 transition-colors flex items-center gap-1 shadow-sm"
                    title="Quick refill food tank to 100%"
                  >
                    <RotateCcw size={12} />
                    <span>Refill Tank</span>
                  </button>
                </div>

                {foodLevel === 0 ? (
                  <div className="mb-2 text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle size={12} />
                    <span>🚨 Tank Empty — Refill required</span>
                  </div>
                ) : foodLevel <= 25 ? (
                  <div className="mb-2 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                    <AlertTriangle size={12} />
                    <span>⚠️ Low Level — Please refill soon</span>
                  </div>
                ) : null}

                <div className="h-3 bg-stone-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${foodLevel}%`, backgroundColor: foodBarColor }}
                  />
                </div>
              </div>

              {/* Fresh Water Reservoir */}
              <div className="bg-stone-50/70 p-4 rounded-xl border border-stone-100">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-stone-700 font-semibold flex items-center gap-1.5">
                      <Droplets size={15} className="text-teal-600" /> Fresh Water Reservoir
                    </span>
                    <span className={`text-xs font-bold ${waterLevel === 0 ? "text-red-600" : waterLevel <= 25 ? "text-amber-600" : "text-stone-800"}`}>
                      ({waterLevel}%)
                    </span>
                  </div>
                  <button
                    onClick={onRefillWater}
                    className="text-xs bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold px-2.5 py-1 rounded-lg border border-teal-200 transition-colors flex items-center gap-1 shadow-sm"
                    title="Quick refill water reservoir to 100%"
                  >
                    <RotateCcw size={12} />
                    <span>Refill Tank</span>
                  </button>
                </div>

                {waterLevel === 0 ? (
                  <div className="mb-2 text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle size={12} />
                    <span>🚨 Tank Empty — Refill required</span>
                  </div>
                ) : waterLevel <= 25 ? (
                  <div className="mb-2 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                    <AlertTriangle size={12} />
                    <span>⚠️ Low Level — Please refill soon</span>
                  </div>
                ) : null}

                <div className="h-3 bg-stone-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${waterLevel}%`, backgroundColor: waterBarColor }}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Dual Controls: Remote Food & Water Dispense Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Food Control */}
            <Card className="p-5 flex flex-col justify-between border-amber-100 bg-gradient-to-b from-white to-amber-50/20">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-amber-600">
                    <Utensils size={16} />
                    <h3 className="font-bold text-stone-800 text-sm">Remote Food Dispenser</h3>
                  </div>
                  {foodLevel === 0 && (
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Empty</span>
                  )}
                </div>
                <p className="text-xs text-stone-500 mb-3">Dispense dry kibble to {pet.name}'s bowl.</p>

                <div className="grid grid-cols-3 gap-1.5 mb-4">
                  {foodPortions.map((p) => (
                    <button
                      key={p}
                      onClick={() => setFoodPortion(p)}
                      className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                        foodPortion === p
                          ? "bg-amber-500 text-white shadow-md shadow-amber-200"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {p.split(" ")[0]}
                      <br />
                      <span className="text-[10px] opacity-80">{p.match(/\(.*\)/)?.[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleFeed}
                disabled={dispensingFood || dispensingWater}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  dispensingFood
                    ? "bg-amber-300 text-white cursor-not-allowed"
                    : foodLevel === 0
                    ? "bg-stone-300 text-stone-500 hover:bg-stone-400 active:scale-95"
                    : "bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-200 active:scale-95"
                }`}
              >
                {dispensingFood ? (
                  <><Loader2 size={16} className="animate-spin" /> Dispensing Food...</>
                ) : foodLevel === 0 ? (
                  <><AlertTriangle size={16} /> Empty — Refill First</>
                ) : (
                  <><Zap size={16} /> Feed Now</>
                )}
              </button>
            </Card>

            {/* Water Control */}
            <Card className="p-5 flex flex-col justify-between border-teal-100 bg-gradient-to-b from-white to-teal-50/20">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-teal-600">
                    <Droplets size={16} />
                    <h3 className="font-bold text-stone-800 text-sm">Remote Water Control</h3>
                  </div>
                  {waterLevel === 0 && (
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Empty</span>
                  )}
                </div>
                <p className="text-xs text-stone-500 mb-3">Refill fresh filtered water bowl.</p>

                <div className="grid grid-cols-3 gap-1.5 mb-4">
                  {waterPortions.map((w) => (
                    <button
                      key={w}
                      onClick={() => setWaterPortion(w)}
                      className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                        waterPortion === w
                          ? "bg-teal-600 text-white shadow-md shadow-teal-200"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleWater}
                disabled={dispensingFood || dispensingWater}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  dispensingWater
                    ? "bg-teal-300 text-white cursor-not-allowed"
                    : waterLevel === 0
                    ? "bg-stone-300 text-stone-500 hover:bg-stone-400 active:scale-95"
                    : "bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-100 active:scale-95"
                }`}
              >
                {dispensingWater ? (
                  <><Loader2 size={16} className="animate-spin" /> Dispensing Water...</>
                ) : waterLevel === 0 ? (
                  <><AlertTriangle size={16} /> Empty — Refill First</>
                ) : (
                  <><Droplets size={16} /> Dispense Water</>
                )}
              </button>
            </Card>
          </div>
        </div>

        {/* ── RIGHT column (Pet Summary, Bowl Sensor & Activity Log) ── */}
        <div className="lg:col-span-6 space-y-6">
          {/* Pet Quick Stats & Live Today Metrics */}
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center text-4xl shadow-sm">
                {pet.emoji}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-lg font-bold text-stone-800">{pet.name}</p>
                  <Badge variant="teal">{pet.species}</Badge>
                </div>
                <p className="text-sm text-stone-500">{pet.breed} · {pet.age}</p>
              </div>
              <TrendingUp size={18} className="text-emerald-500" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-amber-700">{fedToday || 0}g</p>
                <p className="text-xs text-stone-600 font-semibold mt-0.5">Fed Today</p>
                <p className="text-[10px] text-stone-400">dispensed</p>
              </div>

              <div className="bg-teal-50/60 border border-teal-100 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-teal-700">{waterToday || 0}ml</p>
                <p className="text-xs text-stone-600 font-semibold mt-0.5">Water Today</p>
                <p className="text-[10px] text-stone-400">dispensed</p>
              </div>

              <div className="bg-stone-50 border border-stone-100 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-stone-800">{caloriesConsumed || 0}</p>
                <p className="text-xs text-stone-600 font-semibold mt-0.5">Calories (kcal)</p>
                <p className="text-[10px] text-stone-400">goal: {pet.kcal}</p>
              </div>

              <div className="bg-stone-50 border border-stone-100 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-stone-800">{pet.weight} kg</p>
                <p className="text-xs text-stone-600 font-semibold mt-0.5">Pet Weight</p>
                <p className="text-[10px] text-stone-400">optimal</p>
              </div>
            </div>
          </Card>

          {/* Smart Bowl Load-Cell Sensor & Live Calorie Tracking */}
          <Card className="p-6 border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle icon={Scale} iconClass="text-emerald-600">Smart Bowl Load-Cell Sensor</SectionTitle>
              <Badge variant="green">Live ±1g Telemetry</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-stone-500 font-medium mb-1">Current Food in Bowl</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-stone-800">{bowlFood || 0}</span>
                    <span className="text-sm font-semibold text-stone-500">grams</span>
                  </div>
                </div>

                <div className="mt-3">
                  {bowlFood === 0 ? (
                    <Badge variant="gray">Empty Bowl (0g)</Badge>
                  ) : bowlStatus === "leftovers" ? (
                    <Badge variant="amber">Leftovers Detected ({bowlFood}g)</Badge>
                  ) : (
                    <Badge variant="green">Food Ready ({bowlFood}g)</Badge>
                  )}
                </div>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-xs text-stone-500 font-medium">Calories Consumed Today</p>
                    <span className="text-xs font-bold text-stone-700">{caloriesConsumed || 0} / {calorieTarget} kcal</span>
                  </div>
                  <div className="h-2.5 bg-stone-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${caloriePercent}%` }}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-stone-400 mt-2">
                  {caloriePercent}% of daily target reached (1g kibble ≈ 3.5 kcal)
                </p>
              </div>
            </div>

            {/* Interactive Pet Eating Simulator */}
            <div className="bg-amber-50/40 border border-amber-200/70 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Utensils size={13} className="text-amber-600" />
                  <span>Simulate Pet Eating</span>
                  <span className="text-[10px] font-normal lowercase text-stone-500">(load-cell demo)</span>
                </p>
                <span className="text-[11px] text-stone-500">
                  In Bowl: <strong className="text-stone-800">{bowlFood || 0}g</strong>
                </span>
              </div>

              <p className="text-xs text-stone-600 mb-3">
                Trigger real-time bowl weight sensor detection when {pet.name} eats from the smart bowl.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={onPetAteAll}
                  disabled={!bowlFood || bowlFood <= 0}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    bowlFood > 0
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 active:scale-95"
                      : "bg-stone-200 text-stone-400 cursor-not-allowed"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  <span>Pet Ate All (100%)</span>
                </button>

                <button
                  onClick={onPetAteHalf}
                  disabled={!bowlFood || bowlFood <= 0}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    bowlFood > 0
                      ? "bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-200 active:scale-95"
                      : "bg-stone-200 text-stone-400 cursor-not-allowed"
                  }`}
                >
                  <Utensils size={14} />
                  <span>Pet Ate Half (Leftovers)</span>
                </button>
              </div>

              {(!bowlFood || bowlFood <= 0) && (
                <p className="text-[11px] text-stone-500 mt-2 text-center bg-white/70 py-1.5 rounded-lg border border-stone-100">
                  💡 Bowl is currently empty. Click <strong>"Feed Now"</strong> to dispense food first!
                </p>
              )}
            </div>
          </Card>

          {/* Device Activity Log */}
          <Card className="p-6">
            <SectionTitle icon={Activity} iconClass="text-blue-500">Device Activity Log</SectionTitle>
            <div className="divide-y divide-stone-50">
              {activity.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    a.type === "water"
                      ? "bg-teal-50"
                      : a.type === "eat"
                      ? "bg-emerald-50"
                      : a.type === "remote"
                      ? "bg-amber-50"
                      : "bg-blue-50"
                  }`}>
                    {a.type === "water" ? (
                      <Droplets size={15} className="text-teal-600" />
                    ) : a.type === "eat" ? (
                      <Utensils size={15} className="text-emerald-600" />
                    ) : a.type === "remote" ? (
                      <Zap size={15} className="text-amber-500" />
                    ) : (
                      <CalendarClock size={15} className="text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-700 truncate">{a.label}</p>
                    <p className="text-xs text-stone-400">{a.time}</p>
                  </div>
                  <Badge variant={
                    a.type === "water"
                      ? "teal"
                      : a.type === "eat"
                      ? "green"
                      : a.type === "remote"
                      ? "amber"
                      : "blue"
                  }>
                    {a.amount}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ─── Tab: SCHEDULE ────────────────────────────────────────────────────────────
const ScheduleTab = ({ pet, schedules, connectedDevice, onToggle, onDelete, onAdd }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: "", time: "12:00", ampm: "PM", portion: 80 });

  const handleAdd = () => {
    if (!form.label.trim()) return;
    onAdd({ ...form, portion: Number(form.portion) || 50 });
    setForm({ label: "", time: "12:00", ampm: "PM", portion: 80 });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-stone-800">{pet.name}'s Automated Meal Schedule</h2>
          <p className="text-sm text-stone-400 mt-0.5">
            {schedules.filter((s) => s.active).length} of {schedules.length} feeding slots active
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors self-start sm:self-auto shadow-md shadow-amber-200"
        >
          <Plus size={15} /> Add New Schedule
        </button>
      </div>

      {showForm && (
        <Card className="p-6 border border-amber-200 bg-amber-50/40 animate-slide-down">
          <h3 className="text-sm font-bold text-stone-700 mb-4">New Feeding Schedule for {pet.name}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              className="text-sm border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
              placeholder="Label (e.g. Afternoon Snack)"
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            />
            <div className="flex gap-2">
              <input
                type="time"
                className="flex-1 text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              />
              <select
                className="text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                value={form.ampm}
                onChange={(e) => setForm((f) => ({ ...f, ampm: e.target.value }))}
              >
                <option>AM</option>
                <option>PM</option>
              </select>
            </div>
            <input
              type="number" min={10} max={400}
              placeholder="Portion (g)"
              className="text-sm border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
              value={form.portion}
              onChange={(e) => setForm((f) => ({ ...f, portion: Number(e.target.value) }))}
            />
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 text-sm font-semibold py-2.5 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schedules.map((s) => (
          <Card key={s.id} className="px-5 py-4 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              s.active ? "bg-amber-50" : "bg-stone-100"
            }`}>
              <Clock size={18} className={s.active ? "text-amber-500" : "text-stone-400"} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-stone-800">{s.label}</p>
              <p className="text-sm text-stone-400">{s.time} {s.ampm} · {s.portion}g</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-stone-400 hidden sm:block">{s.active ? "Active" : "Paused"}</span>
              <Toggle active={s.active} onChange={() => onToggle(s.id)} />
              <button
                onClick={() => onDelete(s.id)}
                className="text-stone-300 hover:text-red-400 transition-colors p-1"
                title="Delete Schedule"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5 bg-blue-50 border-blue-100">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
            <ShieldCheck size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="font-bold text-blue-800">
              {connectedDevice
                ? `Synced to ${connectedDevice.name}`
                : "Cloud-to-Feeder Schedule Cache Ready"}
            </p>
            <p className="text-sm text-blue-600 mt-0.5 leading-relaxed">
              Schedules created in PetPal automatically push to any paired 3rd-party Wi-Fi smart feeder's onboard timer so meals dispense on time even if Wi-Fi drops.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

// ─── Tab: HEALTH ──────────────────────────────────────────────────────────────
const HealthTab = ({
  pet,
  vaccines,
  records,
  caloriesConsumed,
  isPremium,
  onOpenPremium,
  onMarkVaccineDone,
  onRescheduleVaccine,
  onAddRecord,
  onUpdateWeight,
}) => {
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [newWeight, setNewWeight] = useState(pet.weight);
  const [recForm, setRecForm] = useState({ type: "Vet Visit", note: "" });
  const [selectedVaccineForReschedule, setSelectedVaccineForReschedule] = useState(null);

  const handleAddRec = () => {
    if (!recForm.note.trim()) return;
    onAddRecord({
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      ...recForm,
    });
    setRecForm({ type: "Vet Visit", note: "" });
    setShowRecordForm(false);
  };

  const caloriePercent = Math.min(100, Math.round(((caloriesConsumed || 0) / (pet.kcal || 850)) * 100));

  return (
    <div className="space-y-6">
      {selectedVaccineForReschedule && (
        <RescheduleVaccineModal
          vaccine={selectedVaccineForReschedule}
          pet={pet}
          onSave={(id, due, notes) => {
            onRescheduleVaccine(id, due, notes);
            setSelectedVaccineForReschedule(null);
          }}
          onDismiss={() => setSelectedVaccineForReschedule(null)}
        />
      )}

      {/* Pet Profile banner */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center text-5xl shadow-sm shrink-0">
            {pet.emoji}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-stone-800">{pet.name}</h2>
              <Badge variant="green">Healthy &amp; Active</Badge>
              <Badge variant="teal">{pet.species}</Badge>
            </div>
            <p className="text-stone-500">{pet.breed} · {pet.age}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:w-auto w-full">
            {[
              { label: "Weight", value: `${pet.weight} kg`, icon: Weight },
              { label: "Age",    value: pet.age,            icon: Clock  },
              { label: "Kcal",   value: `${pet.kcal}`,      icon: TrendingUp },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-stone-50 rounded-xl p-3 text-center min-w-[80px]">
                <Icon size={14} className="text-stone-400 mx-auto mb-1" />
                <p className="text-sm font-bold text-stone-800">{value}</p>
                <p className="text-xs text-stone-400">{label}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => { setNewWeight(pet.weight); setShowWeightModal(true); }}
            className="text-sm bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto shadow-md shadow-amber-200"
          >
            Log Weight
          </button>
        </div>
      </Card>

      {/* Weight Modal */}
      {showWeightModal && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-slide-down">
            <p className="font-bold text-stone-800 mb-4">Log New Weight for {pet.name}</p>
            <div className="flex items-center gap-2 mb-4">
              <input
                type="number" step="0.1"
                className="w-full text-sm border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-300"
                value={newWeight}
                onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
              />
              <span className="text-stone-500 text-sm font-semibold">kg</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { onUpdateWeight(newWeight); setShowWeightModal(false); }}
                className="flex-1 bg-amber-500 text-white font-semibold py-3 rounded-xl hover:bg-amber-600 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowWeightModal(false)}
                className="flex-1 bg-stone-100 text-stone-600 font-semibold py-3 rounded-xl hover:bg-stone-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Two-column section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vaccines */}
        <Card className="p-6">
          <SectionTitle icon={Syringe} iconClass="text-blue-500">Vaccination Reminders &amp; Management</SectionTitle>
          <div className="space-y-3">
            {vaccines.map((v) => (
              <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-stone-50/70 border border-stone-100">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    v.done ? "bg-emerald-100" : "bg-amber-100"
                  }`}>
                    {v.done
                      ? <CheckCircle2 size={16} className="text-emerald-600" />
                      : <Syringe size={16} className="text-amber-600" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-800">{v.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-xs font-semibold ${v.done ? "text-emerald-600" : "text-amber-600"}`}>
                        {v.due}
                      </span>
                      {v.lastDone && (
                        <span className="text-[11px] text-stone-400">· Last: {v.lastDone}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {!v.done ? (
                    <button
                      onClick={() => onMarkVaccineDone(v.id)}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                    >
                      Mark as Done
                    </button>
                  ) : (
                    <Badge variant="green">Completed</Badge>
                  )}

                  <button
                    onClick={() => setSelectedVaccineForReschedule(v)}
                    className="text-xs bg-stone-200 hover:bg-stone-300 text-stone-700 font-semibold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    title="Reschedule next booster"
                  >
                    <Calendar size={13} />
                    <span>Reschedule</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Health Records */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <SectionTitle icon={FileText} iconClass="text-purple-500">Medical &amp; Health Records Vault</SectionTitle>
            <button
              onClick={() => setShowRecordForm((v) => !v)}
              className="flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 text-sm font-semibold px-3 py-1.5 rounded-xl transition-colors -mt-4"
            >
              <Plus size={14} /> Add Record
            </button>
          </div>

          {showRecordForm && (
            <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-4 space-y-3 animate-slide-down">
              <select
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white"
                value={recForm.type}
                onChange={(e) => setRecForm((f) => ({ ...f, type: e.target.value }))}
              >
                {["Vet Visit", "Prescription", "Allergy Note", "Vaccination", "Surgery", "Lab Result"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <textarea
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white resize-none"
                rows={2} placeholder="Notes, dosage, clinical observations..."
                value={recForm.note}
                onChange={(e) => setRecForm((f) => ({ ...f, note: e.target.value }))}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAddRec}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2 rounded-xl transition-colors"
                >
                  Save Record
                </button>
                <button
                  onClick={() => setShowRecordForm(false)}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 text-sm font-semibold py-2 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="border border-stone-100 rounded-xl p-4 bg-white hover:border-stone-200 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <Badge variant={
                    r.type === "Vet Visit" ? "blue" : r.type === "Vaccination" ? "green" :
                    r.type === "Allergy Note" ? "amber" : r.type === "Prescription" ? "purple" : "gray"
                  }>
                    {r.type}
                  </Badge>
                  <span className="text-xs text-stone-400">{r.date}</span>
                </div>
                <p className="text-sm text-stone-600 leading-relaxed">{r.note}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Advanced Health & Calorie Tracking (Freemium Feature Card) */}
      <Card className="p-6 border-amber-100 bg-gradient-to-r from-white to-amber-50/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isPremium ? "bg-emerald-100" : "bg-amber-100"}`}>
              {isPremium ? <TrendingUp size={20} className="text-emerald-600" /> : <Lock size={20} className="text-amber-600" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-stone-800 text-base">Advanced Health &amp; Calorie Tracking</h3>
                {isPremium ? <Badge variant="green">👑 Unlocked</Badge> : <Badge variant="amber">Premium</Badge>}
              </div>
              {isPremium ? (
                <p className="text-sm text-stone-600 mt-1">
                  {pet.name} is at <strong>{caloriePercent}%</strong> of daily caloric target ({caloriesConsumed || 0} / {pet.kcal} kcal) with steady hydration and a <strong>96/100</strong> metabolic wellness score this week.
                </p>
              ) : (
                <p className="text-sm text-stone-500 mt-1">
                  Unlock 7-day calorie trends, metabolic wellness scoring, and early appetite anomaly analytics with PetPal Premium.
                </p>
              )}
            </div>
          </div>

          {!isPremium && (
            <button
              onClick={onOpenPremium}
              className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shadow-md shadow-amber-200 whitespace-nowrap self-start sm:self-center flex items-center gap-1.5"
            >
              <Crown size={14} /> Upgrade to Premium
            </button>
          )}
        </div>
      </Card>
    </div>
  );
};

// ─── Tab: AI VET (Dr. Paws AI) ────────────────────────────────────────────────
const AiVetTab = ({ pet, vaccines, caloriesConsumed, isPremium, onOpenPremium }) => {
  const [messages, setMessages] = useState([
    {
      id: 1, role: "ai",
      text: `Hi! I'm **Dr. Paws AI** 🐾 — your 24/7 AI-powered pet health assistant. I'm synced to **${pet.name}**'s feeding logs, vaccination dates, and dietary profile (${pet.weight} kg, ${pet.kcal} kcal/day target). How can I assist you today?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const chips = [
    `${pet.name} ate less today, should I worry?`,
    `Recommended daily portion for ${pet.name}'s weight?`,
    `When is ${pet.name}'s next vaccine?`,
  ];

  const generateResponse = (msg) => {
    const nextVaccine = vaccines.find((v) => !v.done) || vaccines[0];

    if (msg.includes("ate less today")) {
      return `Based on ${pet.name}'s feeding data today, ${pet.name} has consumed **${caloriesConsumed || 420} kcal** of their **${pet.kcal} kcal** goal. An isolated light day is common due to room temperature, nap cycles, or minor pickiness. As long as bowl activity stays active and they remain energetic, monitor for the next 24 hours. If they skip 2 consecutive meals, our Emergency Alert system will notify you! 🐾`;
    }
    if (msg.includes("Recommended daily portion")) {
      const dailyGrams = Math.round(pet.kcal / 3.5);
      return `For ${pet.name} at **${pet.weight} kg** (${pet.breed}), our nutritional model recommends **${pet.kcal} kcal/day**. With a standard premium kibble (~3,500 kcal/kg or 3.5 kcal/g), that translates to approximately **${dailyGrams}g per day**, divided into 2-3 balanced meals via your Smart Feeder schedule. ✅`;
    }
    if (msg.includes("next vaccine")) {
      return `${pet.name}'s next upcoming immunization is **${nextVaccine.name}** (${nextVaccine.due}). You can reschedule this anytime in the Health tab, and PetPal will remind you 3 days prior! 💉`;
    }
    return `I've analyzed your question regarding "${msg}" against ${pet.name}'s active profile (${pet.weight} kg, ${pet.breed}, daily target ${pet.kcal} kcal). All health metrics and feeder records are in optimal ranges. Let me know if you would like me to adjust portion sizes or log a new symptom! 🐾`;
  };

  const sendMsg = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    setMessages((m) => [...m, { id: Date.now(), role: "user", text: msg }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, {
        id: Date.now() + 1, role: "ai",
        text: generateResponse(msg),
      }]);
    }, 1100);
  };

  const renderText = (text) =>
    text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
      i % 2 === 1 ? <strong key={i}>{part}</strong> : part
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* ── Chat Area ── */}
      <div className="lg:col-span-8 flex flex-col" style={{ minHeight: 520 }}>
        <Card className="flex flex-col flex-1 overflow-hidden p-0">
          <div className="px-6 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Bot size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-stone-800">Dr. Paws AI Assistant</p>
                <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" /> Active context: {pet.name} ({pet.breed})
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="gray">Simulated AI Vet Assistant</Badge>
              <Badge variant={isPremium ? "amber" : "blue"}>
                {isPremium ? "👑 Priority AI Insights" : "Smart Telemetry Synced"}
              </Badge>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4" style={{ maxHeight: 380 }}>
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "ai" && (
                  <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center mr-2 mt-0.5 shrink-0">
                    <Bot size={14} className="text-blue-600" />
                  </div>
                )}
                <div className={`max-w-[78%] text-sm leading-relaxed rounded-2xl px-4 py-3 ${
                  m.role === "user"
                    ? "bg-amber-500 text-white rounded-br-sm"
                    : "bg-stone-50 border border-stone-100 text-stone-700 rounded-bl-sm"
                }`}>
                  {renderText(m.text)}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-blue-600" />
                </div>
                <div className="bg-stone-50 border border-stone-100 rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1 items-center">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-6 pb-5 pt-3 border-t border-stone-100 space-y-3">
            <div className="flex gap-2 flex-wrap">
              {chips.map((c) => (
                <button
                  key={c}
                  onClick={() => sendMsg(c)}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full border border-blue-100 transition-colors"
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-2xl px-4 py-2.5">
              <input
                className="flex-1 text-sm focus:outline-none bg-transparent text-stone-700 placeholder-stone-400"
                placeholder={`Ask Dr. Paws about ${pet.name}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMsg()}
              />
              <button
                onClick={() => sendMsg()}
                className="w-9 h-9 bg-amber-500 hover:bg-amber-600 rounded-xl flex items-center justify-center transition-colors active:scale-95"
              >
                <Send size={15} className="text-white" />
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Right Panel: Enhanced AI Diagnostics + Snapshot ── */}
      <div className="lg:col-span-4 space-y-5">
        <Card className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-blue-500" />
              <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                {isPremium ? "Priority AI Diagnostics" : "Proactive AI Insight"}
              </p>
            </div>
            {!isPremium && <Lock size={14} className="text-amber-600" />}
          </div>
          <p className="text-sm text-blue-900 leading-relaxed mb-3">
            {pet.name}'s eating speed and bowl approach intervals have remained consistent this week. Daily target of <strong>{pet.kcal} kcal</strong> is actively tracked.
          </p>

          {isPremium ? (
            <div className="space-y-2.5">
              {diagnosticResult && (
                <div className="bg-white/80 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 leading-relaxed">
                  {diagnosticResult}
                </div>
              )}
              <button
                onClick={() =>
                  setDiagnosticResult(
                    `✅ Priority Diagnostic Complete: ${pet.name}'s caloric intake (${caloriesConsumed || 0} kcal), hydration cadence, and vaccine readiness show 96% wellness alignment with no anomaly flags.`
                  )
                }
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles size={14} /> Run Priority Health Diagnostic
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenPremium}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Crown size={14} /> Unlock Enhanced Diagnostics
            </button>
          )}
        </Card>

        <Card className="p-5">
          <p className="text-sm font-bold text-stone-700 mb-3">{pet.name}'s Snapshot</p>
          <div className="space-y-2.5">
            {[
              { label: "Species / Breed", value: `${pet.species} (${pet.breed})`, color: "text-stone-800" },
              { label: "Current Weight",  value: `${pet.weight} kg`,             color: "text-blue-600"   },
              { label: "Daily Target",    value: `${pet.kcal} kcal`,             color: "text-amber-600" },
              { label: "Next Vaccine",    value: vaccines.find((v) => !v.done)?.name || "All Done", color: "text-emerald-600"},
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-stone-500">{label}</span>
                <span className={`font-semibold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 border-amber-100 bg-amber-50/70">
          <p className="text-xs text-amber-800 leading-relaxed">
            <span className="font-bold">⚠️ Clinical Disclaimer:</span> Dr. Paws AI provides decision support based on smart feeder telemetry. Always contact your licensed vet clinic for emergency triage.
          </p>
        </Card>
      </div>
    </div>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [pets, setPets] = useState(INIT_PETS);
  const [activePetId, setActivePetId] = useState(1);
  const [petOpen, setPetOpen] = useState(false);
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [petData, setPetData] = useState(INITIAL_PET_DATA);

  // Connected 3rd-party feeder (null initially for presentation demo)
  const [connectedDevice, setConnectedDevice] = useState(null);

  // Demo Auth & Freemium Subscription State
  const [user, setUser] = useState(null); // null | { name, email, initials }
  const [isPremium, setIsPremium] = useState(false);
  const [billingCycle, setBillingCycle] = useState("yearly"); // 'monthly' | 'yearly'
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [signInReason, setSignInReason] = useState("");
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [pendingUpgrade, setPendingUpgrade] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const [toast, setToast] = useState(null); // { msg, type }
  const [emergency, setEmergency] = useState(false);

  const activePet = pets.find((p) => p.id === activePetId) || pets[0];
  const activeData = petData[activePet.id] || {
    foodLevel: 80,
    waterLevel: 85,
    fedToday: 0,
    waterToday: 0,
    bowlFood: 0,
    bowlStatus: "empty",
    caloriesConsumed: 0,
    schedules: [],
    vaccines: [],
    records: [],
    activity: [],
  };

  const tabs = [
    { id: "home",    label: "Home",          shortLabel: "Home",     icon: Home          },
    { id: "devices", label: "Smart Devices", shortLabel: "Devices",  icon: Wifi          },
    { id: "sched",   label: "Schedule",      shortLabel: "Schedule", icon: CalendarClock },
    { id: "health",  label: "Health",        shortLabel: "Health",   icon: HeartPulse    },
    { id: "ai",      label: "Dr. Paws AI",   shortLabel: "Dr. Paws", icon: Bot           },
    { id: "premium", label: "Premium",       shortLabel: "Premium",  icon: Crown         },
  ];

  // Helper to mutate active pet's data
  const updateActiveData = (updater) => {
    setPetData((prev) => ({
      ...prev,
      [activePet.id]: {
        ...prev[activePet.id],
        ...updater(prev[activePet.id]),
      },
    }));
  };

  // Auth & Upgrade Handlers
  const handleSignInSuccess = (signedInUser) => {
    setUser(signedInUser);
    setShowSignInModal(false);
    setSignInReason("");
    setToast({ msg: "✅ Signed in to PetPal", type: "success" });

    if (pendingUpgrade) {
      setPendingUpgrade(false);
      setShowCheckoutModal(true);
    }
  };

  const handleStartSubscribe = () => {
    if (!user) {
      setPendingUpgrade(true);
      setSignInReason("Sign in to your PetPal account to activate PetPal Premium.");
      setShowSignInModal(true);
      return;
    }
    setShowCheckoutModal(true);
  };

  const handleConfirmUpgrade = () => {
    setIsPremium(true);
    setShowCheckoutModal(false);
    setShowPremiumModal(false);
    setToast({
      msg: "👑 Welcome to PetPal Premium! All Pro features are now unlocked.",
      type: "success",
    });
  };

  // Device Pairing Handlers
  const handleConnectDevice = (device) => {
    setConnectedDevice(device);
    updateActiveData((data) => ({
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: `Paired ${device.name} via Wi-Fi`,
          amount: "Connected",
          type: "auto",
        },
        ...data.activity,
      ],
    }));
    setToast({ msg: `✅ Connected to ${device.name}!`, type: "success" });
  };

  const handleDisconnectDevice = () => {
    const prevName = connectedDevice?.shortName || "Feeder";
    setConnectedDevice(null);
    setToast({ msg: `Disconnected ${prevName}. Ready to pair another device.`, type: "info" });
  };

  // 1. Food dispense with empty-tank protection & proportional partial dispense
  const handleFeed = (grams) => {
    const drain = grams === 50 ? 3 : grams === 100 ? 6 : 9;

    if (activeData.foodLevel <= 0) {
      setToast({
        msg: "❌ Food Tank Empty! Cannot dispense. Please refill the dispenser.",
        type: "error",
      });
      return;
    }

    const isPartial = activeData.foodLevel < drain;
    const dispensedGrams = isPartial
      ? Math.max(1, Math.round((grams * activeData.foodLevel) / drain))
      : grams;
    const nextFoodLevel = Math.max(0, activeData.foodLevel - drain);

    updateActiveData((data) => ({
      foodLevel: nextFoodLevel,
      fedToday: (data.fedToday || 0) + dispensedGrams,
      bowlFood: (data.bowlFood || 0) + dispensedGrams,
      bowlStatus: "ready",
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: isPartial ? "Remote feed (remaining supply)" : "Remote feed by Owner",
          amount: `${dispensedGrams}g`,
          type: "remote",
        },
        ...data.activity,
      ],
    }));

    if (isPartial) {
      setToast({
        msg: `⚠️ Dispensed remaining supply (${dispensedGrams}g)! Tank is now at 0% — please refill.`,
        type: "warning",
      });
    } else {
      setToast({
        msg: `✅ Successful Feed! Dispensed ${dispensedGrams}g to ${activePet.name}'s bowl.`,
        type: "success",
      });
    }
  };

  // 2. Water dispense with empty-reservoir protection & proportional partial dispense
  const handleDispenseWater = (portionStr) => {
    const ml = parseInt(portionStr) || 200;
    const drain = ml === 100 ? 4 : ml === 200 ? 8 : 12;

    if (activeData.waterLevel <= 0) {
      setToast({
        msg: "❌ Water Reservoir Empty! Cannot dispense. Please refill the reservoir.",
        type: "error",
      });
      return;
    }

    const isPartial = activeData.waterLevel < drain;
    const dispensedMl = isPartial
      ? Math.max(1, Math.round((ml * activeData.waterLevel) / drain))
      : ml;
    const nextWaterLevel = Math.max(0, activeData.waterLevel - drain);

    updateActiveData((data) => ({
      waterLevel: nextWaterLevel,
      waterToday: (data.waterToday || 0) + dispensedMl,
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: isPartial ? "Remote water refill (remaining supply)" : "Remote water refill",
          amount: `${dispensedMl}ml`,
          type: "water",
        },
        ...data.activity,
      ],
    }));

    if (isPartial) {
      setToast({
        msg: `⚠️ Dispensed remaining supply (${dispensedMl}ml)! Tank is now at 0% — please refill.`,
        type: "warning",
      });
    } else {
      setToast({
        msg: `💧 Fresh Water Dispensed! Refilled ${dispensedMl}ml into ${activePet.name}'s bowl`,
        type: "water",
      });
    }
  };

  // 3. Quick Refill Handlers
  const handleRefillFood = () => {
    updateActiveData((data) => ({
      foodLevel: 100,
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: "Food Tank refilled to 100%",
          amount: "100%",
          type: "auto",
        },
        ...data.activity,
      ],
    }));
    setToast({
      msg: `✅ Food Tank refilled to 100% for ${activePet.name}'s feeder!`,
      type: "success",
    });
  };

  const handleRefillWater = () => {
    updateActiveData((data) => ({
      waterLevel: 100,
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: "Water Reservoir refilled to 100%",
          amount: "100%",
          type: "water",
        },
        ...data.activity,
      ],
    }));
    setToast({
      msg: `✅ Water Reservoir refilled to 100% for ${activePet.name}'s feeder!`,
      type: "water",
    });
  };

  // 4. Pet Eating Simulation Handlers
  const handlePetAteAll = () => {
    const eatenG = activeData.bowlFood || 0;
    if (eatenG <= 0) return;
    const kcalAdded = Math.round(eatenG * 3.5);

    updateActiveData((data) => ({
      bowlFood: 0,
      bowlStatus: "empty",
      caloriesConsumed: (data.caloriesConsumed || 0) + kcalAdded,
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: `${activePet.name} finished ${eatenG}g in bowl (+${kcalAdded} kcal)`,
          amount: `+${kcalAdded} kcal`,
          type: "eat",
        },
        ...data.activity,
      ],
    }));
    setToast({
      msg: `🥣 ${activePet.name} finished all food in bowl (+${kcalAdded} kcal logged)!`,
      type: "success",
    });
  };

  const handlePetAteHalf = () => {
    const currentBowl = activeData.bowlFood || 0;
    if (currentBowl <= 0) return;
    const eatenG = Math.round(currentBowl / 2);
    const remainingG = currentBowl - eatenG;
    const kcalAdded = Math.round(eatenG * 3.5);

    updateActiveData((data) => ({
      bowlFood: remainingG,
      bowlStatus: "leftovers",
      caloriesConsumed: (data.caloriesConsumed || 0) + kcalAdded,
      activity: [
        {
          id: Date.now(),
          time: fmtFull(new Date()),
          label: `${activePet.name} ate ${eatenG}g (${remainingG}g leftovers remaining, +${kcalAdded} kcal)`,
          amount: `+${kcalAdded} kcal`,
          type: "eat",
        },
        ...data.activity,
      ],
    }));
    setToast({
      msg: `🥣 ${activePet.name} ate ${eatenG}g, leaving ${remainingG}g leftovers (+${kcalAdded} kcal).`,
      type: "info",
    });
  };

  // 5. Schedules
  const handleToggleSchedule = (id) => {
    updateActiveData((data) => ({
      schedules: data.schedules.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  };

  const handleDeleteSchedule = (id) => {
    updateActiveData((data) => ({
      schedules: data.schedules.filter((s) => s.id !== id),
    }));
  };

  const handleAddSchedule = (scheduleItem) => {
    updateActiveData((data) => ({
      schedules: [...data.schedules, { id: Date.now(), active: true, ...scheduleItem }],
    }));
    setToast({ msg: `📅 Added new feeding schedule: ${scheduleItem.label} (${scheduleItem.portion}g)`, type: "info" });
  };

  // 6. Vaccines
  const handleMarkVaccineDone = (vaccineId) => {
    updateActiveData((data) => ({
      vaccines: data.vaccines.map((v) =>
        v.id === vaccineId
          ? { ...v, done: true, due: "Completed", lastDone: fmtTime(new Date()) }
          : v
      ),
    }));
    setToast({ msg: "✅ Vaccine marked as completed!", type: "success" });
  };

  const handleRescheduleVaccine = (vaccineId, newDue, notes) => {
    updateActiveData((data) => {
      const vName = data.vaccines.find((x) => x.id === vaccineId)?.name || "Vaccine";
      const newRec = notes.trim()
        ? [{
            id: Date.now() + 10,
            date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            type: "Vaccination",
            note: `${vName} rescheduled: ${newDue}. Note: ${notes}`,
          }]
        : [];
      return {
        vaccines: data.vaccines.map((v) =>
          v.id === vaccineId ? { ...v, done: false, due: newDue } : v
        ),
        records: [...newRec, ...data.records],
      };
    });
    setToast({ msg: `📅 Vaccine rescheduled: ${newDue}`, type: "info" });
  };

  // 7. Health Records & Weight
  const handleAddRecord = (recordItem) => {
    updateActiveData((data) => ({
      records: [{ id: Date.now(), ...recordItem }, ...data.records],
    }));
    setToast({ msg: `📋 Health record added to ${activePet.name}'s vault`, type: "info" });
  };

  const handleUpdateWeight = (newW) => {
    setPets((prev) =>
      prev.map((p) => (p.id === activePet.id ? { ...p, weight: newW } : p))
    );
    handleAddRecord({
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      type: "Vet Visit",
      note: `Weight logged: ${newW} kg.`,
    });
    setToast({ msg: `⚖️ Updated ${activePet.name}'s weight to ${newW} kg`, type: "success" });
  };

  // 8. Add Pet
  const handleSaveNewPet = (newPetForm) => {
    const newId = Date.now();
    const newPetObj = {
      id: newId,
      name: newPetForm.name,
      species: newPetForm.species,
      breed: newPetForm.breed,
      emoji: newPetForm.emoji,
      weight: newPetForm.weight,
      age: newPetForm.age,
      kcal: newPetForm.kcal,
      icon: newPetForm.species === "Cat" ? Cat : Dog,
    };

    const starterData = {
      foodLevel: 85,
      waterLevel: 95,
      fedToday: 0,
      waterToday: 0,
      bowlFood: 0,
      bowlStatus: "empty",
      caloriesConsumed: 0,
      schedules: [
        { id: newId + 1, label: "Morning Breakfast", time: "08:00", ampm: "AM", portion: Math.round(newPetObj.weight * 3.5), active: true },
        { id: newId + 2, label: "Evening Dinner",    time: "06:30", ampm: "PM", portion: Math.round(newPetObj.weight * 3.5), active: true },
      ],
      vaccines: [
        { id: newId + 3, name: newPetObj.species === "Cat" ? "FVRCP Booster" : "Rabies Booster", due: "Due in 30 Days", done: false, lastDone: "Starter" },
        { id: newId + 4, name: "Core Deworming", due: "Completed", done: true, lastDone: "Nov 2026" },
      ],
      records: [
        {
          id: newId + 5,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          type: "Vet Visit",
          note: `Profile initialized on PetPal for ${newPetObj.name} (${newPetObj.breed}). Initial weight ${newPetObj.weight} kg.`,
        },
      ],
      activity: [
        { id: newId + 6, time: fmtFull(new Date()), label: "Profile created for " + newPetObj.name, amount: "Ready", type: "auto" },
      ],
    };

    setPets((prev) => [...prev, newPetObj]);
    setPetData((prev) => ({ ...prev, [newId]: starterData }));
    setActivePetId(newId);
    setShowAddPetModal(false);
    setToast({ msg: `🎉 Welcome ${newPetObj.name}! Profile added to PetPal.`, type: "success" });
  };

  return (
    <div className="min-h-screen w-full" style={{ background: "#FAF8F5" }}>
      {/* Viewport Toasts & Modals */}
      {toast && (
        <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
      {emergency && (
        <EmergencyModal pet={activePet} onDismiss={() => setEmergency(false)} />
      )}
      {showAddPetModal && (
        <AddPetModal
          onSave={handleSaveNewPet}
          onDismiss={() => setShowAddPetModal(false)}
        />
      )}
      {showSignInModal && (
        <SignInModal
          promptReason={signInReason}
          onSignIn={handleSignInSuccess}
          onDismiss={() => {
            setShowSignInModal(false);
            setPendingUpgrade(false);
            setSignInReason("");
          }}
        />
      )}
      {showPremiumModal && (
        <PremiumModal
          billingCycle={billingCycle}
          setBillingCycle={setBillingCycle}
          isPremium={isPremium}
          onSubscribe={handleStartSubscribe}
          onDismiss={() => setShowPremiumModal(false)}
        />
      )}
      {showCheckoutModal && (
        <CheckoutModal
          billingCycle={billingCycle}
          user={user}
          onConfirm={handleConfirmUpgrade}
          onDismiss={() => setShowCheckoutModal(false)}
        />
      )}

      {/* ── Top Navigation Bar (Full-Width Header) ── */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-stone-100 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo & Desktop Navigation */}
          <div className="flex items-center gap-4 xl:gap-6 min-w-0">
            <button
              onClick={() => setActiveTab("home")}
              className="flex items-center gap-2.5 shrink-0 focus:outline-none"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-[#E07A5F] rounded-xl flex items-center justify-center shadow-md shadow-amber-200">
                <PawPrint size={18} className="text-white" />
              </div>
              <span className="text-lg font-black text-stone-800 tracking-tight">PetPal</span>
            </button>

            {/* Desktop Navigation Tabs (6 clean tabs) */}
            <nav className="hidden lg:flex items-center gap-1">
              {tabs.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                const isPremTab = id === "premium";
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? isPremTab
                          ? "bg-gradient-to-r from-amber-500 to-[#E07A5F] text-white shadow-sm"
                          : "bg-amber-100 text-amber-700"
                        : isPremTab
                        ? "text-amber-700 bg-amber-50/70 hover:bg-amber-100/80"
                        : "text-stone-500 hover:bg-stone-100 hover:text-stone-700"
                    }`}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Upgrade Pill, Pet Switcher, Sign In / Account, Emergency Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Upgrade Badge (shown when on Free Plan) */}
            {!isPremium ? (
              <button
                onClick={() => setShowPremiumModal(true)}
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-[#E07A5F] hover:opacity-95 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm transition-all"
              >
                <Crown size={12} />
                Upgrade
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-full">
                <span>👑 PetPal Premium</span>
              </div>
            )}

            {/* Pet Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setPetOpen((v) => !v);
                  setUserMenuOpen(false);
                }}
                className="flex items-center gap-1.5 sm:gap-2 bg-stone-100 hover:bg-stone-200 transition-colors px-2.5 sm:px-3 py-2 rounded-xl"
              >
                <span className="text-base sm:text-lg">{activePet.emoji}</span>
                <span className="text-xs sm:text-sm font-semibold text-stone-700 max-w-[75px] sm:max-w-[100px] truncate">
                  {activePet.name}
                </span>
                <ChevronDown size={14} className={`text-stone-500 transition-transform ${petOpen ? "rotate-180" : ""}`} />
              </button>

              {petOpen && (
                <div className="absolute top-full mt-2 right-0 bg-white border border-stone-100 rounded-2xl shadow-xl overflow-hidden z-30 w-64 animate-slide-down">
                  <div className="p-2 border-b border-stone-100">
                    <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider px-2 py-1">
                      Your Pets ({pets.length})
                    </p>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {pets.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActivePetId(p.id);
                          setPetOpen(false);
                        }}
                        className={`w-full text-left flex items-center gap-3 px-4 py-3 text-sm hover:bg-stone-50 transition-colors ${
                          activePet.id === p.id ? "bg-amber-50/70" : ""
                        }`}
                      >
                        <span className="text-xl">{p.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-stone-800 truncate">{p.name}</p>
                          <p className="text-xs text-stone-400 truncate">{p.breed}</p>
                        </div>
                        {activePet.id === p.id && <CheckCircle2 size={15} className="text-amber-500 shrink-0" />}
                      </button>
                    ))}
                  </div>

                  {/* + Add New Pet Button */}
                  <div className="p-2 border-t border-stone-100 bg-stone-50/50">
                    <button
                      onClick={() => {
                        setPetOpen(false);
                        if (!isPremium) {
                          setToast({
                            msg: "👑 Unlimited Additional Pet Profiles is a PetPal Premium feature!",
                            type: "info",
                          });
                          setShowPremiumModal(true);
                        } else {
                          setShowAddPetModal(true);
                        }
                      }}
                      className="w-full flex items-center justify-between gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs py-2.5 px-3 rounded-xl transition-colors border border-amber-200"
                    >
                      <span className="flex items-center gap-1.5">
                        <Plus size={14} />
                        Add New Pet
                      </span>
                      {!isPremium && (
                        <span className="bg-gradient-to-r from-amber-500 to-[#E07A5F] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                          👑 Premium
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Account Sign-In / User Avatar Button */}
            {!user ? (
              <button
                onClick={() => {
                  setSignInReason("");
                  setShowSignInModal(true);
                }}
                className="flex items-center gap-1.5 bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold px-3 sm:px-3.5 py-2 rounded-xl transition-colors shadow-sm"
              >
                <LogIn size={14} />
                <span>Sign In</span>
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => {
                    setUserMenuOpen((v) => !v);
                    setPetOpen(false);
                  }}
                  className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 rounded-xl transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-500 to-[#E07A5F] text-white text-[11px] font-bold flex items-center justify-center">
                    {user.initials}
                  </div>
                  <span className="hidden sm:inline text-xs font-bold text-stone-800">{user.name}</span>
                  <ChevronDown size={13} className="text-stone-500" />
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white border border-stone-100 rounded-2xl shadow-xl overflow-hidden z-30 w-56 animate-slide-down">
                    <div className="p-3.5 border-b border-stone-100">
                      <p className="text-sm font-bold text-stone-800">{user.name}</p>
                      <p className="text-xs text-stone-400 truncate">{user.email}</p>
                      <div className="mt-2">
                        {isPremium ? (
                          <Badge variant="amber">👑 PetPal Premium</Badge>
                        ) : (
                          <Badge variant="gray">Free Plan</Badge>
                        )}
                      </div>
                    </div>
                    <div className="p-2 space-y-1">
                      {!isPremium && (
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            setShowPremiumModal(true);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                        >
                          <Crown size={14} /> Upgrade to Premium
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setUser(null);
                          setIsPremium(false);
                          setUserMenuOpen(false);
                          setToast({ msg: "Signed out of PetPal", type: "info" });
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50 flex items-center gap-2"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Emergency Trigger */}
            <button
              onClick={() => setEmergency(true)}
              title="Trigger Demo Emergency Alert"
              className="w-9 h-9 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl flex items-center justify-center transition-colors group"
            >
              <BellRing size={16} className="text-red-500 group-hover:animate-wiggle" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title & Subtitle */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-stone-800">
              {tabs.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="text-sm text-stone-400 mt-0.5">
              {activeTab === "home"    && `Daily overview, wellness metrics, and care highlights for ${activePet.name}`}
              {activeTab === "devices" && `Pair compatible 3rd-party Wi-Fi feeders & control ${activePet.name}'s bowl in real time`}
              {activeTab === "sched"   && `Automated meal schedules synced for ${activePet.name}`}
              {activeTab === "health"  && `Health records, immunization schedule, and clinical history for ${activePet.name}`}
              {activeTab === "ai"      && `AI-powered vet assistant — ask anything about ${activePet.name}'s wellness`}
              {activeTab === "premium" && `Unlock AI diagnostics, unlimited pets, and multi-device smart feeder sync`}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto bg-stone-100 px-3 py-1.5 rounded-xl text-xs text-stone-600 font-medium">
            <span>Active Pet:</span>
            <span className="font-bold text-stone-800">{activePet.name} ({activePet.breed})</span>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "home" && (
          <HomeTab
            pet={activePet}
            data={activeData}
            user={user}
            isPremium={isPremium}
            connectedDevice={connectedDevice}
            onGoToTab={setActiveTab}
            onOpenSignIn={() => {
              setSignInReason("");
              setShowSignInModal(true);
            }}
            onOpenPremium={() => setShowPremiumModal(true)}
          />
        )}
        {activeTab === "devices" && (
          <SmartDevicesTab
            pet={activePet}
            data={activeData}
            connectedDevice={connectedDevice}
            onConnectDevice={handleConnectDevice}
            onDisconnectDevice={handleDisconnectDevice}
            isPremium={isPremium}
            onOpenPremium={() => setShowPremiumModal(true)}
            onFeed={handleFeed}
            onDispenseWater={handleDispenseWater}
            onRefillFood={handleRefillFood}
            onRefillWater={handleRefillWater}
            onPetAteAll={handlePetAteAll}
            onPetAteHalf={handlePetAteHalf}
            onFeedError={(msg) => setToast({ msg, type: "error" })}
            onWaterError={(msg) => setToast({ msg, type: "error" })}
            onNotifyInfo={(msg) => setToast({ msg, type: "info" })}
          />
        )}
        {activeTab === "sched" && (
          <ScheduleTab
            pet={activePet}
            schedules={activeData.schedules}
            connectedDevice={connectedDevice}
            onToggle={handleToggleSchedule}
            onDelete={handleDeleteSchedule}
            onAdd={handleAddSchedule}
          />
        )}
        {activeTab === "health" && (
          <HealthTab
            pet={activePet}
            vaccines={activeData.vaccines}
            records={activeData.records}
            caloriesConsumed={activeData.caloriesConsumed}
            isPremium={isPremium}
            onOpenPremium={() => setShowPremiumModal(true)}
            onMarkVaccineDone={handleMarkVaccineDone}
            onRescheduleVaccine={handleRescheduleVaccine}
            onAddRecord={handleAddRecord}
            onUpdateWeight={handleUpdateWeight}
          />
        )}
        {activeTab === "ai" && (
          <AiVetTab
            key={activePet.id}
            pet={activePet}
            vaccines={activeData.vaccines}
            caloriesConsumed={activeData.caloriesConsumed}
            isPremium={isPremium}
            onOpenPremium={() => setShowPremiumModal(true)}
          />
        )}
        {activeTab === "premium" && (
          <PremiumPlansSection
            billingCycle={billingCycle}
            setBillingCycle={setBillingCycle}
            isPremium={isPremium}
            onSubscribe={handleStartSubscribe}
          />
        )}

        {/* ── Footer ── */}
        <footer className="mt-16 pt-6 pb-24 lg:pb-8 border-t border-[#E6DFD5] flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-stone-500 text-center md:text-left">
          <p>
            © 2026 PetPal. All rights reserved. • Smart Pet Care &amp; AI Health Platform
          </p>
          <p>
            Designed &amp; Developed by{" "}
            <a
              href="https://felixkai.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E07A5F] font-semibold hover:underline transition-colors"
            >
              Felix Kai
            </a>
          </p>
        </footer>
      </main>

      {/* ── Mobile Bottom Nav (xs–lg) ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 flex shadow-lg z-40">
        {tabs.map(({ id, shortLabel, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-all ${
              activeTab === id ? "text-amber-600" : "text-stone-400"
            }`}
          >
            <div className={`flex items-center justify-center w-8 h-8 rounded-xl transition-all ${
              activeTab === id ? "bg-amber-100" : ""
            }`}>
              <Icon size={16} strokeWidth={activeTab === id ? 2.5 : 1.8} />
            </div>
            <span className={`text-[9px] font-semibold leading-tight ${activeTab === id ? "text-amber-600" : "text-stone-400"}`}>
              {shortLabel}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

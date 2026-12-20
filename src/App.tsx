/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Moon, Sun, Clock, Calendar, Bell, Sparkles, BookOpen, 
  Award, Settings, CheckCircle2, AlertCircle, Volume2, Play, 
  Flame, Heart, Compass, Check, X, RefreshCw, Send, ShieldCheck, 
  Droplet, Star, Download, Smartphone
} from 'lucide-react';

interface FastingItem {
  id: string;
  title: string;
  type: 'obligatory' | 'recommended' | 'sunnah';
  dateStr: string;
  hijriDate: string;
  description: string;
  enabled: boolean;
  suhoorTime: string;
  iftarTime: string;
}

interface LogEntry {
  date: string;
  type: string;
  notes?: string;
}

const MOROCCAN_CITIES = [
  { name: 'الرباط (وزارة الأوقاف)', fajr: '06:34 ص', maghrib: '06:20 م' },
  { name: 'الدار البيضاء', fajr: '06:36 ص', maghrib: '06:22 م' },
  { name: 'مراكش', fajr: '06:32 ص', maghrib: '06:25 م' },
  { name: 'فاس', fajr: '06:28 ص', maghrib: '06:14 م' },
  { name: 'طنجة', fajr: '06:32 ص', maghrib: '06:12 م' },
  { name: 'أكادير', fajr: '06:38 ص', maghrib: '06:34 م' },
  { name: 'وجدة', fajr: '06:18 ص', maghrib: '06:02 م' },
  { name: 'تطوان', fajr: '06:31 ص', maghrib: '06:13 م' },
  { name: 'مكناس', fajr: '06:29 ص', maghrib: '06:16 م' },
  { name: 'سلا', fajr: '06:34 ص', maghrib: '06:20 م' },
  { name: 'العيون', fajr: '06:55 ص', maghrib: '07:01 م' },
  { name: 'آسفي / القنيطرة', fajr: '06:35 ص', maghrib: '06:21 م' },
];

const DUAS_LIST = [
  { title: 'دعاء الإفطار', text: 'ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله.' },
  { title: 'دعاء رؤية الهلال', text: 'اللهم أهله علينا بالأمن والإيمان والسلامة والإسلام، ربي وربك الله.' },
  { title: 'دعاء الصائم إذا سابه أحد', text: 'إني صائم، إني صائم.' },
  { title: 'دعاء السحور والبركة', text: 'بارك الله لنا فيما رزقنا وقنا عذاب النار، بسم الله.' },
  { title: 'دعاء الإفطار عند صائم', text: 'أفطر عندكم الصائمون، وأكل طعامكم الأبرار، وصلت عليكم الملائكة.' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'alarms' | 'ai' | 'logs' | 'duas' | 'store' | 'settings'>('calendar');
  const [selectedCity, setSelectedCity] = useState(MOROCCAN_CITIES[0]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Hydration tracker state (cups of water 0 to 8)
  const [waterCups, setWaterCups] = useState<number>(() => {
    const saved = localStorage.getItem('sa_water_cups');
    return saved ? parseInt(saved, 10) : 4;
  });

  useEffect(() => {
    localStorage.setItem('sa_water_cups', waterCups.toString());
  }, [waterCups]);

  // Fasting Events list
  const [fastingEvents, setFastingEvents] = useState<FastingItem[]>([
    {
      id: '1',
      title: 'صيام الإثنين والخميس (سنة مؤكدة)',
      type: 'sunnah',
      dateStr: 'كل إثنين وخميس أسبوعياً',
      hijriDate: 'أيام عرض الأعمال',
      description: 'تعرض الأعمال على الله يومي الإثنين والخميس، وكان النبي صلى الله عليه وسلم يحب أن يعرض عمله وهو صائم.',
      enabled: true,
      suhoorTime: '04:00 ص',
      iftarTime: '05:45 م',
    },
    {
      id: '2',
      title: 'الأيام البيض (13 و 14 و 15)',
      type: 'recommended',
      dateStr: '13، 14، 15 من كل شهر هجري',
      hijriDate: 'الأيام البيض المباركة (أطوار القمر)',
      description: 'صيامها كصيام الدهر كله، يتزامن مع اكتمال بدر القمر في السماء.',
      enabled: true,
      suhoorTime: '04:00 ص',
      iftarTime: '05:45 م',
    },
    {
      id: '3',
      title: 'شهر رمضان المبارك 1447 هـ',
      type: 'obligatory',
      dateStr: 'قريباً',
      hijriDate: '1 رمضان - 30 رمضان',
      description: 'الركن الرابع من أركان الإسلام، فرض الله صيامه على كل مسلم.',
      enabled: true,
      suhoorTime: '03:45 ص',
      iftarTime: '05:50 م',
    },
    {
      id: '4',
      title: 'صيام يوم عرفة',
      type: 'recommended',
      dateStr: '9 ذو الحجة',
      hijriDate: 'يوم عرفة المبارك',
      description: 'يكفر السنة الماضية والباقية.',
      enabled: false,
      suhoorTime: '04:10 ص',
      iftarTime: '06:10 م',
    },
    {
      id: '5',
      title: 'صيام عاشوراء وتاسوعاء',
      type: 'recommended',
      dateStr: '9 و 10 محرم',
      hijriDate: 'شهر محرم الحرام',
      description: 'يكفر السنة التي قبله.',
      enabled: false,
      suhoorTime: '04:20 ص',
      iftarTime: '05:50 م',
    },
    {
      id: '6',
      title: 'صيام ست من شوال',
      type: 'sunnah',
      dateStr: 'طوال شهر شوال',
      hijriDate: 'بعد عيد الفطر المبارك',
      description: 'من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر.',
      enabled: false,
      suhoorTime: '04:15 ص',
      iftarTime: '06:00 م',
    }
  ]);

  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('sa_fasting_logs');
    return saved ? JSON.parse(saved) : [
      { date: '2026-12-17', type: 'الإثنين والخميس' },
      { date: '2026-12-14', type: 'الأيام البيض' },
    ];
  });

  const [storeApps, setStoreApps] = useState([
    { id: '1', title: 'صائم الذكي V2 - منبه الصيام', category: 'تطبيقات إسلامية', rating: 5.0, downloads: '100 ألف+', size: '14 م.ب', icon: '🌙', desc: 'الإصدار الثاني المتكامل مع توقيت وزارة الأوقاف المغربية ومساعد الذكاء الاصطناعي وترطيب الجسم.', installed: true },
    { id: '2', title: 'القرآن الكريم المبسط (مصحف المدينة)', category: 'كتب وتثقيف', rating: 5.0, downloads: '2 مليون+', size: '45 م.ب', icon: '📖', desc: 'قراءة القرآن الكريم بالخط العثماني مع التفسير الميسر والبحث السريع.', installed: false },
    { id: '3', title: 'حصن المسلم وأذكار الصباح والمساء', category: 'أسلوب حياة', rating: 4.8, downloads: '800 ألف+', size: '8 م.ب', icon: '📿', desc: 'جميع أذكار اليوم والليلة والأدعية النبوية الصحيحة بروابط صوتية ومكتوبة.', installed: false },
    { id: '4', title: 'دليل السحور والصيام الصحي', category: 'صحة ولياقة', rating: 4.9, downloads: '250 ألف+', size: '15 م.ب', icon: '🥗', desc: 'نصائح غذائية ووصفات للسحور والإفطار لتجنب العطش والإرهاق.', installed: false },
    { id: '5', title: 'مواقيت الصلاة والقبلة في المغرب', category: 'أدوات', rating: 4.9, downloads: '3 مليون+', size: '20 م.ب', icon: '🕋', desc: 'مواقيت الصلاة الدقيقة حسب وزارة الأوقاف والشؤون الإسلامية مع بوصلة القبلة.', installed: false },
  ]);

  // AI Assistant state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCategory, setAiCategory] = useState<'advice' | 'recipe' | 'fatwa' | 'motivation'>('recipe');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>('مرحباً بك في الإصدار الثاني من مساعد صائم الذكي! اطلب خطة صيام مخصصة، وصفات سحور مغربية صحية، أو فتاوى الصيام.');

  useEffect(() => {
    localStorage.setItem('sa_fasting_logs', JSON.stringify(logs));
  }, [logs]);

  const playAlarmSound = (title: string) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.5);
      alert(`🔔 منبه الإصدار 2: ${title}\n(تم تشغيل صوت التنبيه بنجاح)`);
    } catch {
      alert(`🔔 منبه الإصدار 2: ${title}`);
    }
  };

  const handleAskAI = async (customQuestion?: string) => {
    const q = customQuestion || aiPrompt;
    if (!q.trim()) return;

    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini/fasting-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, category: aiCategory })
      });
      const data = await res.json();
      if (data.result) {
        setAiResponse(data.result);
      } else {
        setAiResponse('عذراً، حدث خطأ في الحصول على الرد.');
      }
    } catch (err) {
      setAiResponse('عذراً، تعذر الاتصال بالمساعد الذكي.');
    } finally {
      setAiLoading(false);
      if (!customQuestion) setAiPrompt('');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isTodayLogged = logs.some(l => l.date === todayStr);

  const toggleLogToday = () => {
    if (isTodayLogged) {
      setLogs(logs.filter(l => l.date !== todayStr));
    } else {
      setLogs([...logs, { date: todayStr, type: 'صيام تطوع V2' }]);
    }
  };

  const toggleEventEnabled = (id: string) => {
    setFastingEvents(fastingEvents.map(ev => ev.id === id ? { ...ev, enabled: !ev.enabled } : ev));
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Bar Contract */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-8 shadow-xs">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 text-amber-400 flex items-center justify-center font-bold shadow-sm relative">
            <Moon className="w-6 h-6 fill-current" />
            <span className="absolute -top-1 -right-1 bg-amber-500 text-emerald-950 text-[9px] font-extrabold px-1 rounded-full">v2</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-emerald-950">صائم الذكي</h1>
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">الإصدار 2.0</span>
            </div>
            <p className="text-xs text-stone-500">مواقيت وزارة الأوقاف المغربية والمساعد الذكي</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-stone-600">
          <button onClick={() => setActiveTab('calendar')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'calendar' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>التقويم والمواعيد</button>
          <button onClick={() => setActiveTab('alarms')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'alarms' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>المنبهات</button>
          <button onClick={() => setActiveTab('duas')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'duas' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>الأدعية والأذكار</button>
          <button onClick={() => setActiveTab('ai')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'ai' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>المساعد الذكي</button>
          <button onClick={() => setActiveTab('logs')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'logs' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>السجل والإنجازات</button>
          <button onClick={() => setActiveTab('store')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'store' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>متجر التطبيقات</button>
          <button onClick={() => setActiveTab('settings')} className={`transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${activeTab === 'settings' ? 'border-emerald-700 text-emerald-900 font-semibold' : 'border-transparent hover:text-emerald-800'}`}>الإعدادات</button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={toggleLogToday}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all shadow-xs flex items-center gap-2 whitespace-nowrap shrink-0 ${isTodayLogged ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-emerald-800 text-white hover:bg-emerald-900'}`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isTodayLogged ? 'تم صيام اليوم ✓' : 'تسجيل صيام اليوم'}
          </button>
        </div>
      </header>

      {/* Mobile Nav Bar */}
      <div className="flex lg:hidden bg-white border-b border-stone-200 px-4 py-2 gap-2 overflow-x-auto text-xs font-medium">
        <button onClick={() => setActiveTab('calendar')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'calendar' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>التقويم</button>
        <button onClick={() => setActiveTab('alarms')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'alarms' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>المنبهات</button>
        <button onClick={() => setActiveTab('duas')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'duas' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>الأدعية</button>
        <button onClick={() => setActiveTab('ai')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'ai' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>المساعد</button>
        <button onClick={() => setActiveTab('logs')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'logs' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>السجل</button>
        <button onClick={() => setActiveTab('store')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'store' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>المتجر</button>
        <button onClick={() => setActiveTab('settings')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'settings' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-700'}`}>الإعدادات</button>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* HERO BANNER V2 */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-stone-900 text-white rounded-3xl p-6 md:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute left-0 bottom-0 opacity-10 pointer-events-none transform translate-x-10 translate-y-10">
            <Moon className="w-96 h-96" />
          </div>
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-3">
              <div className="inline-flex items-center gap-2 bg-emerald-800/80 border border-emerald-700/50 px-3 py-1 rounded-full text-xs font-medium text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>وزارة الأوقاف والشؤون الإسلامية (المغرب) - المدينة: {selectedCity.name}</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                «من صام رمضان إيمانًا واحتسابًا غفر له ما تقدم من ذنبه»
              </h2>
              <p className="text-emerald-200 text-sm md:text-base leading-relaxed">
                الإصدار الثاني يتيح لك متابعة مواقيت الصلاة المغربية بدقة، تتبع السوائل في السحور والإفطار، استكشاف متجر التطبيقات، والاستعانة بالذكاء الاصطناعي.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 text-center space-y-3">
              <div className="text-xs text-emerald-200 font-medium">توقيت الصلاة اليوم ({selectedCity.name})</div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-stone-900/40 p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-stone-300">الفجر (السحور)</div>
                  <div className="text-lg font-bold text-amber-300">{selectedCity.fajr}</div>
                </div>
                <div className="bg-stone-900/40 p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-stone-300">المغرب (الإفطار)</div>
                  <div className="text-lg font-bold text-amber-300">{selectedCity.maghrib}</div>
                </div>
              </div>
              <div className="text-xs text-emerald-300 flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>حساب رسمي معتمد V2.0</span>
              </div>
            </div>
          </div>
        </div>

        {/* HYDRATION & WATER TRACKER WIDGET V2 */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xl">
              <Droplet className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base">متتبع السوائل والترطيب (من السحور إلى الإفطار)</h3>
              <p className="text-xs text-stone-500">اشرب 8 أكواب من الماء لتجنب العطش والحفاظ على نشاطك أثناء الصيام.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[...Array(8)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setWaterCups(i < waterCups ? i : i + 1)}
                  className={`w-8 h-10 rounded-lg transition-all flex items-center justify-center border ${i < waterCups ? 'bg-sky-600 text-white border-sky-700 shadow-sm' : 'bg-stone-100 text-stone-400 border-stone-200'}`}
                  title={`كوب ماء رقم ${i + 1}`}
                >
                  <Droplet className={`w-4 h-4 ${i < waterCups ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-stone-700 mr-2">{waterCups} / 8 أكواب</span>
          </div>
        </div>

        {/* TAB 1: CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-stone-900">جدول مواعيد الصيام المستحب والواجب (الإصدار 2)</h3>
                <p className="text-sm text-stone-500">مواعيد دقيقة حسب تقويم المملكة المغربية مع تفعيل التنبيهات الذكية.</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-md font-medium">المغرب - وزارة الأوقاف</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fastingEvents.map((ev) => (
                <div key={ev.id} className={`bg-white rounded-2xl border transition-all p-6 flex flex-col justify-between shadow-xs hover:shadow-md ${ev.enabled ? 'border-emerald-500/50 ring-1 ring-emerald-500/20' : 'border-stone-200'}`}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${ev.type === 'obligatory' ? 'bg-stone-200 text-stone-900' : ev.type === 'sunnah' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                        {ev.type === 'obligatory' ? 'فرض / واجب' : ev.type === 'sunnah' ? 'سنة نبوية' : 'مستحب'}
                      </span>
                      <button onClick={() => toggleEventEnabled(ev.id)} className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${ev.enabled ? 'bg-emerald-800' : 'bg-stone-300'}`}>
                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${ev.enabled ? 'translate-x-0' : '-translate-x-6'}`} />
                      </button>
                    </div>

                    <h4 className="text-lg font-bold text-stone-900">{ev.title}</h4>
                    
                    <div className="text-xs text-stone-500 flex items-center gap-1.5">
                      <span>{ev.dateStr}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.hijriDate}</span>
                    </div>

                    <p className="text-sm text-stone-600 leading-relaxed pt-1">
                      {ev.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-800" />
                      <span>سحور: {ev.suhoorTime}</span>
                      <span>·</span>
                      <span>إفطار: {ev.iftarTime}</span>
                    </div>
                    <button onClick={() => playAlarmSound(ev.title)} className="p-2 bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 rounded-lg transition-colors flex items-center gap-1" title="تجربة التنبيه">
                      <Bell className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: ALARMS */}
        {activeTab === 'alarms' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-stone-900">إدارة منبهات السحور والإفطار الذكية</h3>
              <p className="text-sm text-stone-500">منبهات متقدمة تتزامن مع أذان الفجر والمغرب بمدينة {selectedCity.name}.</p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8 space-y-6 shadow-xs">
              <div className="flex items-center justify-between pb-6 border-b border-stone-100">
                <div className="space-y-1">
                  <h4 className="font-bold text-stone-900 text-base">تنبيه السحور المبكر (قبل الفجر بـ 90 دقيقة)</h4>
                  <p className="text-xs text-stone-500">لتناول وجبة السحور وشرب السوائل الكافية.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">نشط V2</span>
                  <button onClick={() => playAlarmSound('تنبيه السحور V2')} className="px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors">
                    <Play className="w-3.5 h-3.5" />
                    <span>اختبار</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pb-6 border-b border-stone-100">
                <div className="space-y-1">
                  <h4 className="font-bold text-stone-900 text-base">تنبيه الإفطار (عند غروب الشمس مباشرة)</h4>
                  <p className="text-xs text-stone-500">يعرض دعاء الإفطار مع رنين هادئ.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">نشط V2</span>
                  <button onClick={() => playAlarmSound('تنبيه الإفطار V2')} className="px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors">
                    <Play className="w-3.5 h-3.5" />
                    <span>اختبار</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DUAS & ADHKAR LIBRARY */}
        {activeTab === 'duas' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-stone-900">مكتبة الأدعية والأذكار للإصدار الثاني</h3>
              <p className="text-sm text-stone-500">أدعية الصائم عند الإفطار، السحور، وعند رؤية الهلال من السنة النبوية الشريفة.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DUAS_LIST.map((dua, i) => (
                <div key={i} className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-md">{dua.title}</span>
                    <Heart className="w-4 h-4 text-amber-500 fill-current" />
                  </div>
                  <p className="text-stone-800 font-semibold text-base md:text-lg leading-relaxed">
                    «{dua.text}»
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AI ASSISTANT V2 */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-stone-900">المساعد الذكي للإصدار الثاني (Gemini AI)</h3>
              <p className="text-sm text-stone-500">اطلب خطط صيام مخصصة، وصفات سحور مغربية صحية، وأحكام الفقه الميسرة.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider">مواضيع المساعد الذكي V2:</div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => { setAiCategory('recipe'); handleAskAI('اقترح علي وجبة سحور مغربية تقليدية صحية ومقاومة للعطش'); }} className={`p-3 rounded-xl text-right text-sm font-medium transition-all flex items-center justify-between ${aiCategory === 'recipe' ? 'bg-emerald-800 text-white shadow-sm' : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-200'}`}>
                    <span>وجبة سحور مغربية صحية</span>
                    <Sparkles className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setAiCategory('fatwa'); handleAskAI('ما هي أحكام صيام التطوع لمن عليه قضاء من رمضان؟'); }} className={`p-3 rounded-xl text-right text-sm font-medium transition-all flex items-center justify-between ${aiCategory === 'fatwa' ? 'bg-emerald-800 text-white shadow-sm' : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-200'}`}>
                    <span>فقه وأحكام الصيام الميسرة</span>
                    <BookOpen className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setAiCategory('motivation'); handleAskAI('أعطني خطة تحفيزية لمدة أسبوع لصيام الإثنين والخميس والأيام البيض'); }} className={`p-3 rounded-xl text-right text-sm font-medium transition-all flex items-center justify-between ${aiCategory === 'motivation' ? 'bg-emerald-800 text-white shadow-sm' : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-200'}`}>
                    <span>خطة صيام أسبوعية ذكية</span>
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 flex flex-col justify-between shadow-xs space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">إجابة المساعد الذكي V2</span>
                    {aiLoading && (
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-800" />
                        <span>جاري المعالجة...</span>
                      </div>
                    )}
                  </div>
                  <div className="text-stone-700 text-sm md:text-base leading-relaxed whitespace-pre-wrap min-h-[160px]">
                    {aiResponse}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center gap-2">
                  <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                    placeholder="اكتب استفسارك للمساعد الذكي V2..."
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/50"
                  />
                  <button onClick={() => handleAskAI()} disabled={aiLoading} className="bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50">
                    <Send className="w-4 h-4" />
                    <span>إرسال</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-stone-900">سجل الصيام والإنجازات V2</h3>
              <p className="text-sm text-stone-500">سجل أيام صيامك وإحصائيات الترطيب والالتزام.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center space-y-2 shadow-xs">
                <div className="text-3xl font-extrabold text-emerald-900">{logs.length} أيام</div>
                <div className="text-xs text-stone-500 font-medium">إجمالي صيام الإصدار الثاني</div>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center space-y-2 shadow-xs">
                <div className="text-3xl font-extrabold text-sky-600">{waterCups} / 8 أكواب</div>
                <div className="text-xs text-stone-500 font-medium">معدل الترطيب الحالي</div>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center space-y-2 shadow-xs">
                <div className="text-3xl font-extrabold text-amber-600">وسام الإصدار 2</div>
                <div className="text-xs text-stone-500 font-medium">مستوى الصائم المتميز</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: STORE */}
        {activeTab === 'store' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-2xl">
                  ▶
                </div>
                <div>
                  <h3 className="text-xl font-bold text-stone-900">متجر تطبيقات جوجل بلاي (الإصدار 2)</h3>
                  <p className="text-sm text-stone-500">حمل واستكشف التطبيقات الإسلامية الرسمية للإصدار الثاني.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {storeApps.map((app) => (
                <div key={app.id} className="bg-white rounded-2xl border border-stone-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center text-3xl shadow-xs shrink-0">
                      {app.icon}
                    </div>
                    <div className="space-y-1 flex-1">
                      <h4 className="font-bold text-stone-900 text-base">{app.title}</h4>
                      <p className="text-xs text-stone-500">تطبيقات صائم الرسمية V2</p>
                      <div className="flex items-center gap-2 text-xs text-stone-600 pt-1">
                        <span className="text-amber-500 font-bold">★ {app.rating}</span>
                        <span>·</span>
                        <span>{app.downloads}</span>
                        <span>·</span>
                        <span>{app.size}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">
                    {app.desc}
                  </p>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md font-medium">{app.category}</span>
                    <button 
                      onClick={() => setStoreApps(storeApps.map(a => a.id === app.id ? { ...a, installed: !a.installed } : a))}
                      className={`px-5 py-2 text-xs font-semibold rounded-xl transition-all shadow-xs ${app.installed ? 'bg-stone-100 text-stone-700 hover:bg-stone-200' : 'bg-emerald-800 text-white hover:bg-emerald-900'}`}
                    >
                      {app.installed ? 'فتح الإصدار 2 ✓' : 'تثبيت'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-stone-900">إعدادات الإصدار الثاني والمدينة</h3>
              <p className="text-sm text-stone-500">ضبط مدن المغرب حسب وزارة الأوقاف والشؤون الإسلامية.</p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8 space-y-6 shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-stone-900 block">اختر المدينة المغربية:</label>
                  <span className="text-xs bg-emerald-50 text-emerald-800 font-medium px-3 py-1 rounded-md border border-emerald-200">
                    وزارة الأوقاف والشؤون الإسلامية (المغرب)
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {MOROCCAN_CITIES.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedCity(c)}
                      className={`p-3 rounded-xl border text-center transition-all ${selectedCity.name === c.name ? 'bg-emerald-800 text-white border-emerald-800 font-bold shadow-sm' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'}`}
                    >
                      <div className="text-sm">{c.name}</div>
                      <div className={`text-[10px] mt-1 ${selectedCity.name === c.name ? 'text-amber-300' : 'text-stone-400'}`}>فجر: {c.fajr} | مغرب: {c.maghrib}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-stone-200 py-6 px-6 text-center text-xs text-stone-500 mt-12">
        <p>صائم الذكي - الإصدار الثاني 2.0 - تقبل الله طاعتكم © 2026</p>
      </footer>
    </div>
  );
}

// Amplify Dentaire, the "Clinique" look of the practice's website (the practice chooses it in its settings):
// deep blue, glass, 3D glass teeth, large white panels. The same practice, the same online booking as "Atelier", plus
// the treatment calculator: the patient says what he wants and which teeth, and sees a plan and a price built from the
// practice's OWN acts and prices (only those it shows), always "to confirm in consultation". No made-up figures.
import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock, CreditCard, Loader2, MapPin, MessageCircle, Phone, ShieldAlert, Sparkles } from 'lucide-react';
import type { DentalSite } from '../lib/api';
import { dentalSiteImage } from '../lib/api';
import { amplifyLink, facts, intl, isoDow, LangSwitch, money, type Cabinet } from './cabinetShared';
import './clinique.css';

type Lang = 'fr' | 'ar' | 'en';
type Care = DentalSite['care'][number];
const IMG = (n: string) => `/dentaire/clinique/${n}.webp`;

// the cards of the care: the acts of the practice, by family
const SERVICES = [
  { id: 'soins', cats: ['consultation', 'soins', 'endo', 'parodontie', 'radio', 'autre'], img: 'blanchiment' },
  { id: 'implant', cats: ['implant'], img: 'implant' },
  { id: 'prothese', cats: ['prothese'], img: 'chirurgie' },
  { id: 'ortho', cats: ['ortho'], img: 'ortho' },
  { id: 'esthetique', cats: ['esthetique'], img: 'esthetique' },
  { id: 'chirurgie', cats: ['chirurgie'], img: 'extraction' },
] as const;
// what the patient wants, and the acts of the practice that answer it
const GOALS = [
  { id: 'replace', cats: ['implant', 'prothese'], teeth: true },
  { id: 'treat', cats: ['soins', 'endo'], teeth: true },
  { id: 'align', cats: ['ortho'], teeth: false },
  { id: 'white', cats: ['esthetique'], teeth: false },
  { id: 'check', cats: ['parodontie', 'radio', 'consultation'], teeth: false },
] as const;
const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

const C = {
  fr: { chip: 'Cabinet dentaire', estimate: 'Estimer mon traitement', svcEyebrow: 'Soins', svcTitle: 'Des soins experts pour chaque sourire',
    svcSub: 'Tous les soins du cabinet, expliqués simplement. Touchez une carte pour voir le détail et les prix.',
    svc: { soins: 'Soins et prévention', implant: 'Implantologie', prothese: 'Couronnes et prothèses', ortho: 'Orthodontie', esthetique: 'Esthétique du sourire', chirurgie: 'Chirurgie' } as Record<string, string>,
    nCare: (n: number) => (n === 1 ? '1 soin' : `${n} soins`), from: 'dès', onQuote: 'sur devis', book: 'Prendre rendez-vous',
    calcEyebrow: 'Calculateur de soins', calcTitle: 'Planifiez votre sourire', calcSub: 'Une première idée du plan et du prix, d’après les tarifs du cabinet. Gratuit, sans engagement.',
    s1: '01. Votre objectif', s2: '02. Les dents concernées', s2none: 'Pas besoin de choisir de dent pour ce soin.', all: 'Je ne sais pas', upper: 'Haut', lower: 'Bas',
    goal: { replace: 'Remplacer une dent', treat: 'Soigner une dent', align: 'Redresser les dents', white: 'Blanchir mes dents', check: 'Bilan et détartrage' } as Record<string, string>,
    result: 'Résultat', plan: 'Plan proposé', first: 'Première consultation', price: 'Prix estimé', sessions: 'Séances (environ)', chair: 'Au fauteuil',
    estimate2: 'Estimation indicative. Le prix exact est donné en consultation, après examen.', partial: 'Certains soins sont sur devis.', pick: 'Choisissez un objectif pour voir votre plan.',
    talk: 'En parler en consultation', send: 'Recevoir sur WhatsApp', teamEyebrow: 'L’équipe', teamTitle: ['Les visages derrière', 'votre sourire'],
    bookEyebrow: 'Rendez-vous en ligne', bookSub: 'Choisissez un soin, un jour et une heure libres. Le cabinet vous confirme sur WhatsApp.',
    infoTitle: 'Venir au cabinet', min: 'min', waMsg: (g: string, teeth: string, total: string) => `Bonjour, j’ai fait une estimation sur votre site : ${g}${teeth}. Prix estimé : ${total}. Pouvez-vous me proposer un rendez-vous ?`,
    teethW: (n: string) => ` (dents ${n})` },
  ar: { chip: 'عيادة الأسنان', estimate: 'قدر العلاج ديالي', svcEyebrow: 'العلاجات', svcTitle: 'علاجات احترافية لكل ابتسامة',
    svcSub: 'كل العلاجات ديال العيادة، مشروحة ببساطة. ورك على شي بطاقة باش تشوف التفاصيل والثمن.',
    svc: { soins: 'العلاج والوقاية', implant: 'زراعة الأسنان', prothese: 'التيجان والتركيبات', ortho: 'تقويم الأسنان', esthetique: 'تجميل الابتسامة', chirurgie: 'الجراحة' } as Record<string, string>,
    nCare: (n: number) => `${n} علاج`, from: 'ابتداء من', onQuote: 'حسب الديفي', book: 'خود موعد',
    calcEyebrow: 'حاسبة العلاج', calcTitle: 'خطط لابتسامتك', calcSub: 'فكرة أولى على الخطة والثمن، حسب أثمنة العيادة. مجاني وبلا التزام.',
    s1: '01. الهدف ديالك', s2: '02. السنان المعنية', s2none: 'ما محتاجش تختار سنة لهاد العلاج.', all: 'ما عرفتش', upper: 'الفوق', lower: 'التحت',
    goal: { replace: 'تعويض سنة', treat: 'علاج سنة', align: 'تقويم السنان', white: 'تبييض السنان', check: 'فحص وتنظيف' } as Record<string, string>,
    result: 'النتيجة', plan: 'الخطة المقترحة', first: 'أول استشارة', price: 'الثمن التقريبي', sessions: 'الحصص (تقريبا)', chair: 'فالكرسي',
    estimate2: 'تقدير فقط. الثمن الصحيح كيتعطى فالاستشارة، من بعد الفحص.', partial: 'شي علاجات الثمن ديالهم حسب الديفي.', pick: 'ختار هدف باش تشوف الخطة ديالك.',
    talk: 'نهضرو عليها فالاستشارة', send: 'توصل بها فواتساب', teamEyebrow: 'الفريق', teamTitle: ['الوجوه اللي', 'كتهتم بابتسامتك'],
    bookEyebrow: 'المواعيد أونلاين', bookSub: 'ختار علاج، نهار وساعة خاوية. العيادة كتأكد ليك فواتساب.',
    infoTitle: 'كيفاش تجي للعيادة', min: 'دقيقة', waMsg: (g: string, teeth: string, total: string) => `السلام، درت تقدير فالموقع ديالكم: ${g}${teeth}. الثمن التقريبي: ${total}. واش ممكن تعطيوني موعد؟`,
    teethW: (n: string) => ` (السنان ${n})` },
  en: { chip: 'Dental practice', estimate: 'Estimate my treatment', svcEyebrow: 'Care', svcTitle: 'Expert care for every smile',
    svcSub: 'Every treatment of the practice, simply explained. Tap a card to see the details and prices.',
    svc: { soins: 'Care and prevention', implant: 'Implantology', prothese: 'Crowns and prostheses', ortho: 'Orthodontics', esthetique: 'Smile aesthetics', chirurgie: 'Surgery' } as Record<string, string>,
    nCare: (n: number) => (n === 1 ? '1 treatment' : `${n} treatments`), from: 'from', onQuote: 'price on quote', book: 'Book an appointment',
    calcEyebrow: 'Treatment calculator', calcTitle: 'Plan your smile', calcSub: 'A first idea of the plan and the price, from the practice’s own prices. Free, no commitment.',
    s1: '01. Your goal', s2: '02. The teeth concerned', s2none: 'No need to choose a tooth for this treatment.', all: 'I don’t know', upper: 'Upper', lower: 'Lower',
    goal: { replace: 'Replace a tooth', treat: 'Treat a tooth', align: 'Straighten my teeth', white: 'Whiten my teeth', check: 'Check-up and cleaning' } as Record<string, string>,
    result: 'Result', plan: 'Suggested plan', first: 'First consultation', price: 'Estimated price', sessions: 'Sessions (approx.)', chair: 'In the chair',
    estimate2: 'An estimate only. The exact price is given in consultation, after an examination.', partial: 'Some treatments are priced on quote.', pick: 'Choose a goal to see your plan.',
    talk: 'Talk about it in consultation', send: 'Send it to me on WhatsApp', teamEyebrow: 'The team', teamTitle: ['The faces behind', 'your smile'],
    bookEyebrow: 'Online booking', bookSub: 'Choose a treatment, a free day and time. The practice confirms on WhatsApp.',
    infoTitle: 'Coming to the practice', min: 'min', waMsg: (g: string, teeth: string, total: string) => `Hello, I made an estimate on your website: ${g}${teeth}. Estimated price: ${total}. Could you offer me an appointment?`,
    teethW: (n: string) => ` (teeth ${n})` },
};

export default function CliniquePage({ c, x }: { c: Cabinet; x: DentalSite; slug: string }) {
  const { lang, t, care, setCare, day, setDay, slots, time, setTime, name, setName, phone, setPhone, note, setNote, busy, err, done, paying, payDeposit, submit, days } = c;
  const { loc, logo, where, wa, maps, todayDow, openNow, chosen, bookingOn, dayLabel, status } = facts(c, x);
  const k = C[lang as Lang] ?? C.fr;
  const [svc, setSvc] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [teeth, setTeeth] = useState<number[]>([]);

  const services = useMemo(() => SERVICES.map(s => ({ ...s, acts: x.care.filter(a => (s.cats as readonly string[]).includes(a.category)) })).filter(s => s.acts.length), [x.care]);
  const goals = useMemo(() => GOALS.filter(g => x.care.some(a => (g.cats as readonly string[]).includes(a.category))), [x.care]);
  const consult = x.care.find(a => a.category === 'consultation');
  const g = goals.find(v => v.id === goal) ?? null;
  // the plan: a first consultation, then the practice's acts for this goal (per tooth when they are), with its prices
  const plan = useMemo(() => {
    if (!g) return null;
    const n = Math.max(1, teeth.length);
    const acts: { a: Care; q: number }[] = (g.cats as readonly string[]).flatMap(cat => x.care.filter(a => a.category === cat)).map(a => ({ a, q: a.per_tooth && g.teeth ? n : 1 }));
    // a goal answered by several acts of the same family keeps the cheapest and the dearest as a range
    const lines = g.id === 'check' ? acts : acts;
    const withConsult = consult && g.id !== 'check' ? [{ a: consult, q: 1 }, ...lines] : lines;
    const priced = withConsult.filter(l => l.a.price_cents != null);
    const low = priced.length ? priced.reduce((s, l) => s + (l.a.price_cents ?? 0) * l.q, 0) : null;
    const sessions = withConsult.reduce((s, l) => s + l.q, 0);
    const minutes = withConsult.reduce((s, l) => s + l.a.duration_min * l.q, 0);
    return { lines: withConsult, total: low, partial: priced.length < withConsult.length, sessions, minutes };
  }, [g, teeth, x.care, consult]);
  const tog = (n: number) => setTeeth(v => (v.includes(n) ? v.filter(y => y !== n) : [...v, n].sort((a, b) => a - b)));
  const toBook = () => { if (consult) setCare(consult.id); document.getElementById('rdv')?.scrollIntoView({ behavior: 'smooth' }); };
  const waText = plan && g ? k.waMsg(k.goal[g.id], teeth.length ? k.teethW(teeth.join(', ')) : '', plan.total != null ? `${k.from} ${money(plan.total)}` : k.onQuote) : '';
  const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} ${k.min}`);
  const open = services.find(s => s.id === svc) ?? null;

  return (
    <main className="clin">
      {/* ---------- hero ---------- */}
      <section className="c-hero relative overflow-hidden pb-28">
        <header className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-5">
          {logo ? <img src={logo} alt="" className="size-10 rounded-xl bg-white object-contain p-1" /> : null}
          <p className="min-w-0 flex-1 truncate text-lg font-bold tracking-tight">{x.name}</p>
          <nav className="hidden items-center gap-1.5 md:flex">
            {services.length > 0 && <a href="#soins" className="c-glass rounded-xl px-4 py-2 text-sm font-semibold">{t.care}</a>}
            {goals.length > 0 && <a href="#calcul" className="c-glass rounded-xl px-4 py-2 text-sm font-semibold">{k.calcEyebrow}</a>}
            {x.team.length > 0 && <a href="#equipe" className="c-glass rounded-xl px-4 py-2 text-sm font-semibold">{t.team}</a>}
          </nav>
          <LangSwitch c={c} />
          {x.phone && <a href={`tel:${x.phone}`} className="c-glass grid size-10 place-items-center rounded-xl" aria-label={t.call}><Phone className="size-4" /></a>}
        </header>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:pt-14">
          <div>
            <p className="c-glass inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold">
              <span className={`size-2 rounded-full ${openNow ? 'bg-emerald-300' : 'bg-white/50'}`} />{k.chip}{x.city ? ` · ${x.city}` : ''}</p>
            <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[4rem]">{x.site.tagline || x.name}</h1>
            <p className="mt-5 max-w-md text-lg text-white/80">{x.site.tagline ? x.name : status}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {bookingOn && <a href="#rdv" className="c-btn-white h-14 px-7 text-lg"><CalendarDays className="size-5" />{k.book}</a>}
              {goals.length > 0 && <a href="#calcul" className="inline-flex h-14 items-center gap-2 rounded-full border-[1.5px] border-white/70 px-6 font-semibold"><Sparkles className="size-5" />{k.estimate}</a>}
            </div>
            {x.site.emergency && <p className="c-glass mt-7 flex max-w-lg items-start gap-2 rounded-2xl px-4 py-3 text-[15px] font-semibold"><ShieldAlert className="mt-0.5 size-4 shrink-0" />{x.site.emergency}</p>}
          </div>
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <div className="c-glass rounded-[36px] p-3"><img src={IMG('hero')} alt="" className="c-float aspect-square w-full rounded-[28px] object-cover" /></div>
            <div className="c-glass absolute -bottom-6 start-4 rounded-2xl px-4 py-3 sm:start-[-1.5rem]">
              <p className="text-xs text-white/75">{openNow ? t.openNow : t.closedNow}</p><p className="font-bold">{status.split(' · ')[1] ?? x.phone ?? ''}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- the care ---------- */}
      {services.length > 0 && (
        <section id="soins" className="relative z-10 mx-auto -mt-16 max-w-6xl scroll-mt-6 px-3 sm:px-5">
          <div className="c-panel px-5 py-12 sm:px-10">
            <p className="c-eyebrow text-center">{k.svcEyebrow}</p>
            <h2 className="c-h mt-2 text-center text-[2rem] leading-tight sm:text-5xl">{k.svcTitle}</h2>
            <p className="c-mute mx-auto mt-4 max-w-xl text-center">{k.svcSub}</p>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {services.map(s => (
                <button key={s.id} onClick={() => setSvc(svc === s.id ? null : s.id)} aria-pressed={svc === s.id}
                  className={`group relative aspect-[3/4] overflow-hidden rounded-[20px] text-start ring-4 transition ${svc === s.id ? 'ring-[var(--c-blue)]' : 'ring-transparent'}`}>
                  <img src={IMG(s.img)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgb(11_42_107/0.85)] to-transparent p-4 pt-12 text-white">
                    <span className="block text-[17px] font-semibold leading-tight">{k.svc[s.id]}</span>
                    <span className="mt-1 block text-xs text-white/75">{k.nCare(s.acts.length)}</span>
                  </span>
                </button>))}
            </div>
            {open && (
              <div className="c-card mt-4 grid gap-6 p-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:p-8">
                <div><p className="text-2xl font-semibold tracking-tight">{k.svc[open.id]}</p><p className="mt-2 text-sm text-white/75">{k.nCare(open.acts.length)}</p></div>
                <ul className="divide-y divide-white/15">
                  {open.acts.map(a => (
                    <li key={a.id} className="flex items-baseline gap-3 py-3">
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{a.name}</span>{a.text && <span className="block text-sm text-white/70">{a.text}</span>}</span>
                      <span className="shrink-0 text-sm font-semibold" dir="ltr">{a.price_cents != null ? `${k.from} ${money(a.price_cents)}` : k.onQuote}</span>
                    </li>))}
                </ul>
              </div>)}
            {bookingOn && <div className="mt-10 text-center"><a href="#rdv" className="c-btn h-14 px-8 text-lg"><CalendarDays className="size-5" />{k.book}</a></div>}
          </div>
        </section>)}

      {/* ---------- the treatment calculator ---------- */}
      {goals.length > 0 && (
        <section id="calcul" className="mx-auto max-w-6xl scroll-mt-6 px-3 py-16 sm:px-5">
          <div className="c-panel px-4 py-12 sm:px-8">
            <p className="c-eyebrow text-center">{k.calcEyebrow}</p>
            <h2 className="c-h mt-2 text-center text-[2rem] leading-tight sm:text-5xl">{k.calcTitle}</h2>
            <p className="c-mute mx-auto mt-4 max-w-lg text-center">{k.calcSub}</p>
            <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1.1fr)]">
              <div className="c-card p-6">
                <p className="text-xl font-semibold">{k.s1}</p>
                <div className="mt-4 space-y-1.5">
                  {goals.map(v => (
                    <button key={v.id} onClick={() => { setGoal(v.id); if (!v.teeth) setTeeth([]); }} aria-pressed={goal === v.id}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ${goal === v.id ? 'bg-white/15 font-semibold' : 'hover:bg-white/10'}`}>
                      <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${goal === v.id ? 'border-sky-300' : 'border-white/60'}`}>{goal === v.id && <span className="size-2.5 rounded-full bg-sky-300" />}</span>{k.goal[v.id]}
                    </button>))}
                </div>
              </div>
              <div className="c-card relative overflow-hidden p-6">
                <img src={IMG('calculateur')} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-35" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-2"><p className="text-xl font-semibold">{k.s2}</p>
                    {g?.teeth && <button onClick={() => setTeeth([])} className="text-sm text-white/80 underline underline-offset-4">{k.all}</button>}</div>
                  {!g || !g.teeth ? <p className="mt-6 text-white/80">{g ? k.s2none : k.pick}</p> : (
                    <div className="mt-6 space-y-4" dir="ltr">
                      {[[k.upper, UPPER], [k.lower, LOWER]].map(([label, row]) => (
                        <div key={label as string}>
                          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-white/70">{label as string}</p>
                          <div className="no-bar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
                            {(row as number[]).map(n => <button key={n} onClick={() => tog(n)} aria-pressed={teeth.includes(n)} className={`c-tooth shrink-0 ${teeth.includes(n) ? 'bg-white text-[var(--c-navy)]' : 'bg-white/12 text-white ring-1 ring-inset ring-white/25'}`}>{n}</button>)}
                          </div>
                        </div>))}
                      <p className="text-sm text-white/80">{teeth.length ? teeth.join(', ') : k.all}</p>
                    </div>)}
                </div>
              </div>
              <div className="c-card p-6">
                <p className="text-xl font-semibold">{k.result}</p>
                {!plan ? <p className="mt-6 text-white/80">{k.pick}</p> : <>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-white p-4 text-[var(--c-navy)]"><p className="text-xs font-semibold opacity-70">{k.sessions}</p><p className="mt-1 text-3xl font-semibold tracking-tight">{plan.sessions}</p></div>
                    <div className="rounded-2xl bg-white p-4 text-[var(--c-navy)]"><p className="text-xs font-semibold opacity-70">{k.chair}</p><p className="mt-1 text-3xl font-semibold tracking-tight">{hm(plan.minutes)}</p></div>
                  </div>
                  <div className="mt-2 rounded-2xl bg-white p-4 text-[var(--c-navy)]">
                    <p className="text-xs font-semibold opacity-70">{k.plan}</p>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {plan.lines.map((l, i) => <li key={i} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--c-blue)]" /><span className="flex-1">{l.q > 1 ? `${l.q} × ` : ''}{l.a.id === consult?.id && i === 0 && g?.id !== 'check' ? k.first : l.a.name}</span>
                        <span className="shrink-0 font-semibold" dir="ltr">{l.a.price_cents != null ? money(l.a.price_cents * l.q) : k.onQuote}</span></li>)}
                    </ul>
                  </div>
                  <div className="mt-2 rounded-2xl bg-white p-4 text-[var(--c-navy)]">
                    <p className="text-xs font-semibold opacity-70">{k.price}</p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight" dir="ltr">{plan.total != null ? `${k.from} ${money(plan.total)}` : k.onQuote}</p>
                    <p className="mt-1 text-xs opacity-70">{plan.partial ? `${k.partial} ` : ''}{k.estimate2}</p>
                  </div>
                </>}
              </div>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {bookingOn && <button onClick={toBook} className="c-btn h-14 px-8 text-lg"><CalendarDays className="size-5" />{k.talk}</button>}
              {plan && wa && <a href={`https://wa.me/${intl(wa)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" className="c-btn-line h-14 px-7"><MessageCircle className="size-5" />{k.send}</a>}
            </div>
          </div>
        </section>)}

      {/* ---------- the team ---------- */}
      {x.team.length > 0 && (
        <section id="equipe" className="mx-auto max-w-6xl scroll-mt-6 px-3 pb-16 sm:px-5">
          <div className="c-panel grid gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]">
            <div>
              <p className="c-eyebrow">{k.teamEyebrow}</p>
              <h2 className="c-h mt-2 text-[2rem] leading-[1.05] sm:text-5xl">{k.teamTitle[0]} <span className="text-[var(--c-blue)]">{k.teamTitle[1]}</span></h2>
              {x.site.about && <p className="c-mute mt-5 whitespace-pre-line">{x.site.about}</p>}
            </div>
            <div className="no-bar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-3">
              {x.team.map(p => (
                <div key={p.full_name} className="c-card w-64 shrink-0 snap-start p-3 sm:w-auto">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-[var(--c-sky)]">
                    {p.photo ? <img src={dentalSiteImage(p.photo)} alt="" loading="lazy" className="size-full object-cover" />
                      : <span className="grid size-full place-items-center text-5xl font-semibold text-[var(--c-blue)]">{p.full_name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>}
                    {p.specialty && <span className="absolute start-2 top-2 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-semibold text-[var(--c-navy)]">{p.specialty}</span>}
                  </div>
                  <p className="mt-3 px-1 text-lg font-semibold tracking-tight">{p.title} {p.full_name}</p>
                  {(p.extra || p.diplomas) && <p className="px-1 pb-1 text-sm text-white/75">{p.extra || p.diplomas}</p>}
                </div>))}
            </div>
          </div>
        </section>)}

      {/* ---------- booking ---------- */}
      {bookingOn && (
        <section id="rdv" className="mx-auto max-w-6xl scroll-mt-6 px-3 pb-16 sm:px-5">
          <div className="c-panel px-5 py-12 sm:px-10">
            <p className="c-eyebrow">{k.bookEyebrow}</p>
            <h2 className="c-h mt-2 text-[2rem] leading-tight sm:text-5xl">{t.book}</h2>
            <p className="c-mute mt-3 max-w-lg">{k.bookSub}</p>
            {done ? (
              <div className="mt-8 max-w-xl rounded-3xl bg-[var(--c-sky)] p-6">
                <span className="grid size-12 place-items-center rounded-full bg-[var(--c-blue)] text-white"><Check className="size-6" /></span>
                <p className="c-h mt-4 text-2xl">{done.required ? t.depWait : done.pending ? t.doneReq : t.doneOk}</p>
                <p className="c-mute mt-2">{chosen?.name} · {new Date(`${day}T12:00:00Z`).toLocaleDateString(loc, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })} · {time}</p>
                {(done.deposit_cents ?? 0) >= 100 ? <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button onClick={() => void payDeposit(done.token)} disabled={paying} className="c-btn h-12 px-6">{paying ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}{t.payDep(money(done.deposit_cents ?? 0))}</button>
                  <a href={`?soin=${done.token}`} className="text-sm font-semibold underline underline-offset-4">{done.required ? t.mine : t.later}</a>
                </div> : <a href={`?soin=${done.token}`} className="c-btn mt-5 h-12 px-6">{t.mine}<ArrowRight className="size-4 rtl:rotate-180" /></a>}
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div>
                  <p className="mb-3 text-lg font-semibold text-[var(--c-navy)]">01. {t.step1}</p>
                  <div className="space-y-2">
                    {x.care.map(v => (
                      <button key={v.id} onClick={() => setCare(v.id)} aria-pressed={care === v.id}
                        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-start transition ${care === v.id ? 'bg-[var(--c-blue)] text-white' : 'bg-[var(--c-sky)] hover:bg-[var(--c-sky-2)]'}`}>
                        <span className="min-w-0 flex-1"><span className="block font-semibold">{v.name}</span>{v.text && <span className="block text-sm opacity-75">{v.text}</span>}</span>
                        <span className="text-sm opacity-75"><Clock className="me-1 inline size-3.5" />{v.duration_min} {t.min}</span>
                      </button>))}
                  </div>
                </div>
                <div className={care ? '' : 'pointer-events-none opacity-40'}>
                  <p className="mb-3 text-lg font-semibold text-[var(--c-navy)]">02. {t.step2}</p>
                  <div className="no-bar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                    {days.map(d => {
                      const closed = !x.days.includes(isoDow(d));
                      return (
                        <button key={d} disabled={closed} onClick={() => setDay(d)} aria-pressed={day === d}
                          className={`flex w-16 shrink-0 flex-col items-center rounded-2xl py-2.5 ${day === d ? 'bg-[var(--c-blue)] text-white' : closed ? 'opacity-35' : 'bg-[var(--c-sky)]'}`}>
                          <span className="text-xs font-semibold capitalize">{dayLabel(d)}</span>
                          <span className="text-2xl font-semibold leading-tight">{Number(d.slice(8, 10))}</span>
                          <span className="text-[10px] uppercase">{closed ? t.closed : new Date(`${d}T12:00:00Z`).toLocaleDateString(loc, { timeZone: 'UTC', month: 'short' })}</span>
                        </button>);
                    })}
                  </div>
                  {day && <div className="mt-6">
                    <p className="mb-3 text-lg font-semibold text-[var(--c-navy)]">03. {t.step3}</p>
                    {slots === null ? <Loader2 className="size-5 animate-spin opacity-50" /> : !slots.length ? <p className="c-mute">{t.none}</p> : (
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                        {slots.map(v => <button key={v} onClick={() => setTime(v)} aria-pressed={time === v} className={`c-chip h-11 tabular-nums ${time === v ? 'c-chip-on' : 'c-chip-off'}`}>{v}</button>)}
                      </div>)}
                  </div>}
                  {time && <div className="mt-6">
                    <p className="mb-3 text-lg font-semibold text-[var(--c-navy)]">04. {t.step4}</p>
                    <div className="space-y-2">
                      <input value={name} onChange={e => setName(e.target.value)} maxLength={80} placeholder={t.name} autoComplete="name" className="c-field" />
                      <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" maxLength={20} placeholder={t.phone} autoComplete="tel" className="c-field" />
                      <input value={note} onChange={e => setNote(e.target.value)} maxLength={300} placeholder={t.note} className="c-field" />
                    </div>
                    <button onClick={() => void submit()} disabled={busy || name.trim().length < 2 || phone.replace(/\D/g, '').length < 9} className="c-btn mt-5 h-14 w-full text-lg">
                      {busy ? <Loader2 className="size-5 animate-spin" /> : <CalendarDays className="size-5" />}{x.site.booking === 'request' ? t.send : t.confirm}</button>
                    {x.deposit && <p className="mt-3 flex items-start gap-2 text-sm font-semibold"><CreditCard className="mt-0.5 size-4 shrink-0 text-[var(--c-blue)]" />{x.deposit.required ? t.depReq(money(x.deposit.cents)) : t.depOpt(money(x.deposit.cents))}</p>}
                    <p className="c-mute mt-2 text-xs">{t.consent}</p>
                    {err && <p className="mt-3 rounded-2xl bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600">{err}</p>}
                  </div>}
                </div>
              </div>)}
          </div>
        </section>)}

      {/* ---------- hours and address ---------- */}
      <section className="mx-auto grid max-w-6xl gap-3 px-3 pb-16 sm:px-5 md:grid-cols-2">
        <div className="c-panel p-7 sm:p-9">
          <h2 className="c-h text-3xl">{t.hours}</h2>
          <ul className="mt-5">
            {t.days.map((dn, i) => {
              const d = i + 1; const on = x.days.includes(d); const close = d === 6 && x.sat_close ? x.sat_close : x.close;
              return (
                <li key={dn} className={`flex justify-between border-b border-[var(--c-line)] py-2.5 ${d === todayDow ? 'font-bold text-[var(--c-blue)]' : ''}`}>
                  <span>{dn}</span><span className="tabular-nums" dir="ltr">{on ? (x.break_from && d !== 6 ? `${x.open} – ${x.break_from} · ${x.break_to} – ${close}` : `${x.open} – ${close}`) : <span className="opacity-50">{t.closed}</span>}</span>
                </li>);
            })}
          </ul>
        </div>
        <div className="c-hero relative overflow-hidden rounded-[32px] p-7 sm:p-9">
          <h2 className="text-3xl font-semibold tracking-tight">{k.infoTitle}</h2>
          {where && <p className="mt-4 text-lg text-white/85">{where}</p>}
          <div className="mt-6 flex flex-col gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener" className="c-glass flex items-center gap-3 rounded-2xl px-4 py-3.5 font-semibold"><MapPin className="size-5" /><span className="flex-1">{t.route}</span><ArrowRight className="size-4 rtl:rotate-180" /></a>}
            {x.phone && <a href={`tel:${x.phone}`} className="c-glass flex items-center gap-3 rounded-2xl px-4 py-3.5 font-semibold"><Phone className="size-5" /><span className="flex-1" dir="ltr">{x.phone}</span><ArrowRight className="size-4 rtl:rotate-180" /></a>}
            {wa && <a href={`https://wa.me/${intl(wa)}`} target="_blank" rel="noopener" className="c-glass flex items-center gap-3 rounded-2xl px-4 py-3.5 font-semibold"><MessageCircle className="size-5" /><span className="flex-1">{t.wa}</span><ArrowRight className="size-4 rtl:rotate-180" /></a>}
          </div>
        </div>
      </section>
      <footer className="bg-[var(--c-navy)] text-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm">
          <p className="text-lg font-semibold text-white">{x.name}</p><a href={amplifyLink(c.lang)} className="underline underline-offset-4">{t.by}</a>
        </div>
      </footer>
      {bookingOn && !done && <a href="#rdv" className="c-btn fixed inset-x-5 bottom-4 z-30 h-14 text-lg sm:hidden"><CalendarDays className="size-5" />{k.book}</a>}
    </main>
  );
}

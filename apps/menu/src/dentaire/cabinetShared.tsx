// Amplify Dentaire: what the two looks of the practice's website share ("Atelier" and "Clinique"): the words in three
// languages, the data of the site, the online booking (care, day, free time, name and phone, the deposit), the open sign.
import { useEffect, useMemo, useState } from 'react';
import type { Branding } from '@resto/shared';
import { applyLang } from '../theme';
import { applyDentalBranding, medWords, useMed } from './ui';
import { dentalBook, dentalPublicPay, dentalSite, dentalSiteTr, dentalSlots, type DentalSite } from '../lib/api';

export type Lang = 'fr' | 'ar' | 'en';
export const S = {
  fr: { aboutT: 'Bienvenue au cabinet', online: 'Rendez-vous en ligne', online2: '24 h sur 24', careN: (n: number) => `${n} soins`, careSub: 'à réserver en ligne', langs: 'Langues', menu: 'Menu', book: 'Prendre rendez-vous', call: 'Appeler', wa: 'WhatsApp', openNow: 'Ouvert maintenant', closedNow: 'Fermé maintenant', closesAt: 'ferme à', opensAt: 'ouvre à',
    care: 'Nos soins', team: 'L’équipe', hours: 'Horaires', where: 'Nous trouver', route: 'Itinéraire', from: 'dès', min: 'min',
    step1: 'Quel soin ?', step2: 'Quel jour ?', step3: 'À quelle heure ?', step4: 'Vos coordonnées', none: 'Plus de place ce jour. Essayez un autre jour.', closed: 'Fermé',
    name: 'Nom et prénom', phone: 'Téléphone (WhatsApp)', note: 'Un mot pour le dentiste (facultatif)', confirm: 'Confirmer le rendez-vous', send: 'Envoyer la demande',
    consent: 'Le cabinet garde votre nom et votre téléphone pour gérer vos rendez-vous.', doneReq: 'Demande envoyée. Le cabinet vous confirme très vite sur WhatsApp.',
    doneOk: 'C’est réservé. À bientôt au cabinet.', mine: 'Voir ou annuler mon rendez-vous', taken: 'Cette heure vient d’être prise. Choisissez-en une autre.',
    tooMany: 'Vous avez déjà des rendez-vous en cours. Appelez le cabinet.', badPhone: 'Ce numéro ne semble pas correct (06, 07 ou 05).', retry: 'Une erreur est survenue. Réessayez.',
    off: 'La prise de rendez-vous en ligne n’est pas ouverte. Appelez-nous.', change: 'Changer', notFound: 'Cette page n’existe pas.', pause: 'Pause', by: 'Site par Amplify',
    days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], short: ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'], today: 'Aujourd’hui', tomorrow: 'Demain',
    video: 'En vidéo · WhatsApp', videoDone: 'Le médecin vous appellera en vidéo sur WhatsApp, au numéro que vous avez donné, à l’heure du rendez-vous.', videoPay: 'La consultation vidéo se paie par carte à la réservation.', videoAuth: (n: string) => `Téléconsultation autorisée par le ministère de la Santé, n° ${n}.`,
    depReq: (m: string) => `Un acompte de ${m} est demandé pour réserver. Vous le payez par carte juste après.`, depOpt: (m: string) => `Vous pourrez payer un acompte de ${m} par carte, si vous le souhaitez.`,
    depWait: 'Plus qu’une étape : payez l’acompte pour confirmer votre rendez-vous.', payDep: (m: string) => `Payer l’acompte · ${m}`, later: 'Plus tard' },
  ar: { aboutT: 'مرحبا بكم فالعيادة ديالنا', online: 'المواعيد أونلاين', online2: '24 ساعة على 24', careN: (n: number) => `${n} علاج`, careSub: 'تقدر تحجزهم أونلاين', langs: 'اللغات', menu: 'القائمة', book: 'خود موعد', call: 'عيط', wa: 'واتساب', openNow: 'مفتوح دابا', closedNow: 'مسدود دابا', closesAt: 'كيسد مع', opensAt: 'كيحل مع',
    care: 'العلاجات', team: 'الفريق', hours: 'أوقات العمل', where: 'فين كاينين', route: 'الطريق', from: 'ابتداء من', min: 'دقيقة',
    step1: 'أي علاج؟', step2: 'أي يوم؟', step3: 'أي ساعة؟', step4: 'معلوماتك', none: 'ما بقاتش بلاصة هاد النهار. جرب نهار آخر.', closed: 'مسدود',
    name: 'الاسم والنسب', phone: 'الهاتف (واتساب)', note: 'كلمة للطبيب (إلا بغيتي)', confirm: 'تأكيد الموعد', send: 'إرسال الطلب',
    consent: 'العيادة كتحتفظ باسمك ورقمك باش تنظم المواعيد ديالك.', doneReq: 'تصيفط الطلب. العيادة غادي تأكد ليك قريب فواتساب.',
    doneOk: 'تحجز. نشوفوك فالعيادة.', mine: 'شوف أو ألغي الموعد ديالي', taken: 'هاد الساعة تخدات دابا. اختار ساعة أخرى.',
    tooMany: 'عندك مواعيد جايين. عيط للعيادة.', badPhone: 'هاد الرقم ما بانش صحيح (06، 07 أو 05).', retry: 'وقع مشكل. عاود جرب.',
    off: 'الحجز أونلاين ما مفتوحش دابا. عيط لينا.', change: 'تغيير', notFound: 'هاد الصفحة ما كايناش.', pause: 'راحة', by: 'موقع من Amplify',
    days: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'], short: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'], today: 'اليوم', tomorrow: 'غدا',
    video: 'بالفيديو · واتساب', videoDone: 'الطبيب غادي يعيط ليك بالفيديو فواتساب، فالرقم اللي عطيتي، فوقت الموعد.', videoPay: 'الاستشارة بالفيديو كتخلص بالكارط عند الحجز.', videoAuth: (n: string) => `استشارة عن بعد مرخصة من وزارة الصحة، رقم ${n}.`,
    depReq: (m: string) => `كاين عربون ديال ${m} باش تحجز. كتخلصو بالكارط من بعد.`, depOpt: (m: string) => `تقدر تخلص عربون ديال ${m} بالكارط، إلا بغيتي.`,
    depWait: 'بقات خطوة وحدة: خلص العربون باش يتأكد الموعد ديالك.', payDep: (m: string) => `خلص العربون · ${m}`, later: 'من بعد' },
  en: { aboutT: 'Welcome to the practice', online: 'Online booking', online2: '24 hours a day', careN: (n: number) => `${n} treatments`, careSub: 'to book online', langs: 'Languages', menu: 'Menu', book: 'Book an appointment', call: 'Call', wa: 'WhatsApp', openNow: 'Open now', closedNow: 'Closed now', closesAt: 'closes at', opensAt: 'opens at',
    care: 'Our treatments', team: 'The team', hours: 'Opening hours', where: 'Find us', route: 'Directions', from: 'from', min: 'min',
    step1: 'Which treatment?', step2: 'Which day?', step3: 'What time?', step4: 'Your details', none: 'No time left that day. Try another day.', closed: 'Closed',
    name: 'Full name', phone: 'Phone (WhatsApp)', note: 'A note for the dentist (optional)', confirm: 'Confirm the appointment', send: 'Send the request',
    consent: 'The practice keeps your name and phone to manage your appointments.', doneReq: 'Request sent. The practice will confirm on WhatsApp very soon.',
    doneOk: 'Booked. See you at the practice.', mine: 'See or cancel my appointment', taken: 'This time was just taken. Choose another one.',
    tooMany: 'You already have upcoming appointments. Please call the practice.', badPhone: 'This number does not look right (06, 07 or 05).', retry: 'Something went wrong. Try again.',
    off: 'Online booking is not open. Please call us.', change: 'Change', notFound: 'This page does not exist.', pause: 'Break', by: 'Site by Amplify',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], short: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], today: 'Today', tomorrow: 'Tomorrow',
    video: 'By video · WhatsApp', videoDone: 'The doctor will video call you on WhatsApp, at the number you gave, at the time of the appointment.', videoPay: 'The video consultation is paid by card when booking.', videoAuth: (n: string) => `Teleconsultation authorised by the Ministry of Health, no. ${n}.`,
    depReq: (m: string) => `A deposit of ${m} is required to book. You pay it by card right after.`, depOpt: (m: string) => `You can pay a deposit of ${m} by card, if you like.`,
    depWait: 'One more step: pay the deposit to confirm your appointment.', payDep: (m: string) => `Pay the deposit · ${m}`, later: 'Later' },
};
export const money = (c: number) => `${(c / 100).toLocaleString('fr-FR')} MAD`;
export const intl = (p: string) => { const d = p.replace(/\D/g, ''); return d.startsWith('0') ? `212${d.slice(1)}` : d; };
export const addDays = (d: string, k: number) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); };
export const isoDow = (d: string) => { const g = new Date(`${d}T12:00:00Z`).getUTCDay(); return g === 0 ? 7 : g; };
/** the languages the practice's site speaks (the practice's own list, French when it has none) */
export const siteLangs = (langs: string[] | null | undefined): Lang[] => {
  const ok = (langs?.length ? langs : ['fr']).filter((x): x is Lang => x in S);
  return ok.length ? ok : ['fr'];
};
const LANG_KEY = 'amplify-cabinet-lang';
/** which language to open in: the link (?lang=ar), then the visitor's own last choice, then the phone, then the practice's first */
export function pickLang(langs: string[] | null | undefined): Lang {
  const ok = siteLangs(langs);
  let saved: string | null = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch { /* private mode */ }
  const asked = new URLSearchParams(location.search).get('lang');
  const phone = (navigator.language || '').slice(0, 2);
  for (const l of [asked, saved, phone]) if (l && (ok as string[]).includes(l)) return l as Lang;
  return ok[0];
}
const LANG_NAME: Record<Lang, [string, string]> = { fr: ['FR', 'Français'], ar: ['عربي', 'العربية'], en: ['EN', 'English'] };
/** the language switch of the practice's website: FR · عربي · EN, the current one underlined. Hidden when the site speaks one language. */
export function LangSwitch({ c, className = '' }: { c: Cabinet; className?: string }) {
  if (c.langs.length < 2) return null;
  return (
    <div role="group" aria-label={c.t.langs} dir="ltr" className={`flex shrink-0 items-center gap-2.5 text-[13px] font-bold ${className}`}>
      {c.langs.map(l => (
        <button key={l} type="button" lang={l} onClick={() => c.chooseLang(l)} aria-pressed={c.lang === l} aria-label={LANG_NAME[l][1]}
          className="py-1 transition-opacity hover:opacity-100" style={{ borderBottom: `1.5px solid ${c.lang === l ? 'currentColor' : 'transparent'}`, opacity: c.lang === l ? 1 : 0.6 }}>
          {LANG_NAME[l][0]}
        </button>))}
    </div>
  );
}


/** the practice's own texts in the visitor's language (made by Gemini, corrected by the practice); a text without one stays as written */
function localize(x: DentalSite, m: Record<string, string> | undefined): DentalSite {
  if (!m || !Object.keys(m).length) return x;
  const T = <V,>(v: V): V => (typeof v === 'string' && v.trim() && m[v.trim()] ? (m[v.trim()] as unknown as V) : v);
  const site = { ...x.site, tagline: T(x.site.tagline), about: T(x.site.about), emergency: T(x.site.emergency) };
  const sig = (x.site as { signature?: unknown }).signature;
  if (sig && typeof sig === 'object' && !Array.isArray(sig)) {
    const g: Record<string, unknown> = { ...(sig as Record<string, unknown>) };
    for (const k of ['promise', 'promise_em', 'sub', 'doctor_quote', 'covers']) g[k] = T(g[k]);
    if (Array.isArray(g.reviews)) g.reviews = (g.reviews as Record<string, unknown>[]).map(v => (v && typeof v === 'object' ? { ...v, care: T(v.care), text: T(v.text) } : v));
    if (g.access && typeof g.access === 'object') { const a = { ...(g.access as Record<string, unknown>) }; for (const k of ['floor', 'parking', 'transport']) a[k] = T(a[k]); g.access = a; }
    (site as { signature?: unknown }).signature = g;
  }
  return {
    ...x, site,
    care: x.care.map(v => ({ ...v, src_name: v.name, name: T(v.name), text: T(v.text) })),
    team: x.team.map(p => ({ ...p, specialty: T(p.specialty), diplomas: T(p.diplomas), extra: T(p.extra) })),
  };
}

export function useCabinet(slug: string) {
  const [x0, setX] = useState<DentalSite | null | undefined>(undefined);
  const [tr, setTr] = useState<Record<string, Record<string, string>>>({});
  const [lang, setLang] = useState<Lang>('fr');
  const [care, setCare] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ token: string; pending: boolean; deposit_cents?: number; required?: boolean; remote?: boolean } | null>(null);
  const [paying, setPaying] = useState(false);
  const payDeposit = async (tok: string) => {
    setPaying(true);
    try { const o = await dentalPublicPay('appt', tok); location.href = `/?payer=${o.token}`; }
    catch { setPaying(false); location.href = `?soin=${tok}`; }
  };
  useEffect(() => {
    dentalSite(slug).then(s => {
      setX(s);
      if (s) { const l = pickLang(s.languages); setLang(l); applyLang(l); // the "Clinique" look is blue unless the practice has its own colour
        const b = (s.branding ?? {}) as Branding;
        applyDentalBranding(s.site.theme === 'clinique' && !b.primary_color ? { ...b, primary_color: '#1E5FD8' } : b, s.name); document.title = s.name; }
    }).catch(() => setX(null));
    // the translations come next to the site; without them (or before the SQL runs) the texts stay as written
    dentalSiteTr(slug).then(v => setTr(v ?? {})).catch(() => undefined);
  }, [slug]);
  useEffect(() => {
    if (!care || !day) { setSlots(null); return; }
    setSlots(null); setTime(null);
    dentalSlots(slug, day, care).then(v => setSlots(v ?? [])).catch(() => setSlots([]));
  }, [slug, care, day]);
  // Amplify Médecins: a doctor's words
  const med = useMed(slug);
  const x = useMemo(() => (x0 ? localize(x0, tr[lang]) : x0), [x0, tr, lang]);
  const t = med ? medWords(S[lang]) : S[lang];
  const langs = useMemo(() => siteLangs(x?.languages), [x]);
  /** the visitor switches: the page, its direction (Arabic right to left), remembered for next time, and in the link to share */
  const chooseLang = (l: Lang) => {
    setLang(l); applyLang(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* private mode */ }
    try { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); } catch { /* fine */ }
  };
  const days = useMemo(() => (x ? Array.from({ length: x.site.days_ahead + 1 }, (_, i) => addDays(x.today, i)) : []), [x]);
  const submit = async () => {
    if (!care || !day || !time || busy) return;
    setBusy(true); setErr(null);
    try { setDone(await dentalBook(slug, day, time, care, name, phone, note)); }
    catch (e) {
      const m = String((e as Error).message);
      setErr(/slot_taken/.test(m) ? t.taken : /too_many/.test(m) ? t.tooMany : /phone/.test(String((e as { details?: string }).details ?? m)) ? t.badPhone : /booking_off/.test(m) ? t.off : t.retry);
      if (/slot_taken/.test(m)) { setTime(null); dentalSlots(slug, day, care).then(v => setSlots(v ?? [])).catch(() => undefined); }
    }
    setBusy(false);
  };
  return { x, lang, setLang, langs, chooseLang, t, med, care, setCare, day, setDay, slots, time, setTime, name, setName, phone, setPhone, note, setNote, busy, err, done, paying, payDeposit, submit, days };
}
export type Cabinet = ReturnType<typeof useCabinet>;

/** what the page shows about the practice right now (open or not, where, how to reach it) */
export function facts(c: Cabinet, x: DentalSite) {
  const { lang, t, care } = c;
  const loc = lang === 'ar' ? 'ar-MA-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR';
  const logo = (x.branding as Branding | null)?.logo_url;
  const where = [x.address, x.city].filter(Boolean).join(', ');
  const wa = x.site.whatsapp || x.phone || '';
  const maps = x.site.maps || (where ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${x.name} ${where}`)}` : '');
  // open now? (the practice's hours, the phone's own clock: close enough for a sign)
  const now = new Date(); const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const todayDow = isoDow(x.today);
  const closeToday = todayDow === 6 && x.sat_close ? x.sat_close : x.close;
  const openToday = x.days.includes(todayDow);
  const inBreak = !!(x.break_from && x.break_to && todayDow !== 6 && hhmm >= x.break_from && hhmm < x.break_to);
  const openNow = openToday && hhmm >= x.open && hhmm < closeToday && !inBreak;
  const chosen = x.care.find(v => v.id === care);
  const bookingOn = x.site.booking !== 'off' && x.care.length > 0;
  const dayLabel = (d: string) => (d === x.today ? t.today : d === addDays(x.today, 1) ? t.tomorrow : new Date(`${d}T12:00:00Z`).toLocaleDateString(loc, { timeZone: 'UTC', weekday: 'short' }));
  const status = openNow ? `${t.openNow} · ${t.closesAt} ${x.break_from && hhmm < x.break_from && todayDow !== 6 ? x.break_from : closeToday}` : inBreak && openToday ? `${t.pause} · ${t.opensAt} ${x.break_to}` : `${t.closedNow}${openToday && hhmm < x.open ? ` · ${t.opensAt} ${x.open}` : ''}`;
  return { loc, logo, where, wa, maps, hhmm, todayDow, closeToday, openToday, inBreak, openNow, chosen, bookingOn, dayLabel, status };
}

/** the page on amplifygrowthstudio.com behind the "Site by Amplify" link: dentists or doctors, in the visitor's language */
export const amplifyLink = (lang: string, med?: boolean) =>
  `https://www.amplifygrowthstudio.com${lang === 'fr' ? '' : `/${lang}`}/${med ? (lang === 'en' ? 'doctors' : 'medecins') : (lang === 'en' ? 'dentists' : 'dentistes')}/`;

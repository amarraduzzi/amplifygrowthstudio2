// Amplify Dentaire, look "Signature": the bottom of the practice's website.
//   * "Votre première visite": the four moments of a first visit, the ones only Amplify practices can show
//     (the QR at the desk, the questionnaire on the phone, the check-up at the chair, the clear quote on WhatsApp);
//   * before / after: a slider the patient drags (the demo practice; a real practice adds its own, with consent);
//   * reviews: the practice's Google reviews (demo reviews are marked as examples);
//   * "Le cabinet": the tour film, the address with the map, the hours, how to get there;
//   * the questions patients ask, and the footer with the legal notice and the privacy notice (law 09-08).
import { useEffect, useRef, useState } from 'react';
import { Accessibility, ArrowRight, Car, ChevronDown, ClipboardCheck, FileText, MapPin, MessageCircle, Phone, QrCode, Star, Stethoscope, TrainFront, X } from 'lucide-react';
import { amplifyLink, intl, type Cabinet, type Lang } from './cabinetShared';
import type { DentalSite } from '../lib/api';
import type { SignatureData } from './SignatureTop';

const DIR = '/dentaire/signature';
export interface SignatureMore {
  before?: string; after?: string; tour_video?: string; tour_poster?: string;
  reviews?: { name: string; text: string; care?: string; stars?: number }[]; reviews_demo?: boolean;
  access?: { floor?: string; parking?: string; transport?: string; wheelchair?: boolean };
}
const DEMO_MORE: Record<Lang, SignatureMore> = {
  fr: { before: `${DIR}/avant.webp`, after: `${DIR}/apres.webp`, tour_video: `${DIR}/visite.mp4`, tour_poster: `${DIR}/visite.webp`, reviews_demo: true,
    reviews: [
      { name: 'Salma I.', care: 'Implant dentaire', text: 'Le docteur m’a montré la radio et expliqué chaque étape. Pour la première fois, je n’avais pas peur.' },
      { name: 'Youssef B.', care: 'Urgence', text: 'Une rage de dents un samedi matin : reçu à 10 h, soulagé à 10 h 30. Merci à toute l’équipe.' },
      { name: 'Nadia C.', care: 'Blanchiment', text: 'Cabinet magnifique et très calme. Le devis était clair dès le départ, aucune surprise.' },
      { name: 'Omar T.', care: 'Orthodontie, pour ma fille', text: 'Ma fille de 8 ans repart en riant à chaque fois. L’assistante est d’une patience incroyable.' },
    ], access: { floor: 'Rez-de-chaussée, porte en bois', parking: 'Stationnement facile dans la rue', transport: 'Tram ligne 1, arrêt Agdal, à 5 minutes', wheelchair: true } },
  en: { before: `${DIR}/avant.webp`, after: `${DIR}/apres.webp`, tour_video: `${DIR}/visite.mp4`, tour_poster: `${DIR}/visite.webp`, reviews_demo: true,
    reviews: [
      { name: 'Salma I.', care: 'Dental implant', text: 'The dentist showed me the X-ray and explained every step. For the first time, I was not afraid.' },
      { name: 'Youssef B.', care: 'Emergency', text: 'Toothache on a Saturday morning: seen at 10, relieved by 10:30. Thank you to the whole team.' },
      { name: 'Nadia C.', care: 'Whitening', text: 'A beautiful, very calm practice. The quote was clear from the start, no surprises.' },
      { name: 'Omar T.', care: 'Orthodontics, for my daughter', text: 'My 8-year-old leaves laughing every time. The assistant is incredibly patient.' },
    ], access: { floor: 'Ground floor, wooden door', parking: 'Easy parking in the street', transport: 'Tram line 1, Agdal stop, 5 minutes away', wheelchair: true } },
  ar: { before: `${DIR}/avant.webp`, after: `${DIR}/apres.webp`, tour_video: `${DIR}/visite.mp4`, tour_poster: `${DIR}/visite.webp`, reviews_demo: true,
    reviews: [
      { name: 'سلمى إ.', care: 'زرع الأسنان', text: 'الطبيب ورّاني الراديو وشرح ليا كل مرحلة. أول مرة ما خفتش.' },
      { name: 'يوسف ب.', care: 'حالة مستعجلة', text: 'وجع السنان نهار السبت الصباح: دخلت على 10 وارتاحيت على 10 ونص. شكرا للفريق كامل.' },
      { name: 'نادية ش.', care: 'التبييض', text: 'عيادة زوينة وهادئة بزاف. الديفي كان واضح من الأول، بلا مفاجآت.' },
      { name: 'عمر ت.', care: 'تقويم لبنتي', text: 'بنتي عندها 8 سنين كتخرج ضاحكة كل مرة. المساعدة صبورة بزاف.' },
    ], access: { floor: 'الطابق الأرضي، الباب الخشبي', parking: 'الوقوف ساهل فالزنقة', transport: 'الطرام الخط 1، محطة أكدال، 5 دقايق', wheelchair: true } },
};
export const signatureMoreOf = (sig: SignatureData, lang: Lang): SignatureMore => {
  const own = sig as SignatureData & SignatureMore;
  if (!own.hero_video?.startsWith('/dentaire/')) return { before: own.before, after: own.after, tour_video: own.tour_video, tour_poster: own.tour_poster, reviews: own.reviews, access: own.access };
  return DEMO_MORE[lang];
};

const W = {
  fr: { v_eyebrow: 'Votre première visite', v_title: 'Pas de surprise,', v_em: 'du début à la fin.',
    v: [['Vous arrivez', 'Un QR à l’accueil : vous le scannez, on sait que vous êtes là. Pas de file, pas de papier.'], ['Vos antécédents, sur votre téléphone', 'Le questionnaire médical se remplit en deux minutes, dans votre langue. Le dentiste le lit avant de commencer.'],
      ['Le bilan au fauteuil', 'Examen, radio si besoin. Le dentiste vous montre ce qu’il voit, à l’écran.'], ['Un devis clair, sur WhatsApp', 'Chaque soin, chaque prix, et le paiement en plusieurs fois si vous le souhaitez. Vous décidez chez vous.']],
    ba_eyebrow: 'Avant · après', ba_title: 'Le résultat,', ba_em: 'en toute transparence.', ba_hint: 'Faites glisser pour comparer', before: 'Avant', after: 'Après', ba_note: 'Illustration d’un blanchiment au cabinet. Chaque bouche est différente : le dentiste vous dit ce qui est possible pour vous.',
    r_eyebrow: 'Ils nous ont fait confiance', r_title: 'Ce que disent', r_em: 'nos patients.', r_demo: 'Avis donnés en exemple pour la démonstration.', r_all: 'Tous les avis sur Google',
    c_eyebrow: 'Le cabinet', c_title: 'Venir', c_em: 'nous voir.', hours: 'Horaires', closed: 'Fermé', route: 'Itinéraire', access: 'Accès', wheel: 'Accessible en fauteuil roulant',
    q_eyebrow: 'Questions fréquentes', q_title: 'Ce que l’on', q_em: 'nous demande.',
    faq: [['Acceptez-vous la CNOPS, la CNSS et les mutuelles ?', 'Oui. Nous vous remettons les documents pour votre remboursement, et le devis indique ce que votre prise en charge peut couvrir.'],
      ['Puis-je payer en plusieurs fois ?', 'Pour les traitements longs (implants, orthodontie, couronnes), oui. L’échéancier est écrit sur votre devis, avant de commencer.'],
      ['J’ai mal, pouvez-vous me recevoir aujourd’hui ?', 'Oui, les urgences sont reçues le jour même. Appelez-nous ou écrivez sur WhatsApp, on vous trouve une place.'],
      ['Combien de temps dure une première visite ?', 'Environ 30 minutes : le bilan, la radio si besoin, et les explications. Vous repartez avec un plan clair.'],
      ['Soignez-vous les enfants ?', 'Oui, dès le plus jeune âge. On prend le temps de rassurer, sans précipiter.'],
      ['Que faites-vous de mes données ?', 'Votre dossier reste au cabinet, pour vos soins uniquement. Chaque accès est noté, conformément à la loi 09-08.']],
    legal: 'Mentions légales', privacy: 'Confidentialité', by: 'Site par Amplify', close: 'Fermer', book: 'Prendre rendez-vous' },
  en: { v_eyebrow: 'Your first visit', v_title: 'No surprises,', v_em: 'from start to finish.',
    v: [['You arrive', 'A QR at the desk: you scan it and we know you are here. No queue, no paper.'], ['Your medical history, on your phone', 'The medical questionnaire takes two minutes, in your language. The dentist reads it before starting.'],
      ['The check-up in the chair', 'Examination, an X-ray if needed. The dentist shows you what he sees, on screen.'], ['A clear quote, on WhatsApp', 'Every treatment, every price, and instalments if you wish. You decide at home.']],
    ba_eyebrow: 'Before · after', ba_title: 'The result,', ba_em: 'in full transparency.', ba_hint: 'Drag to compare', before: 'Before', after: 'After', ba_note: 'Illustration of an in-practice whitening. Every mouth is different: the dentist tells you what is possible for you.',
    r_eyebrow: 'They trusted us', r_title: 'What our', r_em: 'patients say.', r_demo: 'Reviews shown as examples for the demo.', r_all: 'All reviews on Google',
    c_eyebrow: 'The practice', c_title: 'Come and', c_em: 'see us.', hours: 'Opening hours', closed: 'Closed', route: 'Directions', access: 'Access', wheel: 'Wheelchair accessible',
    q_eyebrow: 'Questions', q_title: 'What people', q_em: 'ask us.',
    faq: [['Do you accept CNOPS, CNSS and private insurance?', 'Yes. We give you the documents for your reimbursement, and the quote shows what your cover may pay.'],
      ['Can I pay in instalments?', 'For long treatments (implants, orthodontics, crowns), yes. The schedule is written on your quote before we start.'],
      ['I am in pain, can you see me today?', 'Yes, emergencies are seen the same day. Call us or write on WhatsApp and we find you a time.'],
      ['How long is a first visit?', 'About 30 minutes: the check-up, an X-ray if needed, and the explanations. You leave with a clear plan.'],
      ['Do you treat children?', 'Yes, from a very young age. We take time to reassure, never rushing.'],
      ['What do you do with my data?', 'Your file stays at the practice, for your care only. Every access is recorded, in line with law 09-08.']],
    legal: 'Legal notice', privacy: 'Privacy', by: 'Site by Amplify', close: 'Close', book: 'Book an appointment' },
  ar: { v_eyebrow: 'الزيارة الأولى ديالك', v_title: 'بلا مفاجآت،', v_em: 'من الأول للآخر.',
    v: [['كتوصل', 'كود QR فالاستقبال: كتسكانيه وكنعرفو بلي وصلتي. بلا صف، بلا ورق.'], ['السوابق ديالك، فالتيليفون ديالك', 'الاستبيان الطبي كيتعمر فدقيقتين، باللغة ديالك. الطبيب كيقراه قبل ما يبدا.'],
      ['الفحص فالكرسي', 'فحص، وراديو إلا احتاجينا. الطبيب كيوريك شنو كيشوف فالشاشة.'], ['ديفي واضح، فواتساب', 'كل علاج، كل ثمن، والخلاص على دفعات إلا بغيتي. كتقرر من الدار.']],
    ba_eyebrow: 'قبل · بعد', ba_title: 'النتيجة،', ba_em: 'بكل وضوح.', ba_hint: 'سحب باش تقارن', before: 'قبل', after: 'بعد', ba_note: 'مثال على التبييض فالعيادة. كل فم مختلف: الطبيب كيقول ليك شنو ممكن ليك.',
    r_eyebrow: 'وثقو فينا', r_title: 'شنو كيقولو', r_em: 'المرضى ديالنا.', r_demo: 'تقييمات معروضة كمثال للعرض.', r_all: 'كل التقييمات على Google',
    c_eyebrow: 'العيادة', c_title: 'مرحبا', c_em: 'بيك عندنا.', hours: 'أوقات العمل', closed: 'مغلق', route: 'الطريق', access: 'الوصول', wheel: 'مناسبة للكراسي المتحركة',
    q_eyebrow: 'أسئلة متكررة', q_title: 'شنو كيسولونا', q_em: 'الناس.',
    faq: [['واش كتقبلو CNOPS وCNSS والتعاضديات؟', 'إيه. كنعطيوك الوثائق للتعويض، والديفي كيبين شنو يقدر يغطي التأمين ديالك.'],
      ['واش نقدر نخلص على دفعات؟', 'للعلاجات الطويلة (الزرع، التقويم، التيجان)، إيه. الجدول مكتوب فالديفي قبل ما نبداو.'],
      ['عندي الوجع، واش تقدرو تستقبلوني اليوم؟', 'إيه، المستعجلات فنفس النهار. اتصل ولا كتب فواتساب ونلقاو ليك بلاصة.'],
      ['شحال كتدوم الزيارة الأولى؟', 'تقريبا 30 دقيقة: الفحص، الراديو إلا احتاجينا، والشرح. كتخرج بخطة واضحة.'],
      ['واش كتعالجو الدراري الصغار؟', 'إيه، من الصغر. كناخدو الوقت باش نطمنوهم.'],
      ['شنو كديرو بالمعطيات ديالي؟', 'الملف ديالك كيبقى فالعيادة، غير للعلاج ديالك. كل ولوج كيتسجل، طبقا للقانون 09-08.']],
    legal: 'إشعار قانوني', privacy: 'السرية', by: 'موقع من Amplify', close: 'سد', book: 'حجز موعد' },
};
const ICONS = [QrCode, ClipboardCheck, Stethoscope, FileText];

/** the legal and privacy notices, written from the practice's own data (to be checked by the practice) */
const notice = (x: DentalSite, lang: Lang, which: 'legal' | 'privacy') => {
  const where = [x.address, x.city].filter(Boolean).join(', ');
  const doc = x.team[0] ? `${x.team[0].title} ${x.team[0].full_name}` : x.name;
  if (lang === 'en') return which === 'legal'
    ? [`${x.name}, dental practice of ${doc}.`, where && `Address: ${where}.`, x.phone && `Phone: ${x.phone}.`, 'Website made and hosted by Amplify Growth Studio, Rabat.'].filter(Boolean) as string[]
    : [`Controller: ${x.name}, ${where}.`, 'What we keep: your name and phone when you book; your file (history, X-rays, care, payments) when you are treated.', 'Why: to manage your appointments and your care. Never for advertising, never sold.',
      'Who sees it: the practice team only, each with a personal code. Every access to a file is recorded.', 'How long: as long as the law requires for medical files.', `Your rights (law 09-08): access, correction and objection. Ask the practice${x.phone ? ` at ${x.phone}` : ''}.`];
  if (lang === 'ar') return which === 'legal'
    ? [`${x.name}، عيادة الأسنان ديال ${doc}.`, where && `العنوان: ${where}.`, x.phone && `الهاتف: ${x.phone}.`, 'الموقع من إنجاز واستضافة Amplify Growth Studio، الرباط.'].filter(Boolean) as string[]
    : [`المسؤول عن المعالجة: ${x.name}، ${where}.`, 'شنو كنحتفظو بيه: الاسم والهاتف ملي كتحجز، والملف ديالك (السوابق، الراديو، العلاجات، الخلاص) ملي كتعالج.', 'علاش: باش ننظمو المواعيد والعلاجات ديالك. أبدا للإشهار، وأبدا للبيع.',
      'شكون كيشوفو: غير فريق العيادة، كل واحد برمزو. كل ولوج للملف كيتسجل.', 'شحال: المدة اللي كيفرضها القانون للملفات الطبية.', `الحقوق ديالك (القانون 09-08): الاطلاع، التصحيح والتعرض. سول العيادة${x.phone ? ` ${x.phone}` : ''}.`];
  return which === 'legal'
    ? [`${x.name}, cabinet dentaire de ${doc}.`, where && `Adresse : ${where}.`, x.phone && `Téléphone : ${x.phone}.`, 'Site réalisé et hébergé par Amplify Growth Studio, Rabat.'].filter(Boolean) as string[]
    : [`Responsable du traitement : ${x.name}, ${where}.`, 'Ce que nous gardons : vos nom et téléphone quand vous prenez rendez-vous ; votre dossier (antécédents, radios, soins, paiements) quand vous êtes soigné.',
      'Pourquoi : gérer vos rendez-vous et vos soins. Jamais pour de la publicité, jamais vendu.', 'Qui y a accès : l’équipe du cabinet seulement, chacun avec son code. Chaque accès à un dossier est noté.',
      'Combien de temps : la durée prévue par la loi pour les dossiers médicaux.', `Vos droits (loi 09-08) : accès, rectification et opposition. Adressez-vous au cabinet${x.phone ? ` au ${x.phone}` : ''}.`];
};

function BeforeAfter({ before, after, w }: { before: string; after: string; w: (typeof W)['fr'] }) {
  const [v, setV] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  // a small move by itself the first time it is seen, so the patient understands it can be dragged
  useEffect(() => {
    const el = box.current; if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const f = (t: number) => { if (moved.current) return; const k = (t - t0) / 1800; if (k > 1) { setV(50); return; } setV(50 + Math.sin(k * Math.PI * 2) * 22); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: 0.6 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const at = (clientX: number) => { const r = box.current!.getBoundingClientRect(); const p = ((clientX - r.left) / r.width) * 100; setV(Math.max(2, Math.min(98, document.dir === 'rtl' ? 100 - p : p))); };
  return (
    <div ref={box} className="sg-ba" style={{ ['--v' as string]: `${v}%` }}
      onPointerDown={e => { moved.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); at(e.clientX); }}
      onPointerMove={e => { if (e.buttons) at(e.clientX); }}>
      <img src={after} alt={w.after} draggable={false} />
      <div className="sg-ba-before"><img src={before} alt={w.before} draggable={false} /></div>
      <span className="sg-ba-tag start">{w.before}</span><span className="sg-ba-tag end">{w.after}</span>
      <span className="sg-ba-line"><span className="sg-ba-knob">‹ ›</span></span>
      <input type="range" min={2} max={98} value={Math.round(v)} onChange={e => { moved.current = true; setV(Number(e.target.value)); }} aria-label={w.ba_hint} className="sg-ba-range" />
    </div>);
}

export function SignatureBottom({ c, x, sig, f }: {
  c: Cabinet; x: DentalSite; sig: SignatureData;
  f: { wa: string; maps: string; where: string; todayDow: number; bookingOn: boolean };
}) {
  const w = W[c.lang];
  const more = signatureMoreOf(sig, c.lang);
  const [open, setOpen] = useState<'legal' | 'privacy' | null>(null);
  const map = f.where ? `https://www.google.com/maps?q=${encodeURIComponent(`${x.name} ${f.where}`)}&output=embed` : '';
  const access = more.access;

  return (
    <>
      {/* the first visit */}
      <section className="sg-visit">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <p className="sg-eyebrow !text-[var(--d-amber)]">{w.v_eyebrow}</p>
          <h2 className="d-serif sg-h2 mt-3 text-white">{w.v_title} <em className="!text-[var(--d-amber)]">{w.v_em}</em></h2>
          <ol className="sg-visit-steps mt-14">
            {w.v.map(([h, t], i) => { const I = ICONS[i]; return (
              <li key={h} className="sg-reveal" style={{ animationDelay: `${i * 80}ms` }}>
                <span className="sg-visit-ic"><I className="size-6" /></span>
                <span className="d-serif sg-visit-n">0{i + 1}</span>
                <b className="d-serif mt-5 block text-2xl leading-tight text-white">{h}</b>
                <span className="mt-3 block text-[15px] leading-relaxed text-white/70">{t}</span>
              </li>); })}
          </ol>
        </div>
      </section>

      {/* before / after */}
      {more.before && more.after && (
        <section className="sg-baw">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:py-28">
            <div>
              <p className="sg-eyebrow">{w.ba_eyebrow}</p>
              <h2 className="d-serif sg-h2 mt-3">{w.ba_title} <em>{w.ba_em}</em></h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[var(--d-mute)]">{w.ba_note}</p>
              <p className="mt-6 flex items-center gap-2 text-sm font-semibold"><span aria-hidden>‹ ›</span>{w.ba_hint}</p>
            </div>
            <BeforeAfter before={more.before} after={more.after} w={w} />
          </div>
        </section>)}

      {/* reviews */}
      {more.reviews?.length ? (
        <section className="sg-reviews">
          <div className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 md:pt-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div><p className="sg-eyebrow">{w.r_eyebrow}</p><h2 className="d-serif sg-h2 mt-3">{w.r_title} <em>{w.r_em}</em></h2></div>
              {sig.google_rating ? <a href={sig.google_url || undefined} target="_blank" rel="noopener" className="flex items-center gap-3">
                <span className="d-serif text-5xl">{sig.google_rating.toLocaleString('fr-FR')}</span>
                <span><span className="flex text-[var(--d-amber)]">{[0, 1, 2, 3, 4].map(i => <Star key={i} className="size-4 fill-current" />)}</span><span className="text-sm text-[var(--d-mute)]">{sig.google_count} · Google</span></span>
              </a> : null}
            </div>
          </div>
          <div className="sg-marquee mt-12 pb-20 md:pb-28" aria-label={w.r_eyebrow}>
            <ul>
              {[...more.reviews, ...more.reviews].map((r, i) => (
                <li key={i} aria-hidden={i >= more.reviews!.length}>
                  <span className="flex text-[var(--d-amber)]">{[0, 1, 2, 3, 4].map(k => <Star key={k} className="size-4 fill-current" />)}</span>
                  <p className="d-serif mt-4 text-[1.35rem] leading-snug">“{r.text}”</p>
                  <p className="mt-5 text-sm"><b>{r.name}</b>{r.care && <span className="text-[var(--d-mute)]"> · {r.care}</span>}</p>
                </li>))}
            </ul>
            {more.reviews_demo && <p className="mx-auto mt-6 max-w-7xl px-5 text-xs text-[var(--d-mute)] sm:px-8">{w.r_demo}</p>}
          </div>
        </section>) : null}

      {/* the practice: the film, the map, the hours, the way in */}
      <section id="infos" className="sg-place scroll-mt-20">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <p className="sg-eyebrow">{w.c_eyebrow}</p>
          <h2 className="d-serif sg-h2 mt-3">{w.c_title} <em>{w.c_em}</em></h2>
          <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
            <div className="grid gap-4">
              {more.tour_video ? <video className="sg-tour" src={more.tour_video} poster={more.tour_poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
                : null}
              {map && <iframe title={f.where} src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="sg-map" />}
            </div>
            <div>
              {f.where && <p className="d-serif text-2xl leading-snug">{f.where}</p>}
              <ul className="sg-links mt-6">
                {f.maps && <li><a href={f.maps} target="_blank" rel="noopener"><MapPin className="size-5" /><span>{w.route}</span><ArrowRight className="size-4 rtl:rotate-180" /></a></li>}
                {x.phone && <li><a href={`tel:${x.phone}`}><Phone className="size-5" /><span dir="ltr">{x.phone}</span><ArrowRight className="size-4 rtl:rotate-180" /></a></li>}
                {f.wa && <li><a href={`https://wa.me/${intl(f.wa)}`} target="_blank" rel="noopener"><MessageCircle className="size-5" /><span>WhatsApp</span><ArrowRight className="size-4 rtl:rotate-180" /></a></li>}
              </ul>
              {access && <>
                <p className="mt-10 text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--d-mute)]">{w.access}</p>
                <ul className="mt-3 grid gap-3 text-[15px]">
                  {access.floor && <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{access.floor}</li>}
                  {access.parking && <li className="flex gap-3"><Car className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{access.parking}</li>}
                  {access.transport && <li className="flex gap-3"><TrainFront className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{access.transport}</li>}
                  {access.wheelchair && <li className="flex gap-3"><Accessibility className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{w.wheel}</li>}
                </ul>
              </>}
              <p className="mt-10 text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--d-mute)]">{w.hours}</p>
              <ul className="sg-hours mt-3">
                {c.t.days.map((dn, i) => {
                  const d = i + 1; const on = x.days.includes(d); const close = d === 6 && x.sat_close ? x.sat_close : x.close;
                  return <li key={dn} className={d === f.todayDow ? 'today' : ''}><span>{dn}</span><span dir="ltr" className="tabular-nums">{on ? (x.break_from && d !== 6 ? `${x.open}–${x.break_from} · ${x.break_to}–${close}` : `${x.open}–${close}`) : <span className="opacity-50">{w.closed}</span>}</span></li>;
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* questions */}
      <section className="sg-faq">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:py-28">
          <div><p className="sg-eyebrow">{w.q_eyebrow}</p><h2 className="d-serif sg-h2 mt-3">{w.q_title} <em>{w.q_em}</em></h2></div>
          <div className="border-t-2 border-[var(--d-ink)]">
            {w.faq.map(([q, a]) => (
              <details key={q} className="sg-q-item">
                <summary><span className="d-serif text-xl">{q}</span><ChevronDown className="size-5 shrink-0" /></summary>
                <p>{a}</p>
              </details>))}
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="d-band">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-28 pt-16 sm:px-8 md:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))] md:pb-16">
          <div>
            <p className="d-serif text-3xl text-white">{x.name}</p>
            {f.where && <p className="mt-3 text-white/70">{f.where}</p>}
            {f.bookingOn && <a href="#rdv" className="sg-foot-btn mt-7">{w.book}<ArrowRight className="size-4 rtl:rotate-180" /></a>}
          </div>
          <ul className="grid content-start gap-2 text-white/80">
            {x.phone && <li><a href={`tel:${x.phone}`} dir="ltr">{x.phone}</a></li>}
            {f.wa && <li><a href={`https://wa.me/${intl(f.wa)}`} target="_blank" rel="noopener">WhatsApp</a></li>}
            {f.maps && <li><a href={f.maps} target="_blank" rel="noopener">{w.route}</a></li>}
          </ul>
          <ul className="grid content-start gap-2 text-white/80">
            <li><button type="button" onClick={() => setOpen('legal')} className="hover:text-white">{w.legal}</button></li>
            <li><button type="button" onClick={() => setOpen('privacy')} className="hover:text-white">{w.privacy}</button></li>
            <li><a href={amplifyLink(c.lang)} className="hover:text-white">{w.by}</a></li>
          </ul>
        </div>
      </footer>

      {open && (
        <div className="sg-sheet" role="dialog" aria-modal="true" aria-label={w[open]} onClick={e => { if (e.target === e.currentTarget) setOpen(null); }}>
          <article className="sg-sheet-in">
            <button type="button" onClick={() => setOpen(null)} className="sg-x" aria-label={w.close}><X className="size-5" /></button>
            <div className="sg-sheet-body pt-16">
              <h3 className="d-serif text-4xl">{w[open]}</h3>
              <ul className="sg-steps mt-8">{notice(x, c.lang, open).map((l, i) => <li key={i}>{l}</li>)}</ul>
            </div>
          </article>
        </div>)}
    </>
  );
}

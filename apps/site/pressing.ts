// The dry cleaner's website (module "Site", like the salons): one style, the shop's own colour and logo.
// The price list (per piece, per kilo, per m²) instead of a menu, the promise (ready in N days, express),
// pick-up and delivery with the online pick-up button, business clients, the hours, the address, the photos
// and the Google reviews link. Same service, cache and domains as the restaurant and salon sites.
import { isOpen, nextOpening, waNumber } from './render';
import { qrSvg } from './qr';

type I18n = Record<string, string | undefined>;
export interface PressingData {
  kind: 'pressing';
  restaurant: {
    slug: string; name: string; city: string | null; address: string | null; phone: string | null; currency: string; timezone: string; languages: string[];
    branding: { logo_url?: string; cover_url?: string; primary_color?: string; tagline?: I18n; review_url?: string };
    opening_hours: Record<string, [string, string][]>;
  };
  site: { about?: I18n; gallery?: string[]; instagram?: string; facebook?: string; tiktok?: string; maps_url?: string; whatsapp?: string; reviews_url?: string };
  domain: string | null; noindex: boolean; pro: boolean;
  cfg: { express_pct: number; ready_days: number; pickup_online: boolean; pickup_fee_cents: number; delivery_fee_cents: number };
  articles: { name: string; category: string | null; unit: 'piece' | 'kg' | 'm2'; price_cents: number }[];
  /** the shop's credit offer, only when it switched credit on */
  credit?: { tiers: { from_cents: number; bonus_pct: number }[]; pin: boolean; expiry_months: number; gift: boolean } | null;
}
interface Ctx { base: string; origin: string; lang: string; menuUrl: string; now?: Date }
type Lang = 'fr' | 'en' | 'ar';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const safeUrl = (u?: string | null) => (u && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '');
const HEX = /^#[0-9a-f]{6}$/i;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SCHEMA_DAY: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

const T = {
  fr: {
    pickup: 'Ramassage à domicile', pickupShort: 'Ramassage', prices: 'Nos tarifs', infos: 'Infos', photos: 'Le pressing', all: 'Tout', other: 'Autres',
    ready: (n: number) => (n <= 0 ? 'Prêt le jour même' : n === 1 ? 'Prêt en 24 h' : `Prêt en ${n} jours`), express: (p: number) => `Express +${p} %`,
    trips: 'Ramassage et livraison', pro: 'Hôtels et restaurants : facture mensuelle', perKg: '/ kg', perM2: '/ m²',
    dropToday: 'Déposé aujourd’hui', readyOn: 'prêt', ch: ['Dépôt', 'Nettoyage', 'Prêt'], st: ['Déposé', 'En nettoyage', 'Prêt'], yourLinen: 'Votre linge',
    chDepotT: 'On passe, ou vous passez', chDepotTxt: 'Au comptoir, chaque pièce reçoit son étiquette et son numéro. Vous gardez le ticket, avec son QR.',
    chNetT: 'Les prix, pièce par pièce', railHint: 'Glissez le long du rail', articles: (n: number) => `${n} article${n > 1 ? 's' : ''}`,
    chPretT: 'Prêt, et vous le savez', find: 'Où est mon linge ?', findTxt: 'Le numéro de votre ticket et les 4 derniers chiffres de votre téléphone.',
    fNum: 'N° du ticket', fLast: '4 derniers chiffres', fGo: 'Voir mon dépôt', fNo: 'Aucun dépôt trouvé. Vérifiez le numéro et les chiffres.', fWait: 'Trop d’essais. Réessayez dans quelques minutes.',
    scanPickup: 'Scannez avec votre téléphone pour demander un ramassage.', scanSite: 'Scannez pour garder notre site sur votre téléphone.',
    ticket: 'Ticket', stamp: (n: number) => (n <= 0 ? 'Prêt le jour même' : n === 1 ? 'Prêt en 24 h' : `Prêt en ${n * 24} h`), stampLong: (n: number) => (n <= 0 ? 'jour même' : `${n} jour${n > 1 ? 's' : ''}`),
    lExpress: 'Express', lPickup: 'Ramassage', lDelivery: 'Livraison', lPro: 'Hôtels, restaurants', monthly: 'facture mensuelle', freeW: 'offert', ready2: 'Délai',
    trackT: 'Suivez votre linge', trackL: ['Un QR sur votre ticket : vous voyez où en est votre dépôt.', 'Un WhatsApp quand c’est prêt, avec le montant.', 'Sans application, sans compte.'],
    phSteps: ['Déposé', 'En nettoyage', 'Prêt', 'Récupéré'], phPieces: '3 pièces', phMsg: 'Bonjour, votre dépôt est prêt. À tout à l’heure !', phTitle: 'Votre dépôt',
    how: 'Sans vous déplacer', steps: ['Vous choisissez le jour et l’heure', 'Nous passons chez vous ou au bureau', 'Votre linge revient propre et repassé'],
    stepsSub: (n: number, fee: string) => [fee ? `Ramassage : ${fee}` : 'Ramassage offert', 'À la maison ou au bureau', n <= 0 ? 'Le jour même' : n === 1 ? 'En 24 h' : `En ${n} jours`],
    track: 'Suivez votre dépôt avec le QR de votre ticket, et recevez un WhatsApp quand c’est prêt.',
    vat: 'Prix TTC.', reviews: 'Ce que disent nos clients', reviewsTxt: 'Lisez les avis laissés sur Google, ou laissez le vôtre.', readReviews: 'Voir nos avis Google',
    hours: 'Horaires', address: 'Adresse', route: 'Itinéraire', call: 'Appeler', write: 'WhatsApp', closed: 'Fermé', openNow: 'Ouvert maintenant', closedNow: 'Fermé maintenant',
    opensToday: 'Ouvre aujourd’hui', opensTomorrow: 'Ouvre demain', opensOn: 'Ouvre {d}', powered: 'Site réalisé avec Amplify', in: 'à',
    svc: 'Services', svcT: 'Nos services', svcK: 'Ce que vous pouvez faire chez nous',
    crT: 'Le crédit prépayé', crL: 'Rechargez une fois, nous ajoutons un bonus. Ensuite vous déposez sans sortir votre portefeuille.',
    crPay: 'Vous versez', crGet: 'Crédité', crBonus: 'Bonus', crFrom: 'dès', crUpTo: (p: string) => `jusqu’à +${p} %`, lCredit: 'Crédit prépayé',
    crSteps: (pin: boolean) => ['Rechargez au comptoir, en espèces ou par carte.', pin ? 'Choisissez votre code à 4 chiffres : il protège votre crédit.' : 'Le crédit est à votre nom et à votre numéro.', 'À chaque dépôt, payez avec votre crédit. Le solde est sur votre ticket.'],
    crNote: (m: number) => `Le bonus ne se rembourse pas en espèces.${m > 0 ? ` Le crédit reste valable tant que vous passez au moins une fois tous les ${m} mois.` : ''}`,
    howTo: 'Comment faire', card: 'Carte cadeau',
    gfT: 'Offrez un pressing', gfL: 'Une carte du montant de votre choix, pour un mariage, une naissance ou un départ.',
    gfSteps: ['Achetez la carte au comptoir, du montant que vous voulez.', 'Vous l’offrez avec son code.', 'À son premier dépôt, le bénéficiaire donne le code : le montant passe sur son crédit.'],
    proT: 'Hôtels, restaurants, entreprises', proL: 'Le linge de votre établissement, avec un seul interlocuteur.',
    proLines: (pk: boolean) => ['Des tarifs adaptés à vos volumes', 'Une seule facture par mois, avec le détail de chaque dépôt', ...(pk ? ['Ramassage et livraison chez vous'] : [])],
    proCta: 'Demander un compte pro', proMsg: (nm: string) => `Bonjour ${nm}, je souhaite ouvrir un compte professionnel pour mon établissement.`,
    days: { mon: 'lundi', tue: 'mardi', wed: 'mercredi', thu: 'jeudi', fri: 'vendredi', sat: 'samedi', sun: 'dimanche' } as Record<string, string>,
  },
  en: {
    pickup: 'Pick-up at home', pickupShort: 'Pick-up', prices: 'Our prices', infos: 'Info', photos: 'The shop', all: 'All', other: 'Other',
    ready: (n: number) => (n <= 0 ? 'Ready the same day' : n === 1 ? 'Ready in 24 h' : `Ready in ${n} days`), express: (p: number) => `Express +${p}%`,
    trips: 'Pick-up and delivery', pro: 'Hotels and restaurants: monthly invoice', perKg: '/ kg', perM2: '/ m²',
    dropToday: 'Dropped off today', readyOn: 'ready', ch: ['Drop-off', 'Cleaning', 'Ready'], st: ['Dropped off', 'Being cleaned', 'Ready'], yourLinen: 'Your clothes',
    chDepotT: 'We come, or you come', chDepotTxt: 'At the counter, every item gets its tag and its number. You keep the ticket, with its QR.',
    chNetT: 'Prices, item by item', railHint: 'Slide along the rail', articles: (n: number) => `${n} item${n > 1 ? 's' : ''}`,
    chPretT: 'Ready, and you know it', find: 'Where are my clothes?', findTxt: 'The number on your ticket and the last 4 digits of your phone.',
    fNum: 'Ticket no.', fLast: 'Last 4 digits', fGo: 'See my order', fNo: 'No order found. Check the number and the digits.', fWait: 'Too many tries. Try again in a few minutes.',
    scanPickup: 'Scan with your phone to book a pick-up.', scanSite: 'Scan to keep our website on your phone.',
    ticket: 'Ticket', stamp: (n: number) => (n <= 0 ? 'Ready same day' : n === 1 ? 'Ready in 24 h' : `Ready in ${n * 24} h`), stampLong: (n: number) => (n <= 0 ? 'same day' : `${n} day${n > 1 ? 's' : ''}`),
    lExpress: 'Express', lPickup: 'Pick-up', lDelivery: 'Delivery', lPro: 'Hotels, restaurants', monthly: 'monthly invoice', freeW: 'free', ready2: 'Turnaround',
    trackT: 'Follow your clothes', trackL: ['A QR on your ticket: see where your order stands.', 'A WhatsApp when it is ready, with the amount.', 'No app, no account.'],
    phSteps: ['Dropped off', 'Being cleaned', 'Ready', 'Collected'], phPieces: '3 items', phMsg: 'Hello, your order is ready. See you soon!', phTitle: 'Your order',
    how: 'Without leaving home', steps: ['You choose the day and time', 'We come to your home or office', 'Your clothes come back clean and pressed'],
    stepsSub: (n: number, fee: string) => [fee ? `Pick-up: ${fee}` : 'Free pick-up', 'Home or office', n <= 0 ? 'The same day' : n === 1 ? 'In 24 h' : `In ${n} days`],
    track: 'Follow your order with the QR on your ticket, and get a WhatsApp when it is ready.',
    vat: 'Prices include VAT.', reviews: 'What our clients say', reviewsTxt: 'Read the reviews left on Google, or leave yours.', readReviews: 'See our Google reviews',
    hours: 'Opening hours', address: 'Address', route: 'Directions', call: 'Call', write: 'WhatsApp', closed: 'Closed', openNow: 'Open now', closedNow: 'Closed now',
    opensToday: 'Opens today', opensTomorrow: 'Opens tomorrow', opensOn: 'Opens {d}', powered: 'Website made with Amplify', in: 'in',
    svc: 'Services', svcT: 'Our services', svcK: 'What you can do with us',
    crT: 'Prepaid credit', crL: 'Top up once and we add a bonus. After that you drop off without reaching for your wallet.',
    crPay: 'You pay', crGet: 'You get', crBonus: 'Bonus', crFrom: 'from', crUpTo: (p: string) => `up to +${p}%`, lCredit: 'Prepaid credit',
    crSteps: (pin: boolean) => ['Top up at the counter, in cash or by card.', pin ? 'Choose your 4-digit code: it protects your credit.' : 'The credit is in your name and phone number.', 'Pay every drop-off with your credit. The balance is on your ticket.'],
    crNote: (m: number) => `The bonus is not paid out in cash.${m > 0 ? ` Your credit stays valid as long as you visit at least once every ${m} months.` : ''}`,
    howTo: 'How it works', card: 'Gift card',
    gfT: 'Give clean clothes', gfL: 'A card for the amount you choose, for a wedding, a birth or a farewell.',
    gfSteps: ['Buy the card at the counter, for any amount.', 'Give it with its code.', 'At their first drop-off the receiver gives the code: the amount goes on their credit.'],
    proT: 'Hotels, restaurants, companies', proL: 'Your business linen, with one point of contact.',
    proLines: (pk: boolean) => ['Prices that fit your volumes', 'One invoice a month, with every drop-off in detail', ...(pk ? ['Pick-up and delivery at your place'] : [])],
    proCta: 'Ask for a business account', proMsg: (nm: string) => `Hello ${nm}, I would like to open a business account for my company.`,
    days: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as Record<string, string>,
  },
  ar: {
    pickup: 'الاستلام من المنزل', pickupShort: 'الاستلام', prices: 'أسعارنا', infos: 'معلومات', photos: 'المصبنة', all: 'الكل', other: 'أخرى',
    ready: (n: number) => (n <= 0 ? 'جاهز في نفس اليوم' : n === 1 ? 'جاهز في 24 ساعة' : `جاهز في ${n} أيام`), express: (p: number) => `مستعجل +${p}٪`,
    trips: 'الاستلام والتوصيل', pro: 'الفنادق والمطاعم: فاتورة شهرية', perKg: '/ كلغ', perM2: '/ م²',
    dropToday: 'تودع اليوم', readyOn: 'واجد', ch: ['الإيداع', 'التنظيف', 'واجد'], st: ['تودع', 'كيتنقى', 'واجد'], yourLinen: 'حوايجك',
    chDepotT: 'نجيو عندك، ولا تجي عندنا', chDepotTxt: 'فالكونتوار، كل قطعة كتاخد الملصق والرقم ديالها. كتاخد الوصل مع الـQR.',
    chNetT: 'الأثمنة، قطعة بقطعة', railHint: 'دوز على طول الحمالة', articles: (n: number) => `${n} قطعة`,
    chPretT: 'واجد، وكتعرف', find: 'فين وصلو حوايجي؟', findTxt: 'رقم الوصل و4 الأرقام الأخيرة ديال التيليفون.',
    fNum: 'رقم الوصل', fLast: '4 الأرقام الأخيرة', fGo: 'شوف الإيداع', fNo: 'ما لقينا حتى إيداع. تأكد من الرقم والأرقام.', fWait: 'بزاف ديال المحاولات. عاود من بعد شوية.',
    scanPickup: 'سكاني بالتيليفون باش تطلب الاستلام.', scanSite: 'سكاني باش يبقى الموقع ديالنا فالتيليفون.',
    ticket: 'وصل', stamp: (n: number) => (n <= 0 ? 'واجد نفس النهار' : `واجد في ${n * 24} ساعة`), stampLong: (n: number) => (n <= 0 ? 'نفس النهار' : `${n} أيام`),
    lExpress: 'مستعجل', lPickup: 'الاستلام', lDelivery: 'التوصيل', lPro: 'الفنادق والمطاعم', monthly: 'فاتورة شهرية', freeW: 'بالمجان', ready2: 'المدة',
    trackT: 'تابع حوايجك', trackL: ['رمز QR على الوصل: كتشوف فين وصل الإيداع ديالك.', 'رسالة واتساب ملي يكون واجد، مع المبلغ.', 'بلا تطبيق، بلا حساب.'],
    phSteps: ['تودع', 'كيتنقى', 'واجد', 'تسلم'], phPieces: '3 قطع', phMsg: 'السلام، الإيداع ديالك واجد. مرحبا بيك!', phTitle: 'الإيداع ديالك',
    how: 'بدون ما تتنقل', steps: ['تختار النهار والساعة', 'نجيو عندك للدار ولا للخدمة', 'حوايجك كيرجعو نقيين ومكويين'],
    stepsSub: (n: number, fee: string) => [fee ? `الاستلام: ${fee}` : 'الاستلام بالمجان', 'الدار ولا الخدمة', n <= 0 ? 'نفس النهار' : n === 1 ? 'في 24 ساعة' : `في ${n} أيام`],
    track: 'تابع الإيداع ديالك بالـQR اللي على الوصل، وتوصلك رسالة واتساب ملي يكون واجد.',
    vat: 'الأسعار شاملة للضريبة.', reviews: 'ماذا يقول زبناؤنا', reviewsTxt: 'اقرأوا التقييمات على غوغل، أو اتركوا تقييمكم.', readReviews: 'تقييماتنا على غوغل',
    hours: 'أوقات العمل', address: 'العنوان', route: 'الاتجاهات', call: 'اتصل', write: 'واتساب', closed: 'مغلق', openNow: 'مفتوح الآن', closedNow: 'مغلق الآن',
    opensToday: 'يفتح اليوم', opensTomorrow: 'يفتح غدا', opensOn: 'يفتح {d}', powered: 'موقع من إنجاز Amplify', in: 'في',
    svc: 'الخدمات', svcT: 'خدماتنا', svcK: 'ما يمكنك القيام به عندنا',
    crT: 'الرصيد المسبق', crL: 'اشحن مرة واحدة ونضيف لك مكافأة. بعدها تودع ملابسك دون أن تخرج محفظتك.',
    crPay: 'تدفع', crGet: 'تحصل على', crBonus: 'المكافأة', crFrom: 'ابتداءً من', crUpTo: (p: string) => `حتى +${p}٪`, lCredit: 'الرصيد المسبق',
    crSteps: (pin: boolean) => ['اشحن رصيدك في المحل، نقداً أو بالبطاقة.', pin ? 'اختر رمزك من 4 أرقام: يحمي رصيدك.' : 'الرصيد باسمك ورقم هاتفك.', 'ادفع كل إيداع من رصيدك. الرصيد المتبقي مكتوب على وصلك.'],
    crNote: (m: number) => `المكافأة لا تُسترد نقداً.${m > 0 ? ` يبقى الرصيد صالحاً ما دمت تزورنا مرة واحدة على الأقل كل ${m} أشهر.` : ''}`,
    howTo: 'كيف يعمل', card: 'بطاقة هدية',
    gfT: 'أهدِ تنظيف الملابس', gfL: 'بطاقة بالمبلغ الذي تختاره، لعرس أو ولادة أو وداع.',
    gfSteps: ['اشترِ البطاقة في المحل بالمبلغ الذي تريده.', 'قدّمها مع رمزها.', 'في أول إيداع، يعطي المستفيد الرمز: يُضاف المبلغ إلى رصيده.'],
    proT: 'الفنادق والمطاعم والشركات', proL: 'ملابس ومفروشات مؤسستك، مع مخاطب واحد.',
    proLines: (pk: boolean) => ['أسعار تناسب كمياتكم', 'فاتورة واحدة كل شهر، مع تفاصيل كل إيداع', ...(pk ? ['الاستلام والتوصيل عندكم'] : [])],
    proCta: 'اطلب حساباً مهنياً', proMsg: (nm: string) => `السلام عليكم ${nm}، أرغب في فتح حساب مهني لمؤسستي.`,
    days: { mon: 'الإثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة', sat: 'السبت', sun: 'الأحد' } as Record<string, string>,
  },
};

const ICON: Record<string, string> = {
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19.5a1.5 1.5 0 1 0 0-.01M17 19.5a1.5 1.5 0 1 0 0-.01"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>',
  wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1a5 5 0 0 1-2.5-2.5l1-1-1-2z"/>',
  clock: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"/>',
  bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  hanger: '<path d="M12 7a2 2 0 1 1 2-2M12 7v2L3 16h18l-9-7"/>',
  building: '<path d="M5 21V4h10v17M15 9h4v12M9 8h2M9 12h2M9 16h2"/>',
  quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2h-2z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
// a drawn garment per category, found from its name (any language the shop wrote it in)
const GARMENT: Record<string, string> = {
  shirt: '<path d="M8 3l4 3 4-3 4 3-2 4-2-1v12H8V9l-2 1-2-4zM12 6v15"/>',
  suit: '<path d="M8 3l4 6 4-6 4 3v15H4V6zM12 9v12M8 3v5l4 1M16 3v5l-4 1"/>',
  caftan: '<path d="M9 3h6l1 4 4 14H4L8 7zM12 3v18M9 3l3 3 3-3"/>',
  dress: '<path d="M9 3h6l-1 5 5 13H5l5-13zM10 8h4"/>',
  trousers: '<path d="M7 3h10l1 18h-4l-2-11-2 11H6zM7 6h10"/>',
  duvet: '<path d="M3 7h18v11H3zM3 11c3 2 6-2 9 0s6-2 9 0M7 7V5M17 7V5"/>',
  rug: '<path d="M5 4h14v16H5zM8 7h8v10H8zM5 4l-2 1M5 20l-2-1M19 4l2 1M19 20l2-1"/>',
  scale: '<path d="M5 8h14l-2 12H7zM9 8a3 3 0 0 1 6 0M12 12v4"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  shoe: '<path d="M3 16v-5l5-1 3 3 9 1v4H3zM8 10V6M3 19h18"/>',
  needle: '<path d="M4 20L18 6M15 3l6 6M14 7l3 3M4 20c2-6 6-3 8-7"/>',
  hanger: '<path d="M12 7a2 2 0 1 1 2-2M12 7v2L3 16h18l-9-7"/>',
};
function garmentOf(cat: string) {
  const c = cat.toLowerCase();
  if (/chemise|haut|pull|shirt|top|قميص/.test(c)) return 'shirt';
  if (/costume|veste|suit|jacket|blazer|بذل|كوستيم/.test(c)) return 'suit';
  if (/tradition|djellab|caftan|kaftan|takchita|جلاب|قفطان|تقليد/.test(c)) return 'caftan';
  if (/femme|robe|dress|women|فستان|نساء/.test(c)) return 'dress';
  if (/bas|pantalon|jupe|trouser|pant|سروال/.test(c)) return 'trousers';
  if (/tapis|rug|carpet|زربي/.test(c)) return 'rug';
  if (/kilo|poids|kg|كيلو/.test(c)) return 'scale';
  if (/cuir|daim|leather|suede|sac|جلد/.test(c)) return 'bag';
  if (/chaussure|basket|shoe|sneaker|حذاء|صباط/.test(c)) return 'shoe';
  if (/retouche|couture|alteration|خياط/.test(c)) return 'needle';
  if (/maison|couette|linge|rideau|home|bedding|لحاف|دار/.test(c)) return 'duvet';
  return 'hanger';
}
const garment = (k: string) => `<svg class="g" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GARMENT[k]}</svg>`;
const icon = (n: string) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

function money(c: number, lang: Lang) {
  const n = (c / 100).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR', { maximumFractionDigits: 2 }).replace(/\u202f|\u00a0/g, ' ');
  return lang === 'ar' ? `${n} درهم` : `${n} DH`;
}
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16), c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `#${[c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}
function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16), l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.62 ? '#0E1726' : '#FFFFFF';
}

/** the hero film, served by this Pages project (public/media) on every host */
const HERO_FILM = '/media/pressing-hero';

export function renderPressing(d: PressingData, c: Ctx): string {
  const r = d.restaurant, langs = (r.languages?.length ? r.languages : ['fr']).filter(l => l in T) as Lang[];
  const lang = (langs.includes(c.lang as Lang) ? c.lang : langs[0] ?? 'fr') as Lang;
  const t = T[lang], rtl = lang === 'ar';
  const L = (x: I18n | undefined) => (x?.[lang] || langs.map(l => x?.[l]).find(Boolean) || x?.fr || '') as string;
  const accent = HEX.test(r.branding?.primary_color ?? '') ? r.branding.primary_color! : '#1E5BB8';
  const deep = shade(accent, 0.7), ink = inkOn(accent);
  const name = esc(r.name), tagline = L(r.branding?.tagline), about = L(d.site.about);
  const cover = safeUrl(r.branding?.cover_url), logo = safeUrl(r.branding?.logo_url);
  const q = (l: string) => (l === langs[0] ? '' : `?lang=${l}`), ql = q(lang), home = c.base || '/';
  const canonical = `${c.origin}${c.base}${ql}` || '/';
  const cfg = d.cfg ?? { express_pct: 0, ready_days: 2, pickup_online: false, pickup_fee_cents: 0, delivery_fee_cents: 0 };
  const pickupUrl = `${c.menuUrl}/${encodeURIComponent(r.slug)}?ramassage&lang=${lang}`;
  const place = [r.address, r.city].filter(Boolean).join(', ');
  const mapsUrl = safeUrl(d.site.maps_url) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name}, ${place}`)}`;
  const tel = (r.phone ?? '').replace(/[^\d+]/g, '');
  const wa = waNumber(d.site.whatsapp || r.phone);
  const reviews = safeUrl(d.site.reviews_url) || safeUrl(r.branding?.review_url);
  const open = isOpen(r.opening_hours, r.timezone, c.now);
  const nx = open === false ? nextOpening(r.opening_hours, r.timezone, c.now) : null;
  const nxLabel = nx ? (nx.off === 0 ? t.opensToday : nx.off === 1 ? t.opensTomorrow : t.opensOn.replace('{d}', t.days[nx.day])) : '';
  const arts = d.articles ?? [];
  // the services the shop switched on: credit (and gift cards with it), business clients
  const cr = d.credit && Array.isArray(d.credit.tiers) ? d.credit : null;
  const tiers = (cr?.tiers ?? []).filter(x => n(x.from_cents) > 0 && n(x.bonus_pct) > 0).sort((a, b) => n(a.from_cents) - n(b.from_cents)).slice(0, 5);
  const topPct = cr ? Math.max(0, ...tiers.map(x => n(x.bonus_pct))) : 0;
  const pct = (x: number) => String(Math.round(x * 100) / 100).replace('.', lang === 'en' ? '.' : ',');
  const hasSvc = !!cr || d.pro;
  const cats = [...new Set(arts.map(a => a.category || ''))];
  const gallery = (d.site.gallery ?? []).map(safeUrl).filter(Boolean).slice(0, 6);
  const title = `${r.name}${tagline ? ` · ${tagline}` : ` · ${t.ready(n(cfg.ready_days))}`}${r.city ? ` ${t.in} ${r.city}` : ''}`;
  const desc = (about || tagline || `${r.name}${r.city ? `, ${r.city}` : ''}. ${t.ready(n(cfg.ready_days))}.`).replace(/\s+/g, ' ').slice(0, 158);
  const todayKey = new Intl.DateTimeFormat('en-US', { timeZone: r.timezone, weekday: 'short' }).format(c.now ?? new Date()).toLowerCase().slice(0, 3);

  const ld = {
    '@context': 'https://schema.org', '@type': 'DryCleaningOrLaundry', name: r.name, url: `${c.origin}${c.base || '/'}`,
    ...(cover || logo ? { image: cover || logo } : {}), ...(r.phone ? { telephone: r.phone } : {}),
    ...(place ? { address: { '@type': 'PostalAddress', streetAddress: r.address ?? undefined, addressLocality: r.city ?? undefined, addressCountry: 'MA' } } : {}),
    openingHoursSpecification: Object.entries(r.opening_hours ?? {}).flatMap(([day, rs]) => (rs ?? []).map(([o, cl]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: SCHEMA_DAY[day], opens: o, closes: cl }))),
    makesOffer: arts.slice(0, 40).map(a => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: a.name }, price: (a.price_cents / 100).toFixed(0), priceCurrency: 'MAD' })),
    sameAs: [d.site.instagram, d.site.facebook, d.site.tiktok].map(safeUrl).filter(Boolean),
  };
  const fonts = `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Barlow+Condensed:wght@500;600;700&family=Manrope:wght@400;500;600;700${rtl ? '&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700' : ''}&display=swap`;

  const langLinks = langs.length > 1 ? `<div class="langs">${langs.map(l => `<a href="${esc(`${c.base || ''}${q(l) || `?lang=${l}`}`)}" class="${l === lang ? 'on' : ''}" hreflang="${l}">${l === 'ar' ? 'ع' : l.toUpperCase()}</a>`).join('')}</div>` : '';
  const primary = cfg.pickup_online ? `<a class="btn p" href="${esc(pickupUrl)}">${icon('truck')}${t.pickup}</a>` : tel ? `<a class="btn p" href="tel:${esc(tel)}">${icon('phone')}${t.call}</a>` : '';
  const second = wa ? `<a class="btn o" href="https://wa.me/${wa}" rel="noopener" target="_blank">${icon('wa')}${t.write}</a>` : '';

  const nav = `<header class="nav" id="top"><div class="w">
${logo ? `<img class="logo" src="${esc(logo)}" alt="" width="40" height="40">` : ''}<a class="brand" href="${esc(home + ql)}">${name}</a>
<nav class="links"><a href="#depot">${t.ch[0]}</a>${arts.length ? `<a href="#tarifs">${t.prices}</a>` : ''}<a href="#pret">${t.find}</a>${hasSvc ? `<a href="#services">${t.svc}</a>` : ''}<a href="#infos">${t.infos}</a></nav>
${langLinks}${cfg.pickup_online ? `<a class="btn p sm" href="${esc(pickupUrl)}">${t.pickupShort}</a>` : ''}
</div></header>`;

  // live: dropped off today, ready on that day (the same rule as the till: today + the days to be ready)
  const today = new Date((c.now ?? new Date()).toLocaleString('en-US', { timeZone: r.timezone }));
  const due = new Date(today); due.setDate(due.getDate() + Math.max(0, n(cfg.ready_days)));
  // a closed day is no pick-up day: the next open one
  for (let k = 0; k < 7 && Object.keys(r.opening_hours ?? {}).length && !(r.opening_hours?.[DAYS[(due.getDay() + 6) % 7]] ?? []).length; k++) due.setDate(due.getDate() + 1);
  const dueLabel = due.toLocaleDateString(lang === 'ar' ? 'ar-MA-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });

  // the hero is the shop's ticket: what a client keeps in his pocket, here with the shop's promise on it
  const tline = (k: string, v: string, cls = '') => `<li class="${cls}"><span>${k}</span><span class="dots" aria-hidden="true"></span><b>${v}</b></li>`;
  const lines = [
    tline(t.dropToday, `${t.readyOn} ${esc(dueLabel)}`, 'live'),
    n(cfg.express_pct) > 0 ? tline(t.lExpress, `+${n(cfg.express_pct)} %`) : '',
    cfg.pickup_online || n(cfg.pickup_fee_cents) > 0 ? tline(t.lPickup, n(cfg.pickup_fee_cents) > 0 ? money(n(cfg.pickup_fee_cents), lang) : t.freeW) : '',
    n(cfg.delivery_fee_cents) > 0 ? tline(t.lDelivery, money(n(cfg.delivery_fee_cents), lang)) : '',
    d.pro ? tline(t.lPro, t.monthly) : '',
    topPct ? tline(t.lCredit, esc(t.crUpTo(pct(topPct)))) : '',
  ].filter(Boolean).join('');
  // the QR at the bottom of the ticket, as on a real one: it opens the pick-up page (or this site on the phone)
  const tkQr = qrSvg(cfg.pickup_online ? pickupUrl : `${c.origin}${c.base || '/'}${ql}`, cfg.pickup_online ? t.pickup : r.name);
  const hero = `<section class="hero has-cover${cover ? '' : ' has-film'}">
${cover ? `<img class="cover" src="${esc(cover)}" alt="" fetchpriority="high">`
    // no photo of their own yet: a short film of a pressing, muted and looping (the shop's cover photo always wins)
    : `<video class="cover film" src="${HERO_FILM}.mp4" poster="${HERO_FILM}.jpg" autoplay muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>`}
<div class="w hin">
<div class="slot" aria-hidden="true"></div>
<article class="ticket">
<span class="hole" aria-hidden="true"></span>
<p class="tk-h"><span>${t.ticket}</span><span>${esc(r.city ?? '')}</span></p>
<p class="kick">${open !== null ? `<span class="dot${open ? '' : ' off'}"></span>` : ''}${esc(open === true ? t.openNow : open === false ? (nxLabel || t.closedNow) : '')}</p>
<h1>${name}</h1>${tagline ? `<p class="tag" dir="auto">${esc(tagline)}</p>` : ''}
<span class="stamp">${esc(t.stamp(n(cfg.ready_days)))}</span>
<ul class="tl">${lines}</ul>
${tkQr ? `<div class="tk-f">${tkQr}<p>${cfg.pickup_online ? t.scanPickup : t.scanSite}</p></div>` : ''}
</article>
<div class="cta">${primary}${second}</div>
</div></section>`;

  const aboutBlock = about ? `<section class="about w"><p>${esc(about)}</p></section>` : '';
  const fee = n(cfg.pickup_fee_cents) > 0 ? money(n(cfg.pickup_fee_cents), lang) : '';
  const subs = t.stepsSub(n(cfg.ready_days), fee);
  const kick = (i: number) => `<p class="chk"><span>${i + 1}</span>${t.ch[i]}</p>`;

  // chapter 1: the drop-off (or the pick-up at home)
  const ch1 = `<section class="chap" id="depot" data-s="0">${kick(0)}<h2>${cfg.pickup_online ? t.how : t.chDepotT}</h2>
${cfg.pickup_online ? `<ol class="how">${t.steps.map((x, i) => `<li><span class="nb">${i + 1}</span><p class="st">${esc(x)}</p><p class="ss">${esc(subs[i])}</p></li>`).join('')}</ol>
<div class="cta"><a class="btn p" href="${esc(pickupUrl)}">${icon('truck')}${t.pickup}</a></div>` : `<p class="lead-t">${t.chDepotTxt}</p>`}</section>`;

  // chapter 2: the prices, the categories hang on a rail
  const unit = (u: string) => (u === 'kg' ? ` <small>${t.perKg}</small>` : u === 'm2' ? ` <small>${t.perM2}</small>` : '');
  const row = (a: PressingData['articles'][number]) => `<li class="pr"><span class="pn">${esc(a.name)}</span><span class="lead" aria-hidden="true"></span><span class="pp" dir="ltr">${money(a.price_cents, lang)}${unit(a.unit)}</span></li>`;
  const hook = '<svg class="hook" viewBox="0 0 60 34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M30 13a5 5 0 1 0-5-5M30 13v4L4 32h52L30 17"/></svg>';
  const hanger = (k: string, label: string, count: number, on = false) => `<button class="hg${on ? ' on' : ''}" role="tab" aria-selected="${on}" data-c="${esc(k)}">${hook}<span class="hg-c">${garment(k === '*' ? 'hanger' : garmentOf(k))}<b>${esc(label)}</b><small>${t.articles(count)}</small></span></button>`;
  const ch2 = arts.length ? `<section class="chap" id="tarifs" data-s="1">${kick(1)}<h2>${t.chNetT}</h2>
${cats.length > 1 ? `<div class="rail" role="tablist" aria-label="${esc(t.prices)}"><span class="rod" aria-hidden="true"></span>${hanger('*', t.all, arts.length, true)}${cats.map(k => hanger(k, k || t.other, arts.filter(a => (a.category || '') === k).length)).join('')}</div><p class="hint">${t.railHint}</p>` : ''}
<div class="pg">${cats.map(k => `<div class="cat tagc" data-cat="${esc(k)}"><span class="hole" aria-hidden="true"></span><h3 class="ct">${garment(garmentOf(k))}${esc(k || t.other)}</h3><ul>${arts.filter(a => (a.category || '') === k).map(row).join('')}</ul></div>`).join('')}</div>
<p class="vat">${t.vat}${n(cfg.express_pct) > 0 ? ` ${t.express(n(cfg.express_pct))}.` : ''}</p></section>` : '';

  // chapter 3: ready, the tracking page on a phone, and "where are my clothes?"
  const ch3 = `<section class="chap" id="pret" data-s="2">${kick(2)}<h2>${t.chPretT}</h2><div class="tr-g">
<div><ul class="tr-l">${t.trackL.map((x, i) => `<li><span class="nb">${icon(['qr', 'wa', 'check'][i])}</span>${esc(x)}</li>`).join('')}</ul>
<form class="find" novalidate><h3>${t.find}</h3><p>${t.findTxt}</p>
<div class="fr"><input name="n" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="${t.fNum}" aria-label="${t.fNum}" dir="ltr"><input name="d" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="${t.fLast}" aria-label="${t.fLast}" dir="ltr"></div>
<button class="btn p" type="submit">${icon('check')}${t.fGo}</button><p class="fm" role="status"></p></form></div>
<div class="phone" aria-hidden="true"><div class="ph-s">
<p class="ph-n">${name}</p><p class="ph-k">${t.phTitle}</p><p class="ph-big" dir="ltr">N° 1042</p><p class="ph-k">${t.phPieces}</p>
<ol class="ph-steps">${t.phSteps.map((x, i) => `<li style="--i:${i}"><span class="ph-d"></span>${esc(x)}</li>`).join('')}</ol>
<p class="ph-wa">${icon('wa')}${esc(t.phMsg)}</p>
</div></div></div></section>`;

  // the ticket that travels with the reader: its stamp follows the chapters
  const story = `<div class="story w"><aside class="mini" aria-hidden="true"><div class="mt"><span class="hole"></span><p class="mt-k">${t.yourLinen}</p><p class="mt-n">${name}</p>
<span class="mt-s" data-st='${esc(JSON.stringify(t.st))}'>${esc(t.st[0])}</span><ol class="mt-p">${t.ch.map((x, i) => `<li data-i="${i}">${esc(x)}</li>`).join('')}</ol></div></aside>
<div class="chaps">${ch1}${ch2}${ch3}</div></div>`;

  // the services: what it is, and what the client does (numbered, as at the counter)
  const steps = (xs: string[]) => `<ol class="sv-st">${xs.map((x, i) => `<li><span class="nb">${i + 1}</span><p>${esc(x)}</p></li>`).join('')}</ol>`;
  const credit = cr ? `<article class="sv sv-cr" id="credit"><div class="sv-tx"><h3>${t.crT}</h3><p class="sv-l">${t.crL}</p><p class="sv-h">${t.howTo}</p>${steps(t.crSteps(cr.pin !== false))}
<p class="sv-n">${esc(t.crNote(n(cr.expiry_months)))}</p></div>
${tiers.length ? `<div class="rcpt"><span class="hole" aria-hidden="true"></span><p class="tk-h"><span>${t.lCredit}</span><span>${name}</span></p><table class="ct-t"><thead><tr><th>${t.crPay}</th><th>${t.crBonus}</th><th>${t.crGet}</th></tr></thead><tbody>${tiers.map(x =>
      `<tr><td dir="ltr">${money(n(x.from_cents), lang)}</td><td dir="ltr"><em>+${esc(pct(n(x.bonus_pct)))} %</em></td><td dir="ltr"><b>${money(n(x.from_cents) + Math.round(n(x.from_cents) * n(x.bonus_pct) / 100), lang)}</b></td></tr>`).join('')}</tbody></table><span class="stamp">${esc(t.crUpTo(pct(topPct)))}</span></div>` : ''}</article>` : '';
  const gift = cr && cr.gift !== false ? `<article class="sv sv-gf"><div class="gcard" aria-hidden="true"><span class="rib"></span><p class="gc-k">${t.card}</p><p class="gc-n">${name}</p><p class="gc-c" dir="ltr">•••• ••••</p></div>
<h3>${t.gfT}</h3><p class="sv-l">${t.gfL}</p><p class="sv-h">${t.howTo}</p>${steps(t.gfSteps)}</article>` : '';
  const proWa = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(t.proMsg(r.name))}` : '';
  const pro = d.pro ? `<article class="sv sv-pro"><span class="sv-i">${icon('building')}</span><h3>${t.proT}</h3><p class="sv-l">${t.proL}</p>
<ul class="sv-ck">${t.proLines(cfg.pickup_online).map(x => `<li>${icon('check')}${esc(x)}</li>`).join('')}</ul>
${proWa ? `<a class="btn p" href="${esc(proWa)}" rel="noopener" target="_blank">${icon('wa')}${t.proCta}</a>` : tel ? `<a class="btn o" href="tel:${esc(tel)}">${icon('phone')}${t.call}</a>` : ''}</article>` : '';
  const services = hasSvc ? `<section class="sec w svc" id="services"><p class="chk">${t.svcK}</p><h2>${t.svcT}</h2>${credit}${gift || pro ? `<div class="sv-g${gift && pro ? ' two' : ''}">${gift}${pro}</div>` : ''}</section>` : '';

  const galleryBlock = gallery.length ? `<section class="sec w gal"><h2>${t.photos}</h2><div class="gg">${gallery.map((u, i) => `<img src="${esc(u)}" alt="${esc(`${r.name} ${i + 1}`)}" loading="lazy">`).join('')}</div></section>` : '';
  const reviewsBlock = reviews ? `<section class="sec w rev"><div class="rv-c"><span class="rq">${icon('quote')}</span>
<h2>${t.reviews}</h2><p>${t.reviewsTxt}</p><div class="cta"><a class="btn p" href="${esc(reviews)}" rel="noopener" target="_blank">${t.readReviews}</a></div></div></section>` : '';

  const hoursRows = DAYS.map(k => {
    const rs = r.opening_hours?.[k] ?? [];
    return `<tr class="${k === todayKey ? 'today' : ''}"><th>${t.days[k]}</th><td dir="ltr">${rs.length ? rs.map(([a, b]) => `${a}–${b}`).join(', ') : `<span class="off">${t.closed}</span>`}</td></tr>`;
  }).join('');
  const infos = `<section class="sec w infos" id="infos"><h2>${t.infos}</h2><div class="ig">
<div class="box"><h3>${icon('clock')}${t.hours}</h3><table>${hoursRows}</table></div>
<div class="box"><h3>${icon('pin')}${t.address}</h3>${place ? `<p>${esc(place)}</p>` : ''}
<div class="acts"><a class="btn o" href="${esc(mapsUrl)}" rel="noopener" target="_blank">${icon('pin')}${t.route}</a>${tel ? `<a class="btn o" href="tel:${esc(tel)}">${icon('phone')}${t.call}</a>` : ''}${wa ? `<a class="btn o" href="https://wa.me/${wa}" rel="noopener" target="_blank">${icon('wa')}${t.write}</a>` : ''}</div>
<p class="soc">${[['Instagram', d.site.instagram], ['Facebook', d.site.facebook], ['TikTok', d.site.tiktok]].filter(([, u]) => safeUrl(u)).map(([nn, u]) => `<a href="${esc(u)}" rel="noopener" target="_blank">${nn}</a>`).join('')}</p></div>
</div></section>`;

  const bar = cfg.pickup_online || tel ? `<div class="bar">${cfg.pickup_online ? `<a class="btn p" href="${esc(pickupUrl)}">${icon('truck')}${t.pickupShort}</a>` : ''}${tel ? `<a class="btn ${cfg.pickup_online ? 'o' : 'p'}" href="tel:${esc(tel)}">${icon('phone')}${t.call}</a>` : ''}</div>` : '';

  const cfgJs = JSON.stringify({ e: `${c.base}/e`, f: `${c.base}/suivi`, m: c.menuUrl, slug: r.slug, no: t.fNo, wait: t.fWait }).replace(/</g, '\\u003c');
  const js = `<script>(()=>{const F=document.querySelector('.film');if(F&&(matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection||{}).saveData))F.pause();const C=${cfgJs},S='v:'+C.slug;const s=k=>{try{navigator.sendBeacon?navigator.sendBeacon(C.e,k):fetch(C.e,{method:'POST',body:k,keepalive:true})}catch(e){}};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window;
if(!navigator.webdriver){let seen=0;try{seen=sessionStorage.getItem(S);sessionStorage.setItem(S,1)}catch(e){}if(!seen)s('view');
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.href;if(h.startsWith('tel:'))s('call');else if(/google\\.[a-z.]+\\/maps|maps\\.app\\.goo\\.gl|goo\\.gl\\/maps/.test(h))s('directions');else if(h.startsWith(C.m))s('book')},true)}
const nv=document.querySelector('.nav');addEventListener('scroll',()=>nv.classList.toggle('solid',scrollY>40),{passive:true});
const hg=[...document.querySelectorAll('.hg')];hg.forEach(b=>b.addEventListener('click',()=>{hg.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});if(!still){b.classList.remove('swing');void b.offsetWidth;b.classList.add('swing')}document.querySelectorAll('.cat').forEach(k=>k.hidden=b.dataset.c!=='*'&&k.dataset.cat!==b.dataset.c)}));
const ph=document.querySelector('.phone');if(ph){if(!IO||still)ph.classList.add('in');else{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){ph.classList.add('in');o.disconnect()}}),{threshold:.4});o.observe(ph)}}
const mt=document.querySelector('.mt-s'),mini=document.querySelector('.mini');if(mt&&IO){const L=JSON.parse(mt.dataset.st);let cur=0;const go=i=>{if(i===cur)return;cur=i;mt.textContent=L[i];mini.dataset.s=i;if(!still){mt.classList.remove('thunk');void mt.offsetWidth;mt.classList.add('thunk')}};
const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)go(+e.target.dataset.s)}),{rootMargin:'-45% 0px -50% 0px'});document.querySelectorAll('.chap').forEach(x=>o.observe(x));
const v=new IntersectionObserver(es=>es.forEach(e=>mini.classList.toggle('show',e.isIntersecting)),{rootMargin:'-80px 0px -40% 0px'});v.observe(document.querySelector('.chaps'))}
const f=document.querySelector('.find');if(f)f.addEventListener('submit',async e=>{e.preventDefault();const m=f.querySelector('.fm'),nn=f.n.value.replace(/\\D/g,''),dd=f.d.value.replace(/\\D/g,'');if(!nn||dd.length!==4){m.textContent=C.no;return}
m.textContent='…';try{const r=await fetch(C.f,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n:+nn,d:dd})});const x=await r.json();if(x.token){location.href=C.m+'/'+encodeURIComponent(C.slug)+'?suivi='+x.token;return}m.textContent=r.status===429?C.wait:C.no}catch(err){m.textContent=C.no}})})()</script>`;

  return `<!doctype html><html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}">
${d.noindex ? '<meta name="robots" content="noindex">' : ''}${langs.map(l => `<link rel="alternate" hreflang="${l}" href="${esc(`${c.origin}${c.base}${q(l)}`)}">`).join('')}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${cover ? `<meta property="og:image" content="${esc(cover)}">` : ''}
<meta name="theme-color" content="#001E3E">${logo ? `<link rel="icon" href="${esc(logo)}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fonts}" rel="stylesheet">
${cover ? `<link rel="preload" as="image" href="${esc(cover)}" fetchpriority="high">` : ''}
<style>${css(accent, deep, ink, rtl)}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>
${nav}<main>${hero}${aboutBlock}${story}${services}${galleryBlock}${reviewsBlock}${infos}</main>
<footer class="foot w"><span>© ${name}</span><a href="https://www.amplifygrowthstudio.com${lang === 'en' ? '/en/dry-cleaners' : lang === 'ar' ? '/ar/pressing' : '/pressing'}/" rel="noopener">${t.powered}</a></footer>${bar}${js}</body></html>`;
}
const n = (x: unknown) => Number(x ?? 0);

function css(accent: string, deep: string, ink: string, rtl: boolean) {
  // Amplify Night: the navy and the green of the Amplify apps; the shop's own colour lives on its ticket
  const disp = rtl ? '"IBM Plex Sans Arabic", sans-serif' : '"Bricolage Grotesque", Manrope, sans-serif';
  const sans = rtl ? '"IBM Plex Sans Arabic", Manrope, sans-serif' : 'Manrope, system-ui, sans-serif';
  const cond = rtl ? '"IBM Plex Sans Arabic", sans-serif' : '"Barlow Condensed", "Arial Narrow", sans-serif';
  const s = rtl ? 'right' : 'left', e = rtl ? 'left' : 'right';
  return `:root{--a:${accent};--ad:${deep};--ai:${ink};--bg:#001E3E;--bg2:#062A52;--card:#0A3260;--paper:#FFFDF8;--ink:#0E1726;--tx:#EAF2FB;--mut:#9DB2CB;--line:rgba(255,255,255,.12);--g:#05B962;--gi:#00140A}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}body{background:var(--bg);color:var(--tx);font:400 17px/1.6 ${sans};padding-bottom:84px;overflow-x:hidden}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}.w{max-width:1160px;margin:0 auto;padding:0 20px}.i{width:18px;height:18px;flex:none}
.nav{position:fixed;inset:0 0 auto;z-index:40;transition:background .25s,box-shadow .25s}.nav .w{display:flex;align-items:center;gap:14px;height:68px}
.nav.solid{background:rgba(0,30,62,.86);backdrop-filter:blur(14px);box-shadow:0 1px 0 var(--line)}
.logo{width:40px;height:40px;border-radius:12px;object-fit:cover}.brand{font:700 22px/1 ${disp};margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.links{display:none;gap:22px;font-weight:600;font-size:15px;color:var(--mut)}.links a:hover{color:var(--tx)}
.langs{display:flex;gap:2px;background:rgba(255,255,255,.08);border-radius:99px;padding:3px}.langs a{padding:4px 10px;border-radius:99px;font-size:13px;font-weight:700;color:var(--mut)}.langs a.on{background:var(--tx);color:var(--bg)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:52px;padding:0 24px;border-radius:14px;font-weight:700;font-size:16px;transition:transform .15s,background .2s,box-shadow .2s}
.btn:active{transform:scale(.97)}.btn.p{background:var(--g);color:var(--gi);box-shadow:0 10px 30px -10px rgba(5,185,98,.6)}.btn.p:hover{background:#0AD173}.btn.o{background:rgba(255,255,255,.06);color:var(--tx);box-shadow:inset 0 0 0 1.5px var(--line)}.btn.sm{min-height:40px;padding:0 16px;font-size:14px}
.hero{position:relative;padding:104px 0 64px;overflow:hidden;background:radial-gradient(60% 50% at 50% 30%,rgba(5,185,98,.16),transparent 70%),radial-gradient(80% 60% at 90% 0%,rgba(30,91,184,.35),transparent 70%),var(--bg)}
.hero::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 72px);mask:linear-gradient(to bottom,#000,transparent 85%)}
.hero .cover{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.35}.hero .film{opacity:.55}.hero.has-film::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,30,62,.6),rgba(0,30,62,.25) 45%,var(--bg))}.hin{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center}
.slot{width:min(580px,94%);height:14px;border-radius:99px;background:#000A15;box-shadow:inset 0 3px 8px rgba(0,0,0,.8),0 1px 0 rgba(255,255,255,.08)}
.ticket{--cut:radial-gradient(circle at 10px 0,transparent 9px,#000 9.5px);position:relative;width:min(520px,88%);margin-top:-7px;background:var(--paper);color:var(--ink);padding:34px 28px 24px;
border-radius:0 0 6px 6px;box-shadow:0 40px 80px -30px rgba(0,0,0,.8),0 0 80px -20px rgba(5,185,98,.35);-webkit-mask:var(--cut) 0 100%/20px 12px repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 11px) no-repeat;mask:var(--cut) 0 100%/20px 12px repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 11px) no-repeat;
transform-origin:top;animation:print 1.2s cubic-bezier(.2,.8,.2,1) both .15s}
@keyframes print{from{transform:translateY(-60%);clip-path:inset(60% 0 0 0)}to{transform:none;clip-path:inset(0 0 0 0)}}
.ticket .hole{position:absolute;top:16px;${e}:22px;width:16px;height:16px;border-radius:50%;background:var(--bg);box-shadow:inset 0 2px 3px rgba(0,0,0,.5)}
.tk-h{display:flex;justify-content:space-between;gap:12px;font:600 13px ${cond};letter-spacing:.12em;text-transform:uppercase;color:#6B7688;padding-inline-end:28px}
.ticket .kick{display:flex;align-items:center;gap:8px;margin-top:14px;font:600 14px ${sans};color:#0B7A45;min-height:1em}.ticket .kick .dot{width:8px;height:8px;border-radius:50%;background:var(--g);box-shadow:0 0 0 0 rgba(5,185,98,.6);animation:pulse 2s infinite}.ticket .kick .dot.off{background:#C2410C;animation:none}
@keyframes pulse{70%{box-shadow:0 0 0 8px rgba(5,185,98,0)}100%{box-shadow:0 0 0 0 rgba(5,185,98,0)}}
.ticket h1{font:800 clamp(44px,9vw,84px)/.92 ${disp};letter-spacing:-.03em;margin-top:6px;overflow-wrap:anywhere}.ticket .tag{font:500 18px/1.35 ${sans};color:#5B6678;margin-top:10px;max-width:30ch}
.stamp{display:inline-block;margin-top:18px;padding:6px 14px;border:2.5px solid var(--a);border-radius:8px;color:var(--a);font:700 20px/1.1 ${cond};letter-spacing:.06em;text-transform:uppercase;transform:rotate(-4deg);opacity:.92}
.tl{list-style:none;margin-top:20px;border-top:1.5px dashed rgba(14,23,38,.25);padding-top:12px}.tl li{display:flex;align-items:baseline;gap:10px;padding:5px 0;font:500 16px ${sans}}
.tl li.live b{color:#0B7A45}.tl b{font:600 20px/1.15 ${cond};text-align:end;max-width:58%;unicode-bidi:plaintext}.dots{flex:1;border-bottom:1.5px dotted rgba(14,23,38,.3);transform:translateY(-4px);min-width:16px}
.tk-f{display:flex;align-items:center;gap:14px;margin-top:18px;padding-top:16px;border-top:1.5px dashed rgba(14,23,38,.25)}.tk-f .qr{width:84px;height:84px;flex:none;color:var(--ink)}.tk-f p{font:600 15px/1.35 ${sans};color:#5B6678;max-width:22ch}
.hero .cta{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:28px}
.about{padding:72px 20px 0}.about p{font:500 clamp(24px,3.2vw,38px)/1.3 ${disp};max-width:30ch;letter-spacing:-.01em}
.story{position:relative;padding-top:24px}
.mini{position:sticky;top:68px;z-index:30;margin:0 -20px;padding:10px 20px;background:rgba(0,30,62,.9);backdrop-filter:blur(14px);box-shadow:0 1px 0 var(--line);opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s;pointer-events:none}
.mini.show{opacity:1;transform:none}.mt{display:flex;align-items:center;gap:12px}.mt .hole,.mt-k,.mt-p{display:none}.mt-n{font:700 16px ${disp};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.mt-s{flex:none;padding:3px 10px;border:2px solid var(--g);border-radius:6px;color:var(--g);font:700 16px/1.2 ${cond};letter-spacing:.06em;text-transform:uppercase;transform:rotate(-3deg)}
.mt-s.thunk{animation:thunk .45s cubic-bezier(.3,1.6,.5,1)}@keyframes thunk{0%{transform:rotate(-3deg) scale(1.6);opacity:0}100%{transform:rotate(-3deg) scale(1);opacity:1}}
.chap{padding:64px 0 8px;scroll-margin-top:130px}.chap h2,.sec h2{font:800 clamp(38px,6vw,64px)/.98 ${disp};letter-spacing:-.03em;margin-bottom:26px}
.chk{display:flex;align-items:center;gap:10px;margin-bottom:14px;font:700 14px ${sans};color:var(--g);letter-spacing:.04em}.chk span{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(5,185,98,.14);font:800 15px ${disp}}
.lead-t{font-size:20px;color:var(--mut);max-width:44ch}
.how{list-style:none;display:grid;gap:12px}.how li{background:var(--card);border-radius:22px;padding:22px;box-shadow:inset 0 0 0 1px var(--line);display:grid;grid-template-columns:auto 1fr;column-gap:16px;align-items:center}
.nb{grid-row:span 2;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--g);color:var(--gi);font:800 22px ${disp}}.st{font-weight:700;font-size:18px;line-height:1.3}.ss{color:var(--mut);font-size:15px}
.chap .cta{margin-top:20px}
.rail{position:relative;display:flex;gap:14px;overflow-x:auto;padding:4px 20px 18px;scroll-padding-inline:20px;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -20px;background:linear-gradient(#C9D6E6,#7D8FA6) 0 13px/100% 5px no-repeat local}.rail::-webkit-scrollbar{display:none}
.rod{display:none}
.hg{position:relative;flex:none;scroll-snap-align:start;border:0;background:none;color:var(--tx);cursor:pointer;display:flex;flex-direction:column;align-items:center;transform-origin:50% 8px;font:inherit}
.hook{width:60px;height:34px;color:#B7C5D8;margin-bottom:-2px;position:relative;z-index:1}
.hg-c{display:flex;flex-direction:column;align-items:center;gap:6px;width:124px;padding:16px 10px 14px;border-radius:14px 14px 20px 20px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);transition:background .2s,box-shadow .2s,transform .2s}
.hg-c .g{width:34px;height:34px;color:var(--mut)}.hg-c b{font:700 15px/1.2 ${sans};text-align:center}.hg-c small{font-size:12px;color:var(--mut)}
.hg:hover .hg-c{transform:translateY(-2px)}.hg.on .hg-c{background:var(--paper);color:var(--ink);box-shadow:0 14px 30px -12px rgba(0,0,0,.7)}.hg.on .g{color:var(--a)}.hg.on small{color:#5B6678}
.hg.swing{animation:swing 1s ease}@keyframes swing{0%{transform:rotate(0)}20%{transform:rotate(7deg)}45%{transform:rotate(-5deg)}70%{transform:rotate(2.5deg)}100%{transform:rotate(0)}}
.hint{color:var(--mut);font-size:13px;margin:-6px 0 14px}
.tagc{position:relative;background:var(--paper);color:var(--ink);border-radius:8px 22px 22px 22px;padding:22px 22px 8px;margin-bottom:16px;box-shadow:0 20px 40px -24px rgba(0,0,0,.8)}
.tagc .hole{position:absolute;top:14px;${e}:16px;width:12px;height:12px;border-radius:50%;background:var(--bg)}
.ct{display:flex;align-items:center;gap:10px;font:700 18px ${disp};margin:0 0 6px}.ct .g{width:30px;height:30px;padding:4px;border-radius:9px;background:color-mix(in srgb,var(--a) 12%,transparent);color:var(--ad)}
.cat[hidden]{display:none}.pg ul{list-style:none}.pr{display:flex;align-items:baseline;gap:12px;padding:11px 0;border-bottom:1px solid rgba(14,23,38,.1)}.pr:last-child{border-bottom:0}.pn{font-weight:600}
.lead{flex:1;border-bottom:1.5px dotted rgba(14,23,38,.25);transform:translateY(-4px);min-width:20px}.pp{font:600 22px ${cond};white-space:nowrap}.pp small{font:600 13px ${sans};color:#5B6678}
.vat{margin-top:6px;color:var(--mut);font-size:14px}
.tr-g{display:grid;gap:36px;align-items:start}.tr-l{list-style:none;display:grid;gap:14px}.tr-l li{display:flex;gap:14px;align-items:center;font-weight:600;font-size:18px;line-height:1.35}
.tr-l .nb{grid-row:auto;flex:none;width:40px;height:40px;border-radius:12px;background:rgba(5,185,98,.14);color:var(--g)}
.find{margin-top:28px;background:var(--card);border-radius:22px;padding:22px;box-shadow:inset 0 0 0 1px var(--line)}.find h3{font:700 22px ${disp}}.find>p{color:var(--mut);font-size:15px;margin:4px 0 14px}
.fr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.fr input{height:52px;border:0;border-radius:14px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--tx);font:700 20px ${cond};letter-spacing:.06em;padding:0 14px;min-width:0}
.fr input::placeholder{font:500 14px ${sans};letter-spacing:0;color:var(--mut)}.fr input:focus{outline:none;box-shadow:inset 0 0 0 2px var(--g)}.find .btn{width:100%}.fm{min-height:1.4em;margin-top:10px;font-size:14px;color:#FBBF24}
.phone{justify-self:center;width:270px;border-radius:42px;padding:12px;background:#000A15;box-shadow:0 40px 80px -30px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.08),0 0 90px -30px rgba(5,185,98,.45)}
.ph-s{border-radius:31px;background:var(--paper);color:var(--ink);padding:28px 22px 22px;min-height:470px}.ph-n{font:700 15px ${sans}}.ph-k{margin-top:16px;font-size:13px;color:#5B6678}.ph-k+.ph-k{margin-top:2px}
.ph-big{font:700 46px/1 ${cond};letter-spacing:-.01em}.ph-steps{list-style:none;margin-top:18px}.ph-steps li{position:relative;display:flex;align-items:center;gap:12px;padding:0 0 22px;font-weight:600;color:#8C96A6}
.ph-steps li:not(:last-child)::after{content:"";position:absolute;${s}:10px;top:22px;width:2px;height:22px;background:rgba(14,23,38,.12)}
.ph-d{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(14,23,38,.15);background:#fff}
.phone.in .ph-steps li:nth-child(-n+3){animation:lit .5s ease both;animation-delay:calc(var(--i) * .7s + .3s)}
.phone.in .ph-steps li:nth-child(-n+3) .ph-d{animation:dot .5s ease both;animation-delay:calc(var(--i) * .7s + .3s)}
@keyframes lit{to{color:var(--ink)}}@keyframes dot{to{background:var(--g);box-shadow:0 0 0 4px rgba(5,185,98,.22)}}
.ph-wa{display:flex;gap:8px;align-items:flex-start;margin-top:4px;padding:10px 12px;border-radius:14px 14px 14px 4px;background:#DCF8C6;color:#0E1726;font-size:13px;line-height:1.4;opacity:0;transform:translateY(8px)}
.ph-wa .i{width:16px;height:16px;color:#25D366;margin-top:1px}.phone.in .ph-wa{animation:pop .5s ease both 2.4s}@keyframes pop{to{opacity:1;transform:none}}
.sec{padding:80px 20px 0}
.gg{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}.gg img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px}
.rev .rv-c{background:linear-gradient(140deg,var(--g),#039A51);color:var(--gi);border-radius:28px;padding:44px 28px}.rev h2{margin-bottom:12px}.rev p{max-width:46ch;opacity:.85}.rev .cta{margin-top:24px}.rev .btn.p{background:var(--gi);color:#fff;box-shadow:none}
.rq{display:block;margin-bottom:14px}.rq .i{width:36px;height:36px;opacity:.85}
.ig{display:grid;gap:16px}.box{background:var(--card);border-radius:24px;padding:26px;box-shadow:inset 0 0 0 1px var(--line)}.box h3{display:flex;align-items:center;gap:10px;font:700 17px ${sans};margin-bottom:14px}
table{width:100%;border-collapse:collapse}th,td{padding:8px 0;border-bottom:1px solid var(--line);text-align:start;font-weight:500}th{text-transform:capitalize;color:var(--mut);font-weight:600}td{text-align:end}
tr.today th,tr.today td{color:var(--g);font-weight:800}.off{color:var(--mut)}.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.soc{display:flex;gap:16px;margin-top:16px;font-weight:700;color:var(--g)}
.foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;padding:56px 20px 32px;color:var(--mut);font-size:14px}.foot a{text-decoration:underline;text-underline-offset:3px}
.bar{position:fixed;inset:auto 0 0;z-index:40;display:flex;gap:8px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:rgba(0,30,62,.92);backdrop-filter:blur(14px);box-shadow:0 -1px 0 var(--line)}.bar .btn{flex:1;min-height:50px;padding:0 10px;font-size:15px;white-space:nowrap}
@media (min-width:760px){.hero{padding:124px 0 84px}.ticket{padding:44px 44px 30px}body{padding-bottom:0}.bar{display:none}.links{display:flex}.ig{grid-template-columns:1fr 1fr}.gg{grid-template-columns:repeat(3,1fr)}
.how{grid-template-columns:repeat(3,1fr)}.how li{grid-template-columns:1fr;row-gap:10px}.how .nb{grid-row:auto}.pg{columns:2;column-gap:18px}.cat{break-inside:avoid}.tr-g{grid-template-columns:1.1fr .9fr}.sec{padding-top:110px}}
@media (min-width:1080px){.story{display:grid;grid-template-columns:230px minmax(0,1fr);gap:56px}.chaps{min-width:0}
.mini{position:sticky;top:110px;align-self:start;margin:64px 0 0;padding:0;background:none;backdrop-filter:none;box-shadow:none;opacity:1;transform:none}
.mt{position:relative;display:block;background:var(--paper);color:var(--ink);border-radius:0 0 6px 6px;padding:26px 20px 22px;box-shadow:0 30px 60px -24px rgba(0,0,0,.8);transform:rotate(-2deg)}
.mt .hole{display:block;position:absolute;top:12px;${e}:14px;width:12px;height:12px;border-radius:50%;background:var(--bg)}.mt-k{display:block;font:600 12px ${cond};letter-spacing:.12em;text-transform:uppercase;color:#6B7688}
.mt-n{display:block;font:800 26px/1 ${disp};white-space:normal;margin:6px 0 16px}.mt-s{display:inline-block;border-color:var(--a);color:var(--a);font-size:20px}
.mt-p{display:block;list-style:none;margin-top:18px;border-top:1.5px dashed rgba(14,23,38,.25);padding-top:10px;counter-reset:c}.mt-p li{counter-increment:c;display:flex;gap:10px;align-items:center;padding:4px 0;font-weight:600;color:#9AA3B2;transition:color .3s}
.mt-p li::before{content:counter(c);display:grid;place-items:center;width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1.5px currentColor;font:700 12px ${sans}}
.mini[data-s="0"] .mt-p li[data-i="0"],.mini:not([data-s]) .mt-p li[data-i="0"],.mini[data-s="1"] .mt-p li:is([data-i="0"],[data-i="1"]),.mini[data-s="2"] .mt-p li{color:var(--ink)}}
.svc .chk{color:var(--g)}.sv{position:relative;background:var(--card);border-radius:26px;padding:28px 24px;box-shadow:inset 0 0 0 1px var(--line)}.sv h3{font:800 clamp(28px,4vw,40px)/1 ${disp};letter-spacing:-.02em}
.sv-l{color:var(--mut);font-size:18px;margin-top:10px;max-width:46ch}.sv-h{margin-top:22px;font:700 13px ${cond};letter-spacing:.14em;text-transform:uppercase;color:var(--g)}
.sv-st{list-style:none;display:grid;gap:12px;margin-top:12px}.sv-st li{display:flex;gap:14px;align-items:center}.sv-st .nb{grid-row:auto;flex:none;width:38px;height:38px;border-radius:12px;font-size:18px}.sv-st p{font-weight:600;line-height:1.4}
.sv-n{margin-top:18px;font-size:14px;color:var(--mut)}
.sv-cr{display:grid;gap:30px;background:linear-gradient(160deg,#0B3A6E,var(--card) 60%)}
.rcpt{position:relative;align-self:center;background:var(--paper);color:var(--ink);padding:30px 24px 24px;border-radius:0 0 6px 6px;box-shadow:0 30px 60px -24px rgba(0,0,0,.8);transform:rotate(1.5deg);
-webkit-mask:radial-gradient(circle at 10px 0,transparent 9px,#000 9.5px) 0 100%/20px 12px repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 11px) no-repeat;mask:radial-gradient(circle at 10px 0,transparent 9px,#000 9.5px) 0 100%/20px 12px repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 11px) no-repeat;padding-bottom:34px}
.rcpt .hole{position:absolute;top:14px;${e}:18px;width:14px;height:14px;border-radius:50%;background:var(--card);box-shadow:inset 0 2px 3px rgba(0,0,0,.5)}
.ct-t{margin-top:16px;border-top:1.5px dashed rgba(14,23,38,.25)}.ct-t th,.ct-t td{border-bottom:1.5px dotted rgba(14,23,38,.2);padding:10px 4px;color:var(--ink);text-align:center}.ct-t th:first-child,.ct-t td:first-child{text-align:start}.ct-t th:last-child,.ct-t td:last-child{text-align:end}
.ct-t th{font:600 12px ${cond};letter-spacing:.1em;text-transform:uppercase;color:#6B7688;padding-top:12px}.ct-t td{font:600 19px ${cond};white-space:nowrap}.ct-t b{font-size:23px}.ct-t em{font-style:normal;color:var(--a)}.rcpt .stamp{font-size:18px}
.sv-g{display:grid;gap:16px;margin-top:16px}
.gcard{position:relative;overflow:hidden;aspect-ratio:1.6;max-width:320px;border-radius:18px;padding:20px 22px;margin-bottom:24px;background:linear-gradient(135deg,var(--a),var(--ad));color:var(--ai);box-shadow:0 24px 50px -20px rgba(0,0,0,.8);transform:rotate(-3deg)}
.gcard .rib{position:absolute;inset:0 auto 0 62%;width:22px;background:rgba(255,255,255,.22)}.gcard .rib::after{content:"";position:absolute;inset:auto -400px 38% -400px;height:22px;background:rgba(255,255,255,.22)}
.gc-k{position:relative;font:700 13px ${cond};letter-spacing:.14em;text-transform:uppercase;opacity:.85}.gc-n{position:relative;font:800 26px/1 ${disp};margin-top:6px;max-width:60%;overflow-wrap:anywhere}
.gc-c{position:absolute;bottom:18px;${s}:22px;font:700 20px ${cond};letter-spacing:.2em;opacity:.9}
.sv-i{display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:rgba(5,185,98,.14);color:var(--g);margin-bottom:18px}.sv-i .i{width:26px;height:26px}
.sv-ck{list-style:none;display:grid;gap:10px;margin:20px 0 24px}.sv-ck li{display:flex;gap:10px;align-items:flex-start;font-weight:600}.sv-ck .i{color:var(--g);margin-top:3px}
@media (min-width:760px){.sv{padding:36px}.sv-cr{grid-template-columns:1.15fr .85fr;gap:44px}.sv-g.two{grid-template-columns:1fr 1fr}}
@media (max-width:759px){.nav .btn.sm{display:none}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.ticket,.ticket .kick .dot{animation:none}.phone .ph-steps li,.phone .ph-d,.phone .ph-wa{animation-duration:.01s!important;animation-delay:0s!important}}
:focus-visible{outline:3px solid var(--g);outline-offset:3px;border-radius:6px}`;
}

export function pressingSitemap(d: PressingData, c: Ctx) {
  const langs = d.restaurant.languages?.length ? d.restaurant.languages : ['fr'];
  const urls = langs.map((l, i) => `${c.origin}${c.base}${i === 0 ? '' : `?lang=${l}`}`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${esc(u)}</loc></url>`).join('')}</urlset>`;
}

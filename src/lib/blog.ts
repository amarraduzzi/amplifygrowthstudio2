// Every blog article in one place: the blog page, and the "à lire" blocks on the home and sector pages, read it.
// Newest first. `tags` say on which pages an article is suggested; `ar` = the article also exists in Arabic.
import { ROUTES } from '../i18n/routes';

export interface Post { href: string; img: string; imgBig: string; w: number; alt: string; date: string; label: string; min: number; title: string; text: string }
export const POSTS: Post[] = [
  { href: ROUTES.blogStory.fr, img: '/img/blog/vues-2-cout', imgBig: '1376', w: 1376, alt: 'Un créateur de contenu filme un plateau de plats marocains avec un smartphone sur stabilisateur, le patron derrière lui les bras croisés', date: '2026-12-05', label: '5 décembre 2026', min: 6,
    title: 'Arrêtez de filmer l’assiette. Racontez une histoire.', text: 'Vidéos qui se ressemblent, influenceurs, vues achetées : ce que nous observons sur les réseaux sociaux au Maroc, et l’exemple de Ba Fares.' },
  { href: ROUTES.blogKridi.fr, img: '/img/photos/hanout-cliente', imgBig: '1200', w: 1200, alt: 'Chez elle, une cliente lit le rappel de la boutique sur son téléphone, un verre de thé à côté', date: '2026-12-05', label: '5 décembre 2026', min: 5,
    title: 'Kridi : comment le suivre sans cahier ni dispute', text: 'Noter, fixer une limite, relancer sans gêne : les cinq règles d’un kridi sain pour un hanout, avec un exemple en dirhams.' },
  { href: ROUTES.blogChiffres.fr, img: '/img/photos/metier-snack', imgBig: '1600', w: 1536, alt: 'Le comptoir très animé d’un snack : des cuisiniers préparent des plats pendant que des clients attendent', date: '2026-10-11', label: '11 octobre 2026', min: 6,
    title: 'Les six chiffres que tout restaurateur doit connaître', text: 'Ticket moyen, coût d’un plat, ingrédients, personnel, point mort, bénéfice : les bases, comment les calculer et à quel rythme les regarder.' },
  { href: ROUTES.blogPointMort.fr, img: '/img/photos/metier-cafe', imgBig: '1600', w: 1536, alt: 'Au comptoir d’un café, un barista prépare un café pendant que des clients attendent devant la vitrine de viennoiseries', date: '2026-10-11', label: '11 octobre 2026', min: 6,
    title: 'Combien vendre par jour pour gagner de l’argent ?', text: 'Le point mort : le chiffre d’affaires en dessous duquel vous perdez. Le calcul en trois lignes, par mois, par jour et en clients.' },
  { href: ROUTES.blogValeur.fr, img: '/img/photos/pf-soir', imgBig: '1600', w: 1376, alt: 'Un patron de restaurant fait ses comptes seul au comptoir, tard le soir, salle vide et chaises relevées', date: '2026-10-11', label: '11 octobre 2026', min: 6,
    title: 'Que vaut votre restaurant, sur le papier ?', text: 'Banque, acheteur, futur franchisé : ils ne regardent pas ce que vous gagnez, mais ce que vous pouvez prouver. Un exemple chiffré et quatre étapes.' },
  { href: ROUTES.blogCouts.fr, img: '/img/photos/metier-restaurant', imgBig: '1600', w: 1536, alt: 'Une salle de restaurant bien remplie, avec des serveurs qui circulent entre les tables', date: '2026-10-11', label: '11 octobre 2026', min: 6,
    title: 'Les coûts bas cachent des défauts', text: 'Personnel peu cher, achats en hausse : ce qui reste de vos ventes quand les coûts bougent, et quatre réflexes pour rendre votre restaurant sain.' },
  { href: ROUTES.blogPlateforme.fr, img: '/img/photos/metier-salon-the', imgBig: '1600', w: 1536, alt: 'Le comptoir très animé d’un snack : des cuisiniers préparent des plats pendant que des clients attendent', date: '2026-10-11', label: '11 octobre 2026', min: 5,
    title: 'Que reste-t-il d’une commande de 100 DH ?', text: 'Commission, ingrédients, emballage : ce qu’il vous reste vraiment d’une commande via une plateforme, comparé à une commande directe.' },
  { href: ROUTES.blogCout.fr, img: '/img/photos/balance', imgBig: '1376', w: 1376, alt: 'Un cuisinier ajoute du fromage râpé sur une pizza posée sur une balance', date: '2026-10-11', label: '11 octobre 2026', min: 5,
    title: 'Combien coûte vraiment votre plat ?', text: 'Fiche technique, foodcost et prix : un exemple chiffré sur une pizza, et comment lire le prix du voisin sans le copier.' },
  { href: ROUTES.blogVues.fr, img: '/img/blog/vues-1-hero', imgBig: '1376', w: 1376, alt: 'Un patron de café à Rabat, seul dans sa salle presque vide, son téléphone à la main', date: '2026-10-11', label: '11 octobre 2026', min: 5,
    title: '80 000 vues, combien de clients ?', text: 'Agence, publicité Meta, tournage : la facture complète d’une vidéo virale, et ce qu’il en reste vraiment en caisse.' },
];

// The strongest figure of each article, big on its card. The amounts are the examples of the articles.
export const HOOK: Record<string, [string, string]> = {
  [ROUTES.blogStory.fr]: ['185 000', 'vues pour une histoire, 0 DH payé à Instagram'],
  [ROUTES.blogKridi.fr]: ['10 000 DH', 'dehors chez 40 clients au kridi'],
  [ROUTES.blogChiffres.fr]: ['18 DH', 'qui restent de chaque 100 DH vendus'],
  [ROUTES.blogPointMort.fr]: ['≈ 71 000 DH', 'à vendre par mois pour ne rien perdre'],
  [ROUTES.blogValeur.fr]: ['108 000 DH', 'par an prouvés, au lieu de 216 000, si la moitié seulement est enregistrée'],
  [ROUTES.blogCouts.fr]: ['−7 400 DH', 'par mois, sans un client de moins'],
  [ROUTES.blogPlateforme.fr]: ['30 %', 'de commission sur une commande de plateforme'],
  [ROUTES.blogCout.fr]: ['38 %', 'de food cost : le prix d’une pizza, au gramme près'],
  [ROUTES.blogVues.fr]: ['5 000 DH', 'la facture d’une vidéo à 80 000 vues'],
};

// where each article is suggested: home, hanout, marketing, restaurants, pressing...
export const TAGS: Record<string, string[]> = {
  [ROUTES.blogStory.fr]: ['home', 'marketing', 'restaurants'],
  [ROUTES.blogKridi.fr]: ['home', 'hanout'],
  [ROUTES.blogVues.fr]: ['marketing'],
  [ROUTES.blogChiffres.fr]: ['home', 'restaurants'],
  [ROUTES.blogCout.fr]: ['restaurants', 'profit'],
  [ROUTES.blogPointMort.fr]: ['restaurants', 'profit'],
  [ROUTES.blogPlateforme.fr]: ['livraison', 'restaurants'],
  [ROUTES.blogCouts.fr]: ['profit'],
  [ROUTES.blogValeur.fr]: ['profit'],
};
// articles that also exist in Arabic: the Arabic address and texts
export const AR: Record<string, { href: string; title: string; text: string; hook: [string, string] }> = {
  [ROUTES.blogKridi.fr]: { href: ROUTES.blogKridi.ar, title: 'الكريدي: كيف تتابعه بدون كناش ولا خصام', text: 'التسجيل، تحديد سقف، والتذكير بدون إحراج: القواعد الخمس لكريدي سليم، مع مثال بالدرهم.', hook: ['10 000 درهم', 'عند 40 زبونًا بالكريدي'] },
};
// the sector of each article, shown and filtered on the blog page (one per article)
export const SECTOR_OF: Record<string, string> = {
  [ROUTES.blogStory.fr]: 'Marketing',
  [ROUTES.blogKridi.fr]: 'Hanout',
  [ROUTES.blogVues.fr]: 'Marketing',
  [ROUTES.blogChiffres.fr]: 'Restaurants',
  [ROUTES.blogPointMort.fr]: 'Restaurants',
  [ROUTES.blogValeur.fr]: 'Restaurants',
  [ROUTES.blogCouts.fr]: 'Restaurants',
  [ROUTES.blogPlateforme.fr]: 'Restaurants',
  [ROUTES.blogCout.fr]: 'Restaurants',
};
// the page of the system that goes with each sector
export const SECTOR_PAGE: Record<string, string> = {
  Restaurants: ROUTES.restaurants.fr, Hanout: ROUTES.hanout.fr, Marketing: ROUTES.marketing.fr,
  Pressing: ROUTES.pressing.fr, Salons: ROUTES.salons.fr, Garages: ROUTES.garage.fr,
};
// English and Arabic titles for the blog page in those languages (the articles themselves are in French,
// except those in AR above). hook = the text under the figure; the figure itself stays the same.
export const I18N: Record<string, { en: { title: string; text: string; hook: string }; ar: { title: string; text: string; hook: string } }> = {
  [ROUTES.blogStory.fr]: {
    en: { title: 'Stop filming the plate. Tell a story.', text: 'Videos that all look alike, influencers, bought views: what we see on social media in Morocco, and the Ba Fares example.', hook: 'views for a story, 0 DH paid to Instagram' },
    ar: { title: 'توقف عن تصوير الطبق. احكِ قصة.', text: 'فيديوهات متشابهة، مؤثرون، مشاهدات مدفوعة: ما نراه على مواقع التواصل في المغرب، ومثال Ba Fares.', hook: 'مشاهدة لقصة، 0 درهم مدفوعة لإنستغرام' } },
  [ROUTES.blogKridi.fr]: {
    en: { title: 'Kridi: how to track it without a notebook or arguments', text: 'Write it down, set a limit, remind without awkwardness: the five rules of healthy kridi for a corner shop, with an example in dirhams.', hook: 'out with 40 kridi customers' },
    ar: { title: 'الكريدي: كيف تتابعه بدون كناش ولا خصام', text: 'التسجيل، تحديد سقف، والتذكير بدون إحراج: القواعد الخمس لكريدي سليم، مع مثال بالدرهم.', hook: 'عند 40 زبونًا بالكريدي' } },
  [ROUTES.blogChiffres.fr]: {
    en: { title: 'The six figures every restaurant owner should know', text: 'Average ticket, cost of a dish, ingredients, staff, break-even, profit: the basics, how to calculate them and how often to look.', hook: 'left from every 100 DH sold' },
    ar: { title: 'الأرقام الستة التي يجب أن يعرفها كل صاحب مطعم', text: 'متوسط التذكرة، تكلفة الطبق، المكونات، الموظفون، نقطة التعادل، الربح: الأساسيات وكيف تحسبها.', hook: 'تبقى من كل 100 درهم مبيعات' } },
  [ROUTES.blogPointMort.fr]: {
    en: { title: 'How much must you sell per day to make money?', text: 'Break-even: the turnover below which you lose money. The calculation in three lines, per month, per day and in customers.', hook: 'to sell per month just to break even' },
    ar: { title: 'كم يجب أن تبيع في اليوم لتربح؟', text: 'نقطة التعادل: رقم المعاملات الذي تخسر تحته. الحساب في ثلاثة أسطر، بالشهر واليوم والزبناء.', hook: 'يجب بيعها في الشهر لكي لا تخسر' } },
  [ROUTES.blogValeur.fr]: {
    en: { title: 'What is your restaurant worth, on paper?', text: 'Bank, buyer, future franchisee: they don’t look at what you earn, but at what you can prove. A worked example and four steps.', hook: 'a year proven, instead of 216 000, if only half is recorded' },
    ar: { title: 'كم يساوي مطعمك على الورق؟', text: 'البنك، المشتري، صاحب الفرنشايز: لا ينظرون إلى ما تربحه، بل إلى ما تستطيع إثباته. مثال بالأرقام وأربع خطوات.', hook: 'في السنة مُثبتة بدل 216 000 إذا سُجل النصف فقط' } },
  [ROUTES.blogCouts.fr]: {
    en: { title: 'Low costs hide flaws', text: 'Cheap staff, rising purchases: what is left of your sales when costs move, and four habits for a healthy restaurant.', hook: 'a month, without losing a single customer' },
    ar: { title: 'التكاليف المنخفضة تخفي عيوبًا', text: 'موظفون بأجر منخفض ومشتريات ترتفع: ما يبقى من مبيعاتك عندما تتغير التكاليف، وأربع عادات لمطعم سليم.', hook: 'في الشهر، بدون أن تخسر زبونًا واحدًا' } },
  [ROUTES.blogPlateforme.fr]: {
    en: { title: 'What is left of a 100 DH order?', text: 'Commission, ingredients, packaging: what you really keep from a platform order, compared with a direct order.', hook: 'commission on a platform order' },
    ar: { title: 'ماذا يبقى من طلب بقيمة 100 درهم؟', text: 'العمولة، المكونات، التغليف: ما يبقى لك فعلًا من طلب عبر منصة، مقارنة بطلب مباشر.', hook: 'عمولة على طلب عبر منصة' } },
  [ROUTES.blogCout.fr]: {
    en: { title: 'What does your dish really cost?', text: 'Recipe card, food cost and price: a worked example on a pizza, and how to read your neighbour’s price without copying it.', hook: 'food cost: the price of a pizza, to the gram' },
    ar: { title: 'كم يكلفك طبقك فعلًا؟', text: 'البطاقة التقنية، تكلفة المواد والثمن: مثال بالأرقام على بيتزا، وكيف تقرأ ثمن جارك دون أن تنسخه.', hook: 'تكلفة المواد: ثمن بيتزا بالغرام' } },
  [ROUTES.blogVues.fr]: {
    en: { title: '80 000 views, how many customers?', text: 'Agency, Meta ads, filming: the full bill of a viral video, and what is really left in the till.', hook: 'the bill for a video with 80 000 views' },
    ar: { title: '80 000 مشاهدة، كم زبونًا؟', text: 'الوكالة، إعلانات Meta، التصوير: الفاتورة الكاملة لفيديو منتشر، وما يبقى فعلًا في الصندوق.', hook: 'فاتورة فيديو بـ80 000 مشاهدة' } },
};
export const SECTOR_LABEL: Record<string, { en: string; ar: string }> = {
  Restaurants: { en: 'Restaurants', ar: 'المطاعم' }, Hanout: { en: 'Corner shops', ar: 'الحانوت' }, Marketing: { en: 'Marketing', ar: 'التسويق' },
  Pressing: { en: 'Dry cleaners', ar: 'المصبنات' }, Salons: { en: 'Salons', ar: 'الصالونات' }, Garages: { en: 'Garages', ar: 'الكراجات' },
};
// the route key of the system page per sector, so the blog page links in the visitor's language
export const SECTOR_KEY: Record<string, 'restaurants' | 'hanout' | 'marketing' | 'pressing' | 'salons' | 'garage'> = {
  Restaurants: 'restaurants', Hanout: 'hanout', Marketing: 'marketing', Pressing: 'pressing', Salons: 'salons', Garages: 'garage',
};

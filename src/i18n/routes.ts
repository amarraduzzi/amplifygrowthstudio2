// Every page and its address per language. A language only gets links once it is in SITE.languages.
import { SITE } from '../config';

export type Lang = 'fr' | 'ar' | 'en';
export type PageKey = 'home' | 'blogStory' | 'blogKridi' | 'about' | 'pricing' | 'systems' | 'pos' | 'profit' | 'site' | 'features' | 'marketing' | 'restaurants' | 'salons' | 'spas' | 'pressing' | 'garage' | 'hanout' | 'immobilier' | 'immoAgent' | 'immoStay' | 'maitre' | 'bakery' | 'contact' | 'blogChiffres' | 'blogPointMort' | 'blogValeur' | 'blogVues' | 'blogCout' | 'blogPlateforme' | 'blogCouts' | 'blog' | 'bssaha' | 'livraison' | 'hotel' | 'dentaire' | 'medecin';

export const ROUTES: Record<PageKey, Record<Lang, string>> = {
  home: { fr: '/', ar: '/ar/', en: '/en/' },
  pricing: { fr: '/tarifs/', ar: '/ar/tarifs/', en: '/en/pricing/' },
  systems: { fr: '/systemes/', ar: '/ar/systemes/', en: '/en/systems/' },
  pos: { fr: '/amplify-pos/', ar: '/ar/amplify-pos/', en: '/en/amplify-pos/' },
  profit: { fr: '/amplify-profit/', ar: '/ar/amplify-profit/', en: '/en/amplify-profit/' },
  site: { fr: '/amplify-site/', ar: '/ar/amplify-site/', en: '/en/amplify-site/' },
  features: { fr: '/amplify-pos/fonctionnalites/', ar: '/ar/amplify-pos/fonctionnalites/', en: '/en/amplify-pos/features/' },
  marketing: { fr: '/marketing/', ar: '/ar/marketing/', en: '/en/marketing/' },
  restaurants: { fr: '/restaurants/', ar: '/ar/restaurants/', en: '/en/restaurants/' },
  // salons: hair salons, barbers and beauty salons (Amplify Agenda)
  salons: { fr: '/salons/', ar: '/ar/salons/', en: '/en/salons/' },
  // spas, hammams and instituts: cabins and equipment in the agenda (Amplify Agenda)
  spas: { fr: '/spas/', ar: '/ar/spas/', en: '/en/spas/' },
  // dry cleaners and laundries (Amplify Pressing)
  pressing: { fr: '/pressing/', ar: '/ar/pressing/', en: '/en/dry-cleaners/' },
  // hotels, riads and guest houses (Amplify Hotel)
  hotel: { fr: '/hotels/', ar: '/ar/hotels/', en: '/en/hotels/' },
  // dental practices and dental centres (Amplify Dentaire)
  dentaire: { fr: '/dentistes/', ar: '/ar/dentistes/', en: '/en/dentists/' },
  medecin: { fr: '/medecins/', ar: '/ar/medecins/', en: '/en/doctors/' },
  // garages and workshops (Amplify Garage)
  garage: { fr: '/garages/', ar: '/ar/garages/', en: '/en/garages/' },
  // corner shops and épiceries (Amplify Hanout)
  hanout: { fr: '/hanout/', ar: '/ar/hanout/', en: '/en/corner-shops/' },
  // real estate: Amplify Immobilier (agencies, rentals, syndics, developers)
  immobilier: { fr: '/immobilier/', ar: '/ar/immobilier/', en: '/en/real-estate/' },
  // the solo estate agent (Amplify Agent) and short stays by the night: their own pages under real estate
  immoAgent: { fr: '/immobilier/agent/', ar: '/ar/immobilier/agent/', en: '/en/real-estate/agent/' },
  immoStay: { fr: '/immobilier/location-courte-duree/', ar: '/ar/immobilier/location-courte-duree/', en: '/en/real-estate/short-stays/' },
  // fine dining: the Amplify Maître option of the till
  maitre: { fr: '/amplify-maitre/', ar: '/ar/amplify-maitre/', en: '/en/amplify-maitre/' },
  bakery: { fr: '/patisseries/', ar: '/ar/patisseries/', en: '/en/bakeries/' },
  // who is behind Amplify (no names), why Morocco, how we work
  about: { fr: '/a-propos/', ar: '/ar/a-propos/', en: '/en/about/' },
  contact: { fr: '/contact/', ar: '/ar/contact/', en: '/en/contact/' },
  // The blog page exists in the three languages; the articles are French (some also Arabic): each article passes langsOnly to Base
  blog: { fr: '/blog/', ar: '/ar/blog/', en: '/en/blog/' },
  blogChiffres: { fr: '/blog/six-chiffres-restaurateur/', ar: '/blog/six-chiffres-restaurateur/', en: '/blog/six-chiffres-restaurateur/' },
  blogPointMort: { fr: '/blog/point-mort-restaurant/', ar: '/blog/point-mort-restaurant/', en: '/blog/point-mort-restaurant/' },
  blogValeur: { fr: '/blog/valeur-de-votre-restaurant/', ar: '/blog/valeur-de-votre-restaurant/', en: '/blog/valeur-de-votre-restaurant/' },
  blogPlateforme: { fr: '/blog/commande-plateforme/', ar: '/blog/commande-plateforme/', en: '/blog/commande-plateforme/' },
  blogCouts: { fr: '/blog/couts-bas-defauts-caches/', ar: '/blog/couts-bas-defauts-caches/', en: '/blog/couts-bas-defauts-caches/' },
  blogCout: { fr: '/blog/cout-dun-plat/', ar: '/blog/cout-dun-plat/', en: '/blog/cout-dun-plat/' },
  // Bssaha: commission-free ordering directory for Rabat restaurants (fr, en, ar)
  bssaha: { fr: '/bssaha/', ar: '/ar/bssaha/', en: '/en/bssaha/' },
  // delivery outside delivery apps: order sites, till, driver request, tracking and code
  livraison: { fr: '/livraison/', ar: '/ar/livraison/', en: '/en/delivery/' },
  // kridi in a hanout: French and Arabic
  blogKridi: { fr: '/blog/kridi-hanout/', ar: '/ar/blog/kridi-hanout/', en: '/blog/kridi-hanout/' },
  // social media in Morocco: tell a story instead of filming the plate (Ba Fares)
  blogStory: { fr: '/blog/raconter-pas-filmer/', ar: '/blog/raconter-pas-filmer/', en: '/blog/raconter-pas-filmer/' },
  blogVues: { fr: '/blog/80000-vues/', ar: '/blog/80000-vues/', en: '/blog/80000-vues/' },
};

export const LOCALE: Record<Lang, string> = { fr: 'fr-MA', ar: 'ar-MA', en: 'en' };
export const liveLanguages = () => [...SITE.languages] as Lang[];
export const href = (page: PageKey, lang: Lang) => ROUTES[page][lang];
export const abs = (path: string) => new URL(path, SITE.url).toString();

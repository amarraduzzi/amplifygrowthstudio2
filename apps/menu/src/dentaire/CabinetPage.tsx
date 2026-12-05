// Amplify Dentaire: the practice's website (?cabinet on its address, or its own domain). One page that does one job:
// tell who, where and when, show the care, and let a patient book in four taps (care, day, time, name and phone).
// The free times come from the practice's real agenda. A request waits for the desk, or is booked at once (the practice chooses).
// Two looks: "Atelier" (this file: warm, photos) and "Clinique" (CliniquePage: blue, 3D, the treatment calculator).
import { lazy, Suspense } from 'react';
import { Check, Clock, CreditCard, Loader2, MapPin, MessageCircle, Phone, ShieldAlert, Video } from 'lucide-react';
import { PHOTO, photoFor } from './ui';
import { amplifyLink, facts, intl, isoDow, LangSwitch, money, useCabinet } from './cabinetShared';
import { SignatureTop, signatureOf, SignatureBar } from './SignatureTop';
import { SignatureCare } from './SignatureCare';
import { SignatureBooking } from './SignatureBooking';
import { SignatureBottom } from './SignatureBottom';

const CliniquePage = lazy(() => import('./CliniquePage'));

export default function CabinetPage({ slug }: { slug: string }) {
  const c = useCabinet(slug);
  const { x, t, med } = c;
  if (x === undefined) return <main className="dent grid place-items-center"><Loader2 className="size-6 animate-spin opacity-50" /></main>;
  if (!x) return <main className="dent grid place-items-center px-6 text-center">{t.notFound}</main>;
  // the looks "Clinique" (3D teeth, the treatment calculator) and "Signature" are a dentist's: a doctor's site is "Atelier"
  if (x.site.theme === 'clinique' && !med) return <Suspense fallback={null}><CliniquePage c={c} x={x} slug={slug} /></Suspense>;
  const { care, setCare, day, setDay, slots, time, setTime, name, setName, phone, setPhone, note, setNote, busy, err, done, paying, payDeposit, submit, days } = c;
  const { loc, logo, where, wa, maps, hhmm, todayDow, closeToday, openToday, inBreak, openNow, chosen, bookingOn, dayLabel } = facts(c, x);

  const accent = (v: string) => {
    const i = v.lastIndexOf(',');
    if (i > 0 && i < v.length - 2) return <>{v.slice(0, i + 1)} <em>{v.slice(i + 1).trim()}</em></>;
    const w = v.trim().split(/\s+/); if (w.length < 3) return v;
    const n = Math.max(1, w.length - 2); return <>{w.slice(0, n).join(' ')} <em>{w.slice(n).join(' ')}</em></>;
  };
  // the new look "Signature" (preview with &signature while it is being built): its own top, the rest follows
  const sig = !med && (new URLSearchParams(location.search).has('signature') || x.site.theme === 'signature') ? signatureOf(x) ?? {} : null;
  const status = openNow ? `${t.openNow} · ${t.closesAt} ${x.break_from && hhmm < x.break_from && isoDow(x.today) !== 6 ? x.break_from : closeToday}` : inBreak && openToday ? `${t.pause} · ${t.opensAt} ${x.break_to}` : `${t.closedNow}${openToday && hhmm < x.open ? ` · ${t.opensAt} ${x.open}` : ''}`;
  const tile = (on: boolean) => `border-[1.5px] transition ${on ? 'border-[var(--d-ink)] bg-[var(--d-ink)] text-[var(--d-paper)]' : 'border-[var(--d-line)] bg-[var(--d-card)] hover:border-[var(--d-ink)]'}`;
  const step = (n: number, label: string) => <p className="mb-3 flex items-baseline gap-3 border-b-2 border-[var(--d-ink)] pb-2"><span className="d-serif text-2xl tabular-nums text-[var(--d-accent)]">0{n}</span><span className="d-serif text-xl">{label}</span></p>;

  return (
    <main className="dent">
      {sig ? <SignatureTop c={c} x={x} slug={slug} sig={sig} f={{ logo, wa, bookingOn, openNow, status, loc, dayLabel }} /> : <>
      {/* the thin bar: open or not, the phone */}
      <div className="d-band text-[13px]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2">
          <span className={`size-2 ${openNow ? 'd-live bg-emerald-400' : 'bg-white/40'}`} /><span className="min-w-0 flex-1 truncate text-white/85">{status}</span>
          {x.phone && <a href={`tel:${x.phone}`} className="flex items-center gap-1.5 font-semibold text-white"><Phone className="size-3.5" /><span dir="ltr">{x.phone}</span></a>}
        </div>
      </div>
      <header className="sticky top-0 z-20 border-b border-[var(--d-line)] bg-[var(--d-paper)]/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-5 px-5 py-3.5">
          {logo ? <img src={logo} alt="" className="size-9 object-contain" /> : null}
          <p className="d-serif min-w-0 flex-1 truncate text-xl">{x.name}</p>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            {x.care.length > 0 && <a href="#soins" className="hover:text-[var(--d-accent)]">{t.care}</a>}
            {x.team.length > 0 && <a href="#equipe" className="hover:text-[var(--d-accent)]">{t.team}</a>}
            <a href="#infos" className="hover:text-[var(--d-accent)]">{t.hours}</a>
          </nav>
          <LangSwitch c={c} />
          {bookingOn && <a href="#rdv" className="d-btn hidden h-11 px-5 text-sm sm:inline-flex">{t.book}<span aria-hidden className="rtl:rotate-180">→</span></a>}
        </div>
      </header>

      {/* the hero: the practice's room, its words */}
      <section className="relative isolate overflow-hidden">
        <img src={photoFor('cabinet', med)} alt="" className="d-photo absolute inset-0 -z-10 size-full object-cover" style={{ objectPosition: '62% 50%' }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[rgb(14_59_58/0.94)] from-25% via-[rgb(14_59_58/0.45)] via-55% to-transparent sm:bg-gradient-to-r sm:from-[rgb(14_59_58/0.86)] sm:via-[rgb(14_59_58/0.55)] sm:to-[rgb(14_59_58/0.05)] sm:rtl:bg-gradient-to-l" />
        <div className="mx-auto flex min-h-[78dvh] max-w-6xl flex-col justify-end px-5 pb-14 pt-24 text-white sm:min-h-[82dvh] sm:justify-center sm:pb-20">
          <p className="d-eyebrow !text-[var(--d-amber)]">{x.city ?? x.name}</p>
          <h1 className="d-serif mt-2 max-w-2xl text-[2.9rem] leading-[0.98] sm:text-[4.6rem] [&_em]:!text-[var(--d-amber)]">{accent(x.site.tagline || x.name)}</h1>
          {x.site.tagline && <p className="mt-5 max-w-md text-lg text-white/85">{x.name}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {bookingOn && <a href="#rdv" className="d-btn h-14 px-7 text-lg">{t.book}<span aria-hidden className="rtl:rotate-180">→</span></a>}
            {wa && <a href={`https://wa.me/${intl(wa)}`} target="_blank" rel="noopener" className="inline-flex h-14 items-center gap-2 rounded-[4px] border-[1.5px] border-white/80 px-6 font-semibold text-white"><MessageCircle className="size-5" />{t.wa}</a>}
          </div>
          {x.site.emergency && <p className="mt-8 flex max-w-lg items-start gap-2 border-s-4 border-[var(--d-amber)] ps-3 text-[15px] font-semibold text-white"><ShieldAlert className="mt-0.5 size-4 shrink-0" />{x.site.emergency}</p>}
        </div>
      </section>

      {/* the facts, from the practice's own settings */}
      <section className="d-band">
        <div className="mx-auto grid max-w-6xl grid-cols-2 px-5 sm:grid-cols-4">
          {[
            [openNow ? t.openNow : t.closedNow, status.split(' · ')[1] ?? ''],
            ...(x.care.length ? [[t.careN(x.care.length), t.careSub]] : []),
            ...(bookingOn ? [[t.online, t.online2]] : []),
            [t.langs, (x.languages?.length ? x.languages : ['fr']).map(l => (l === 'ar' ? 'العربية' : l === 'en' ? 'English' : 'Français')).join(' · ')],
          ].map(([a, b], i) => (
            <div key={i} className={`py-6 ${i % 2 ? 'ps-5' : 'pe-5'} border-white/15 sm:px-6 sm:first:ps-0 ${i ? 'sm:border-s' : ''} ${i % 2 ? 'border-s' : ''}`}>
              <p className="d-serif text-2xl leading-tight text-white">{a}</p><p className="mt-1 text-sm text-white/65">{b}</p>
            </div>))}
        </div>
      </section>

      {/* about, with the waiting room */}
      {x.site.about && (
        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:py-24">
          <div>
            <p className="d-eyebrow">{x.name}{x.city ? ` · ${x.city}` : ''}</p>
            <h2 className="d-serif mt-1 text-[2.6rem] leading-[1] sm:text-5xl">{accent(t.aboutT)}</h2>
            <p className="mt-6 whitespace-pre-line text-[17px] leading-relaxed text-[var(--d-ink-2)]">{x.site.about}</p>
          </div>
          <img src={PHOTO.attente} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover md:aspect-[4/4.6]" />
        </section>)}

      </>}

      {sig && <>
        {x.care.length > 0 && <SignatureCare c={c} x={x} demo={!!sig.hero_video && sig.hero_video.startsWith('/dentaire/')} photos={sig.care_photos} onBook={id => { c.setCare(id); c.setDay(null); document.getElementById('rdv')?.scrollIntoView({ behavior: 'smooth' }); }} />}
        {bookingOn && <SignatureBooking c={c} x={x} f={{ loc, wa }} />}
        <SignatureBottom c={c} x={x} sig={sig} f={{ wa, maps, where, todayDow, bookingOn }} />
      </>}

      {/* booking */}
      {!sig && bookingOn && (
        <section id="rdv" className="scroll-mt-20 bg-[var(--d-paper-2)]">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <p className="d-eyebrow">{t.online} · {t.online2}</p>
            <h2 className="d-serif mt-1 text-[2.6rem] leading-[1] sm:text-5xl">{t.book}</h2>
            {done ? (
              <div className="mt-8 max-w-xl border-t-2 border-[var(--d-ink)] pt-6">
                <p className="d-serif text-3xl leading-snug"><Check className="mb-1.5 me-2 inline size-8 text-[var(--d-accent)]" />{done.required ? t.depWait : done.pending ? t.doneReq : t.doneOk}</p>
                {done.remote && <p className="mt-3 flex items-start gap-2 font-semibold"><Video className="mt-0.5 size-5 shrink-0 text-[var(--d-accent)]" />{t.videoDone}</p>}
                <p className="d-mute mt-3">{chosen?.name} · {new Date(`${day}T12:00:00Z`).toLocaleDateString(loc, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })} · {time}</p>
                {(done.deposit_cents ?? 0) >= 100 ? <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button onClick={() => void payDeposit(done.token)} disabled={paying} className="d-btn h-14 px-6 text-lg">
                    {paying ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}{t.payDep(money(done.deposit_cents ?? 0))}</button>
                  <a href={`?soin=${done.token}`} className="text-sm font-semibold underline underline-offset-4">{done.required ? t.mine : t.later}</a>
                </div>
                : <a href={`?soin=${done.token}`} className="d-btn mt-6 h-14 px-6 text-lg">{t.mine}<span aria-hidden className="rtl:rotate-180">→</span></a>}
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div>
                  {step(1, t.step1)}
                  <div>
                    {x.care.map(c => (
                      <button key={c.id} onClick={() => setCare(c.id)} aria-pressed={care === c.id}
                        className={`flex w-full items-center gap-3 border-b border-[var(--d-line)] px-2 py-3.5 text-start transition ${care === c.id ? 'bg-[var(--d-ink)] text-[var(--d-paper)]' : 'hover:bg-[var(--d-card)]'}`}>
                        <span className={`size-4 shrink-0 border-[1.5px] ${care === c.id ? 'border-[var(--d-amber)] bg-[var(--d-amber)]' : 'border-current'}`} />
                        <span className="min-w-0 flex-1"><span className="block font-semibold">{c.name}</span>{c.remote && <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--d-accent)]"><Video className="size-3.5" />{t.video}</span>}{c.text && <span className="block text-sm opacity-70">{c.text}</span>}</span>
                        <span className="text-sm opacity-70"><Clock className="me-1 inline size-3.5" />{c.duration_min} {t.min}</span>
                      </button>))}
                  </div>
                </div>
                <div className={care ? '' : 'pointer-events-none opacity-35'}>
                  {step(2, t.step2)}
                  <div className="no-bar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2">
                    {days.map(d => {
                      const closed = !x.days.includes(isoDow(d));
                      return (
                        <button key={d} disabled={closed} onClick={() => setDay(d)} aria-pressed={day === d}
                          className={`flex w-16 shrink-0 flex-col items-center py-2.5 ${closed ? 'border-[1.5px] border-transparent opacity-35' : tile(day === d)}`}>
                          <span className="text-xs font-semibold capitalize">{dayLabel(d)}</span>
                          <span className="d-serif text-2xl leading-tight">{Number(d.slice(8, 10))}</span>
                          <span className="text-[10px] uppercase">{closed ? t.closed : new Date(`${d}T12:00:00Z`).toLocaleDateString(loc, { timeZone: 'UTC', month: 'short' })}</span>
                        </button>);
                    })}
                  </div>
                  {day && <div className="mt-8">
                    {step(3, t.step3)}
                    {slots === null ? <Loader2 className="size-5 animate-spin opacity-50" /> : !slots.length ? <p className="d-mute">{t.none}</p> : (
                      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                        {slots.map(v => <button key={v} onClick={() => setTime(v)} aria-pressed={time === v} className={`h-11 font-semibold tabular-nums ${tile(time === v)}`}>{v}</button>)}
                      </div>)}
                  </div>}
                  {time && <div className="mt-8">
                    {step(4, t.step4)}
                    <div className="space-y-5">
                      <input value={name} onChange={e => setName(e.target.value)} maxLength={80} placeholder={t.name} autoComplete="name" className="d-field text-lg" />
                      <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" maxLength={20} placeholder={t.phone} autoComplete="tel" className="d-field text-lg" />
                      <input value={note} onChange={e => setNote(e.target.value)} maxLength={300} placeholder={t.note} className="d-field" />
                    </div>
                    <button onClick={() => void submit()} disabled={busy || name.trim().length < 2 || phone.replace(/\D/g, '').length < 9} className="d-btn mt-7 h-14 w-full text-lg">
                      {busy ? <Loader2 className="size-5 animate-spin" /> : null}{x.site.booking === 'request' ? t.send : t.confirm}<span aria-hidden className="rtl:rotate-180">→</span></button>
                    {chosen?.remote ? <>
                      {x.tele?.prepay && <p className="mt-4 flex items-start gap-2 text-sm font-semibold"><CreditCard className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{t.videoPay}</p>}
                      <p className="mt-4 flex items-start gap-2 text-sm font-semibold"><Video className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{t.videoDone}</p>
                    </> : x.deposit && <p className="mt-4 flex items-start gap-2 text-sm font-semibold"><CreditCard className="mt-0.5 size-4 shrink-0 text-[var(--d-accent)]" />{x.deposit.required ? t.depReq(money(x.deposit.cents)) : t.depOpt(money(x.deposit.cents))}</p>}
                    <p className="d-mute mt-2 text-xs">{t.consent}</p>
                    {err && <p className="mt-3 border-s-4 border-red-600 ps-3 text-sm font-semibold text-red-700">{err}</p>}
                  </div>}
                </div>
              </div>)}
          </div>
        </section>)}
      {x.site.booking === 'off' && <p className="d-mute mx-auto max-w-6xl px-5 pt-10">{t.off}</p>}

      {/* care, with prices when the practice shows them */}
      {!sig && x.care.length > 0 && (
        <section id="soins" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-5 py-16 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:py-24">
          <div>
            <h2 className="d-serif text-[2.6rem] leading-[1] sm:text-5xl">{accent(t.care)}</h2>
            <img src={photoFor('fauteuil', med)} alt="" loading="lazy" className="mt-8 hidden aspect-[4/5] w-full object-cover md:block" />
          </div>
          <ul className="border-t-2 border-[var(--d-ink)]">
            {x.care.map((c, i) => (
              <li key={c.id} className="flex items-baseline gap-4 border-b border-[var(--d-line)] py-5">
                <span className="d-serif w-8 shrink-0 text-sm tabular-nums text-[var(--d-accent)]">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1"><span className="d-serif block text-xl">{c.name}</span>{c.remote && <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--d-accent)]"><Video className="size-3.5" />{t.video}</span>}{c.text && <span className="d-mute mt-1 block text-[15px]">{c.text}</span>}{c.remote && x.tele?.auth_no && <span className="d-mute mt-1 block text-xs">{t.videoAuth(x.tele.auth_no)}</span>}</span>
                {c.price_cents != null && <span className="shrink-0 text-sm font-semibold tabular-nums" dir="ltr">{t.from} {money(c.price_cents)}</span>}
              </li>))}
          </ul>
        </section>)}

      {/* the team */}
      {!sig && x.team.length > 0 && (
        <section id="equipe" className="scroll-mt-20 bg-[var(--d-paper-2)]">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="d-serif text-[2.6rem] leading-[1] sm:text-5xl">{accent(t.team)}</h2>
            <div className="mt-8 grid border-t-2 border-[var(--d-ink)] sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
              {x.team.map(p => (
                <div key={p.full_name} className="border-b border-[var(--d-line)] py-7">
                  <span className="d-serif grid size-14 place-items-center bg-[var(--d-accent)] text-xl text-white">{p.full_name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
                  <p className="d-serif mt-4 text-2xl leading-tight">{p.title} {p.full_name}</p>
                  <p className="mt-1 font-semibold text-[var(--d-accent)]">{p.specialty}</p>
                  {p.diplomas && <p className="d-mute mt-2 text-sm">{p.diplomas}</p>}
                </div>))}
            </div>
          </div>
        </section>)}

      {/* hours and address, with the door */}
      {!sig && <>
      <section id="infos" className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-5 py-16 md:grid-cols-3 md:py-24">
        <div>
          <h2 className="d-serif text-[2.2rem] leading-[1]">{t.hours}</h2>
          <ul className="mt-6 border-t-2 border-[var(--d-ink)]">
            {t.days.map((dn, i) => {
              const d = i + 1; const on = x.days.includes(d); const close = d === 6 && x.sat_close ? x.sat_close : x.close;
              return (
                <li key={dn} className={`flex justify-between border-b border-[var(--d-line)] py-3 ${d === todayDow ? 'font-bold text-[var(--d-accent)]' : ''}`}>
                  <span>{dn}</span>
                  <span className="tabular-nums" dir="ltr">{on ? (x.break_from && d !== 6 ? `${x.open} – ${x.break_from} · ${x.break_to} – ${close}` : `${x.open} – ${close}`) : <span className="opacity-50">{t.closed}</span>}</span>
                </li>);
            })}
          </ul>
        </div>
        <div>
          <h2 className="d-serif text-[2.2rem] leading-[1]">{t.where}</h2>
          {where && <p className="mt-6 text-lg">{where}</p>}
          <ul className="mt-6 border-t-2 border-[var(--d-ink)]">
            {maps && <li className="border-b border-[var(--d-line)]"><a href={maps} target="_blank" rel="noopener" className="flex items-center gap-3 py-4 font-semibold"><MapPin className="size-5 text-[var(--d-accent)]" /><span className="flex-1">{t.route}</span><span aria-hidden className="rtl:rotate-180">→</span></a></li>}
            {x.phone && <li className="border-b border-[var(--d-line)]"><a href={`tel:${x.phone}`} className="flex items-center gap-3 py-4 font-semibold"><Phone className="size-5 text-[var(--d-accent)]" /><span className="flex-1" dir="ltr">{x.phone}</span><span aria-hidden className="rtl:rotate-180">→</span></a></li>}
            {wa && <li className="border-b border-[var(--d-line)]"><a href={`https://wa.me/${intl(wa)}`} target="_blank" rel="noopener" className="flex items-center gap-3 py-4 font-semibold"><MessageCircle className="size-5 text-[var(--d-accent)]" /><span className="flex-1">{t.wa}</span><span aria-hidden className="rtl:rotate-180">→</span></a></li>}
          </ul>
        </div>
        <img src={PHOTO.rendezvous} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
      </section>
      <footer className="d-band">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-white/70">
          <p className="d-serif text-xl text-white">{x.name}</p>
          <a href={amplifyLink(c.lang, med)} className="underline underline-offset-4">{t.by}</a>
        </div>
      </footer>
      </>}

      {sig && <SignatureBar c={c} x={x} wa={wa} bookingOn={bookingOn && !done} />}
      {!sig && bookingOn && !done && <a href="#rdv" className="d-btn fixed inset-x-5 bottom-4 z-30 h-14 text-lg shadow-[0_12px_30px_-10px_rgb(14_59_58/0.6)] sm:hidden">{t.book}<span aria-hidden className="rtl:rotate-180">→</span></a>}
    </main>
  );
}

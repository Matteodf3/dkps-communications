import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation } from 'react-router'
import { Link, useLocale } from './i18n'

type Choice = { key: string; en: string; it: string; image?: string }

const sectors: Choice[] = [
  { key: 'logistics', en: 'Logistics & transport', it: 'Logistica e trasporti', image: '/images/warehouse-real-30824313.jpeg' },
  { key: 'industry', en: 'Industry & maintenance', it: 'Industria e manutenzione', image: '/images/warehouse-real-36696522.jpeg' },
  { key: 'hospitality', en: 'Hotels & hospitality', it: 'Hotel e ospitalità', image: '/images/brief-hospitality.jpeg' },
  { key: 'security', en: 'Security', it: 'Sicurezza', image: '/images/brief-security.jpeg' },
  { key: 'construction', en: 'Construction & engineering', it: 'Cantieri e impiantistica', image: '/images/brief-construction.jpeg' },
  { key: 'other', en: 'Another operation', it: 'Un’altra attività' },
]

const activities: Choice[] = [
  { key: 'freight', en: 'Freight transport', it: 'Trasporto merci' },
  { key: 'passenger', en: 'Passenger transport', it: 'Trasporto passeggeri' },
  { key: 'courier', en: 'Courier and last-mile delivery', it: 'Corrieri e consegne ultimo miglio' },
  { key: 'warehouse', en: 'Warehousing', it: 'Magazzini' },
  { key: 'yard', en: 'Loading yards and terminals', it: 'Piazzali e terminal merci' },
  { key: 'port', en: 'Ports and maritime operations', it: 'Porti e operazioni marittime' },
  { key: 'airport', en: 'Airports and ground handling', it: 'Aeroporti e servizi di terra' },
  { key: 'rail', en: 'Rail operations', it: 'Operazioni ferroviarie' },
  { key: 'hotel', en: 'Hotels and resorts', it: 'Hotel e resort' },
  { key: 'events', en: 'Events and venues', it: 'Eventi e strutture per eventi' },
  { key: 'factory', en: 'Manufacturing plants', it: 'Stabilimenti produttivi' },
  { key: 'maintenance', en: 'Industrial maintenance', it: 'Manutenzione industriale' },
  { key: 'utilities', en: 'Utilities and infrastructure', it: 'Servizi pubblici e infrastrutture' },
  { key: 'construction', en: 'Construction sites', it: 'Cantieri edili' },
  { key: 'plant', en: 'Plant engineering', it: 'Impiantistica' },
  { key: 'security', en: 'Private security', it: 'Vigilanza privata' },
  { key: 'emergency', en: 'Emergency response', it: 'Interventi di emergenza' },
  { key: 'mountain', en: 'Ski resorts and mountain operations', it: 'Comprensori sciistici e operazioni in montagna' },
  { key: 'lifts', en: 'Ski lifts and cableways', it: 'Impianti di risalita e funivie' },
  { key: 'rescue', en: 'Mountain rescue', it: 'Soccorso alpino' },
  { key: 'healthcare', en: 'Healthcare facilities', it: 'Strutture sanitarie' },
  { key: 'campus', en: 'Campuses and large facilities', it: 'Campus e grandi strutture' },
  { key: 'agriculture', en: 'Agriculture and field operations', it: 'Agricoltura e lavoro sul territorio' },
  { key: 'municipal', en: 'Municipal services', it: 'Servizi comunali' },
]

const connections: Choice[] = [
  { key: 'teams', en: 'Teams', it: 'Team' },
  { key: 'departments', en: 'Departments', it: 'Reparti' },
  { key: 'sites', en: 'Multiple sites', it: 'Più sedi' },
  { key: 'vehicles', en: 'Vehicles', it: 'Veicoli' },
  { key: 'field', en: 'Field operators', it: 'Operatori sul territorio' },
  { key: 'international', en: 'People in different countries', it: 'Persone in Paesi diversi' },
  { key: 'dispatch', en: 'Control room / dispatch', it: 'Centrale operativa' },
]

const modes: Choice[] = [
  { key: 'instant', en: 'Instant team communication', it: 'Comunicazione immediata tra team' },
  { key: 'central', en: 'Central coordination', it: 'Coordinamento centralizzato' },
  { key: 'sites', en: 'Communication between sites', it: 'Comunicazione tra sedi' },
  { key: 'international', en: 'International operation', it: 'Operatività internazionale' },
  { key: 'unsure', en: 'I’m not sure yet', it: 'Non lo so ancora' },
]

const sizeRanges = ['1–10', '11–50', '51–200', '200+'] as const

const steps = [
  { en: 'Your environment', it: 'Il tuo settore' },
  { en: 'What to connect', it: 'Cosa collegare' },
  { en: 'How to communicate', it: 'Come comunicare' },
  { en: 'Contact details', it: 'Recapiti' },
]

function label(choice: Choice, locale: string) { return locale === 'it' ? choice.it : choice.en }
function picked(choices: Choice[], keys: string[], locale: string) { return choices.filter(choice => keys.includes(choice.key)).map(choice => label(choice, locale)) }

export function OperationalBrief() {
  const { locale } = useLocale()
  const location = useLocation()
  const context = new URLSearchParams(location.search).get('context') ?? ''
  const [step, setStep] = useState(0)
  const [sectorKeys, setSectorKeys] = useState<string[]>([])
  const [activity, setActivity] = useState('')
  const [activityOpen, setActivityOpen] = useState(false)
  const [connectionKeys, setConnectionKeys] = useState<string[]>([])
  const [sizeRange, setSizeRange] = useState('')
  const [modeKeys, setModeKeys] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const tr = (en: string, it: string) => locale === 'it' ? it : en

  const started = useRef(false)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  function goTo(next: number) {
    started.current = true
    setStep(next)
  }

  useEffect(() => {
    if (started.current) {
      headingRef.current?.focus({ preventScroll: true })
      headingRef.current?.closest('.brief-section')?.scrollIntoView()
    }
  }, [step])

  function toggle(key: string, values: string[], update: (next: string[]) => void) {
    update(values.includes(key) ? values.filter(value => value !== key) : [...values, key])
  }

  function toggleMode(key: string) {
    if (key === 'unsure') setModeKeys(modeKeys.includes('unsure') ? [] : ['unsure'])
    else setModeKeys(modeKeys.includes(key) ? modeKeys.filter(value => value !== key) : [...modeKeys.filter(value => value !== 'unsure'), key])
  }

  const selectedSectors = [...picked(sectors, sectorKeys.filter(key => key !== 'other'), locale), activity.trim()].filter(Boolean)
  const examples: Record<string, string> = {
    logistics: tr('For example, a dispatcher can reach all drivers or just the team at one depot.', 'Per esempio, la centrale può parlare con tutti gli autisti o solo con chi è in un determinato deposito.'),
    industry: tr('Maintenance can speak directly to the line that needs help.', 'La manutenzione può parlare direttamente con la linea che ha richiesto assistenza.'),
    hospitality: tr('Reception can reach housekeeping without interrupting the restaurant team.', 'La reception può chiamare il personale ai piani senza interrompere chi lavora al ristorante.'),
    security: tr('The control room can contact a single patrol or the whole shift.', 'La centrale può contattare una pattuglia o tutte le guardie in turno.'),
    construction: tr('A site manager can reach one crew or coordinate several sites.', 'Il responsabile può parlare con una squadra o coordinare più cantieri.'),
  }
  const activityMatches = activities.filter(choice => label(choice, locale).toLocaleLowerCase(locale).includes(activity.trim().toLocaleLowerCase(locale))).slice(0, 7)
  const summary: [string, string[]][] = [
    [tr('Environment', 'Settore'), selectedSectors],
    [tr('To connect', 'Da collegare'), picked(connections, connectionKeys, locale)],
    [tr('Users / devices', 'Utenti / dispositivi'), sizeRange ? [sizeRange] : []],
    [tr('Communication', 'Comunicazione'), picked(modes, modeKeys, locale)],
  ]

  async function submitBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    setSending(true)
    setError(false)
    const form = event.currentTarget
    const data = new FormData(form)
    const values = new URLSearchParams()
    data.forEach((value, key) => values.append(key, String(value)))

    // The local preview and the legacy preview host do not process Netlify Forms.
    if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) || window.location.hostname.endsWith('.chatgpt.site')) {
      const details = summary.map(([name, items]) => `${name}: ${items.join(', ') || '—'}`).join('\n')
      const body = `${details}\n\n${tr('Name', 'Nome')}: ${data.get('name')}\n${tr('Company', 'Azienda')}: ${data.get('company')}\nEmail: ${data.get('email')}\n${tr('Phone', 'Telefono')}: ${data.get('phone') || '—'}\n${tr('Context', 'Contesto')}: ${context || '—'}${data.get('notes') ? `\n\n${tr('Additional details', 'Dettagli aggiuntivi')}: ${data.get('notes')}` : ''}`
      window.location.href = `mailto:info@dkpscommunications.com?subject=${encodeURIComponent('DKPS — operational brief')}&body=${encodeURIComponent(body)}`
      setSending(false)
      return
    }

    try {
      const response = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: values.toString() })
      if (!response.ok) throw new Error(`Form submission failed: ${response.status}`)
      setSent(true)
    } catch {
      setError(true)
    } finally {
      setSending(false)
    }
  }

  return <>
    <section className="brief-intro">
      <div className="site-wrap brief-intro-grid">
        <div><p className="brief-kicker">DKPS / {tr('PERSONALISED ADVICE', 'CONSULENZA SU MISURA')}</p><h1>{tr('Find the right radios for your team.', 'Trova le radio adatte al tuo team.')}</h1></div>
        <div><p>{tr('Answer three questions and leave your contact details. We’ll use your answers to recommend radios and a setup for your team.', 'Rispondi a tre domande e lasciaci un recapito. Ti aiuteremo a scegliere le radio e a organizzare i gruppi di comunicazione.')}</p><a href="mailto:info@dkpscommunications.com">{tr('Prefer email? Write to us', 'Preferisci scriverci via email?')} <span aria-hidden="true">↗</span></a></div>
      </div>
    </section>

    <section className="brief-section site-wrap" aria-label={tr('Operational brief', 'Brief operativo')}>
      <nav className="brief-progress" aria-label={tr('Brief sections', 'Sezioni del brief')}>
        {steps.map((item, index) => <button key={item.en} type="button" className={index === step ? 'brief-progress-item is-current' : 'brief-progress-item'} aria-current={index === step ? 'step' : undefined} disabled={index > step} onClick={() => goTo(index)}><span>{index < step ? '✓' : '0' + (index + 1)}</span>{locale === 'it' ? item.it : item.en}</button>)}
      </nav>

      {sent ? <div className="brief-sent" role="status"><p className="brief-kicker">DKPS / {tr('BRIEF RECEIVED', 'RICHIESTA RICEVUTA')}</p><h2>{tr('Thank you. We have your starting point.', 'Grazie, abbiamo ricevuto la tua richiesta.')}</h2><p>{tr('DKPS can review your operation and contact you using the details you provided.', 'DKPS potrà esaminare la tua operatività e ricontattarti usando i dati che hai indicato.')}</p><a href="/">{tr('Return to the homepage', 'Torna alla homepage')} ↗</a></div> : <div className="brief-workspace">
        <div className="brief-input">
          {context && <p className="brief-product">{tr('Selected product', 'Prodotto scelto')} · <strong>{context}</strong></p>}
          {step === 0 && <>
            <h2 ref={headingRef} tabIndex={-1}>{tr('What’s your sector?', 'In quale settore lavori?')}</h2>
            <p className="brief-lead">{tr('Choose one or more sectors, or type yours in the last box.', 'Seleziona uno o più settori oppure scrivi il tuo nell’ultimo riquadro.')}</p>
            <div className="brief-sector-grid">{sectors.filter(choice => choice.key !== 'other').map((choice, index) => <button key={choice.key} type="button" className={`brief-sector${sectorKeys.includes(choice.key) ? ' is-selected' : ''}${choice.image ? ' has-image' : ''}`} aria-pressed={sectorKeys.includes(choice.key)} onClick={() => toggle(choice.key, sectorKeys, setSectorKeys)}>{choice.image && <img src={choice.image} alt="" loading="lazy" />}<span className="brief-sector-shade" /><span className="brief-sector-index">0{index + 1}</span><strong>{label(choice, locale)}</strong><span className="brief-sector-check" aria-hidden="true">{sectorKeys.includes(choice.key) ? '✓' : '+'}</span></button>)}<div className="brief-sector brief-sector--search"><span className="brief-sector-index">06</span><label htmlFor="brief-activity">{tr('Another activity?', 'Un’altra attività?')}</label><input id="brief-activity" type="search" autoComplete="off" value={activity} placeholder={tr('e.g. Events', 'Es. Eventi')} onChange={event => { const next = event.target.value; setActivity(next); setActivityOpen(true); setSectorKeys(keys => next.trim() ? [...keys.filter(key => key !== 'other'), 'other'] : keys.filter(key => key !== 'other')) }} onFocus={() => setActivityOpen(true)} onBlur={() => window.setTimeout(() => setActivityOpen(false), 150)} aria-controls="brief-activity-options" aria-expanded={activityOpen} />{activityOpen && activityMatches.length > 0 && <div className="brief-activity-options" id="brief-activity-options" role="listbox" aria-label={tr('Suggested activities', 'Attività suggerite')}>{activityMatches.map(choice => <button key={choice.key} type="button" role="option" aria-selected={activity === label(choice, locale)} onMouseDown={event => event.preventDefault()} onClick={() => { setActivity(label(choice, locale)); setSectorKeys(keys => [...keys.filter(key => key !== 'other'), 'other']); setActivityOpen(false) }}>{label(choice, locale)}</button>)}</div>}</div></div><p className="brief-photo-note">{tr('Illustrative photography; the people shown are not DKPS customers.', 'Fotografie illustrative; le persone ritratte non sono clienti DKPS.')}</p>
          </>}
          {step === 0 && examples[sectorKeys[sectorKeys.length - 1]] && <p className="brief-example" aria-live="polite">{examples[sectorKeys[sectorKeys.length - 1]]}</p>}
          {step === 1 && <>
            <h2 ref={headingRef} tabIndex={-1}>{tr('Who needs to talk?', 'Chi deve comunicare?')}</h2>
            <p className="brief-lead">{tr('Select one or more groups and estimate how many people will use the radios.', 'Seleziona uno o più gruppi e indica quante persone useranno le radio. Basta una stima.')}</p>
            <div className="brief-choice-list">{connections.map((choice, index) => <button key={choice.key} type="button" aria-pressed={connectionKeys.includes(choice.key)} className={connectionKeys.includes(choice.key) ? 'brief-choice is-selected' : 'brief-choice'} onClick={() => toggle(choice.key, connectionKeys, setConnectionKeys)}><span>0{index + 1}</span><strong>{label(choice, locale)}</strong><b aria-hidden="true">{connectionKeys.includes(choice.key) ? '✓' : '+'}</b></button>)}</div>
            <fieldset className="brief-size"><legend>{tr('Indicative number of users / devices', 'Numero indicativo di utenti / dispositivi')}</legend><div className="brief-choice-list">{sizeRanges.map((range, index) => <button key={range} type="button" aria-pressed={sizeRange === range} className={sizeRange === range ? 'brief-choice is-selected' : 'brief-choice'} onClick={() => setSizeRange(range)}><span>0{index + 1}</span><strong>{range}</strong><b aria-hidden="true">{sizeRange === range ? '✓' : '+'}</b></button>)}</div></fieldset>
          </>}
          {step === 2 && <>
            <h2 ref={headingRef} tabIndex={-1}>{tr('How should people communicate?', 'Come devono comunicare?')}</h2>
            <p className="brief-lead">{tr('Choose the closest needs. It is fine if the technical answer is not clear yet.', 'Scegli le esigenze più vicine alla vostra realtà. Va bene anche se la risposta tecnica non è ancora chiara.')}</p>
            <div className="brief-choice-list brief-choice-list--modes">{modes.map((choice, index) => <button key={choice.key} type="button" aria-pressed={modeKeys.includes(choice.key)} className={modeKeys.includes(choice.key) ? 'brief-choice is-selected' : 'brief-choice'} onClick={() => toggleMode(choice.key)}><span>0{index + 1}</span><strong>{label(choice, locale)}</strong><b aria-hidden="true">{modeKeys.includes(choice.key) ? '✓' : '+'}</b></button>)}</div>
          </>}
          {step === 3 && <>
            <h2 ref={headingRef} tabIndex={-1}>{tr('How can we reach you?', 'Dove possiamo ricontattarti?')}</h2>
            <p className="brief-lead">{tr('Check your answers and add your details so we can discuss suitable radios with you.', 'Controlla le tue risposte e inserisci i recapiti. Ti contatteremo per valutare insieme quali radio usare e come configurarle.')}</p>
            <div className="brief-summary brief-summary--mobile"><BriefSummary summary={summary} locale={locale} context={context} /></div>
            <form className="contact-form brief-form" name="dkps-operational-brief" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submitBrief} onChange={event => {
              const field: EventTarget = event.target
              if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return
              if (field instanceof HTMLInputElement && field.type === 'checkbox') setConsent(field.checked)
              else setDraft({ ...draft, [field.name]: field.value })
            }}>
              <input type="hidden" name="form-name" value="dkps-operational-brief" />
              <input type="hidden" name="sector" value={picked(sectors, sectorKeys, 'en').join(', ')} />
              <input type="hidden" name="activity" value={activity.trim()} />
              <input type="hidden" name="scope" value={picked(connections, connectionKeys, 'en').join(', ')} />
              <input type="hidden" name="users-devices" value={sizeRange} />
              <input type="hidden" name="communication" value={picked(modes, modeKeys, 'en').join(', ')} />
              <input type="hidden" name="context" value={context} />
              <input type="hidden" name="language" value={locale} />
              <p className="brief-honeypot" aria-hidden="true"><label>Leave this field empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
              <div className="field-pair"><label>{tr('Full name', 'Nome e cognome')} <input name="name" defaultValue={draft.name} autoComplete="name" required /></label><label>{tr('Company or organisation', 'Azienda o organizzazione')} <input name="company" defaultValue={draft.company} autoComplete="organization" required /></label></div>
              <div className="field-pair"><label>{tr('Work email', 'Email aziendale')} <input name="email" defaultValue={draft.email} type="email" autoComplete="email" required /></label><label>{tr('Phone (optional)', 'Telefono (facoltativo)')} <input name="phone" defaultValue={draft.phone} type="tel" autoComplete="tel" /></label></div>
              <label>{tr('Is there anything else you would like to add?', 'C’è qualcosa che vuoi aggiungere?')} <textarea name="notes" defaultValue={draft.notes} rows={4} /></label>
              <label className="brief-consent"><input name="privacy-consent" type="checkbox" defaultChecked={consent} value="yes" required /><span>{tr('I have read the', 'Ho letto la')} <Link to="/privacy" target="_blank" rel="noopener noreferrer">{tr('privacy information', 'informativa privacy')}</Link>.</span></label>
              <button className="submit-button" type="submit" disabled={sending}>{sending ? tr('Sending…', 'Invio in corso…') : tr('Request advice', 'Richiedi una consulenza')} <span aria-hidden="true">↗</span></button>
              {error && <p className="brief-error" role="alert">{tr('The brief could not be sent. Please try again or email info@dkpscommunications.com directly.', 'Non siamo riusciti a inviare la richiesta. Riprova o scrivi direttamente a info@dkpscommunications.com.')}</p>}
            </form>
          </>}
          {step < 3 && <div className="brief-controls"><button type="button" className="brief-back" disabled={step === 0} onClick={() => goTo(step - 1)}>← {tr('Back', 'Indietro')}</button><button type="button" className="submit-button" disabled={step === 0 ? sectorKeys.length === 0 : step === 1 ? connectionKeys.length === 0 || !sizeRange : modeKeys.length === 0} onClick={() => goTo(step + 1)}>{[tr('Choose groups', 'Scegli chi collegare'), tr('Choose priorities', 'Scegli le esigenze'), tr('Review and contact', 'Vai al riepilogo')][step]} <span aria-hidden="true">→</span></button></div>}
          {step === 3 && <button type="button" className="brief-back brief-back--final" onClick={() => goTo(2)}>← {tr('Change your answers', 'Modifica le risposte')}</button>}
        </div>
        <aside className="brief-visual" aria-label={tr('Your request', 'La tua richiesta')}>
          <div className="brief-visual-head"><span>{tr('YOUR REQUEST', 'LA TUA RICHIESTA')}</span><span>0{step+1} / 04</span></div>
          {step === 0 && <div className="brief-advice" aria-live="polite">
            <h3>{selectedSectors.join(' · ') || tr('What will you get?', 'Cosa ti proponiamo?')}</h3>
            <p>{examples[sectorKeys[sectorKeys.length - 1]] || tr('Tell us how you work. We’ll help you decide which radios to use, who needs a separate channel and how to connect different sites.', 'Partiamo da come lavori per capire quali radio usare, a chi serve un canale dedicato e come collegare sedi diverse.')}</p>
            <ul><li>{tr('Radios suited to your workplace', 'Radio adatte al tuo ambiente di lavoro')}</li><li>{tr('Talk groups for each team', 'Gruppi di chiamata per le tue squadre')}</li><li>{tr('Connectivity for your locations', 'Connettività da valutare nelle tue zone')}</li></ul>
          </div>}
          {step > 0 && <div className="brief-summary" aria-live="polite"><BriefSummary summary={summary.filter(([,values]) => values.length)} locale={locale} context={context} /></div>}
          <div className="brief-visual-foot">{tr('You can change your answers before sending. No technical details needed.', 'Puoi cambiare le risposte prima dell’invio. Non servono dati tecnici.')}</div>
        </aside>
      </div>}
    </section>
    <section className="brief-direct"><div className="site-wrap brief-direct-grid"><div><span className="brief-kicker">{tr('DIRECT CHANNEL', 'CONTATTO DIRETTO')}</span><h2>{tr('Prefer to speak directly?', 'Preferisci parlarne direttamente?')}</h2></div><a href="mailto:info@dkpscommunications.com">info@dkpscommunications.com <span aria-hidden="true">↗</span></a></div></section>
  </>
}

function BriefSummary({ summary, locale, context }: { summary: readonly (readonly [string, string[]])[]; locale: string; context: string }) {
  return <div><p className="brief-kicker">{locale === 'it' ? 'LA TUA ESIGENZA' : 'YOUR REQUIREMENT'}</p>{summary.map(([name, items]) => <div className="brief-summary-row" key={name}><span>{name}</span><strong>{items.join(' · ') || '—'}</strong></div>)}{context && <div className="brief-summary-row"><span>{locale === 'it' ? 'Contesto' : 'Context'}</span><strong>{context}</strong></div>}</div>
}

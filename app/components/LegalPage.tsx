"use client";
import { useLanguage } from "../lib/i18n";
import { LEGAL_COPY,type LegalKind } from "../lib/legal-copy";
import { LanguagePicker } from "./Brand";
import { localizedPath } from "../lib/public-routes";

const DATE_LOCALES={en:"en-US",es:"es-ES",it:"it-IT",fr:"fr-FR",de:"de-DE",nl:"nl-NL",eo:"eo",pt:"pt-PT",zh:"zh-CN",hi:"hi-IN",ja:"ja-JP",tr:"tr-TR",machine:"en-CA"} as const;

export function LegalPage({ kind, updated = "2026-08-22", children }:{ kind:LegalKind; updated?:string; children:React.ReactNode }) {
  const {locale}=useLanguage();const c=LEGAL_COPY[locale];const doc=c.docs[kind];
  const displayDate=locale==="machine"?updated:new Intl.DateTimeFormat(DATE_LOCALES[locale],{dateStyle:"long",timeZone:"UTC"}).format(new Date(`${updated}T12:00:00Z`));
  return <main className="legal-page">
    <nav><a href={localizedPath("/", locale)} target="_top">Z4SK</a><div>
      <LanguagePicker label={c.language} />
      <a href={localizedPath("/privacy", locale)} target="_top">{c.privacy}</a>
      <a href={localizedPath("/terms", locale)} target="_top">{c.terms}</a>
      <a href={localizedPath("/safety", locale)} target="_top">{c.safety}</a>
      <a href="/audit" hrefLang="en-US" lang="en-US" target="_top">Audit</a>
      <a href={localizedPath("/", locale)} target="_top">← {c.back}</a>
    </div></nav>
    <article>
      <span className="eyebrow">{doc.eyebrow}</span><h1>{doc.title}</h1>
      <p className="legal-date">{c.updated}: {displayDate} · {c.beta}</p>
      {locale === "en" ? children : <>
        {doc.intro && <div className="legal-callout"><p>{doc.intro}</p></div>}
        {doc.points.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
        {kind === "privacy" && <p><a className="proof-json" href="/api/privacy-proof" target="_blank" rel="noopener noreferrer">JSON · {doc.eyebrow} →</a></p>}
        <p><a href={localizedPath(`/${kind}`, "en")} hrefLang="en-US">{c.fullEnglish}</a></p>
      </>}
    </article>
    <footer><span>Z4SK</span><p>{c.tagline}</p></footer>
  </main>;
}

"use client";

import { LOCALES, type Locale, useLanguage } from "../lib/i18n";
import { SponsorCard } from "./SponsorCard";
import { availableLocales, languageTag, localizedPath } from "../lib/public-routes";

const navCopy:Record<Locale,{home:string;language:string;advertisement:string}>={
  en:{home:"Z4SK, home",language:"Language",advertisement:"Advertisement"},es:{home:"Z4SK, inicio",language:"Idioma",advertisement:"Publicidad"},it:{home:"Z4SK, home",language:"Lingua",advertisement:"Pubblicità"},fr:{home:"Z4SK, accueil",language:"Langue",advertisement:"Publicité"},de:{home:"Z4SK, Startseite",language:"Sprache",advertisement:"Werbung"},nl:{home:"Z4SK, startpagina",language:"Taal",advertisement:"Advertentie"},eo:{home:"Z4SK, hejmpaĝo",language:"Lingvo",advertisement:"Reklamo"},pt:{home:"Z4SK, início",language:"Idioma",advertisement:"Publicidade"},zh:{home:"Z4SK，首页",language:"语言",advertisement:"广告"},hi:{home:"Z4SK, होम",language:"भाषा",advertisement:"विज्ञापन"},ja:{home:"Z4SK、ホーム",language:"言語",advertisement:"広告"},tr:{home:"Z4SK, ana sayfa",language:"Dil",advertisement:"Reklam"},machine:{home:"Z4SK::ROOT",language:"LOCALE",advertisement:"ADVERTISEMENT"}
};

export function Brand() {
  const { locale }=useLanguage();
  // A hard navigation keeps the home escape hatch working if the client router fails.
  return <a className="brand" href={localizedPath("/", locale)} target="_top" aria-label={navCopy[locale].home}><span className="brand-mark" aria-hidden="true" /><span>Z4SK</span></a>;
}

export function LanguagePicker({ label }: { label?: string }) {
  const { locale, publicPath, setLocale } = useLanguage();
  const name = label ?? navCopy[locale].language;
  const choices = publicPath?.startsWith("/guides") ? LOCALES.filter(({ id }) => id !== "machine") : LOCALES;
  return <><label className="language-picker"><span className="sr-only">{name}</span><select value={locale} aria-label={name} onChange={(event) => setLocale(event.target.value as Locale)}>{choices.map((item) => <option value={item.id} key={item.id}>{item.short}</option>)}</select></label>
    {publicPath && <noscript>{availableLocales(publicPath).map((id) => <a key={id} href={localizedPath(publicPath, id)} hrefLang={languageTag(id)} lang={languageTag(id)}>{LOCALES.find((item) => item.id === id)?.label} </a>)}</noscript>}
  </>;
}

export function TopNav({ minimal = false }: { minimal?: boolean }) {
  const { t } = useLanguage();
  return <nav className={`nav ${minimal ? "nav-minimal" : ""}`}><Brand /><div className="nav-actions"><LanguagePicker /><span className="privacy-pill"><i /> {t("privacy")}</span></div></nav>;
}

type SponsorPlacement = "invitation" | "completion" | "dashboard";

export function Sponsor(props: { compact?: boolean; placement: SponsorPlacement }) {
  const { locale } = useLanguage();
  void props.placement;
  return <SponsorCard lang={locale} intensity="all" />;
}

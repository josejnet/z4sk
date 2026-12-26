import type { Metadata } from "next";
import { headers } from "next/headers";
import { LEGAL_COPY } from "./legal-copy";
import { alternateUrls, availableLocales, guidePaths, isPublicLocale, languageTag, openGraphLocale, publicLastModified, publicUrl, type GuidePath, type PublicLocale, type PublicPath } from "./public-routes";
import { site } from "./site";

const homeCopy: Record<PublicLocale, [string, string]> = {
  en: ["Create a private questionnaire for WhatsApp", "Write your own questions, share a link on WhatsApp and read the answers in your private dashboard. No account is needed."],
  es: ["Crea un cuestionario privado para WhatsApp", "Escribe tus preguntas, comparte un enlace por WhatsApp y lee las respuestas en tu panel privado. No hace falta registrarse."],
  it: ["Crea un questionario privato per WhatsApp", "Scrivi le tue domande, condividi il link su WhatsApp e leggi le risposte nel tuo pannello privato. Non serve un account."],
  fr: ["Créez un questionnaire privé pour WhatsApp", "Rédigez vos questions, partagez un lien sur WhatsApp et lisez les réponses dans votre espace privé, sans compte."],
  de: ["Privaten Fragebogen für WhatsApp erstellen", "Schreibe eigene Fragen, teile den Link über WhatsApp und lies die Antworten in deinem privaten Bereich. Ohne Konto."],
  nl: ["Maak een privévragenlijst voor WhatsApp", "Schrijf je vragen, deel een link via WhatsApp en lees de antwoorden in je privéomgeving. Een account is niet nodig."],
  eo: ["Kreu privatan demandaron por WhatsApp", "Verku viajn demandojn, dividu ligilon per WhatsApp kaj legu respondojn en via privata panelo. Konto ne necesas."],
  pt: ["Crie um questionário privado para WhatsApp", "Escreva as suas perguntas, partilhe o link pelo WhatsApp e leia as respostas no seu painel privado, sem criar conta."],
  zh: ["创建可通过 WhatsApp 分享的私密问卷", "编写自己的问题，通过 WhatsApp 分享链接，并在私密面板查看回答。无需注册。"],
  hi: ["WhatsApp के लिए निजी प्रश्नावली बनाएँ", "अपने सवाल लिखें, WhatsApp पर लिंक भेजें और निजी डैशबोर्ड में जवाब पढ़ें। खाते की ज़रूरत नहीं है।"],
  ja: ["WhatsAppで共有できる非公開の質問票を作成", "質問を書き、WhatsAppでリンクを送り、回答を非公開のダッシュボードで読みましょう。登録は不要です。"],
  tr: ["WhatsApp için özel soru formu oluştur", "Kendi sorularını yaz, bağlantıyı WhatsApp üzerinden paylaş ve yanıtları özel panelinde oku. Hesap gerekmez."],
};

const logoText: Record<PublicLocale, string> = {
  en: "Z4SK logo", es: "Logotipo de Z4SK", it: "Logo di Z4SK", fr: "Logo de Z4SK",
  de: "Z4SK-Logo", nl: "Z4SK-logo", eo: "Emblemo de Z4SK", pt: "Logótipo da Z4SK",
  zh: "Z4SK 标志", hi: "Z4SK का लोगो", ja: "Z4SKのロゴ", tr: "Z4SK logosu",
};

const taglines: Record<PublicLocale, string> = {
  en: "Ask. Answer. Dare.", es: "Pregunta. Responde. Atrévete.", it: "Domanda. Rispondi. Osa.", fr: "Demandez. Répondez. Osez.",
  de: "Fragen. Antworten. Trauen.", nl: "Vraag. Antwoord. Durf.", eo: "Demandu. Respondu. Kuraĝu.", pt: "Pergunta. Responde. Arrisca.",
  zh: "提问。回答。勇敢一点。", hi: "पूछें। जवाब दें। हिम्मत करें।", ja: "聞く。答える。踏み出す。", tr: "Sor. Yanıtla. Cesaret et.",
};

const legalTitles: Record<PublicLocale, Record<"privacy" | "terms" | "safety", string>> = {
  en: { privacy: "Privacy policy and end-to-end encryption", terms: "Terms of use for private questionnaires", safety: "Safety and consent for private questionnaires" },
  es: { privacy: "Política de privacidad y cifrado de extremo a extremo", terms: "Condiciones de uso de los cuestionarios privados", safety: "Seguridad y consentimiento en cuestionarios privados" },
  it: { privacy: "Informativa sulla privacy e crittografia end-to-end", terms: "Termini di utilizzo dei questionari privati", safety: "Sicurezza e consenso nei questionari privati" },
  fr: { privacy: "Politique de confidentialité et chiffrement de bout en bout", terms: "Conditions d’utilisation des questionnaires privés", safety: "Sécurité et consentement des questionnaires privés" },
  de: { privacy: "Datenschutz und Ende-zu-Ende-Verschlüsselung", terms: "Nutzungsbedingungen für private Fragebögen", safety: "Sicherheit und Einwilligung bei privaten Fragebögen" },
  nl: { privacy: "Privacybeleid en end-to-endversleuteling", terms: "Gebruiksvoorwaarden voor privévragenlijsten", safety: "Veiligheid en toestemming bij privévragenlijsten" },
  eo: { privacy: "Privateca politiko kaj tutvoja ĉifrado", terms: "Uzkondiĉoj por privataj demandaroj", safety: "Sekureco kaj konsento en privataj demandaroj" },
  pt: { privacy: "Política de privacidade e encriptação ponta a ponta", terms: "Termos de utilização dos questionários privados", safety: "Segurança e consentimento em questionários privados" },
  zh: { privacy: "隐私政策与端到端加密", terms: "私密问卷使用条款", safety: "私密问卷的安全与同意" },
  hi: { privacy: "गोपनीयता नीति और एंड-टू-एंड एन्क्रिप्शन", terms: "निजी प्रश्नावली के उपयोग की शर्तें", safety: "निजी प्रश्नावली में सुरक्षा और सहमति" },
  ja: { privacy: "プライバシーポリシーとエンドツーエンド暗号化", terms: "非公開の質問票の利用規約", safety: "非公開の質問票の安全と同意" },
  tr: { privacy: "Gizlilik politikası ve uçtan uca şifreleme", terms: "Özel soru formları için kullanım koşulları", safety: "Özel soru formlarında güvenlik ve rıza" },
};

const english: Partial<Record<PublicPath, [string, string]>> = {
  "/privacy": [legalTitles.en.privacy, "How Z4SK encrypts invitations and responses, what metadata remains visible, and where to find live privacy evidence."],
  "/terms": [legalTitles.en.terms, "Rules for creating and answering Z4SK invitations: consent, minimum age, prohibited uses and content ownership."],
  "/safety": [legalTitles.en.safety, "Consent, link safety and reporting for people who create or answer Z4SK invitations."],
  "/audit": ["Security audit & source code", "Inspect Z4SK’s public source code, privacy model, limits and live privacy checks."],
};

const guideCopy = {
  en: {
    index: ["Guides to private questionnaires", "Learn to make and share a private questionnaire on WhatsApp without an account."],
    detail: ["How to make a private questionnaire for WhatsApp", "Create a link, share it with one person and collect answers privately. Includes questions for a weekend plan."],
  },
  es: {
    index: ["Guías de cuestionarios privados", "Aprende a crear y compartir un cuestionario privado por WhatsApp sin registrarte."],
    detail: ["Cómo hacer un cuestionario privado para WhatsApp", "Crea un enlace, compártelo con una persona y recibe las respuestas en privado. Incluye preguntas para organizar un fin de semana."],
  },
  it: {
    index: ["Guide ai questionari privati", "Impara a creare e condividere un questionario privato su WhatsApp senza registrarti."],
    detail: ["Come creare un questionario privato per WhatsApp", "Condividi un link con una persona e leggi le risposte in privato. Trovi anche domande per organizzare il fine settimana."],
  },
  fr: {
    index: ["Guides des questionnaires privés", "Apprenez à créer et à partager un questionnaire privé sur WhatsApp sans compte."],
    detail: ["Comment créer un questionnaire privé pour WhatsApp", "Partagez un lien avec une personne et lisez ses réponses en privé. Retrouvez des exemples de questions pour organiser le week-end."],
  },
  de: {
    index: ["Anleitungen für private Fragebögen", "Erstelle einen privaten Fragebogen und teile ihn ohne Konto über WhatsApp."],
    detail: ["So erstellst du einen privaten Fragebogen für WhatsApp", "Sende einer Person einen Link und lies ihre Antworten privat. Mit Beispielfragen für eure Wochenendplanung."],
  },
  nl: {
    index: ["Handleidingen voor privévragenlijsten", "Leer hoe je zonder account een privévragenlijst maakt en deelt via WhatsApp."],
    detail: ["Zo maak je een privévragenlijst voor WhatsApp", "Deel een link met één persoon en lees de antwoorden privé. Met voorbeeldvragen om het weekend te plannen."],
  },
  eo: {
    index: ["Gvidiloj pri privataj demandaroj", "Lernu krei kaj dividi privatan demandaron per WhatsApp sen konto."],
    detail: ["Kiel krei privatan demandaron por WhatsApp", "Sendu ligilon al unu persono kaj legu la respondojn private. Kun ekzemplaj demandoj por plani la semajnfinon."],
  },
  pt: {
    index: ["Guias de questionários privados", "Saiba como criar e partilhar um questionário privado pelo WhatsApp sem criar conta."],
    detail: ["Como criar um questionário privado para WhatsApp", "Partilhe uma ligação com uma pessoa e leia as respostas em privado. Inclui perguntas para planear o fim de semana."],
  },
  zh: {
    index: ["私密问卷使用指南", "了解如何在无需注册的情况下创建私密问卷并通过 WhatsApp 分享。"],
    detail: ["如何制作可通过 WhatsApp 分享的私密问卷", "把链接发给一位朋友，在私密面板查看回答。附有安排周末活动的示例问题。"],
  },
  hi: {
    index: ["निजी प्रश्नावली की मार्गदर्शिकाएँ", "बिना खाता बनाए निजी प्रश्नावली बनाना और WhatsApp पर साझा करना सीखें।"],
    detail: ["WhatsApp के लिए निजी प्रश्नावली कैसे बनाएँ", "किसी एक व्यक्ति को लिंक भेजें और उसके जवाब निजी तौर पर पढ़ें। सप्ताहांत की योजना के लिए उदाहरण भी देखें।"],
  },
  ja: {
    index: ["非公開の質問票ガイド", "アカウントを作らずに、非公開の質問票を作成してWhatsAppで共有する方法を紹介します。"],
    detail: ["WhatsAppで共有する非公開の質問票の作り方", "相手にリンクを送り、回答を非公開で確認できます。週末の予定を決めるための質問例もご紹介します。"],
  },
  tr: {
    index: ["Özel soru formları rehberleri", "Hesap açmadan özel soru formu oluşturmayı ve WhatsApp üzerinden paylaşmayı öğren."],
    detail: ["WhatsApp için özel soru formu nasıl oluşturulur?", "Bir kişiye bağlantı gönder ve yanıtlarını özel olarak oku. Hafta sonu planı için örnek sorulara göz at."],
  },
} as const;

const questionGuideCopy = {
  en: ["Questions to ask on WhatsApp: 24 ideas", "Questions to get to know someone, for friends, for couples and for making plans, with tips for getting better answers."],
  es: ["Preguntas para hacer por WhatsApp: 24 ideas", "Preguntas para conocer a alguien, para amigos, para parejas y para organizar planes, con consejos para conseguir mejores respuestas."],
} as const;

const articlePublished: Record<GuidePath, string> = {
  "/guides/private-whatsapp-questionnaire": "2026-12-21",
  "/guides/questions-for-whatsapp": "2026-12-26",
};

export async function currentPublicLocale() {
  const locale = (await headers()).get("x-z4sk-public-locale");
  return locale === "machine" || (locale && isPublicLocale(locale)) ? locale : "en";
}

export function publicCopy(path: PublicPath, locale: PublicLocale): readonly [string, string] {
  if (path === "/") return homeCopy[locale];
  if (path === "/guides/questions-for-whatsapp") return questionGuideCopy[locale === "es" ? "es" : "en"];
  if (path.startsWith("/guides")) return guideCopy[locale][path === "/guides" ? "index" : "detail"];
  if (locale === "en" || path === "/audit") return english[path]!;
  const kind = path === "/privacy" ? "privacy" : path === "/terms" ? "terms" : "safety";
  return [legalTitles[locale][kind], LEGAL_COPY[locale].docs[kind].intro];
}

export async function publicMetadata(path: PublicPath): Promise<Metadata> {
  const requested = await currentPublicLocale();
  const locale = requested !== "machine" && availableLocales(path).includes(requested) ? requested : "en";
  const [name, description] = publicCopy(path, locale);
  const title = `${name} · Z4SK`;
  const url = publicUrl(path, locale);
  const isPreview = process.env.VERCEL_ENV === "preview";
  const indexable = requested !== "machine" && !isPreview;
  const image = {
    ...site.socialImage,
    url: locale === "en" ? site.socialImage.url : `/og-${locale}.jpg`,
    alt: `${logoText[locale]} — ${taglines[locale]}`,
  };
  return {
    title,
    description,
    alternates: indexable ? { canonical: url, languages: alternateUrls(path) } : { canonical: url },
    robots: { index: indexable, follow: indexable },
    openGraph: { type: "website", siteName: site.name, title, description, url, images: [image], locale: openGraphLocale(locale), alternateLocale: availableLocales(path).filter((item) => item !== locale).map(openGraphLocale) },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt: image.alt }] },
  };
}

export function publicGraph(path: PublicPath, locale: PublicLocale) {
  const url = (target: PublicPath) => publicUrl(target, locale);
  const [name, description] = publicCopy(path, locale);
  const home = publicUrl("/", "en");
  const organization = `${home}#organization`;
  const website = `${home}#website`;
  if (path === "/") return [
    { "@type": "Organization", "@id": organization, name: site.name, url: home, logo: new URL("/icon-512.png", site.url).href },
    { "@type": "WebSite", "@id": website, name: site.name, url: home, publisher: { "@id": organization }, inLanguage: publicLocalesForSchema },
    { "@type": "WebApplication", "@id": `${home}#app`, name: site.name, url: url(path), description, applicationCategory: "CommunicationApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", inLanguage: languageTag(locale), publisher: { "@id": organization } },
  ];
  const guide = guidePaths.find((item) => item === path);
  const trail: PublicPath[] = path.startsWith("/guides/") ? ["/", "/guides", path] : ["/", path];
  return [
    { "@type": "WebPage", name, description, url: url(path), inLanguage: languageTag(locale), isPartOf: { "@id": website } },
    { "@type": "BreadcrumbList", itemListElement: trail.map((target, index) => ({ "@type": "ListItem", position: index + 1, name: target === "/" ? site.name : publicCopy(target, locale)[0], item: url(target) })) },
    ...(guide ? [{
      "@type": "Article", headline: name, description, mainEntityOfPage: url(path), inLanguage: languageTag(locale),
      image: new URL(locale === "en" ? site.socialImage.url : `/og-${locale}.jpg`, site.url).href,
      datePublished: articlePublished[guide], dateModified: publicLastModified[guide],
      author: { "@type": "Organization", "@id": organization, name: site.name, url: home },
      publisher: { "@type": "Organization", "@id": organization, name: site.name, url: home },
    }] : []),
  ];
}

const publicLocalesForSchema = availableLocales("/").map(languageTag);

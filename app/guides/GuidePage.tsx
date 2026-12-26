import { TopNav } from "../components/Brand";
import { currentPublicLocale, publicCopy } from "../lib/public-seo";
import { availableLocales, guideLabels, guidePaths, localizedPath, type GuidePath, type PublicLocale } from "../lib/public-routes";
import { guideDetails, questionGuide } from "./guide-details";

const index = "/guides";
const howTo = "/guides/private-whatsapp-questionnaire";
const questions = "/guides/questions-for-whatsapp";
type GuideText = {
  home: string; create: string; safety: string; how: string;
  steps: string[]; example: string; questions: string[]; consent: string;
};
const text: Record<PublicLocale, GuideText> = {
  en: {
    home: "Home", create: "Create a questionnaire", safety: "Read the safety guidance",
    how: "Create and share the invitation",
    steps: [
      "Open the questionnaire builder. Enter display names, choose a question style and select or write your questions.",
      "Create the invitation and send the answer link in a private WhatsApp chat. Keep your separate creator link to yourself.",
      "Open the creator link on your device to read the response when it arrives. Keep the link until you are finished.",
    ],
    example: "Example questions for making weekend plans",
    questions: ["Would you prefer a picnic, a film or a walk?", "Would Saturday morning or Sunday afternoon work better?", "Is there anything you would like us to bring?"],
    consent: "Invite someone who expects to hear from you, make answering optional and skip sensitive information.",
  },
  es: {
    home: "Inicio", create: "Crear un cuestionario", safety: "Leer las pautas de seguridad",
    how: "Crea y comparte la invitación",
    steps: [
      "Abre el creador de cuestionarios. Escribe los nombres que se mostrarán, elige el estilo y selecciona o redacta tus preguntas.",
      "Crea la invitación y envía el enlace para responder en un chat privado de WhatsApp. Guarda para ti el enlace de creador.",
      "Abre el enlace de creador en tu dispositivo para leer la respuesta cuando llegue. Conserva el enlace hasta que termines.",
    ],
    example: "Preguntas de ejemplo para organizar el fin de semana",
    questions: ["¿Qué te apetece más: unas tapas, cine o una ruta?", "¿Te viene mejor el sábado por la mañana o el domingo por la tarde?", "¿Quieres que llevemos algo?"],
    consent: "Invita a alguien que espere saber de ti, deja que decida si quiere responder y evita pedir datos sensibles.",
  },
  it: {
    home: "Pagina iniziale", create: "Crea un questionario", safety: "Leggi le indicazioni di sicurezza",
    how: "Crea e condividi l’invito",
    steps: [
      "Apri lo strumento per creare i questionari. Inserisci i nomi da mostrare, scegli uno stile e seleziona o scrivi le domande.",
      "Crea l’invito e invia il link per rispondere in una chat privata su WhatsApp. Tieni per te il link riservato a chi ha creato l’invito.",
      "Apri il tuo link sul tuo dispositivo per leggere la risposta quando arriva. Conservalo finché ti serve.",
    ],
    example: "Domande di esempio per organizzare il fine settimana",
    questions: ["Preferisci una pizza, il cinema o una passeggiata?", "Ti va meglio sabato mattina o domenica pomeriggio?", "Vuoi che portiamo qualcosa?"],
    consent: "Invita una persona che si aspetta un tuo messaggio, lascia che scelga se rispondere ed evita di chiedere informazioni sensibili.",
  },
  fr: {
    home: "Accueil", create: "Créer un questionnaire", safety: "Lire les conseils de sécurité",
    how: "Créer et partager l’invitation",
    steps: [
      "Ouvrez l’outil de création. Indiquez les prénoms à afficher, choisissez un style et sélectionnez ou rédigez vos questions.",
      "Créez l’invitation et envoyez le lien de réponse dans une conversation privée sur WhatsApp. Gardez pour vous le lien de création.",
      "Ouvrez votre lien sur votre appareil pour lire la réponse quand elle arrive. Conservez-le jusqu’à la fin de l’échange.",
    ],
    example: "Exemples pour organiser le week-end",
    questions: ["Tu préfères une balade, un pique-nique ou un film ?", "Samedi matin ou dimanche après-midi, qu’est-ce qui t’arrange ?", "Tu veux qu’on apporte quelque chose ?"],
    consent: "Invitez une personne qui s’attend à recevoir votre message, laissez-lui le choix de répondre et évitez les informations sensibles.",
  },
  de: {
    home: "Startseite", create: "Fragebogen erstellen", safety: "Sicherheitshinweise lesen",
    how: "Einladung erstellen und teilen",
    steps: [
      "Öffne den Fragebogen-Editor. Gib die Anzeigenamen ein, wähle einen Stil und wähle Fragen aus oder schreibe deine eigenen.",
      "Erstelle die Einladung und versende den Antwortlink in einem privaten WhatsApp-Chat. Behalte deinen separaten Verwaltungslink für dich.",
      "Öffne deinen Link auf deinem Gerät, sobald eine Antwort da ist. Bewahre ihn auf, solange du ihn brauchst.",
    ],
    example: "Beispielfragen für eure Wochenendplanung",
    questions: ["Lieber ins Café, ins Kino oder spazieren gehen?", "Passt dir Samstagvormittag oder Sonntagnachmittag besser?", "Sollen wir etwas mitbringen?"],
    consent: "Lade jemanden ein, der mit deiner Nachricht rechnet. Lass die Antwort freiwillig und frage nicht nach sensiblen Daten.",
  },
  nl: {
    home: "Startpagina", create: "Een vragenlijst maken", safety: "Lees de veiligheidsrichtlijnen",
    how: "Maak en deel de uitnodiging",
    steps: [
      "Open de editor. Vul de schermnamen in, kies een stijl en selecteer of schrijf je vragen.",
      "Maak de uitnodiging en stuur de antwoordlink in een privéchat op WhatsApp. Houd de aparte beheerlink voor jezelf.",
      "Open je eigen link op je apparaat zodra er een antwoord is. Bewaar de link zolang je die nodig hebt.",
    ],
    example: "Voorbeeldvragen om het weekend te plannen",
    questions: ["Wil je liever fietsen, naar de bioscoop of koffie drinken?", "Past zaterdagochtend of zondagmiddag beter?", "Wil je dat we iets meenemen?"],
    consent: "Nodig iemand uit die een bericht van je verwacht, laat diegene vrij om te antwoorden en vraag niet naar gevoelige informatie.",
  },
  eo: {
    home: "Hejmpaĝo", create: "Krei demandaron", safety: "Legi la sekurecajn konsilojn",
    how: "Kreu kaj dividu la inviton",
    steps: [
      "Malfermu la ilon por krei demandaron. Enigu la nomojn montrotajn, elektu stilon kaj elektu aŭ verku viajn demandojn.",
      "Kreu la inviton kaj sendu la respondoligilon en privata WhatsApp-babilejo. Konservu la apartan kreintoligilon por vi mem.",
      "Malfermu vian ligilon sur via aparato por legi la respondon, kiam ĝi alvenos. Konservu la ligilon dum vi bezonas ĝin.",
    ],
    example: "Ekzemplaj demandoj por plani la semajnfinon",
    questions: ["Ĉu vi preferus piknikon, filmon aŭ promenon?", "Ĉu sabate matene aŭ dimanĉe posttagmeze pli konvenas al vi?", "Ĉu vi volas, ke ni kunportu ion?"],
    consent: "Invitu iun, kiu atendas mesaĝon de vi. Lasu la respondon libervola kaj ne petu sentemajn informojn.",
  },
  pt: {
    home: "Início", create: "Criar um questionário", safety: "Ler as orientações de segurança",
    how: "Crie e partilhe o convite",
    steps: [
      "Abra o editor de questionários. Introduza os nomes a apresentar, escolha um estilo e selecione ou escreva as perguntas.",
      "Crie o convite e envie a ligação de resposta numa conversa privada no WhatsApp. Guarde para si a ligação de autor.",
      "Abra a sua ligação no seu dispositivo para ler a resposta quando chegar. Guarde a ligação enquanto precisar dela.",
    ],
    example: "Perguntas de exemplo para planear o fim de semana",
    questions: ["Preferes ir à praia, ao cinema ou dar um passeio?", "Dá-te mais jeito sábado de manhã ou domingo à tarde?", "Queres que levemos alguma coisa?"],
    consent: "Convide alguém que esteja à espera de uma mensagem sua, deixe a resposta ao seu critério e evite pedir informações sensíveis.",
  },
  zh: {
    home: "首页", create: "创建问卷", safety: "阅读安全指南",
    how: "创建并分享邀请",
    steps: [
      "打开问卷编辑器，填写显示名称，选择提问风格，再挑选或编写问题。",
      "创建邀请后，在 WhatsApp 私聊中发送答题链接。另一个供创建者使用的链接请自己保管。",
      "收到回答后，在自己的设备上打开创建者链接查看。使用完毕前请妥善保留该链接。",
    ],
    example: "安排周末活动的示例问题",
    questions: ["周末想去喝茶、看电影，还是逛公园？", "周六上午和周日下午，哪个时间更方便？", "需要我们带点什么吗？"],
    consent: "只邀请愿意收到你消息的人，让对方自行决定是否回答，并避免索取敏感信息。",
  },
  hi: {
    home: "मुखपृष्ठ", create: "प्रश्नावली बनाएँ", safety: "सुरक्षा दिशानिर्देश पढ़ें",
    how: "निमंत्रण बनाएँ और साझा करें",
    steps: [
      "प्रश्नावली बनाने वाला पेज खोलें। दिखाए जाने वाले नाम लिखें, सवालों की शैली चुनें और अपने सवाल चुनें या लिखें।",
      "निमंत्रण बनाएँ और जवाब देने वाला लिंक निजी WhatsApp चैट में भेजें। अपना अलग प्रबंधक लिंक अपने पास रखें।",
      "जवाब आने पर अपने डिवाइस पर अपना लिंक खोलकर उसे पढ़ें। जब तक ज़रूरत हो, लिंक सुरक्षित रखें।",
    ],
    example: "सप्ताहांत की योजना के लिए उदाहरण",
    questions: ["चाय पर मिलना पसंद करोगे, फ़िल्म देखना या पार्क में घूमना?", "शनिवार की सुबह बेहतर है या रविवार की दोपहर?", "क्या हम कुछ साथ लाएँ?"],
    consent: "किसी ऐसे व्यक्ति को बुलाएँ जिसे आपके संदेश की उम्मीद हो। जवाब देना उसकी मर्ज़ी पर छोड़ें और संवेदनशील जानकारी न माँगें।",
  },
  ja: {
    home: "ホーム", create: "質問票を作成", safety: "安全ガイドを読む",
    how: "招待を作成して共有する",
    steps: [
      "質問票の編集画面を開きます。表示名と質問のスタイルを決め、質問を選ぶか自分で書きます。",
      "招待を作成し、WhatsAppの個別チャットで回答用リンクを送ります。作成者用リンクは自分だけで保管します。",
      "回答が届いたら、自分の端末で作成者用リンクを開いて確認します。必要な間はリンクを保存してください。",
    ],
    example: "週末の予定を決めるための質問例",
    questions: ["カフェ、映画、散歩ならどれがいい？", "土曜日の午前と日曜日の午後なら、どっちが都合いい？", "何か持っていくものはある？"],
    consent: "連絡を受け取ることを相手が想定している場合に招待し、回答は任意にしてください。機微な情報を尋ねるのは避けましょう。",
  },
  tr: {
    home: "Ana sayfa", create: "Soru formu oluştur", safety: "Güvenlik rehberini oku",
    how: "Daveti oluştur ve paylaş",
    steps: [
      "Form düzenleyiciyi aç. Görünen adları yaz, soru tarzını seç ve soruları seç ya da kendin yaz.",
      "Daveti oluştur ve yanıt bağlantısını özel bir WhatsApp sohbetinde gönder. Ayrı yönetim bağlantısını kendine sakla.",
      "Yanıt geldiğinde kendi bağlantını cihazında açarak oku. İşin bitene kadar bağlantıyı sakla.",
    ],
    example: "Hafta sonu planı için örnek sorular",
    questions: ["Kahvaltı, sinema ya da yürüyüşten hangisini tercih edersin?", "Cumartesi sabahı mı, pazar öğleden sonra mı daha uygun?", "Yanımızda bir şey getirelim mi?"],
    consent: "Senden mesaj bekleyen birini davet et, yanıt vermeyi isteğe bağlı bırak ve hassas bilgi isteme.",
  },
};

function HowTo({ locale }: { locale: PublicLocale }) {
  const copy = text[locale];
  const details = guideDetails[locale];
  return <>
    <h2>{copy.how}</h2>
    <ol>{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>
    <h2>{details.settings}</h2>
    <ul>{details.options.map((option) => <li key={option}>{option}</li>)}</ul>
    <h2>{copy.example}</h2>
    <ul>{copy.questions.map((question) => <li key={question}>{question}</li>)}</ul>
    {availableLocales(questions).includes(locale) && <p><a href={localizedPath(questions, locale)}>{publicCopy(questions, locale)[0]}</a></p>}
    <p>{copy.consent}</p>
    <h2>{details.faq}</h2>
    {details.answers.map(([question, answer]) => <section key={question}>
      <h3>{question}</h3>
      <p>{answer}</p>
    </section>)}
  </>;
}

function Questions({ locale }: { locale: PublicLocale }) {
  const guide = questionGuide[locale === "es" ? "es" : "en"];
  return <>
    {guide.groups.map((group) => <section key={group.title}>
      <h2>{group.title}</h2>
      <p>{group.intro}</p>
      <ul>{group.questions.map((question) => <li key={question}>{question}</li>)}</ul>
    </section>)}
    <h2>{guide.tipsTitle}</h2>
    <ul>{guide.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
    <p>{text[locale].consent}</p>
    <p><a href={localizedPath(howTo, locale)}>{guide.how}</a></p>
  </>;
}

export async function GuidePage({ path }: { path?: GuidePath }) {
  const requested = await currentPublicLocale();
  const locale = requested === "machine" ? "en" : requested;
  const copy = text[locale];
  const [title, description] = publicCopy(path ?? index, locale);
  return <main className="legal-page guide-page">
    <TopNav minimal />
    <article>
      <nav aria-label={guideLabels[locale]}>
        <a href={localizedPath("/", locale)}>{copy.home}</a>
        {path && <a href={localizedPath(index, locale)}>{guideLabels[locale]}</a>}
      </nav>
      <h1>{title}</h1>
      <p>{description}</p>
      {path === howTo && <HowTo locale={locale} />}
      {path === questions && <Questions locale={locale} />}
      {path && <p><a href={localizedPath("/safety", locale)}>{copy.safety}</a></p>}
      {!path && guidePaths.filter((guide) => availableLocales(guide).includes(locale)).map((guide) => {
        const [guideTitle, guideDescription] = publicCopy(guide, locale);
        return <section key={guide}>
          <h2><a href={localizedPath(guide, locale)}>{guideTitle}</a></h2>
          <p>{guideDescription}</p>
        </section>;
      })}
      <p><a href={`${localizedPath("/", locale)}?create=1`}>{copy.create}</a></p>
    </article>
  </main>;
}

import type { PublicLocale } from "../lib/public-routes";

type GuideDetails = { settings: string; options: string[]; faq: string; answers: [question: string, answer: string][] };

// Product facts: 3–12 questions, 12/24/48/72 hours, view once, 15-second mode.
// Keep these in step with Builder.tsx and docs/PRODUCT.md.
export const guideDetails: Record<PublicLocale, GuideDetails> = {
  en: {
    settings: "Choose the settings before you share",
    options: [
      "Length: include between 3 and 12 questions. A short list is easier to finish in one go.",
      "Expiry: keep the link open for 12, 24, 48 or 72 hours. Pick a longer window if the other person may not check WhatsApp today.",
      "View once: the invitation closes after the first response, and you can open that response a single time.",
      "15-second challenge: each question has a time limit. Leave it off when you want considered answers.",
    ],
    faq: "Common questions",
    answers: [
      ["Does the other person need an account?", "No. They open the link in their browser and answer there. You do not need an account to create the questionnaire either."],
      ["Can I send the same link to several people?", "Yes, unless you choose view once. Every response appears in your private dashboard until the link expires or you delete it."],
      ["Can Z4SK read the answers?", "Names, questions and answers are encrypted in the browser before they are sent. The service can still see technical details, such as when the invitation was created and how many questions it has."],
      ["What happens if I lose the creator link?", "It cannot be recovered. Save it before you leave the page, because it contains the key that opens the answers."],
      ["Can the person who answers share what I wrote?", "Yes. Encryption does not prevent screenshots or copied text, so avoid questions that could hurt either of you if they were shared."],
    ],
  },
  es: {
    settings: "Elige los ajustes antes de compartir",
    options: [
      "Extensión: incluye entre 3 y 12 preguntas. Una lista corta es más fácil de terminar de una vez.",
      "Caducidad: deja el enlace abierto 12, 24, 48 o 72 horas. Elige un plazo más largo si puede que la otra persona no mire WhatsApp hoy.",
      "Ver una vez: la invitación se cierra tras la primera respuesta y solo puedes abrir esa respuesta una vez.",
      "Reto de 15 segundos: cada pregunta tiene un tiempo límite. Déjalo desactivado si buscas respuestas pensadas.",
    ],
    faq: "Preguntas frecuentes",
    answers: [
      ["¿La otra persona necesita una cuenta?", "No. Abre el enlace en su navegador y responde ahí. Tú tampoco necesitas una cuenta para crear el cuestionario."],
      ["¿Puedo enviar el mismo enlace a varias personas?", "Sí, salvo que elijas ver una vez. Todas las respuestas aparecen en tu panel privado hasta que el enlace caduque o lo borres."],
      ["¿Z4SK puede leer las respuestas?", "Los nombres, las preguntas y las respuestas se cifran en el navegador antes de enviarse. El servicio sí ve datos técnicos, como cuándo se creó la invitación y cuántas preguntas tiene."],
      ["¿Qué pasa si pierdo el enlace de creador?", "No se puede recuperar. Guárdalo antes de salir de la página, porque contiene la clave que abre las respuestas."],
      ["¿Quien responde puede compartir lo que he escrito?", "Sí. El cifrado no impide hacer capturas ni copiar el texto, así que evita preguntas que puedan perjudicaros si se difunden."],
    ],
  },
  it: {
    settings: "Scegli le impostazioni prima di condividere",
    options: [
      "Lunghezza: inserisci da 3 a 12 domande. Un elenco breve è più facile da completare in una volta.",
      "Scadenza: lascia il link aperto per 12, 24, 48 o 72 ore. Scegli più tempo se l’altra persona potrebbe non guardare WhatsApp oggi.",
      "Visualizza una volta: l’invito si chiude dopo la prima risposta, che puoi aprire una sola volta.",
      "Sfida di 15 secondi: ogni domanda ha un limite di tempo. Lasciala disattivata se vuoi risposte ragionate.",
    ],
    faq: "Domande frequenti",
    answers: [
      ["L’altra persona ha bisogno di un account?", "No. Apre il link nel browser e risponde lì. Nemmeno a te serve un account per creare il questionario."],
      ["Posso inviare lo stesso link a più persone?", "Sì, a meno che tu non scelga la visualizzazione singola. Tutte le risposte restano nel tuo pannello privato finché il link non scade o non lo elimini."],
      ["Z4SK può leggere le risposte?", "Nomi, domande e risposte vengono cifrati nel browser prima dell’invio. Il servizio vede comunque alcuni dati tecnici, come il momento della creazione e il numero di domande."],
      ["Cosa succede se perdo il link di chi ha creato l’invito?", "Non si può recuperare. Salvalo prima di lasciare la pagina, perché contiene la chiave che apre le risposte."],
      ["Chi risponde può condividere quello che ho scritto?", "Sì. La cifratura non impedisce di fare screenshot o copiare il testo, quindi evita domande che potrebbero danneggiarvi se diffuse."],
    ],
  },
  fr: {
    settings: "Choisir les réglages avant de partager",
    options: [
      "Longueur : prévoyez entre 3 et 12 questions. Une liste courte se termine plus facilement en une seule fois.",
      "Expiration : gardez le lien ouvert 12, 24, 48 ou 72 heures. Choisissez un délai plus long si la personne risque de ne pas consulter WhatsApp aujourd’hui.",
      "Lecture unique : l’invitation se ferme après la première réponse, que vous ne pouvez ouvrir qu’une fois.",
      "Défi de 15 secondes : chaque question est limitée dans le temps. Laissez-le désactivé si vous attendez des réponses réfléchies.",
    ],
    faq: "Questions fréquentes",
    answers: [
      ["L’autre personne a-t-elle besoin d’un compte ?", "Non. Elle ouvre le lien dans son navigateur et y répond directement. Vous n’avez pas besoin de compte non plus pour créer le questionnaire."],
      ["Puis-je envoyer le même lien à plusieurs personnes ?", "Oui, sauf si vous choisissez la lecture unique. Toutes les réponses restent dans votre espace privé jusqu’à l’expiration du lien ou sa suppression."],
      ["Z4SK peut-il lire les réponses ?", "Les noms, les questions et les réponses sont chiffrés dans le navigateur avant l’envoi. Le service voit tout de même des données techniques, comme la date de création et le nombre de questions."],
      ["Que se passe-t-il si je perds le lien de création ?", "Il est impossible de le récupérer. Enregistrez-le avant de quitter la page, car il contient la clé qui ouvre les réponses."],
      ["La personne qui répond peut-elle partager mes questions ?", "Oui. Le chiffrement n’empêche ni les captures d’écran ni la copie du texte. Évitez donc les questions qui pourraient vous nuire si elles circulaient."],
    ],
  },
  de: {
    settings: "Einstellungen vor dem Teilen wählen",
    options: [
      "Länge: Nimm 3 bis 12 Fragen auf. Eine kurze Liste lässt sich leichter in einem Zug beantworten.",
      "Ablauf: Der Link bleibt 12, 24, 48 oder 72 Stunden offen. Wähle mehr Zeit, falls die andere Person heute vielleicht nicht in WhatsApp schaut.",
      "Einmal ansehen: Die Einladung schließt nach der ersten Antwort, und du kannst diese Antwort nur einmal öffnen.",
      "15-Sekunden-Challenge: Jede Frage hat ein Zeitlimit. Lass sie aus, wenn du überlegte Antworten möchtest.",
    ],
    faq: "Häufige Fragen",
    answers: [
      ["Braucht die andere Person ein Konto?", "Nein. Sie öffnet den Link im Browser und antwortet dort. Auch du brauchst kein Konto, um den Fragebogen zu erstellen."],
      ["Kann ich denselben Link an mehrere Personen senden?", "Ja, außer du wählst „Einmal ansehen“. Alle Antworten stehen in deinem privaten Bereich, bis der Link abläuft oder du ihn löschst."],
      ["Kann Z4SK die Antworten lesen?", "Namen, Fragen und Antworten werden vor dem Senden im Browser verschlüsselt. Technische Daten wie der Zeitpunkt der Erstellung und die Anzahl der Fragen bleiben für den Dienst sichtbar."],
      ["Was passiert, wenn ich den Verwaltungslink verliere?", "Er lässt sich nicht wiederherstellen. Speichere ihn, bevor du die Seite verlässt, denn er enthält den Schlüssel zu den Antworten."],
      ["Kann die andere Person meine Fragen weitergeben?", "Ja. Verschlüsselung verhindert weder Screenshots noch kopierten Text. Verzichte auf Fragen, die euch schaden könnten, wenn sie bekannt würden."],
    ],
  },
  nl: {
    settings: "Kies de instellingen voordat je deelt",
    options: [
      "Lengte: neem 3 tot 12 vragen op. Een korte lijst is makkelijker in één keer in te vullen.",
      "Verlooptijd: houd de link 12, 24, 48 of 72 uur open. Kies meer tijd als de ander vandaag misschien niet op WhatsApp kijkt.",
      "Eén keer bekijken: de uitnodiging sluit na het eerste antwoord, en dat antwoord kun je maar één keer openen.",
      "Uitdaging van 15 seconden: elke vraag heeft een tijdslimiet. Laat dit uit als je doordachte antwoorden wilt.",
    ],
    faq: "Veelgestelde vragen",
    answers: [
      ["Heeft de ander een account nodig?", "Nee. Diegene opent de link in de browser en antwoordt daar. Ook jij hebt geen account nodig om de vragenlijst te maken."],
      ["Kan ik dezelfde link naar meerdere mensen sturen?", "Ja, behalve als je kiest voor één keer bekijken. Alle antwoorden staan in je privéomgeving totdat de link verloopt of je die verwijdert."],
      ["Kan Z4SK de antwoorden lezen?", "Namen, vragen en antwoorden worden in de browser versleuteld voordat ze worden verstuurd. De dienst ziet wel technische gegevens, zoals het moment van aanmaken en het aantal vragen."],
      ["Wat gebeurt er als ik de beheerlink kwijtraak?", "Die is niet te herstellen. Bewaar de link voordat je de pagina verlaat, want hij bevat de sleutel tot de antwoorden."],
      ["Kan degene die antwoordt mijn vragen doorsturen?", "Ja. Versleuteling voorkomt geen schermafbeeldingen of gekopieerde tekst. Vermijd vragen die jullie kunnen schaden als ze worden verspreid."],
    ],
  },
  eo: {
    settings: "Elektu la agordojn antaŭ ol dividi",
    options: [
      "Longeco: inkluzivu de 3 ĝis 12 demandojn. Mallongan liston oni pli facile finas unufoje.",
      "Limdato: tenu la ligilon malfermita dum 12, 24, 48 aŭ 72 horoj. Elektu pli longan tempon, se la alia persono eble ne rigardos WhatsApp hodiaŭ.",
      "Vidi unufoje: la invito fermiĝas post la unua respondo, kaj vi povas malfermi tiun respondon nur unu fojon.",
      "Defio de 15 sekundoj: ĉiu demando havas tempolimon. Lasu ĝin malŝaltita, se vi volas pripensitajn respondojn.",
    ],
    faq: "Oftaj demandoj",
    answers: [
      ["Ĉu la alia persono bezonas konton?", "Ne. Tiu malfermas la ligilon en sia retumilo kaj respondas tie. Ankaŭ vi ne bezonas konton por krei la demandaron."],
      ["Ĉu mi povas sendi la saman ligilon al pluraj personoj?", "Jes, krom se vi elektas vidi unufoje. Ĉiuj respondoj aperas en via privata panelo, ĝis la ligilo eksvalidiĝos aŭ vi forigos ĝin."],
      ["Ĉu Z4SK povas legi la respondojn?", "Nomoj, demandoj kaj respondoj estas ĉifrataj en la retumilo antaŭ la sendo. La servo tamen vidas teknikajn datumojn, ekzemple kiam la invito estis kreita kaj kiom da demandoj ĝi havas."],
      ["Kio okazas, se mi perdas la kreintoligilon?", "Oni ne povas restaŭri ĝin. Konservu ĝin antaŭ ol forlasi la paĝon, ĉar ĝi enhavas la ŝlosilon por la respondoj."],
      ["Ĉu la respondanto povas dividi tion, kion mi skribis?", "Jes. Ĉifrado ne malhelpas ekrankopiojn aŭ kopiadon de teksto. Evitu demandojn, kiuj povus noci vin ambaŭ, se ili disvastiĝus."],
    ],
  },
  pt: {
    settings: "Escolha as definições antes de partilhar",
    options: [
      "Extensão: inclua entre 3 e 12 perguntas. Uma lista curta é mais fácil de concluir de uma só vez.",
      "Validade: mantenha a ligação aberta durante 12, 24, 48 ou 72 horas. Escolha um prazo maior se a outra pessoa puder não ver o WhatsApp hoje.",
      "Ver uma vez: o convite fecha após a primeira resposta, que só pode abrir uma vez.",
      "Desafio de 15 segundos: cada pergunta tem um limite de tempo. Deixe-o desligado se quiser respostas ponderadas.",
    ],
    faq: "Perguntas frequentes",
    answers: [
      ["A outra pessoa precisa de uma conta?", "Não. Abre a ligação no navegador e responde aí. Também não precisa de conta para criar o questionário."],
      ["Posso enviar a mesma ligação a várias pessoas?", "Sim, exceto se escolher ver uma vez. Todas as respostas ficam no seu painel privado até a ligação expirar ou ser eliminada."],
      ["A Z4SK consegue ler as respostas?", "Os nomes, as perguntas e as respostas são encriptados no navegador antes do envio. O serviço vê, ainda assim, dados técnicos, como a hora de criação e o número de perguntas."],
      ["O que acontece se perder a ligação de autor?", "Não é possível recuperá-la. Guarde-a antes de sair da página, porque contém a chave que abre as respostas."],
      ["Quem responde pode partilhar o que escrevi?", "Sim. A encriptação não impede capturas de ecrã nem a cópia do texto. Evite perguntas que vos possam prejudicar se forem divulgadas."],
    ],
  },
  zh: {
    settings: "分享前选择设置",
    options: [
      "题目数量：可设置 3 到 12 个问题。题目少一些，对方更容易一次答完。",
      "有效期：链接可开放 12、24、48 或 72 小时。如果对方今天可能不看 WhatsApp，请选择更长的时间。",
      "仅看一次：收到第一份回答后邀请会关闭，而且这份回答只能打开一次。",
      "15 秒挑战：每个问题都有时间限制。如果希望对方认真思考，请不要开启。",
    ],
    faq: "常见问题",
    answers: [
      ["对方需要注册账号吗？", "不需要。对方在浏览器中打开链接即可回答。你创建问卷时也无需账号。"],
      ["可以把同一个链接发给多个人吗？", "可以，但选择“仅看一次”时除外。在链接过期或被你删除之前，所有回答都会显示在你的私密面板中。"],
      ["Z4SK 能看到回答吗？", "姓名、问题和回答在发送前都会在浏览器中加密。服务仍能看到一些技术信息，例如邀请的创建时间和问题数量。"],
      ["创建者链接丢失了怎么办？", "无法找回。链接中包含打开回答所需的密钥，请在离开页面前保存好。"],
      ["回答的人能把我写的内容转发出去吗？", "可以。加密无法阻止截图或复制文字，因此请不要提出一旦传开会伤害到你们的问题。"],
    ],
  },
  hi: {
    settings: "साझा करने से पहले सेटिंग चुनें",
    options: [
      "लंबाई: 3 से 12 सवाल रखें। छोटी सूची एक बार में पूरी करना आसान होता है।",
      "समय-सीमा: लिंक को 12, 24, 48 या 72 घंटे खुला रखें। अगर सामने वाला शायद आज WhatsApp न देखे, तो ज़्यादा समय चुनें।",
      "एक बार देखें: पहला जवाब मिलते ही निमंत्रण बंद हो जाता है और वह जवाब सिर्फ़ एक बार खोला जा सकता है।",
      "15 सेकंड की चुनौती: हर सवाल का समय सीमित होता है। सोच-समझकर दिए गए जवाब चाहिए तो इसे बंद रखें।",
    ],
    faq: "आम सवाल",
    answers: [
      ["क्या जवाब देने वाले को खाता बनाना होगा?", "नहीं। वह अपने ब्राउज़र में लिंक खोलकर वहीं जवाब देता है। प्रश्नावली बनाने के लिए आपको भी खाते की ज़रूरत नहीं है।"],
      ["क्या मैं एक ही लिंक कई लोगों को भेज सकता या सकती हूँ?", "हाँ, बशर्ते आपने “एक बार देखें” न चुना हो। लिंक की समय-सीमा खत्म होने या उसे मिटाने तक सभी जवाब आपके निजी डैशबोर्ड में दिखते हैं।"],
      ["क्या Z4SK जवाब पढ़ सकता है?", "नाम, सवाल और जवाब भेजे जाने से पहले ब्राउज़र में एन्क्रिप्ट होते हैं। फिर भी सेवा को कुछ तकनीकी जानकारी दिखती है, जैसे निमंत्रण कब बना और उसमें कितने सवाल हैं।"],
      ["अगर प्रबंधक लिंक खो जाए तो क्या होगा?", "उसे वापस नहीं पाया जा सकता। पेज छोड़ने से पहले उसे सहेज लें, क्योंकि जवाब खोलने की कुंजी उसी में होती है।"],
      ["क्या जवाब देने वाला मेरे सवाल आगे भेज सकता है?", "हाँ। एन्क्रिप्शन स्क्रीनशॉट या टेक्स्ट कॉपी करने से नहीं रोकता। ऐसे सवाल न पूछें जिनके फैलने से आप दोनों को नुकसान हो सकता है।"],
    ],
  },
  ja: {
    settings: "共有する前に設定を選ぶ",
    options: [
      "質問数：3問から12問まで設定できます。少なめにすると、一度で答えやすくなります。",
      "有効期限：リンクの公開時間は12、24、48、72時間から選べます。相手が今日WhatsAppを見ないかもしれない場合は、長めに設定しましょう。",
      "1回だけ表示：最初の回答が届くと招待は終了し、その回答を開けるのは1回だけです。",
      "15秒チャレンジ：質問ごとに制限時間があります。じっくり考えた回答がほしいときはオフのままにしてください。",
    ],
    faq: "よくある質問",
    answers: [
      ["相手はアカウントが必要ですか？", "必要ありません。ブラウザーでリンクを開き、そのまま回答できます。質問票を作るあなたにもアカウントは不要です。"],
      ["同じリンクを複数の人に送れますか？", "はい。ただし「1回だけ表示」を選んだ場合は除きます。リンクの期限が切れるか削除するまで、すべての回答を非公開のダッシュボードで確認できます。"],
      ["Z4SKは回答を読めますか？", "名前、質問、回答は、送信前にブラウザー内で暗号化されます。ただし、招待の作成日時や質問数などの技術的な情報はサービス側に見えます。"],
      ["作成者用リンクをなくしたらどうなりますか？", "復元はできません。回答を開くための鍵が含まれているので、ページを離れる前に保存してください。"],
      ["回答する人が質問の内容を共有することはできますか？", "できます。暗号化してもスクリーンショットや文章のコピーは防げません。広まるとお互いが困るような質問は避けましょう。"],
    ],
  },
  tr: {
    settings: "Paylaşmadan önce ayarları seç",
    options: [
      "Uzunluk: 3 ile 12 arasında soru ekle. Kısa bir listeyi tek seferde bitirmek daha kolaydır.",
      "Süre: bağlantıyı 12, 24, 48 veya 72 saat açık tut. Karşındaki kişi bugün WhatsApp’a bakmayabilirse daha uzun bir süre seç.",
      "Bir kez görüntüle: davet ilk yanıttan sonra kapanır ve o yanıtı yalnızca bir kez açabilirsin.",
      "15 saniye mücadelesi: her sorunun süre sınırı vardır. Düşünülmüş yanıtlar istiyorsan kapalı bırak.",
    ],
    faq: "Sık sorulan sorular",
    answers: [
      ["Karşımdaki kişinin hesabı olması gerekir mi?", "Hayır. Bağlantıyı tarayıcısında açar ve orada yanıtlar. Soru formunu oluşturmak için senin de hesaba ihtiyacın yok."],
      ["Aynı bağlantıyı birden fazla kişiye gönderebilir miyim?", "Evet, bir kez görüntüle seçeneğini kullanmadıysan. Bağlantının süresi dolana veya sen silene kadar tüm yanıtlar özel panelinde görünür."],
      ["Z4SK yanıtları okuyabilir mi?", "Adlar, sorular ve yanıtlar gönderilmeden önce tarayıcıda şifrelenir. Hizmet yine de davetin oluşturulma zamanı ve soru sayısı gibi teknik bilgileri görür."],
      ["Yönetim bağlantısını kaybedersem ne olur?", "Geri getirilemez. Yanıtları açan anahtarı içerdiği için sayfadan ayrılmadan önce bağlantıyı kaydet."],
      ["Yanıtlayan kişi yazdıklarımı paylaşabilir mi?", "Evet. Şifreleme ekran görüntüsü almayı veya metni kopyalamayı engellemez. Yayılırsa ikinize de zarar verebilecek sorulardan kaçın."],
    ],
  },
};

type QuestionGuide = { groups: { title: string; intro: string; questions: string[] }[]; tipsTitle: string; tips: string[]; how: string };

// Published only in the languages where the examples have been written for that audience.
export const questionGuide: Record<"en" | "es", QuestionGuide> = {
  en: {
    groups: [
      { title: "Questions to get to know someone", intro: "Start with things that are easy to answer and invite a story.", questions: [
        "What do you do on a day with no plans?", "Which film could you watch again tonight?", "What did you want to be when you were ten?", "What small thing always improves your day?", "Which place would you go back to tomorrow?", "What are you better at than people expect?",
      ] },
      { title: "Questions for friends", intro: "These work well in a group, because everyone can answer with the same link.", questions: [
        "Which of our plans would you repeat exactly as it was?", "What did you think of me when we met?", "Which song sums up our group?", "Who would you call if your car broke down at 3 a.m.?", "What should we stop postponing?", "What habit of mine makes you laugh?",
      ] },
      { title: "Questions for couples", intro: "Choose ones you would be happy to answer too.", questions: [
        "When did you feel closest to me this month?", "What ordinary moment of ours do you like most?", "What would you like us to do more often?", "What do I do that makes you feel looked after?", "Which trip should we plan first?", "What is something you would like me to ask you more?",
      ] },
      { title: "Questions to make a plan", intro: "Offer clear options so that the answers settle something.", questions: [
        "Friday night or Saturday afternoon?", "Eat out, cook together or order in?", "What budget feels comfortable for you?", "How far are you happy to travel?", "Is there any food you avoid?", "Should we invite anyone else?",
      ] },
    ],
    tipsTitle: "How to get better answers",
    tips: [
      "Ask one thing at a time. Two questions in one usually get half an answer.",
      "Swap yes-or-no questions for “what”, “which” or “when” if you want detail.",
      "Put the easiest question first and the most personal one near the end.",
      "Say that skipping a question is fine, and do not press for an answer afterwards.",
    ],
    how: "See how to create and send the questionnaire",
  },
  es: {
    groups: [
      { title: "Preguntas para conocer a alguien", intro: "Empieza por cosas fáciles de responder que den pie a contar una historia.", questions: [
        "¿Qué haces un día sin planes?", "¿Qué película volverías a ver esta noche?", "¿Qué querías ser con diez años?", "¿Qué detalle pequeño te mejora siempre el día?", "¿A qué lugar volverías mañana?", "¿Qué se te da mejor de lo que la gente cree?",
      ] },
      { title: "Preguntas para amigos", intro: "Funcionan bien en grupo, porque todos pueden responder con el mismo enlace.", questions: [
        "¿Qué plan nuestro repetirías tal cual?", "¿Qué pensaste de mí cuando nos conocimos?", "¿Qué canción resume a nuestro grupo?", "¿A quién llamarías si se te averiara el coche a las tres de la mañana?", "¿Qué deberíamos dejar de aplazar?", "¿Qué manía mía te hace reír?",
      ] },
      { title: "Preguntas para parejas", intro: "Elige las que tú también responderías con gusto.", questions: [
        "¿Cuándo te has sentido más cerca de mí este mes?", "¿Qué momento cotidiano nuestro te gusta más?", "¿Qué te gustaría que hiciéramos más a menudo?", "¿Qué hago que te hace sentir que te cuido?", "¿Qué viaje deberíamos planear primero?", "¿Qué te gustaría que te preguntara más?",
      ] },
      { title: "Preguntas para organizar un plan", intro: "Da opciones claras para que las respuestas sirvan para decidir.", questions: [
        "¿Viernes por la noche o sábado por la tarde?", "¿Salimos a cenar, cocinamos o pedimos algo?", "¿Qué presupuesto te viene bien?", "¿Hasta dónde te apetece desplazarte?", "¿Hay algo que no comas?", "¿Invitamos a alguien más?",
      ] },
    ],
    tipsTitle: "Cómo conseguir mejores respuestas",
    tips: [
      "Pregunta una sola cosa cada vez. Dos preguntas en una suelen recibir media respuesta.",
      "Cambia las preguntas de sí o no por «qué», «cuál» o «cuándo» si quieres detalles.",
      "Pon primero la pregunta más fácil y deja la más personal para el final.",
      "Aclara que puede saltarse cualquier pregunta y no insistas después.",
    ],
    how: "Ver cómo crear y enviar el cuestionario",
  },
};

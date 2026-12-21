const source = [
  {
    tag: "Live",
    title: "The return of|alternative|romanticism",
    image: "stage",
    intro: "How contemporary alt rock is redefining vulnerability on stage.",
    text: "Watch the singer just before the chorus. The guitar drops out, the microphone tilts toward the front row, and a line written in the first person comes back in a hundred voices. Who gets to say “I” in that moment?",
  },
  {
    tag: "Feature",
    title: "The language|of a crowd",
    image: "crowd",
    topic: "Culture",
    date: "Dec 18, 2026",
    intro: "On belonging, release and the quiet politics of live music.",
    text: "You learn the rules of a crowd with your shoulders. A small shift makes room for somebody shorter. A raised arm points security toward a person who needs water. From the balcony it looks like a single moving thing. Up close, it’s a thousand tiny negotiations.",
  },
  {
    tag: "Asian Scene",
    title: "Beyond the idol:|K-rock’s next wave",
    image: "idol",
    topic: "Music",
    date: "Dec 16, 2026",
    intro: "A new generation is reshaping Korea’s rock landscape.",
    text: "One way into a music scene is through the small print on a gig poster. Follow the opening act, then find the next room they play. For this edition of Asian Scene we’re following the trail through Seoul’s independent venues.",
  },
  {
    tag: "On repeat",
    title: "Three songs|you might have missed",
    image: "vinyl",
    topic: "Music",
    date: "Dec 15, 2026",
    intro: "Monthly picks from the Noetik team.",
    text: "Our listening brief for this month is simple. Bring a song you found by accident, one you almost skipped and one you immediately sent to a friend.",
  },
  {
    tag: "Review",
    title: "Slowdive in Paris:|a dream, reverberated",
    image: "slow",
    topic: "Opinion",
    date: "Dec 12, 2026",
    intro: "A night of haze, memory and stillness at L’Olympia.",
    text: "The first thing I remember is the space between two notes. For a few seconds you could hear the floor moving under people’s shoes. Then the guitars came back and swallowed the room.",
  },
  {
    tag: "Emerging Artists",
    title: "H3nce",
    image: "eye",
    intro: "A closer look at H3nce through the lens of a concert photographer.",
    text: "Some artists first reach you through a recording. This introduction starts with a contact sheet, tracing the small gestures that caught our photographer’s eye between songs.",
  },
  {
    tag: "Venue Spotlight",
    title: "KüçükÇiftlik|Park",
    image: "venue",
    intro:
      "History, capacity, sightlines and why it matters for Istanbul’s live scene.",
    text: "Where can you see the whole stage? Our venue guide will compare the view from the front rail, the sides and the sound desk, with photographs from each position.",
  },
  {
    tag: "Concert calendar",
    title: "5 Seconds of Summer",
    image: "calendar",
    intro: "13 July 2027 · KüçükÇiftlik Park · İstanbul",
    text: "A first entry in our Istanbul concert diary. Check the organiser’s event listing for final details before making plans.",
  },
  {
    tag: "Overplayed Songs",
    title: "Radiohead — Creep",
    image: "vinyl",
    intro: "Overplayed Songs",
    text: "Can you still hear a song you know by heart? For our first column we’re revisiting the split second before the chorus of “Creep”.",
  },
  {
    tag: "Hakkında",
    title: "Noetik",
    image: "crowd",
    intro: "Independent music & culture · Türkiye",
    text: "We’re a team of writers and photographers following alternative music in Türkiye and beyond. We cover live shows, find emerging artists and write about the songs we keep coming back to.",
  },
];
export const clean = (title: string) => title.replaceAll("|", " ");
export const titleLang = (text: string) =>
  /[ğĞşŞıİçÇöÖüÜ]/.test(text) ? "tr" : undefined;

const details: [string, number, string, string, string][] = [
  [
    "alternative-romanticism",
    0,
    "Dec 20, 2026",
    "When the microphone turns",
    "I used to lower my camera in that gap. Without a face at the microphone, I thought I had missed the picture. Now I watch the first rows. A girl closes her eyes to sing a line she has probably practised alone. Beside her, someone gets the timing spectacularly wrong and starts to laugh.\nThe recording gives you a voice close enough to mistake for your own. A room gives you the risk of being heard. For a few bars the singer takes that risk with everyone else.\nLook again when the microphone comes back. The shoulders have dropped. The next verse sounds almost conversational. That change in scale is the part I want to take home.",
  ],
  [
    "language-of-a-crowd",
    3,
    "",
    "A place in the room",
    "A friend once saved my spot for forty minutes with a jacket and a very determined elbow. By the time I got back she knew the names of the three people behind us.\nAt the final chord we all turned toward each other. By the exit we had already lost sight of two of them. I still hear their harmonies when I play the record.",
  ],
  [
    "k-rock-next-wave",
    2,
    "",
    "Follow the bill",
    "Listen to a rehearsal clip before the polished single. A drummer counting in too fast, a borrowed amplifier feeding back, the guitarist looking across the room for a cue. The band’s decisions are easiest to hear at the seams.\nThe best recommendation in a comment thread is sometimes just the name of the band on the other half of the bill. That’s the next search worth making.",
  ],
  [
    "three-songs",
    4,
    "",
    "The December picks",
    "Glazyhaze — “Forgive Me”. Start with the texture of the guitar and try following it through the vocal instead of waiting for the hook.\nSlowdive — “Dagger”. Put this one on after the loudest track in your queue. The small sounds in the room suddenly become part of the arrangement.\nRadiohead — “Let Down”. Listen once for the rhythm and again for the overlapping voices at the end.",
  ],
  [
    "slowdive-paris",
    0,
    "",
    "From the back of the room",
    "Halfway through the set I moved away from the stage. From the back I could finally separate the bass line from the pressure of the kick drum. The melody I had been humming all evening belonged to the bass.\nWhen the lights came up, the woman beside me was still keeping time with her thumb against her coat.",
  ],
  [
    "h3nce",
    0,
    "Dec 10, 2026",
    "Between frames",
    "In one frame the hand on the neck of the guitar is a smear of light. In the next it is perfectly still. I keep returning to the first one.\nThere is a temptation to reconstruct a whole set from a few surviving images. What I can give you instead is a starting point. Look at the tension in that hand, put on a track, and listen for the moment it lets go.",
  ],
  [
    "kucukciftlik-park",
    0,
    "Dec 8, 2026",
    "Choosing a spot",
    "At an outdoor show the closest view and the clearest view can be several rows apart. A side angle gives you a better look at a guitarist’s hands, while a position farther back brings the full lighting design into frame.\nFor a particular show, check the event plan for barriers and any division between standing areas. The illustrated venue photo here is a placeholder.",
  ],
  [
    "5sos-istanbul",
    0,
    "Dec 6, 2026",
    "Before the show",
    "What will a stadium-sized chorus sound like in the open air in Istanbul? We’re looking back through our archives for moments when the crowd took over the song.\nThe first thing to look for in those pictures is the line of sight between the musicians. A grin just before a change of tempo can tell you more than the set list.",
  ],
  [
    "radiohead-creep",
    1,
    "Dec 4, 2026",
    "The sound before the chorus",
    "Try stopping the track just before the guitar cuts in. The interruption still happens in your head. It might be the easiest way to measure what years of repetition do to a listener.\nI can remember wanting the chorus to arrive sooner. Now I want to stay in the verse a little longer, just to see how much suspense a familiar song can still hold.",
  ],
];
export const stories = details.map(
  ([slug, author, date, heading, body], i) => ({
    ...source[i],
    slug,
    author: 0,
    date: source[i].date || date,
    heading,
    body: body.split("\n"),
    url: "/articles/" + slug,
    ...(i === 7
      ? { tag: "Live", title: "5 Seconds of Summer in Istanbul" }
      : {}),
    ...(i === 8
      ? {
          intro:
            "What happens when you know exactly when the guitar will cut in?",
        }
      : {}),
  }),
);
export const sections: [string, string, number[]][] = [
  ["articles", "All articles", stories.map((_, i) => i)],
  ["asian-scene", "Asian Scene", [2]],
  ["emerging-artists", "Emerging Artists", [5]],
  ["venue-spotlight", "Venue Spotlight", [6]],
  ["overplayed-songs", "Overplayed Songs", [8]],
  ["unknown-songs", "Unknown Songs", [3]],
  ["reviews", "Reviews", [4]],
  ["features", "Features", [1, 2, 5, 6, 8]],
  ["live", "Live", [0, 4, 6, 7]],
];
export const urlFor = (i: number) => "/" + sections[i][0];
export const info = [
  [
    "about",
    "Hakkında",
    source[9].text,
    "Our columns start with a question. Why does a familiar song still catch us off guard? Where do you stand for the best view of a show? Who did you discover while waiting for the headliner?",
  ],
  [
    "contact",
    "İletişim",
    "Noetik • [Yayın türü ve yayın düzeni]\n\n- Yayın sahibi [ad soyad veya tüzel kişi ve ticari unvan]\n- Temsilci [varsa] ve sorumlu müdür [ad soyad]\n- Yönetim yeri ve iş yeri [doğrulanmış adresler]\n- E-posta [kurumsal adres] • Telefon [iş telefonu]\n- Elektronik tebligat [UETS adresi]\n- Yer sağlayıcı [ad veya unvan, adres ve gerekli diğer bilgiler]\n- [Ticari faaliyet varsa uygulanabilir ilave tanıtıcı bilgiler]\n\nBir düzeltme, cevap veya hak talebi için [iletişim kanalı] üzerinden bize ulaşabilirsiniz. İlgili sayfanın bağlantısını eklemeniz talebi incelememizi kolaylaştırır.",
    "For concert coverage please include the artist, venue, date and accreditation deadline.",
  ],
  [
    "kunye",
    "Künye",
    "Noetik • [Yayın türü ve yayın düzeni]\n\n- Yayın sahibi [ad soyad veya tüzel kişi ve ticari unvan]\n- Temsilci [varsa] ve sorumlu müdür [ad soyad]\n- Yönetim yeri ve iş yeri [doğrulanmış adresler]\n- E-posta [kurumsal adres] • Telefon [iş telefonu]\n- Elektronik tebligat [UETS adresi]\n- Yer sağlayıcı [ad veya unvan, adres ve gerekli diğer bilgiler]\n- [Ticari faaliyet varsa uygulanabilir ilave tanıtıcı bilgiler]\n\nBir düzeltme, cevap veya hak talebi için [iletişim kanalı] üzerinden bize ulaşabilirsiniz. İlgili sayfanın bağlantısını eklemeniz talebi incelememizi kolaylaştırır.",
    "",
  ],
  [
    "privacy",
    "KVKK / Privacy",
    "Veri sorumlusu [gerçek kişi adı veya tüzel kişi unvanı ve adresi]. Siteye girdiğinizde [fiilen işlenen teknik veriler], [toplama yöntemi] ile [amaç] için [KVKK hükmü ve somut hukuki sebep] uyarınca işlenir. Bize e-posta gönderirseniz adresiniz ve mesajınız, talebinizi yanıtlamak için [hukuki sebep] kapsamında elektronik ortamda işlenir. [Veri grubu], [alıcı grubu] ile [amaç] için paylaşılır. [Varsa yurt dışı aktarım ayrıntıları.] Verileri [kategoriye göre süre veya belirleme ölçütü] boyunca saklarız.\n\nStudio\nVeri sorumlusu [ad veya unvan ve adres]. E-posta adresinizi ekip yöneticisinden veya sizden, hesap ve profil bilgilerinizi Studio üzerinden alırız. Davet, oturum ve erişim yönetiminde [veriler ve her amaç için hukuki sebep] kullanılır. Yayında [görünür ad, görev, yazar veya fotoğrafçı imzası, doldurulduysa biyografi ve profil resmi] herkese açık olabilir. [Yayım amacı ve hukuki sebep.] [Alıcı grupları, amaçlar, varsa yurt dışı aktarım, saklama ve silme süreleri.]",
    "KVKK m. 11 kapsamında verilerinizin işlenip işlenmediğini öğrenebilir, bilgi isteyebilir, işleme amacını ve amaca uygun kullanımı sorgulayabilir, yurt içi ve dışındaki alıcıları öğrenebilirsiniz. Eksik veya yanlış bilgilerin düzeltilmesini, kanuni koşullarda silme veya yok etmeyi ve bu işlemlerin verilerin iletildiği kişilere bildirilmesini isteyebilirsiniz. Yalnız otomatik analizle aleyhinize bir sonuç doğmasına itiraz edebilir, hukuka aykırı işleme nedeniyle zararınızın giderilmesini talep edebilirsiniz. Başvurunuzu [posta adresi] üzerinden yazılı olarak veya [uygun elektronik başvuru yolları ve adresleri] ile iletebilirsiniz.",
  ],
  [
    "cookies",
    "Cookies",
    "Studio'ya giriş yaptığınızda studio31 oturumunuzu tanımak için tarayıcınıza kaydedilir. Sağlayıcı [ad], süre 12 saat, hukuki sebep [doğrulanmış dayanak]. Çıkış yaparak oturumu sonlandırabilirsiniz. Tarayıcınızdan çerezi silmeniz yeniden giriş yapmanızı gerektirebilir. İsteğe bağlı okuyucu istatistikleri varsayılan olarak kapalıdır. Yayıncı özelliği etkinleştirir ve siz izin verirseniz okuduğunuz yazının adresi sunucuya gönderilir. Uygulama yazı başına günlük toplamı tutar. Son yedi UTC günü değerlendirilir. Eski sayılar bir sonraki sayım sırasında silinir. Okuyucu kimliği kaydedilmez. Seçiminiz tarayıcının yerel depolamasında noetik-preference anahtarıyla 90 gün geçerli olur. Tercihinizi sayfa altındaki Cookie preferences düğmesinden değiştirebilirsiniz.",
    "",
  ],
  [
    "copyright",
    "Copyright",
    "Text and image credits · [Rights holders and licences]",
    "Reproduction requests and corrections · [Contact and procedure]",
  ],
  [
    "principles",
    "Editorial principles",
    "We credit photographers and writers, distinguish opinion from reporting and disclose invitations or sponsorships.",
    "Corrections · [Contact and update process]",
  ],
];

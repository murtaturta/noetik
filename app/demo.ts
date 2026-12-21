import { blank, type Gig, type Story } from "./model";
import { sections } from "./stories";

// Local editorial fixtures. The gigs, bands in the concert reports and venues
// are fictional. Images illustrate layouts and do not document these events.
const captions = {
  venue: "Concert floor and two balcony levels seen from the back of the hall",
  crowd: "Raised hands silhouetted against pale stage smoke",
  calendar: "Hands reaching above the crowd against red light",
  stage: "Guitarist looking upwards under a spotlight",
  slow: "A singer in silhouette beside a microphone stand",
  idol: "Red-lit portrait of a performer with hair falling across one eye",
  eye: "Wide red crop of an eye behind strands of hair",
  vinyl: "Black vinyl record on a textured surface",
  flower: "A single dark flower on a faded red and white background",
};
type Frame = keyof typeof captions;
const credit = "Noetik · illustrative demo artwork";
const frame = (key: Frame) => ({
  image: "/" + key + ".webp",
  alt: captions[key],
  credit,
});

type Piece = {
  id: string;
  date: string;
  section: number;
  title: string;
  intro: string;
  cover: Frame;
  copy: string;
  frames?: Frame[];
  kind?: "Live review" | "Photo gallery";
  tint?: string;
  artist?: string;
  genre?: string;
  tags: string;
  location?: string;
  venue?: string;
  day?: string;
  topic?: string;
};

const articles: Piece[] = [
  {
    id: "kirmizi-defter",
    date: "2026-12-19",
    section: 6,
    kind: "Live review",
    artist: "Kırmızı Defter",
    genre: "Post-punk",
    tags: "İstanbul, Kırmızı Defter, post-punk",
    location: "İstanbul",
    venue: "Oda 37",
    day: "2026-12-18",
    title: "Kırmızı Defter’in yarım bıraktığı şarkı",
    intro:
      "İstanbul’da bir cuma gecesi, iki dakikalık bis ve herkesin başka bir yerden hatırladığı o nakarat.",
    cover: "slow",
    tint: "#b8c6fd",
    frames: ["venue", "stage", "calendar", "crowd"],
    copy: `Konserden çıkınca ilk işim, telefona kaydettiğim on dört saniyeyi başa sarmak oldu. Birinin fermuarı mikrofona sürtünüyor. Arkadan bir kahkaha duyuluyor. Sonra salon, hiç beklemediğim kadar temiz bir sesle, üçe kadar sayıyor.
## Üçten sonrası
Kırmızı Defter o akşam saymayı bize bırakmıştı. Davulcu bagetlerini havada tuttu, basçı arkasını döndü. Birkaç kişi dört dedi. Grup çoktan girmişti.
İlk yarıda gitarın tizleri vokalin üstünü öyle bir örttü ki yanımdaki arkadaşım iki şarkının da aynı sözlerle başladığını sandı. Masaya doğru çekilince kelimeler biraz olsun seçildi. Fakat bu kez basçının ikinci mikrofonunu göremiyorduk. O ince ikinci sesin kime ait olduğu uzun süre aramızda tartışma konusu oldu.
## Son bir kıta
Gecenin en güzel düzenlemesi, albümde pek sevmediğim bir parçaya aitti. Kaydın ortasında ağır ağır büyüyen klavyeyi tamamen çıkarmışlar. Yerine, telleri avucunun içiyle susturan bir gitarla kısa kısa cevap veren bir trampet koymuşlar. Sözlerin arasında benim hiç fark etmediğim bir espri varmış. İlk sıranın kahkahası arkaya bir ölçü geç ulaştı.
Bis için döndüklerinde saat çoktan on ikiyi geçmişti. Şarkının son kıtasından hemen önce ışıklar açıldı. Kimse itiraz etmedi. Bir kadın paltosunun öbür kolunu ararken eksik kıtayı söyledi, arkadaşları da katıldı. Ben telefonu o sırada cebime koymuştum.`,
  },
  {
    id: "two-stops-past-the-encore",
    date: "2026-12-17",
    section: 7,
    topic: "Culture",
    title: "Two stops past the encore",
    intro:
      "The ride home belongs in a concert review. Sometimes it supplies the ending.",
    cover: "calendar",
    tags: "night buses, concert photography, İstanbul",
    location: "İstanbul",
    copy: `I have a folder on my phone called 00.43. It contains twenty-three photographs of bus windows and one perfectly legible picture of the back of a ticket. The ticket is for a coat I collected six winters ago. I have absolutely no idea where the coat is now.
## The first ten minutes
After a show I can usually remember the order of the opening songs. I know who walked out first and which side of the room was louder. I can describe the peculiar green of the emergency exit sign reflected in the varnish of the bass. Ask me whether I enjoyed myself and I’ll tell you to give me a minute.
At the stop there are two girls comparing videos. In one, the singer leans straight down into the phone. In the other, taken half a metre to the left, you can see the singer trying to rescue a cable from under a boot. They play the clips in sync and double over laughing. I ask if they knew each other before tonight. One of them has to check what the other is called.
> On the bus home you get to hear the version of the concert that happened three rows behind you.
I start a voice memo. There is a small, beautiful burst of harmony from the back seats and then the squeal of the brakes. Later, at my desk, I spend an embarrassing amount of time trying to tell the two sounds apart.
## A different set list
My friend sends her notes while we’re crossing the bridge. She has written down the pieces of music played over the speakers before the set. One was a song her older brother used to play from the family computer, on the condition that nobody touched the mouse. Another she’s spent ten years looking for. She asks if I happened to take a video before the lights went down.
I did. The camera is facing straight into my bag, but the music comes through clearly. We have a title by the time I get off. For the rest of the walk I listen to a woman singing in a kitchen over the sound of someone doing the dishes. The band we paid to see can wait until morning.
## What goes into the piece
In the first draft I spend three hundred words on the lighting. I get through two coffees before I realise I have left out the part where the keyboard player comes down into the audience to watch the support act. He stands at the very edge of the crowd and mouths every last word. The moment belongs somewhere near the top.
I leave the lighting in for one sentence. I keep the two girls and the cable. Then I get a message from my friend. She has found the kitchen song on a compilation at home, between two tracks I remember from her brother’s computer. She sends a photograph of the disc. Our names are written on it in blue pen.
I give the coat ticket another look. On the reverse, in a hand I recognise, is a phone number missing the last digit. I add a line to the review about the people we meant to find again. I save the draft and take the long way to work.`,
  },
  {
    id: "paper-antenna",
    date: "2026-12-14",
    section: 2,
    title: "Paper Antenna’s kitchen demos",
    intro:
      "A trio builds its percussion section out of cutlery, a drying rack and the front door.",
    cover: "flower",
    artist: "Paper Antenna",
    genre: "Bedroom pop",
    tags: "Paper Antenna, home recording, percussion",
    copy: `A teaspoon dropped into a glass makes two sounds on the opening track. The first is the one you expect. The second arrives when somebody reaches over to steady the glass, cutting the ringing short.
## Where to start
Try the second demo, “Wet Paint”. Halfway through, a door swings shut on a sustained note. The next time the same chord comes around, you can hear the drummer trying to reproduce that particular thump on a floor tom.
My pick is the closing instrumental. Every few bars the rhythm slips a fraction and rights itself. I like imagining the three of them holding their breath as the spoons begin to wobble.`,
  },
  {
    id: "tokyo-double-bill",
    date: "2026-12-13",
    section: 1,
    title: "A Tokyo double bill, read backwards",
    intro:
      "A guide to finding your next favourite Japanese band in the smallest type on a poster.",
    cover: "idol",
    tags: "J-rock, Tokyo, opening acts",
    location: "Tokyo",
    genre: "J-rock",
    copy: `My first clue is usually a name I can’t copy from the image. I go to the venue’s calendar, find the same poster and look for a text listing underneath it. On a good day the links take me straight to a live session.
## Swap the order
Start with whoever is opening. Put on two songs from the newest release, then find an older clip of the same group playing to a smaller room. Listen for the little parts the crowd already knows.
By the time you reach the name at the top of the poster, make a guess about the connection. The last pair I tried shared a drummer. I’d been so busy comparing the guitars that I missed the identical count-in.`,
  },
  {
    id: "oda-37",
    date: "2026-12-11",
    section: 3,
    title: "Oda 37",
    intro:
      "A walk around a fictional İstanbul club, from the low side balcony to the wide spot beside the desk.",
    cover: "venue",
    location: "İstanbul",
    venue: "Oda 37",
    tags: "venues, İstanbul, sightlines",
    copy: `The floor drops a step halfway to the stage. The first time I came here I spent most of the opening set on the higher section, watching the reflection of the drummer’s hands in a cymbal.
## Three views
At the left rail you can read the set list upside down. From the balcony the keyboard player disappears behind a pillar, though you get a clear view of the pedals. Back by the desk you can take in all four musicians at once.
For a dance set I’d go right down to the floor. For a band I’ve never heard, give me ten minutes beside the desk before I decide.`,
  },
  {
    id: "bir-sarki-uc-bilet",
    date: "2026-12-09",
    section: 5,
    title: "Bir şarkı, üç bilet",
    intro:
      "Bu ayın keşfi, cebimde unutulmuş bir konser biletinin arkasından çıktı.",
    cover: "vinyl",
    tint: "#d6ed82",
    tags: "keşif, Sapsarı Bant, bağımsız müzik",
    artist: "Sapsarı Bant",
    copy: `Üç eski biletin arkasında da aynı isim yazıyor. İlkinde yanına soru işareti koymuşum. İkincisinde bir ok çizip üçüncü parçayı işaretlemişim. Sonuncusunda yalnızca iki ünlem var.
## Sapsarı Bant — Üst Kat
Üçüncü parçayı açınca neyi unutmamak istediğimi hatırladım. İki gitar ters yönlere yürürken vokal aynı notada tam sekiz vuruş bekliyor. Sekizinci vuruşta, çok uzaktan bir kapı zili duyuluyor.
Bu ay birine tek bir şarkı yollayacaksanız, bunu deneyin. Kapı zilinin kaydın içinde olduğunu da söylemeyin.`,
  },
  {
    id: "black-parade-first-note",
    date: "2026-12-07",
    section: 4,
    artist: "My Chemical Romance",
    genre: "Rock",
    title: "How much can one piano note carry?",
    intro:
      "Playing the first second of “Welcome to the Black Parade” for a friend who knows exactly what comes next.",
    cover: "eye",
    tags: "My Chemical Romance, piano, nostalgia",
    copy: `She moves her hand towards the volume knob before the second note. On the next attempt I play the same pitch on a keyboard app and she carries on chopping onions.
## The sound around the key
I had forgotten how much air there is around that piano. With the recording stopped, I can still hear a little tail stretching into the gap. My friend remembers a specific pair of cheap headphones with one ear held together by tape.
We let the whole song run while the onions brown. She takes the high part. Somewhere in the last minute I remember mine.`,
  },
  {
    id: "north-window-ankara",
    date: "2026-12-05",
    section: 6,
    kind: "Live review",
    artist: "North Window",
    title: "North Window lose a guitar in Ankara",
    intro:
      "A broken string gives the support act the best six minutes of the night.",
    cover: "stage",
    tint: "#f8bd7d",
    frames: ["crowd", "slow", "venue"],
    location: "Ankara",
    venue: "Karton Salon",
    day: "2026-12-04",
    genre: "Indie rock",
    tags: "North Window, Ankara, indie rock",
    copy: `Three songs in, the guitarist looked down, made an apologetic face and walked off with the guitar still plugged in. The cable followed for a moment. The bass player caught it just in time.
## An unexpected duet
The support singer came back carrying a paper cup and took the empty microphone. For six minutes the two voices traded verses over a simple bass figure. One kept landing just ahead of the beat, the other hanging a little behind it. The gap made the song feel enormous.
The final run of singles blurred together after that. The best decision of the evening was to bring the second singer back for the encore, paper cup and all.`,
  },
  {
    id: "rhythm-of-a-translation",
    date: "2026-12-03",
    section: 1,
    topic: "Culture",
    title: "The rhythm of a translation",
    intro:
      "Trying to fit one line of an imaginary Seoul pop single into a Turkish chorus.",
    cover: "flower",
    location: "Seoul",
    genre: "K-pop",
    tags: "K-pop, Turkish, translation, lyrics",
    copy: `There are four beats left and I’m still halfway through the sentence. The word I chose for “again” has eaten the space where the singer takes a breath.
## Singing it out loud
I write three versions on the train. The first gets the meaning across. The second leaves the last vowel open long enough to hold the note. The third makes my friend laugh in precisely the place the singer smiles.
I keep the third and move the missing detail into the preceding line. To test it, I try singing the two lines back to back on the walk home. For once I make it to the corner without gasping.`,
  },
  {
    id: "room-tone",
    date: "2026-12-02",
    section: 7,
    topic: "Culture",
    title: "The quietest person in the pit",
    intro:
      "What I learned from editing one concert down to a contact sheet of six pictures.",
    cover: "crowd",
    tags: "concert photography, contact sheets, editing",
    copy: `At two in the morning every photograph of a person holding a guitar looks extraordinary to me. By lunch the next day I’m ready to delete the entire folder. The only reliable rule I’ve found is to make my selections somewhere between breakfast and the second coffee.
## A first pass in miniature
I start with a grid so small I can barely see anyone’s eyes. Faces have a way of persuading me to forgive everything else in a frame. From this distance there are only shapes. A pale arm crosses a dark shirt. A cable cuts a neat curve down the middle. In one corner somebody’s hand reaches up into the brightest patch of the picture.
The last image gets a star. At full size the hand belongs to a technician adjusting the height of a microphone. In the next frame the singer steps forward and the hand is gone. I put the two pictures together on a blank page and go to make coffee.
## The missing middle
I have plenty of beginnings. There’s a curtain half open, a boot stepping over a monitor and a beautiful wide shot of the whole room in blue. I have an ending too, all four musicians bowing at slightly different angles. The problem is the half hour in between. Every picture seems to have been taken at exactly the same point in a chorus.
I go back to the frames I marked too dark. In one, the bass player is looking straight at somebody in the front row. I lift the shadows just enough to see a little square of white card at the bottom. On the card, in thick black pen, is a drawing of a cat.
> I had photographed the answer three times before I noticed the question.
Two minutes later in the sequence, the bass player has the card tucked under the strings above the nut. In the final bow you can just make out one pointed ear. Suddenly I have a middle.
## Six prints on the floor
I print the pictures on the cheapest paper I have. The three wide shots fight for space. I keep the one that tells you how low the ceiling is. The photograph of the hand stays, though its companion has to go. The cat gets two frames and the bow gets one. That leaves room for a portrait.
My favourite portrait is technically a mess. The focus is on a curl of hair just in front of the singer’s cheek. Her mouth is open and you can see the silver edge of a filling. In a folder of eight hundred photographs it’s the only time she looks like the person I saw laughing outside before the doors opened.
I lay the six prints along the hallway and walk past them a few times. My flatmate comes in with shopping and steps carefully around the paper. She points at the little white card and asks if I got a picture of the person who drew it. I open the folder again.`,
  },
  {
    id: "copper-kite",
    date: "2026-11-30",
    section: 2,
    title: "A bass line for Copper Kite",
    intro:
      "Follow the lowest notes on this Eskişehir duo’s first three recordings.",
    cover: "stage",
    tint: "#8ddace",
    artist: "Copper Kite",
    genre: "Dream pop",
    location: "Eskişehir",
    tags: "Eskişehir, dream pop, Copper Kite",
    copy: `The bass stays on one note for so long that I begin to suspect the speaker has developed a hum. When the note finally moves the whole top half of the song seems to tilt.
## A place to begin
Start at the end of the three-track demo and work backwards. The last song gives the bass plenty of space. By the time you reach the dense opening track, you’ll know exactly which thread to follow.
Listen once more through the fade. Somebody in the room keeps tapping the beat long after the instruments stop.`,
  },
  {
    id: "karton-salon",
    date: "2026-11-28",
    section: 3,
    title: "Karton Salon",
    intro: "Bir Ankara sahnesini çizmek için balkonun en ucuna geçtik.",
    cover: "venue",
    tint: "#faa1bc",
    location: "Ankara",
    venue: "Karton Salon",
    tags: "Ankara, mekân, sahne",
    copy: `Defterde sahneye ayırdığım yer yetmedi. Sağ tarafta sandığımdan çok daha geniş bir boşluk var. Grup değişirken iki davul seti de oraya sığdı.
## Balkondan bakınca
En uçtaki tabureye oturursanız ışık masasını da görebiliyorsunuz. Nakarattan hemen önce hangi düğmeye basılacağını tahmin etmeye çalışırken şarkının yarısını kaçırdım.
Aşağı inince çizime bir ok daha ekledim. Kalabalığın arasından arkadaşını bulmanın en kolay yolu, tavandaki küçük aynalı topu tarif etmekmiş.`,
  },
  {
    id: "side-b-sunday",
    date: "2026-11-26",
    section: 5,
    title: "Sunday on the B-side",
    intro:
      "A three-minute organ instrumental for the hour before the shops open.",
    cover: "vinyl",
    artist: "Paper Antenna",
    tags: "Paper Antenna, organ, B-sides",
    copy: `I bought the single for the fast side and wore out the slow one. “Lift to the Fourth Floor” opens with a dry click, followed by a chord that seems to be looking around for somewhere to sit.
## Stay for the last turn
There’s a tiny change of speed towards the end. The organ holds a note while the drums get impatient underneath it. It feels like chasing somebody up the stairs with a full cup of coffee.`,
  },
  {
    id: "salt-index-izmir",
    date: "2026-11-23",
    section: 6,
    kind: "Live review",
    title: "Salt Index play to the back wall",
    intro:
      "İzmir gets a short, very loud set and one gloriously out-of-tune waltz.",
    cover: "calendar",
    frames: ["venue", "crowd", "stage", "slow", "idol"],
    location: "İzmir",
    artist: "Salt Index",
    venue: "Tuzlu Perde",
    day: "2026-11-21",
    genre: "Shoegaze",
    tags: "İzmir, Salt Index, shoegaze",
    copy: `From the front I could see the set list flapping in the air from a fan. From the back I could finally hear the small keyboard doing most of the melodic work. I spent the rest of the show leaning against the wall.
## A turn in three
The midpoint waltz sounded as if the instruments had spent the afternoon in different climates. The singer made a show of checking the tuning, then brought the band straight back in. It was the first time all evening I saw anyone dance.
They finished in forty minutes. I would happily have traded the long opening wash of feedback for another verse of that waltz.`,
  },
  {
    id: "chorus-at-a-wedding",
    date: "2026-11-21",
    section: 4,
    title: "Mr. Brightside at a wedding",
    intro: "The DJ left a gap. My aunt knew what to do.",
    cover: "crowd",
    tint: "#f3ac9f",
    artist: "The Killers",
    genre: "Indie rock",
    tags: "The Killers, wedding music, indie rock",
    copy: `My aunt knows exactly seven words of this song. All seven arrive at a useful moment, just as everybody else on the dance floor runs out of breath.
## The handover
I used to think familiarity had taken the shine off that guitar figure. Then I watched three generations of cousins hear it from the corridor and make for the same square of parquet.
The DJ cut the sound for a bar. My aunt came in perfectly on time. We let her take the rest of the verse.`,
  },
  {
    id: "gece-prova",
    date: "2026-11-19",
    section: 8,
    title: "Prova odasının kapısında",
    intro: "Aynı sekiz ölçüyü yirmi dakika dinleyince insan ne duyar?",
    cover: "slow",
    tags: "prova, davul, canlı müzik",
    topic: "Culture",
    copy: `İlk beş dakikada yalnızca hataları duydum. Gitar erken giriyor, davulcu bir yerde yavaşlıyor, vokal son heceyi yetiştiremiyor. Onuncu dakikada sandalyemi kapıya biraz daha yaklaştırdım.
## Sekiz ölçü
Meğer hepsi birden aynı kelimenin nereye düşeceğine karar vermeye çalışıyormuş. Kelimeyi bir vuruş geriye aldıklarında şarkının şakası ortaya çıktı.
Konserde o bölüme gelince kendimi gülerken buldum. Önümdeki iki kişi de güldü. Bir provanın sonucunu ilk kez bu kadar net duydum.`,
  },
  {
    id: "seoul-room-mics",
    date: "2026-11-16",
    section: 1,
    title: "A room mic in Seoul",
    intro:
      "Two recordings of the same imaginary club show and a very different drum sound.",
    cover: "venue",
    tint: "#d2b1fc",
    genre: "K-rock",
    location: "Seoul",
    tags: "K-rock, Seoul, recording",
    copy: `The first clip comes straight from the desk. Every word is clear and the kick drum sounds like a heavy book hitting the floor. In the second clip, filmed near the entrance, a woman spends the first verse trying to find her keys.
## The third voice
It takes both clips to work out who is singing the low harmony. The desk recording gives you the two voices on stage. The phone picks up another dozen people filling in the line below them.
I keep the second clip in the playlist. I’ve grown rather fond of the keys.`,
  },
  {
    id: "half-ticket",
    date: "2026-11-14",
    section: 2,
    title: "Half Ticket’s smallest synthesizer",
    intro: "A little keyboard with a sticky key finds its way onto every song.",
    cover: "eye",
    artist: "Half Ticket",
    genre: "Synth-pop",
    tags: "Half Ticket, keyboards, synth-pop",
    copy: `On the first song a high note hangs on through a chord change and rubs against the singer’s voice. On the second it happens again. By the third I’m waiting for it.
## A useful fault
“Small Change” gives the stubborn note a whole verse of its own. The bass circles it, the drums go quiet and then a thumb comes down hard enough to free the key. You can hear the plastic click.
The next release could easily leave it out. I hope they keep it for one more song.`,
  },
  {
    id: "short-record",
    date: "2026-11-11",
    section: 6,
    title: "Four songs on a borrowed afternoon",
    intro: "A compact review of Paper Antenna’s fictional EP Drying Time.",
    cover: "flower",
    topic: "Opinion",
    artist: "Paper Antenna",
    genre: "Bedroom pop",
    tags: "EP review, Paper Antenna, bedroom pop",
    copy: `Halfway through “Tea Towel” I caught myself drumming on the handle of the kettle. The band’s idea of a backbeat is a pair of blunt little knocks with a lot of empty kitchen around them.
## The short side
The second song repeats the trick a few times too many. Things pick up when the voices split on “Clean Plate”, one singing straight through a pause the other takes for breath.
Four songs feel about right. The loose end of the last one catches neatly on the first.`,
  },
  {
    id: "one-earphone",
    date: "2026-11-08",
    section: 5,
    title: "One earphone each",
    intro: "The left half of a duet spent a week missing from my commute.",
    cover: "idol",
    tint: "#9ad6eb",
    artist: "Copper Kite",
    tags: "Copper Kite, headphones, duet",
    copy: `We shared a pair of wired earphones on the tram. I took the right one and spent six mornings convinced that “End of the Line” was a solo performance with an unusually generous instrumental break.
## Swap seats
On Friday we boarded through different doors and ended up sitting the other way around. In the missing half of the song a second singer had been answering every question.
On the way back we each brought our own pair. For the first time all week we missed our stop.`,
  },
];

const galleries: Piece[] = [
  {
    id: "in-the-wings",
    date: "2026-12-19",
    section: 8,
    title: "In the wings",
    intro:
      "A concert in four changes of scale, from a single eye to an entire room.",
    cover: "eye",
    frames: ["idol", "stage", "crowd", "venue"],
    tags: "concert photography, portraits, detail",
    copy: "Start close to the performer and step back with each frame. By the final picture the faces have all but vanished. Follow the lights to find the stage again.",
  },
  {
    id: "izmir-after-dark",
    date: "2026-12-15",
    section: 8,
    title: "İzmir, ışıklar sönünce",
    intro: "Seyircinin arasından sahneye bakan üç kare.",
    cover: "crowd",
    frames: ["calendar", "slow", "stage"],
    location: "İzmir",
    tags: "İzmir, konser fotoğrafı, sahne",
    copy: "İlk karede sahnenin yerini ellerden tahmin ediyoruz. Son karede gitarın sapı neredeyse kadrajın dışına taşıyor. İki mesafe arasında tek bir şarkı var.",
  },
  {
    id: "a-red-interval",
    date: "2026-12-08",
    section: 8,
    title: "A red interval",
    intro: "Five frames for the short walk between the two stages.",
    cover: "calendar",
    frames: ["crowd", "eye", "idol", "stage", "venue"],
    tags: "concert photography, red light, festival",
    copy: "A brief run of red light divides these pictures in two. The opening and closing frames give the audience a turn in the spotlight.",
  },
  {
    id: "balcony-seat",
    date: "2026-11-27",
    section: 8,
    title: "The balcony seat",
    intro: "A room seen first from a distance, then through the crowd.",
    cover: "venue",
    tint: "#bbc3fe",
    frames: ["crowd", "slow"],
    tags: "concert photography, venue, silhouette",
    copy: "At the back of the hall the musicians are small dots beneath the lights. At floor level, a single profile fills the brightest part of the frame.",
  },
  {
    id: "last-light",
    date: "2026-11-12",
    section: 8,
    title: "Last light on the rail",
    intro: "A closing set in six frames.",
    cover: "stage",
    frames: ["venue", "calendar", "eye", "idol", "slow", "crowd"],
    tags: "concert photography, spotlight, audience",
    copy: "The last song begins with the room lit up. As the light narrows, a face drops into shadow. At the end the brightest patch of light falls over the audience.",
  },
];

export const demoStories: Story[] = [
  ...articles,
  ...galleries.map((g) => ({ ...g, kind: "Photo gallery" as const })),
].map((s): Story => {
  const slug = "demo-" + s.id;
  const gallery = s.kind === "Photo gallery";
  const lines = s.copy.split("\n");
  // Only trusted fixture text is converted to HTML here.
  const rich = lines
    .map((line) => {
      if (line.startsWith("## ")) return "<h2>" + line.slice(3) + "</h2>";
      if (line.startsWith("> "))
        return "<blockquote>" + line.slice(2) + "</blockquote>";
      return "<p>" + line + "</p>";
    })
    .join("\n");
  return {
    ...blank,
    ...frame(s.cover),
    sample: true,
    kind: s.kind || "Article",
    date: s.date + "T" + (gallery ? "08" : "12") + ":00:00.000Z",
    section: s.section,
    tag: sections[s.section][1],
    topic: s.topic || (gallery ? "Photography" : "Music"),
    slug,
    url: (gallery ? "/photography/" : "/articles/") + slug,
    title: s.title,
    intro: s.intro,
    artist: s.artist || "",
    genre: s.genre || "",
    location: s.location || "",
    tags: s.tags,
    venue: s.venue || "",
    day: s.day || "",
    text: lines[0],
    body: lines.slice(1).map((line) => line.replace(/^(## |> )/, "")),
    rich,
    photos: s.frames?.map(frame) || [],
    effect: s.tint
      ? "Custom tint"
      : s.cover === "eye"
        ? "Monochrome"
        : s.cover === "vinyl"
          ? "Red duotone"
          : "Original",
    color: s.tint || blank.color,
    grain: s.cover === "crowd",
  };
});

// Fixed dates keep seed data deterministic. No actual show is being announced.
export const demoGigs: Gig[] = [
  ["2027-01-08", "Kırmızı Defter", "Oda 37 · İstanbul"],
  ["2027-01-16", "Salt Index", "Tuzlu Perde · İzmir"],
  ["2027-01-23", "Copper Kite", "Stüdyo 6A · Eskişehir"],
  ["2027-02-05", "North Window", "Karton Salon · Ankara"],
  ["2027-02-19", "Paper Antenna", "Oda 37 · İstanbul"],
  ["2027-03-06", "Half Ticket", "Karton Salon · Ankara"],
  ["2027-03-12", "Sapsarı Bant", "Tuzlu Perde · İzmir"],
  ["2027-04-03", "Copper Kite", "Oda 37 · İstanbul"],
].map(([day, artist, venue]) => ({
  id: "demo-" + day,
  artist: "[Demo] " + artist,
  venue,
  day,
}));

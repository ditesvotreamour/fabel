import fableBangauImg from "../assets/images/fable_bangau_kepiting_1796015294128.jpg";
import fableDyahTantriImg from "../assets/images/fable_dyah_tantri_1796015302289.jpg";
import fableKeraBuayaImg from "../assets/images/fable_kera_buaya_1796015300751.jpg";
import fableKuraAngsaImg from "../assets/images/fable_kura_angsa_1796015300252.jpg";
import fableSingaLembuImg from "../assets/images/fable_singa_lembu_1796015292252.jpg";
import { DialogueLine, Storybook, StorybookPalette } from "../types";
import { LOCAL_EDITION_PALETTES } from "./localStories";

export type FableStatus = "pending" | "done";

export interface FableCatalogItem {
  id: number;
  theme: string;
  title: string;
  status: FableStatus;
  folder?: string;
  source: "Panchatantra" | "Hikayat Kalilah dan Dimnah" | "Tantri Kamandaka";
  paletteKey: keyof typeof LOCAL_EDITION_PALETTES;
  subtitle: string;
  moral: string;
  setting: string;
  plateImage: string;
  musicPrompt: string;
  folios: Array<{
    caption: string;
    scenePrompt: string;
    turns: Array<{
      speaker: string;
      speakerLabel: string;
      isDialogue: boolean;
      voiceName: string;
      stylePrompt: string;
      text: string;
    }>;
  }>;
}

export const FABLE_COLLECTION_META = {
  collection: "25 Judul Fabel Klasik Nusantara & Kebijaksanaan Kuno",
  sources: ["Panchatantra", "Hikayat Kalilah dan Dimnah", "Tantri Kamandaka"],
  outputBaseDir: "D:\\Naskah Fable",
} as const;

export const FABLE_THEMES = [
  "Semua Tema",
  "Kecerdikan Mengalahkan Kekuatan",
  "Salah Pilih Teman & Bahaya Keserakahan",
  "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
  "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
  "Kisah Khas Nusantara (Tantri Kamandaka)",
] as const;

export const FABLE_CATALOG_ITEMS: FableCatalogItem[] = [
  // =========================================================================
  // TEMA 1: KECERDIKAN MENGALAHKAN KEKUATAN (1 - 5)
  // =========================================================================
  {
    id: 1,
    theme: "Kecerdikan Mengalahkan Kekuatan",
    title: "Bangau Tua dan Kepiting yang Waspada",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "regency",
    subtitle: "Tipu muslihat lembut di tepi telaga teratai yang terbongkar oleh kewaspadaan.",
    moral: "Kewaspadaan yang tajam mampu menyingkap niat buruk di balik kata-kata paling manis.",
    setting: "TELAGA TERATAI · PANCHATANTRA",
    plateImage: fableBangauImg,
    musicPrompt:
      "Alunan suling bambu lembut dan kecapi Sunda yang tenang di tepi telaga berkabut, instrumental akustik tanpa vokal.",
    folios: [
      {
        caption: "Bangau Tua yang Berpura-pura Murung di Tepi Telaga",
        scenePrompt:
          "Bangau putih tua berdiri termenung di tepi telaga teratai berkabut pagi sementara ikan-ikan perak dan seekor kepiting merah memandang penuh curiga",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, tenang, bercerita dengan irama sastra klasik yang mengalir.",
            text: "Di sebuah telaga jernih yang mulai surut saat kemarau panjang, tinggallah seekor bangau tua yang tenaganya tak lagi sanggup menangkap ikan dengan cepat. Ia pun merancang tipu daya dengan berdiri mematung sembari menjatuhkan air mata palsu.",
          },
          {
            speaker: "Bangau Tua",
            speakerLabel: "BANGAU TUA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Pelan, mendesah pura-pura sedih, lembut namun penuh tipu muslihat.",
            text: "“Aduhai sahabat-sahabatku penghuni telaga, kudengar para nelayan akan menebar jala esok hari. Aku bersedia memindahkan kalian satu per satu menuju danau besar di balik bukit agar kalian selamat.”",
          },
          {
            speaker: "Kepiting Waspada",
            speakerLabel: "KEPITING",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Cerdas, tenang, penuh selidik dan berhati-hati.",
            text: "“Sungguh aneh bila pemangsa tiba-tiba menjadi penyelamat. Baiklah, bawalah aku sekarang juga agar aku melihat sendiri wujud danau yang kaujanjikan itu.”",
          },
        ],
      },
      {
        caption: "Tumpukan Tulang Ikan di Atas Batu Karang",
        scenePrompt:
          "Bangau tua terbang rendah di atas perbukitan batu kapur membawa kepiting merah yang melihat tumpukan tulang ikan berserakan di bawah",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Menegangkan namun tetap jernih dan terjaga temponya.",
            text: "Bangau tua menyanggupi dengan gembira, lalu menerbangkan kepiting sambil menjepit punggungnya menuju bukit karang yang sunyi. Namun belum sempat tiba di puncak, mata tajam kepiting melihat kilau putih tumpukan tulang ikan di atas batu besar.",
          },
          {
            speaker: "Kepiting Waspada",
            speakerLabel: "KEPITING",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tegas, dingin, dan seketika berubah waspada.",
            text: "“Di manakah danau besar yang kausebut tadi, hai Bangau? Yang tampak di bawah sana hanyalah batu kering penuh tulang saudara-saudaraku yang telah kaulangsungkan tipuannya!”",
          },
          {
            speaker: "Bangau Tua",
            speakerLabel: "BANGAU TUA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tertawa kecil sombong dan licik merasa sudah menang.",
            text: "“Percuma kau bertanya sekarang, Kepiting kecil. Kau sudah berada di udara dalam cengkeramanku, dan sebentar lagi nasibmu akan sama seperti ikan-ikan itu.”",
          },
        ],
      },
      {
        caption: "Jepitan Cerdik yang Menyelamatkan Telaga",
        scenePrompt:
          "Kepiting merah menjepit leher bangau tua hingga bangau terjatuh di tepi kolam, sementara kepiting berjalan kembali menuju air jernih dengan selamat",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas dan dramatis namun pelafalan sangat jernih sampai akhir kalimat.",
            text: "Tanpa panik sedikit pun, kepiting mengerahkan seluruh kekuatan kedua capitnya yang keras untuk menjepit leher panjang sang bangau. Seketika bangau tua kehilangan keseimbangan dan jatuh terkapar di dekat pepohonan tepi telaga.",
          },
          {
            speaker: "Kepiting Waspada",
            speakerLabel: "KEPITING",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Mantap, lega, dan berwibawa saat memberi nasihat.",
            text: "“Biarlah ini menjadi pelajaran bagi seluruh penghuni telaga. Jangan pernah menyerahkan keselamatan diri hanya karena terbuai oleh janji manis dari mulut pemangsa.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Reflektif, bijak, menutup kisah dengan tenang dan tuntas.",
            text: "Kepiting pun kembali menyusuri air telaga dan mengabarkan kebenaran kepada seluruh ikan yang tersisa. Sejak hari itu, kewaspadaan dan akal jernih menjadi perisai paling kokoh bagi yang kecil melawan yang licik.",
          },
        ],
      },
    ],
  },
  {
    id: 2,
    theme: "Kecerdikan Mengalahkan Kekuatan",
    title: "Tiga Ikan di Kolam Nelayan",
    status: "pending",
    source: "Hikayat Kalilah dan Dimnah",
    paletteKey: "chronos",
    subtitle: "Perbedaan nasib antara yang bersiap sebelum bahaya, yang sigap saat genting, dan yang menunda.",
    moral: "Berpikir jauh ke depan menyelamatkan hidup, kecerdikan menolong di saat genting, sedangkan kelalaian membawa petaka.",
    setting: "KOLAM SUNGAI · KALILAH DAN DIMNAH",
    plateImage: fableBangauImg,
    musicPrompt:
      "Alunan kecapi dan suling bambu mengalir jernih seperti arus sungai pagi yang tenang, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Percakapan Para Nelayan di Tepi Kolam Jernih",
        scenePrompt:
          "Tiga ekor ikan besar berenang di kolam bening dekat saluran sungai sementara dua nelayan berdiri di tepian sambil menunjuk permukaan air",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, jernih, bergaya hikayat klasik Nusantara.",
            text: "Di sebuah kolam jernih yang terhubung dengan arus sungai kecil, hidup tiga ekor ikan bersahabat: Ikan Berpandangan Jauh, Ikan Cerdik, dan Ikan Penunda. Suatu sore, dua nelayan melintas dan berjanji akan kembali esok fajar membawa jala besar.",
          },
          {
            speaker: "Ikan Berpandangan Jauh",
            speakerLabel: "IKAN PERTAMA",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Tegas, bijak, dan bersegera mengambil keputusan tepat.",
            text: "“Kalian dengar sendiri rencana para nelayan itu. Malam ini juga aku akan menyusuri saluran air menuju sungai besar sebelum pintu air mereka tutup esok pagi.”",
          },
          {
            speaker: "Ikan Penunda",
            speakerLabel: "IKAN KETIGA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Santai, malas, dan meremehkan bahaya.",
            text: "“Mengapa harus tergesa-gesa meninggalkan kolam yang nyaman ini? Belum tentu mereka benar-benar datang esok hari, lagi pula segalanya sudah diatur takdir.”",
          },
        ],
      },
      {
        caption: "Jala Ditebarkan Saat Fajar Menyingsing",
        scenePrompt:
          "Fajar berkabut di tepi kolam saat para nelayan menutup saluran air dan menebar jala besar, sementara seekor ikan mengapung tenang pura-pura mati",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Cepat namun jernih, membangun ketegangan pagi hari.",
            text: "Ikan Berpandangan Jauh segera pergi malam itu juga. Keesokan fajar, para nelayan benar-benar datang, menutup saluran keluar, dan mulai menebar jala rapat ke seluruh sudut kolam.",
          },
          {
            speaker: "Ikan Cerdik",
            speakerLabel: "IKAN KEDUA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Berbisik cepat, tenang namun penuh akal di tengah bahaya.",
            text: "“Saluran sudah tertutup, maka hanya akal yang bisa menolongku. Aku akan mengapung telentang tanpa bergerak agar mereka mengira aku telah mati.”",
          },
          {
            speaker: "Nelayan",
            speakerLabel: "NELAYAN",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Kasar dan kesal, suara berat laki-laki.",
            text: "“Ah, ikan yang satu ini sudah mati dan tak segar lagi! Lempar saja ke pinggir sungai sana, lalu kita tarik jala untuk menangkap ikan yang masih meronta di tengah kolam!”",
          },
        ],
      },
      {
        caption: "Tiga Sikap Hidup dan Akibatnya",
        scenePrompt:
          "Dua ikan yang selamat berenang bebas di sungai luas berkilau mentari pagi, meninggalkan kolam sunyi di kejauhan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Mengalir tenang, jernih, penuh ketegasan moral.",
            text: "Begitu dilempar ke tepian dangkal dekat sungai, Ikan Cerdik langsung melesat kuat menyelinap masuk ke arus bebas. Sementara itu, Ikan Penunda terus berputar kebingungan hingga akhirnya terperangkap erat di dalam jala nelayan.",
          },
          {
            speaker: "Ikan Berpandangan Jauh",
            speakerLabel: "IKAN PERTAMA",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Hangat, bersyukur, namun bernada penuh perenungan.",
            text: "“Syukurlah kecerdikanmu menyelamatkanmu tepat pada waktunya. Namun alangkah sedihnya melihat sahabat kita celaka hanya karena menunda langkah ketika tanda bahaya sudah terang benderang.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, tenang, menutup fabel dengan intonasi utuh.",
            text: "Begitulah hikmah dari kolam para nelayan: orang bijak bersiap sebelum badai tiba, orang cerdik menemukan jalan di saat sempit, dan orang lalai selalu menyesal ketika waktu telah habis.",
          },
        ],
      },
    ],
  },
  {
    id: 3,
    theme: "Kecerdikan Mengalahkan Kekuatan",
    title: "Kelinci Kecil dan Singa Penguasa Hutan",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "victorian",
    subtitle: "Bagaimana seekor kelinci kecil menundukkan singa congkak hanya dengan cermin air sumur.",
    moral: "Amarah dan kesombongan membutakan kekuatan besar, sehingga mudah dikalahkan oleh ketenangan akal.",
    setting: "RIMBA RAYA · PANCHATANTRA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Musik gamelan halus dan petikan kecapi Nusantara bernuansa hutan rimba klasik yang berwibawa, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Perjanjian Rimba dan Giliran Sang Kelinci",
        scenePrompt:
          "Seekor singa besar berwibawa duduk di atas batu rimba menatap marah seekor kelinci kecil yang datang terlambat dengan tenang",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Berwibawa dan hangat seperti juru hikayat klasik.",
            text: "Di sebuah hutan lebat, seekor singa perkasa bernama Bhasuraka meneror seluruh penghuni rimba setiap hari. Demi menghentikan pembantaian acak, para satwa sepakat mengirim satu ekor mangsa setiap siang, hingga tibalah giliran seekor kelinci kecil.",
          },
          {
            speaker: "Singa Penguasa",
            speakerLabel: "SINGA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Suara berat menggelegar, marah dan angkuh.",
            text: "“Beraninya kau datang terlambat saat matahari hampir tergelincir, hai makhluk kecil! Hari ini bukan hanya kau yang kumangsa, seluruh penghuni hutan akan kubinasakan!”",
          },
          {
            speaker: "Kelinci Kecil",
            speakerLabel: "KELINCI",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Sopan, tenang, penuh taktik dan tidak gemetar.",
            text: "“Ampun Baginda Raja Rimba, keterlambatan hamba bukan karena membangkang. Di tengah jalan, seekor singa lain yang mengaku penguasa baru hutan ini menghadang hamba dan merampas persembahan Baginda.”",
          },
        ],
      },
      {
        caption: "Tantangan di Tepi Sumur Tua yang Dalam",
        scenePrompt:
          "Singa perkasa melongok marah ke dalam sumur batu tua berair jernih ditemani kelinci kecil yang berdiri tenang di sampingnya",
        turns: [
          {
            speaker: "Singa Penguasa",
            speakerLabel: "SINGA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Geram, terbakar ego, berbicara dengan nada membara.",
            text: "“Apa katamu? Ada singa lain berani menantang kekuasaanku di rimba ini?! Antarkan aku ke sarangnya sekarang juga agar kucabik kesombongannya!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan mengundang rasa ingin tahu.",
            text: "Kelinci kecil menuntun sang singa menuju sebuah sumur batu tua yang dalam dan berair sangat jernih. Dengan hormat ia mempersilakan sang raja menengok ke dalam benteng musuh yang dimaksud.",
          },
          {
            speaker: "Kelinci Kecil",
            speakerLabel: "KELINCI",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Halus, meyakinkan, sedikit berbisik.",
            text: "“Lihatlah ke bawah sana, Baginda. Singa penantang itu sedang menatap tajam dari dalam benteng airnya dan menantang Baginda beradu kuat.”",
          },
        ],
      },
      {
        caption: "Bayangan yang Menenggelamkan Kesombongan",
        scenePrompt:
          "Kelinci kecil melompat gembira kembali ke padang rimba yang cerah disambut rusa, kijang, dan burung-burung hutan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Dramatis dan jernih, menuntaskan klimaks dengan rapi.",
            text: "Saat melongok ke permukaan air yang bening, singa melihat bayangannya sendiri dan mengaum murka. Gema aumannya sendiri memantul keras dari dasar sumur, membuat sang singa lupa diri lalu melompat menerjang bayangannya sendiri hingga tenggelam.",
          },
          {
            speaker: "Kelinci Kecil",
            speakerLabel: "KELINCI",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tenang, bijak, penuh kelegaan.",
            text: "“Bukan cakar tajam yang menumbangkan sang penguasa, melainkan amarah dan kesombongannya sendiri yang membuatnya tak mampu mengenali bayangan wajahnya.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, damai, menutup hikayat dengan tuntas.",
            text: "Kelinci kecil kembali membawa kabar damai ke seluruh penjuru rimba. Sejak saat itu para satwa hidup tenteram dan selalu mengingat bahwa akal yang jernih jauh lebih perkasa daripada tenaga tanpa kendali.",
          },
        ],
      },
    ],
  },
  {
    id: 4,
    theme: "Kecerdikan Mengalahkan Kekuatan",
    title: "Burung Gagak dan Ular Hitam",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "chronos",
    subtitle: "Strategi cerdik sepasang gagak menyingkirkan ular hitam berbisa dengan bantuan pengawal istana.",
    moral: "Bila lawan terlalu kuat dihadapi secara langsung, siasat yang bijaksana dapat membalikkan keadaan.",
    setting: "POHON BERINGIN · PANCHATANTRA",
    plateImage: fableKeraBuayaImg,
    musicPrompt:
      "Petikan kecapi pelan dan suling bambu malam yang penuh ketegangan halus, instrumental klasik Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Duka di Dahan Beringin Tua",
        scenePrompt:
          "Sepasang burung gagak hitam bertengger sedih di dahan beringin besar sementara seekor ular hitam melingkar di lubang akar di bawahnya",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Empatik, hangat, bercerita dengan tenang.",
            text: "Di puncak sebatang pohon beringin raksasa, sepasang burung gagak membangun sarang dengan penuh kasih. Namun setiap kali anak-anak mereka menetas, seekor ular hitam berbisa yang tinggal di lubang akar selalu merayap naik dan memangsa mereka.",
          },
          {
            speaker: "Gagak Betina",
            speakerLabel: "GAGAK BETINA",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Sedih namun tegas, suara perempuan penuh kegelisahan.",
            text: "“Sudah tiga kali kita kehilangan anak-anak kita, Kanda. Jika kita melawan ular berbisa itu dengan paruh kecil kita, nyawa kita sendiri pasti melayang. Haruskah kita pergi jauh dari pohon ini?”",
          },
          {
            speaker: "Gagak Jantan",
            speakerLabel: "GAGAK JANTAN",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Tenang, mantap, berpikir strategis.",
            text: "“Jangan menyerah dulu, Dinda. Kita memang kalah kuat secara raga, tetapi mari kita temui sahabat kita si rubah tua yang terkenal penuh akal untuk mencari siasat.”",
          },
        ],
      },
      {
        caption: "Kalung Emas Putri di Tepi Taman Pemandian",
        scenePrompt:
          "Burung gagak menyambar kalung emas berkilau dari tepi kolam taman kerajaan sambil terbang rendah diikuti para prajurit istana",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah dan jernih, menggambarkan aksi dengan rapi.",
            text: "Mengikuti nasihat rubah bijak, gagak terbang menuju taman pemandian kerajaan tempat para dayang menaruh perhiasan di tepi kolam. Dengan sigap ia menyambar seuntai kalung emas, lalu terbang rendah perlahan agar para pengawal istana melihat arah terbangnya.",
          },
          {
            speaker: "Pengawal Istana",
            speakerLabel: "PENGAWAL",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tegas, berseru cepat memberi aba-aba.",
            text: "“Lihat! Burung gagak itu membawa kalung emas milik tuan putri! Kejar ke arah pohon beringin besar di pinggir hutan dan jangan sampai lolos!”",
          },
          {
            speaker: "Gagak Jantan",
            speakerLabel: "GAGAK JANTAN",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Tenang dan puas melihat rencananya berhasil.",
            text: "“Sekarang jatuhkan kalung itu tepat di depan lubang akar tempat si ular hitam bersembunyi, lalu kita terbang naik ke dahan tertinggi.”",
          },
        ],
      },
      {
        caption: "Kemenangan Akal Tanpa Pertumpahan Darah Sendiri",
        scenePrompt:
          "Sepasang burung gagak bertengger damai di sarang atas beringin bermandikan cahaya sore keemasan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, jernih, menyampaikan akhir cerita secara utuh.",
            text: "Begitu para prajurit menusukkan tongkat ke lubang akar untuk mengambil kalung emas, ular hitam keluar mendesis hendak mematuk. Tanpa ragu para pengawal istana segera melumpuhkan ular berbahaya itu, lalu membawa pulang kalung sang putri.",
          },
          {
            speaker: "Gagak Betina",
            speakerLabel: "GAGAK BETINA",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Lega, lembut, penuh rasa syukur.",
            text: "“Akhirnya sarang kita aman kembali, Kanda. Sungguh benar bahwa kecerdikan mampu menggerakkan kekuatan besar untuk menolong yang lemah.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijak dan teduh, menutup cerita dengan sempurna.",
            text: "Sejak hari itu, sepasang gagak membesarkan anak-anak mereka dengan tenteram di puncak beringin. Mereka membuktikan bahwa kekuatan tanpa akal mudah dikalahkan oleh siasat yang tenang dan terukur.",
          },
        ],
      },
    ],
  },
  {
    id: 5,
    theme: "Kecerdikan Mengalahkan Kekuatan",
    title: "Kura-Kura, Serigala, dan Pemburu",
    status: "pending",
    source: "Hikayat Kalilah dan Dimnah",
    paletteKey: "regency",
    subtitle: "Persahabatan empat satwa rimba yang saling membebaskan lewat sandiwara cerdik.",
    moral: "Persahabatan sejati yang dipadu dengan kecerdikan mampu mematahkan perangkap sekuat apa pun.",
    setting: "TEPI RIMBA · KALILAH DAN DIMNAH",
    plateImage: fableKuraAngsaImg,
    musicPrompt:
      "Alunan suling bambu dan petikan kecapi yang hangat dan bersahabat, instrumental akustik Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Kura-Kura yang Tertangkap di Karung Pemburu",
        scenePrompt:
          "Seekor gagak, tikus kecil, dan kijang berkumpul cemas di balik semak hutan melihat pemburu mengikat seekor kura-kura pada tongkat pikulan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, bersahabat, bercerita dengan irama alami.",
            text: "Di sebuah hutan teduh, bersahabatlah empat satwa: Gagak, Tikus, Kijang, dan Kura-Kura. Suatu pagi, ketika mereka baru saja menyelamatkan Kijang dari jerat, Kura-Kura yang berjalan lambat justru tertangkap dan diikat oleh sang pemburu.",
          },
          {
            speaker: "Tikus Cerdik",
            speakerLabel: "TIKUS",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Sigap, setia kawan, berbicara penuh semangat.",
            text: "“Kita tidak boleh membiarkan Kura-Kura dibawa pulang! Kijang, pergilah ke tepi padang di depan jalur pemburu dan berlakulah seolah kau terluka agar perhatiannya teralih.”",
          },
          {
            speaker: "Kijang",
            speakerLabel: "KIJANG",
            isDialogue: true,
            voiceName: "Zephyr",
            stylePrompt: "Berani, ringan, dan siap membantu sahabat.",
            text: "“Serahkan padaku! Begitu ia meletakkan Kura-Kura untuk mengejarku, cepatlah kau gigit tali pengikatnya sementara Gagak mengawasi dari atas pohon.”",
          },
        ],
      },
      {
        caption: "Sandiwara di Padang Rumput",
        scenePrompt:
          "Pemburu meletakkan pikulan kura-kura lalu berlari mengejar kijang di padang rumput sementara tikus menggerogoti tali pengikat kura-kura",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah, jernih, penuh ritme penceritaan.",
            text: "Rencana berjalan sempurna. Melihat kijang terbaring lemah di padang rumput, sang pemburu segera meletakkan busur dan karung berisi Kura-Kura, lalu berlari mengejar tangkapan yang tampak lebih besar.",
          },
          {
            speaker: "Pemburu",
            speakerLabel: "PEMBURU",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Terengah-engah dan heran melihat kijang terus menjauh.",
            text: "“Aneh sekali! Setiap kali tanganku hampir menyentuhnya, kijang ini mendadak melompat lincah ke balik bukit. Lebih baik aku kembali mengambil kura-kuraku saja!”",
          },
          {
            speaker: "Kura-Kura",
            speakerLabel: "KURA-KURA",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Tenang, berat namun hangat, penuh rasa terima kasih.",
            text: "“Tali ini sudah putus berkat gigimu yang tajam, Tikus. Mari kita segera menyelinap ke balik rumpun pandan sebelum pemburu itu kembali!”",
          },
        ],
      },
      {
        caption: "Kekuatan Persahabatan yang Sejati",
        scenePrompt:
          "Keempat sahabat satwa duduk berkumpul tenang di tepi telaga rimba yang teduh di bawah sinar mentari sore",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat dan tenang, merayakan kebersamaan.",
            text: "Ketika pemburu kembali dengan langkah lesu, ia hanya mendapati tali yang telah terputus rapi di atas rerumputan. Dengan keheranan bercampur gentar, ia pun meninggalkan hutan itu dan tak berani kembali lagi.",
          },
          {
            speaker: "Gagak",
            speakerLabel: "GAGAK",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Jernih, bijaksana, berbicara lembut.",
            text: "“Bila masing-masing dari kita berdiri sendiri, kita mudah menjadi mangsa. Namun dengan kesetiaan dan akal yang bersatu, tidak ada perangkap yang sanggup memisahkan kita.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Damai dan tuntas menutup hikayat.",
            text: "Keempat sahabat itu pun kembali hidup rukun di tepi telaga, menjadi teladan abadi bahwa persahabatan yang tulus dan cerdik adalah harta paling mulia di muka bumi.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TEMA 2: SALAH PILIH TEMAN & BAHAYA KESERAKAHAN (6 - 10)
  // =========================================================================
  {
    id: 6,
    theme: "Salah Pilih Teman & Bahaya Keserakahan",
    title: "Kutu Busuk dan Kutu Loncat di Kasur Raja",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "wonderland",
    subtitle: "Bagaimana tamu yang tak sabar dan serakah menghancurkan tempat tinggal tuan rumahnya sendiri.",
    moral: "Jangan memberi tempat kepada orang yang tidak mengenal batas dan tak mampu menahan nafsunya.",
    setting: "PERADUAN ISTANA · PANCHATANTRA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Alunan kecapi dan gamelan istana pelan bernuansa malam yang tenang dan penuh peringatan, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Ketenangan di Balik Kasur Sutra Raja",
        scenePrompt:
          "Kamar peraduan keraton klasik berlampu minyak hangat dengan ranjang sutra berukir kayu jati dalam suasana malam yang hening",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, misterius halus, bergaya kisah keraton klasik.",
            text: "Di lipatan kasur sutra milik seorang raja, hiduplah seekor kutu busuk bernama Mandawisarpini selama bertahun-tahun dengan aman. Rahasianya sederhana: ia hanya keluar ketika sang raja sudah tidur sangat pulas dan tak pernah menggigit tergesa-gesa.",
          },
          {
            speaker: "Kutu Loncat",
            speakerLabel: "KUTU LONCAT",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Cepat, penuh bujuk rayu, tak sabaran.",
            text: "“Wahai sahabat, izinkanlah aku bermalam sehari saja di kasur sutra ini. Aku ingin sekali mencicipi darah seorang raja yang konon begitu lezat karena makanan istana.”",
          },
          {
            speaker: "Kutu Busuk",
            speakerLabel: "KUTU BUSUK",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Hati-hati, penuh peringatan, lembut namun tegas.",
            text: "“Baiklah, kau boleh tinggal malam ini. Namun ingatlah satu syarat mutlak: jangan pernah menggigit sebelum sang raja benar-benar terlelap dalam tidur terdalamnya.”",
          },
        ],
      },
      {
        caption: "Gigitan Tergesa-gesa yang Membawa Petaka",
        scenePrompt:
          "Raja terbangun terkejut di atas ranjang sutra sambil memanggil para dayang dan pengawal membawa pelita terang memeriksa lipatan kasur",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas dan mengalir cepat menggambarkan kekacauan malam.",
            text: "Begitu raja baru saja merebahkan tubuhnya dan belum sempat memejamkan mata, Kutu Loncat yang serakah tak mampu menahan diri. Ia melompat dan langsung menggigit bahu raja dengan keras.",
          },
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Terkejut dan murka, suara berwibawa tegas.",
            text: "“Aduh! Ada serangga menggigitku! Hei para pengawal dan pelayan, bawa pelita ke mari dan bongkar seluruh lapisan kasur ini sampai bersih!”",
          },
          {
            speaker: "Kutu Busuk",
            speakerLabel: "KUTU BUSUK",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Cemas dan menyesal mendalam.",
            text: "“Celakalah aku! Si kutu loncat sudah melompat kabur entah ke mana, sementara aku yang lamban dan setia menjaga aturan justru harus menanggung murka seluruh penghuni istana.”",
          },
        ],
      },
      {
        caption: "Pelajaran Pahit Tentang Memilih Tamu",
        scenePrompt:
          "Pelita minyak di meja kayu ukir padam perlahan saat fajar menyingsing di serambi keraton yang sunyi",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Khidmat dan reflektif, menjaga pelafalan yang sangat jelas.",
            text: "Dalam sekejap, Kutu Loncat melesat kabur ke celah dinding dan selamat, sedangkan Kutu Busuk ditemukan para pelayan di balik lipatan sutra sehingga binasalah tempat tinggalnya yang telah ia jaga bertahun-tahun.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, lembut namun berwibawa menutup hikmah.",
            text: "Demikianlah petuah kuno dari kitab Panchatantra: jangan pernah membuka pintu rumahmu bagi orang yang tak kaukenal wataknya, apalagi yang serakah dan tak sanggup mengendalikan diri.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan tuntas di akhir kalimat.",
            text: "Sebab satu tindakan gegabah dari teman yang salah pilih sanggup meruntuhkan ketenteraman yang telah dibangun dengan kesabaran sepanjang hidup.",
          },
        ],
      },
    ],
  },
  {
    id: 7,
    theme: "Salah Pilih Teman & Bahaya Keserakahan",
    title: "Kera dan Baji Kayu",
    status: "pending",
    source: "Hikayat Kalilah dan Dimnah",
    paletteKey: "victorian",
    subtitle: "Akibat mencampuri urusan yang bukan keahlian dan haknya di bengkel tukang kayu.",
    moral: "Orang yang mencampuri pekerjaan di luar pengetahuan dan urusannya sering kali mencelakai dirinya sendiri.",
    setting: "BENGKEL KAYU · KALILAH DAN DIMNAH",
    plateImage: fableKeraBuayaImg,
    musicPrompt:
      "Alunan kecapi dan suling bambu pedesaan Nusantara yang riang namun berubah reflektif, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Tukang Kayu dan Balok Jati yang Terbelah",
        scenePrompt:
          "Seorang tukang kayu desa membelah balok kayu jati besar menggunakan baji kayu sementara seekor kera penasaran mengintip dari dahan pohon dekat bengkel",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, deskriptif, bergaya dongeng Nusantara.",
            text: "Di pinggir sebuah desa dekat hutan, seorang tukang kayu sedang membelah sebatang balok jati besar. Agar celah kayu tidak menutup kembali saat ia beristirahat makan siang, ia menyelipkan sebuah baji kayu kuat di tengah belahan itu.",
          },
          {
            speaker: "Kera Penasaran",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Usil, sok tahu, dan terlalu percaya diri.",
            text: "“Wah, pekerjaan tukang kayu itu kelihatannya mudah sekali! Aku juga bisa membelah kayu seperti itu. Coba kucabut dulu pasak kayu di tengah belahan ini.”",
          },
          {
            speaker: "Burung Pipit",
            speakerLabel: "BURUNG PIPIT",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Lembut, tulus memperingatkan bahaya.",
            text: "“Hati-hati, Kera! Jangan campuri pekerjaan tukang kayu bila kau tidak mengerti gunanya baji itu. Nanti kau sendiri yang celaka.”",
          },
        ],
      },
      {
        caption: "Baji Terlepas dan Celah Jati Menutup",
        scenePrompt:
          "Kera duduk di atas balok jati besar sambil menarik kuat baji kayu dengan kedua tangannya di bengkel kayu desa yang sunyi",
        turns: [
          {
            speaker: "Kera Penasaran",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Meremehkan dan tergesa-gesa.",
            text: "“Ah, kau terlalu banyak khawatir! Lihat saja, sebentar lagi pasak ini berhasil kutarik keluar dengan mudah!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Cepat dan jelas, menggambarkan momen genting.",
            text: "Si kera duduk mengangkang tepat di atas belahan kayu lalu menarik baji itu sekuat tenaga. Begitu baji terlepas, kedua sisi balok jati yang tegang langsung mengatup keras menjepit ekor dan kakinya.",
          },
          {
            speaker: "Kera Penasaran",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Kesakitan, panik, dan menyesal.",
            text: "“Aduh! Tolong! Mengapa aku tadi tidak mau mendengar nasihat? Ternyata baji itu menahan tenaga besar kayu yang tak pernah kuketahui!”",
          },
        ],
      },
      {
        caption: "Hikmah Mengenal Batas Diri",
        scenePrompt:
          "Tukang kayu yang bijak memasang kembali baji untuk membebaskan kera yang meringis malu lalu berlari pulang ke hutan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, lembut, menuntaskan cerita dengan baik.",
            text: "Mendengar jeritan itu, sang tukang kayu segera berlari kembali, memukulkan kembali baji ke celah balok, dan membebaskan si kera yang langsung berlari terbirit-birit pulang ke pepohonan hutan.",
          },
          {
            speaker: "Tukang Kayu",
            speakerLabel: "TUKANG KAYU",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tenang, bijaksana, berbicara pelan dengan senyum tipis.",
            text: "“Setiap pekerjaan memiliki ilmu dan risikonya masing-masing. Mencampuri perkara yang tidak kita pahami hanya akan mendatangkan kesusahan bagi diri sendiri.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Reflektif, bijak, dan tuntas sampai akhir kalimat.",
            text: "Kisah Kera dan Baji Kayu ini selalu dikenang dalam Hikayat Kalilah dan Dimnah sebagai pengingat agar manusia tahu batas, rendah hati, dan tidak gegabah ikut campur dalam urusan yang bukan bidangnya.",
          },
        ],
      },
    ],
  },
  {
    id: 8,
    theme: "Salah Pilih Teman & Bahaya Keserakahan",
    title: "Serigala yang Serakah dan Busur Panah",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "wonderland",
    subtitle: "Ketika timbunan makanan berlimpah masih belum cukup memuaskan hati yang tamak.",
    moral: "Keserakahan yang tak pernah merasa cukup justru merenggut segala yang sudah ada di depan mata.",
    setting: "LEMBAH HUTAN · PANCHATANTRA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Alunan suling bambu sendu dan petikan kecapi pelan bernuansa hutan senja, instrumental akustik tanpa vokal.",
    folios: [
      {
        caption: "Rezeki Tak Terduga di Jalan Setapak Rimba",
        scenePrompt:
          "Seekor serigala kurus menatap takjub sebuah busur panah kayu yang masih tegang talinya tergeletak di dekat hasil buruan di padang hutan senja",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, khidmat, bergaya fabel klasik.",
            text: "Pada suatu senja di tepi rimba, seekor serigala yang kelaparan menemukan hasil buruan seorang pemburu yang tergeletak bersama sebilah busur panah berujung tajam. Makanan yang ada di hadapannya sebenarnya cukup untuk mengenyangkannya berhari-hari.",
          },
          {
            speaker: "Serigala Serakah",
            speakerLabel: "SERIGALA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Serakah, berhitung licik, bergumam puas sendiri.",
            text: "“Betapa beruntungnya aku hari ini! Namun jika aku langsung memakan daging yang besar itu, persediaanku akan cepat habis. Lebih baik kusimpan dulu dagingnya untuk esok.”",
          },
          {
            speaker: "Serigala Serakah",
            speakerLabel: "SERIGALA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tamak dan bersemangat salah arah.",
            text: "“Malam ini aku cukup mengunyah tali kulit pada busur panah ini saja sebagai makanan pembuka. Dengan begitu tidak ada satu bagian pun yang terbuang percuma!”",
          },
        ],
      },
      {
        caption: "Tali Busur yang Memantul Keras",
        scenePrompt:
          "Serigala menggigit tali busur panah yang menegang di tanah berbatu sementara angin senja menggoyangkan dedaunan kering",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Menegangkan dan sangat jelas setiap suku katanya.",
            text: "Serigala itu pun mendekatkan moncongnya ke ujung busur kayu yang sedang melengkung tegang, lalu mulai menggigit tali kulitnya kuat-kuat. Ia sama sekali tak menghiraukan betapa besar tenaga yang tersimpan dalam lengkungan kayu tersebut.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas saat momen klimaks, lalu melambat reflektif.",
            text: "Seketika tali kulit itu putus, batang busur yang keras melenting secepat kilat dan menghantam sang serigala hingga ia terkapar tak berdaya di samping tumpukan makanan yang bahkan belum sempat ia nikmati.",
          },
          {
            speaker: "Burung Hantu",
            speakerLabel: "BURUNG HANTU",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Dalam, pelan, penuh perenungan bijak dari atas dahan.",
            text: "“Sungguh ironis. Di hadapannya terhampar rezeki yang melimpah, tetapi ketamakan membuatnya mengejar remah kecil yang justru menghancurkan dirinya sendiri.”",
          },
        ],
      },
      {
        caption: "Batas Antara Hemat dan Serakah",
        scenePrompt:
          "Cahaya bulan purnama menerangi hutan yang hening dengan siluet pohon beringin dan burung hantu bertengger tenang",
        turns: [
          {
            speaker: "Burung Hantu",
            speakerLabel: "BURUNG HANTU",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Bijaksana, lembut, berwibawa.",
            text: "“Berhemat itu mulia bila didasari kebijaksanaan, namun menimbun tanpa rasa cukup hanyalah topeng bagi keserakahan yang membutakan akal.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, teduh, menyimpulkan hikmah dengan tuntas.",
            text: "Angin malam berembus pelan melewati lembah hutan. Kisah serigala dan busur panah itu terus dituturkan turun-temurun agar setiap orang belajar bersyukur atas kecukupan sebelum ketamakan menjerat langkahnya.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lembut dan tuntas.",
            text: "Sebab siapa yang tak mampu merasa cukup atas rezeki yang halal di tangannya, ia akan selalu miskin di dalam hatinya sendiri.",
          },
        ],
      },
    ],
  },
  {
    id: 9,
    theme: "Salah Pilih Teman & Bahaya Keserakahan",
    title: "Kura-Kura yang Tidak Bisa Menjaga Mulut",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "regency",
    subtitle: "Kisah klasik Kura-Kura dan Dua Angsa yang jatuh karena tak tahan mendengar ejekan.",
    moral: "Menjaga lisan di saat genting dan mematuhi nasihat sahabat yang tulus adalah kunci keselamatan.",
    setting: "TELAGA KEMARAU · TANTRI KAMANDAKA",
    plateImage: fableKuraAngsaImg,
    musicPrompt:
      "Alunan suling bambu dan kecapi lembut melayang ringan bagai angin di atas sawah terasering, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Rencana Terbang Menuju Danau Baru",
        scenePrompt:
          "Dua angsa putih berdiri di tepi telaga yang mulai mengering berbincang akrab dengan seekor kura-kura sambil memegang sebatang ranting kayu kuat",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, merdu, dan mengalir tenang.",
            text: "Di sebuah telaga yang airnya kian surut diterpa kemarau, bersahabatlah seekor kura-kura bernama Kambugriva dengan dua angsa putih. Ketika kedua angsa hendak pindah ke danau yang lebih subur, Kura-Kura memohon agar turut dibawa serta.",
          },
          {
            speaker: "Angsa Pertama",
            speakerLabel: "ANGSA PUTIH",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Ramah, peduli, namun tegas mengingatkan syarat penting.",
            text: "“Kami akan menggigit kedua ujung ranting kayu ini lalu terbang bersamamu. Gigitlah bagian tengahnya kuat-kuat, dan ingatlah satu pesan utama: jangan pernah membuka mulutmu selama berada di udara!”",
          },
          {
            speaker: "Kura-Kura",
            speakerLabel: "KURA-KURA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Bersemangat dan yakin, namun agak ceroboh.",
            text: "“Aku berjanji akan mengunci mulutku rapat-rapat! Kalian berdua adalah sahabat terbaikku, mari kita berangkat sebelum telaga ini benar-benar kering!”",
          },
        ],
      },
      {
        caption: "Terbang di Atas Desa dan Ejekan Warga",
        scenePrompt:
          "Dua angsa putih terbang tinggi di langit senja membawa kura-kura yang menggigit ranting di atas sawah terasering dan rumah-rumah desa",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hidup dan berirama, menggambarkan pemandangan dari langit.",
            text: "Kedua angsa pun mengepakkan sayapnya tinggi melintasi bukit hijau dan sawah terasering. Namun ketika melintas di atas sebuah perkampungan, anak-anak dan warga desa berhamburan keluar sambil menunjuk ke langit penuh keheranan.",
          },
          {
            speaker: "Warga Desa",
            speakerLabel: "WARGA DESA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Riuh, heran, dan sedikit mengejek dari bawah.",
            text: "“Lihat ke atas! Ada benda bulat aneh digotong dua burung angsa! Sungguh ajaib, apakah itu kura-kura yang terlalu malas berjalan sendiri?”",
          },
          {
            speaker: "Kura-Kura",
            speakerLabel: "KURA-KURA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Tersinggung, panas hati, lupa pada janji sendiri.",
            text: "“Apa urusan kalian menertawakanku?! Bukankah aku punya sahabat yang sanggup membawaku terbang—”",
          },
        ],
      },
      {
        caption: "Harga Mahal dari Lisan yang Tak Terjaga",
        scenePrompt:
          "Dua angsa putih melingkar sedih di langit senja di atas perbukitan hijau yang sunyi sebagai pengingat akan pentingnya menjaga lisan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Khidmat, tenang, dan penuh pelajaran moral.",
            text: "Belum lagi selesai kalimat balasan itu terucap, gigitan Kura-Kura pada ranting kayu terlepas seketika. Tubuhnya meluncur jatuh dari ketinggian, sementara kedua sahabat angsanya hanya dapat memandang dengan hati pilu.",
          },
          {
            speaker: "Angsa Pertama",
            speakerLabel: "ANGSA PUTIH",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Sedih namun lembut dan bijaksana.",
            text: "“Seandainya ia mau bersabar menahan amarah barang sejenak saja, pasti ia sudah tiba dengan selamat di danau yang indah itu.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Teduh, jernih, dan menutup hikayat dengan tuntas.",
            text: "Begitulah wejangan klasik dari Tantri Kamandaka: tidak semua ejekan perlu dibalas dengan kata-kata. Menjaga lisan dan mematuhi nasihat sahabat yang tulus sering kali menjadi penentu antara selamat dan celaka.",
          },
        ],
      },
    ],
  },
  {
    id: 10,
    theme: "Salah Pilih Teman & Bahaya Keserakahan",
    title: "Burung Penenun dan Kera Kedinginan",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "chronos",
    subtitle: "Ketika nasihat yang baik justru dibalas amarah oleh hati yang keras kepala.",
    moral: "Memberi nasihat kepada orang yang congkak dan tak mau belajar hanya akan mendatangkan permusuhan.",
    setting: "HUTAN HUJAN · PANCHATANTRA",
    plateImage: fableKeraBuayaImg,
    musicPrompt:
      "Rintik hujan halus ditemani petikan kecapi dan suling bambu melankolis di hutan tropis, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Hujan Deras di Tengah Rimba",
        scenePrompt:
          "Burung penenun mungil berteduh hangat di dalam sarang anyaman rumput gantung saat hujan turun deras, sementara seekor kera basah kuyup menggigil di dahan terbuka",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, lembut, membawa suasana hujan tropis.",
            text: "Saat angin musim penghujan bertiup kencang mengguyur rimba, sepasang burung penenun berteduh hangat di dalam sarang anyaman yang mereka bangun dengan tekun. Di dahan seberang, seekor kera tampak menggigil kedinginan kuyup tanpa pelindung.",
          },
          {
            speaker: "Burung Penenun",
            speakerLabel: "BURUNG PENENUN",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Iba namun agak menggurui, suara jernih.",
            text: "“Kasihan sekali dirimu, Kera. Kau memiliki tangan dan kaki yang kuat seperti manusia, mengapa saat kemarau kemarin kau tidak membangun tempat berteduh seperti kami yang hanya bermodal paruh kecil?”",
          },
          {
            speaker: "Kera Kedinginan",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tersinggung, marah, dan gemetar kesal.",
            text: "“Diam kau burung kecil yang sok pintar! Di saat aku menggigil begini, kau malah menceramahi dan menyombongkan sarangmu di hadapanku!”",
          },
        ],
      },
      {
        caption: "Sarang Anyaman yang Dihancurkan Amarah",
        scenePrompt:
          "Kera yang marah melompat ke ranting dan merusak sarang anyaman burung penenun di tengah hujan yang menderas",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas dan jelas menggambarkan kejadian mendadak.",
            text: "Bukannya menyadari kekeliruannya sendiri, kera yang panas hati itu justru melompat menyeberangi dahan. Dengan cakarnya yang kuat, ia mengoyak sarang anyaman indah milik burung penenun hingga jatuh berserakan ke tanah basah.",
          },
          {
            speaker: "Burung Penenun",
            speakerLabel: "BURUNG PENENUN",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Terkejut dan pilu saat terbang menyelamatkan diri.",
            text: "“Aduh, sarang yang kami rajut berminggu-minggu hancur dalam sekejap! Niatku hanya ingin menasihati, tetapi aku lupa melihat apakah ia siap mendengar kebenaran.”",
          },
          {
            speaker: "Kera Kedinginan",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Dengus kesal lalu pergi menjauh dalam hujan.",
            text: "“Biar kau rasakan sendiri bagaimana rasanya kehujanan seperti aku! Jangan pernah mengguruiku lagi!”",
          },
        ],
      },
      {
        caption: "Kebijaksanaan dalam Memberi Nasihat",
        scenePrompt:
          "Mentari pagi menembus pepohonan hutan basah sementara burung penenun mulai merajut sarang baru di ranting tinggi yang jauh dan aman",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Teduh, jernih, penuh refleksi mendalam.",
            text: "Keesokan paginya ketika matahari kembali bersinar, burung penenun mulai merajut sarang baru di pucuk pohon yang tinggi dan tenang. Ia memetik pelajaran berharga tentang kebijaksanaan berbicara.",
          },
          {
            speaker: "Burung Penenun",
            speakerLabel: "BURUNG PENENUN",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Tenang dan jauh lebih dewasa.",
            text: "“Nasihat adalah mutiara, namun bila dilemparkan kepada hati yang dipenuhi amarah dan kesombongan, ia hanya akan memicu luka bagi pemberinya.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana dan tuntas menutup hikayat.",
            text: "Karena itu, orang bijak senantiasa menimbang waktu, tempat, dan kesiapan hati lawan bicaranya sebelum mengucapkan petuah.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TEMA 3: PENGKHIANATAN, FITNAH, DAN INTRIK KEKUASAAN (11 - 15)
  // =========================================================================
  {
    id: 11,
    theme: "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
    title: "Singa Pinggalaka dan Lembu Sanjiwaka",
    status: "done",
    folder: "Bisikan yang Lebih Tajam dari Keris",
    source: "Hikayat Kalilah dan Dimnah",
    paletteKey: "victorian",
    subtitle: "Bisikan yang Lebih Tajam dari Keris — bagaimana fitnah serigala memecah persahabatan sang raja rimba dan lembu bijak.",
    moral: "Fitnah yang dibisikkan secara halus sanggup menghancurkan persahabatan terkuat bila pemimpin enggan memeriksa kebenaran.",
    setting: "RIMBA MAHAWANA · KALILAH DAN DIMNAH",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Alunan gamelan lirih, suling bambu berwibawa, dan petikan kecapi bernuansa intrik istana rimba klasik Nusantara, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Persahabatan Mulia di Bawah Beringin Mahawana",
        scenePrompt:
          "Singa Pinggalaka yang gagah beristirahat di atas batu lumut bawah beringin berbincang hangat dengan Lembu putih Sanjiwaka, sementara serigala Damanaka mengintai dari balik pakis",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Berwibawa, hangat, pelafalan sastra Nusantara yang sangat jernih.",
            text: "Di jantung Rimba Mahawana yang rimbun, berkuasalah Singa Pinggalaka yang gagah berani. Suatu ketika ia bertemu Lembu Sanjiwaka yang tertinggal dari rombongan saudagar, lalu keduanya segera menjalin persahabatan yang sangat erat berkat keluhuran budi sang lembu.",
          },
          {
            speaker: "Singa Pinggalaka",
            speakerLabel: "SINGA PINGGALAKA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Suara berat berwibawa, tulus, dan penuh penghormatan.",
            text: "“Sungguh sejuk hatiku mendengar nasihatmu, Sanjiwaka. Mulai hari ini tinggallah di sisiku sebagai sahabat dan penasihat terdekatku di seluruh rimba ini.”",
          },
          {
            speaker: "Serigala Damanaka",
            speakerLabel: "DAMANAKA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Berbisik licik, dingin, penuh iri hati dari balik bayangan.",
            text: "“Lihatlah betapa tersingkirnya kita sejak lembu pemakan rumput itu datang. Jika kubiarkan, tahta pengaruhku akan lenyap. Akan kutanamkan duri curiga di hati keduanya hingga mereka saling menghancurkan.”",
          },
        ],
      },
      {
        caption: "Bisikan Fitnah yang Lebih Tajam dari Keris",
        scenePrompt:
          "Serigala Damanaka membisikkan fitnah di dekat telinga Singa Pinggalaka yang mulai mengerutkan kening penuh curiga di bawah beringin senja",
        turns: [
          {
            speaker: "Serigala Damanaka",
            speakerLabel: "DAMANAKA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Halus, pura-pura setia, namun beracun dan menghasut.",
            text: "“Ampun Baginda Pinggalaka, hamba terpaksa melaporkan kabar pahit. Sanjiwaka diam-diam mengasah tanduknya dan berbisik kepada penghuni hutan bahwa ia hendak merebut takhta Baginda esok pagi.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Menegangkan, jernih, penuh bobot sastra.",
            text: "Tidak berhenti di situ, Damanaka segera berlari menemui Sanjiwaka dan menaburkan racun yang sama. Ia mengaku mendengar sendiri bahwa Singa Pinggalaka telah kehilangan kepercayaan dan berniat menerkam sang lembu.",
          },
          {
            speaker: "Lembu Sanjiwaka",
            speakerLabel: "LEMBU SANJIWAKA",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Sedih, terkejut, berwibawa namun mulai waspada.",
            text: "“Benarkah hati seorang sahabat dapat berubah secepat itu? Bila demikian, aku harus menyiapkan tandukku hanya demi membela diri ketika bahaya datang.”",
          },
        ],
      },
      {
        caption: "Penyesalan Sang Raja di Atas Tanah Senja",
        scenePrompt:
          "Singa Pinggalaka berdiri termenung sendirian di bawah beringin berkabut senja sementara bayangan serigala menjauh di kejauhan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Khidmat, pilu, menuntaskan klimaks dengan sangat jernih.",
            text: "Keesokan paginya, ketika kedua sahabat itu saling berhadapan, setiap gerak waspada justru ditafsirkan sebagai tanda pengkhianatan. Tanpa satu pun kata klarifikasi, pecahlah pertarungan dahsyat yang merenggut nyawa Sanjiwaka yang setia.",
          },
          {
            speaker: "Singa Pinggalaka",
            speakerLabel: "SINGA PINGGALAKA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Suara berat penuh penyesalan dalam dan duka.",
            text: "“Mengapa aku tidak bertanya langsung kepadanya sebelum amarah membutakan mataku? Kini sahabat paling tulus telah pergi, dan aku baru menyadari betapa tajamnya luka akibat bisikan fitnah.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, tenang, menutup kisah dengan intonasi tuntas.",
            text: "Begitulah kisah Bisikan yang Lebih Tajam dari Keris. Pedang hanya melukai raga, tetapi fitnah yang dipercaya tanpa tabayyun sanggup merobohkan persahabatan dan kerajaan dari dalam.",
          },
        ],
      },
    ],
  },
  {
    id: 12,
    theme: "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
    title: "Serigala Biru yang Menyamar Menjadi Raja",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "chronos",
    subtitle: "Bagaimana serigala bertubuh nila menipu seluruh rimba hingga suara aslinya membongkar kepalsuannya.",
    moral: "Kepura-puraan dan gelar palsu dapat bertahan sesaat, tetapi watak asli pasti tersingkap pada waktunya.",
    setting: "RIMBA NILA · PANCHATANTRA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Alunan suling bambu misterius dan gamelan halus malam hari di hutan Nusantara, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Jatuh ke Dalam Tong Pewarna Nila",
        scenePrompt:
          "Seekor serigala berbulu biru nila berdiri megah di atas batu rimba sementara singa, harimau, dan satwa hutan bersujud penuh takjub",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Mengalir menarik, jernih, bergaya fabel klasik.",
            text: "Suatu malam ketika mencari makan di pinggir desa, seekor serigala bernama Chandarawa terpeleset masuk ke dalam tong pewarna kain berwarna biru nila. Saat ia kembali ke hutan, seluruh satwa tercengang melihat warnanya yang asing dan tak pernah ada sebelumnya.",
          },
          {
            speaker: "Serigala Biru",
            speakerLabel: "SERIGALA BIRU",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Dibuat-buat agung, penuh tipu daya dan congkak.",
            text: "“Jangan takut, wahai penghuni rimba! Aku diutus langsung oleh penguasa langit untuk menjadi raja baru kalian. Patuhilah setiap titahku agar hutan ini sentosa!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan bernada satir halus.",
            text: "Terpedaya oleh penampilan yang luar biasa, singa, harimau, hingga gajah tunduk melayani sang raja palsu. Agar rahasianya aman, Serigala Biru mengusir seluruh kaum serigala keluar dari lingkaran kekuasaan.",
          },
        ],
      },
      {
        caption: "Lolongan di Malam Bulan Purnama",
        scenePrompt:
          "Di bawah bulan purnama yang terang, serigala biru menengadah melolong keras di tengah sidang para satwa yang mendadak terdiam curiga",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Membangun ketegangan malam dengan intonasi jernih.",
            text: "Berbulan-bulan ia menikmati kemewahan hasil tipu daya. Hingga pada suatu malam purnama, terdengarlah paduan suara lolongan kawanan serigala dari balik bukit yang menggema menembus keheningan sidang rimba.",
          },
          {
            speaker: "Serigala Biru",
            speakerLabel: "SERIGALA BIRU",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Lupa diri, spontan terpancing naluri lalu panik.",
            text: "“Auuu... Auuu! Sungguh rindu aku pada panggilan kawananku di lembah sana—eh, maksudku, dengarkanlah sabda langit dariku!”",
          },
          {
            speaker: "Singa Tua",
            speakerLabel: "SINGA TUA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Berat, dingin, tersadar dari tipuan dan murka.",
            text: "“Tahan! Suara itu bukan sabda langit, melainkan lolongan serigala biasa! Selama ini kita telah diperdaya oleh cat biru yang menutupi bulunya!”",
          },
        ],
      },
      {
        caption: "Runtuhnya Takhta Kepalsuan",
        scenePrompt:
          "Hujan turun lembut di hutan pagi membilas jejak warna biru di atas batu sementara satwa rimba berkumpul tenang",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas dan jernih, menyelesaikan konflik secara utuh.",
            text: "Seketika topeng kebesaran itu runtuh tanpa sisa. Para penghuni rimba yang sadar telah ditipu segera mengusir raja gadungan tersebut hingga ia melarikan diri jauh meninggalkan hutan dengan rasa malu.",
          },
          {
            speaker: "Singa Tua",
            speakerLabel: "SINGA TUA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Bijaksana, tenang, dan berwibawa.",
            text: "“Jangan pernah menilai keluhuran seseorang hanya dari jubah atau rupa luarnya. Ujilah ucapan, perbuatan, dan asal-usulnya sebelum menyerahkan kepercayaan.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Reflektif, tenang, menutup hikayat dengan sempurna.",
            text: "Demikianlah akhir kisah Serigala Biru: sejauh apa pun seseorang menyembunyikan jati dirinya dengan kepalsuan, watak asli akan selalu menemukan jalan untuk berbicara.",
          },
        ],
      },
    ],
  },
  {
    id: 13,
    theme: "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
    title: "Kucing Pertapa yang Munafik",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "wonderland",
    subtitle: "Tipu daya kucing bertasbih yang berpura-pura suci demi menipu burung puyuh dan kelinci yang bersengketa.",
    moral: "Berhati-hatilah terhadap mereka yang memakai topeng kesalehan untuk mengambil keuntungan dari pertikaian orang lain.",
    setting: "TEPI SUNGAI SUCI · PANCHATANTRA",
    plateImage: fableBangauImg,
    musicPrompt:
      "Alunan suling bambu pelan dan kecapi lirih yang syahdu namun menyimpan ketegangan tersembunyi, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Sengketa Sarang Antara Burung Puyuh dan Kelinci",
        scenePrompt:
          "Burung puyuh dan kelinci berdebat di depan lubang akar pohon tua sementara seekor kucing tua duduk bersila memejamkan mata di tepi sungai",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, jernih, bercerita dengan irama klasik.",
            text: "Seekor burung puyuh yang lama pergi mencari makan di ladang terkejut saat pulang dan mendapati lubang sarangnya kini ditempati oleh seekor kelinci. Keduanya pun berselisih keras tanpa ada yang bersedia mengalah.",
          },
          {
            speaker: "Kelinci",
            speakerLabel: "KELINCI",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Cepat, bersikeras mempertahankan pendapat.",
            text: "“Lubang ini kosong ketika aku datang, maka akulah pemiliknya sekarang! Bila kau tak percaya, mari kita cari hakim yang adil di tepi sungai!”",
          },
          {
            speaker: "Burung Puyuh",
            speakerLabel: "BURUNG PUYUH",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Lantang namun polos dan terlalu mudah percaya.",
            text: "“Lihat di pinggir sungai sana! Ada seekor kucing tua sedang bertapa khusyuk dengan mata terpejam. Tampaknya ia telah meninggalkan segala nafsu duniawi, mari kita minta keputusannya!”",
          },
        ],
      },
      {
        caption: "Bujuk Rayu Hakim Palsu di Tepi Sungai",
        scenePrompt:
          "Kucing tua berpose khusyuk mengangkat kedua cakarnya di tepi sungai sambil membujuk burung puyuh dan kelinci agar melangkah lebih dekat",
        turns: [
          {
            speaker: "Kucing Pertapa",
            speakerLabel: "KUCING PERTAPA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Suara lirih dibuat suci, manis, dan menenangkan secara licik.",
            text: "“Wahai anak-anakku, kebenaran adalah jalan utama menuju kedamaian. Aku sudah tua dan pendengaranku mulai lemah. Mendekatlah sedikit lagi ke sisiku agar kudengar seluruh alasan kalian dengan adil.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Penuh peringatan halus dan ketegangan.",
            text: "Terpesona oleh kata-kata bijak dan sikap tenang sang kucing, kedua satwa yang sedang dikuasai emosi perselisihan itu lupa pada naluri waspada mereka. Mereka melangkah mendekat tepat ke dalam jangkauan cakarnya.",
          },
          {
            speaker: "Kucing Pertapa",
            speakerLabel: "KUCING PERTAPA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tiba-tiba berubah dingin dan menyeringai puas.",
            text: "“Ah, kini sengketa kalian selesai seketika! Tidak ada lagi yang perlu memperebutkan sarang bila keduanya menjadi santapan sang hakim!”",
          },
        ],
      },
      {
        caption: "Peringatan Tentang Pertikaian yang Menguntungkan Pemangsa",
        scenePrompt:
          "Aliran sungai sore yang tenang memantulkan bayangan pepohonan bambu saat matahari mulai turun di ufuk barat",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Khidmat, tenang, menyampaikan hikmah dengan sangat jelas.",
            text: "Dalam sekejap, burung puyuh dan kelinci yang lengah oleh amarah saling menyalahkan itu pun jatuh ke dalam perangkap sang munafik. Kesalehan palsu sang kucing ternyata hanyalah jaring bagi mereka yang gelap mata.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, lembut namun tegas.",
            text: "Dua pelajaran besar tersimpan dalam fabel ini: pertama, selesaikanlah perselisihan kecil secara damai sebelum pihak ketiga yang licik memanfaatkannya.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, berwibawa, tuntas di akhir kalimat.",
            text: "Kedua, jangan pernah terpedaya oleh penampilan alim dan tutur kata manis, karena kejujuran sejati selalu terbukti dari perbuatan, bukan dari topeng.",
          },
        ],
      },
    ],
  },
  {
    id: 14,
    theme: "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
    title: "Keledai Tanpa Hati dan Telinga",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "victorian",
    subtitle: "Bagaimana kelicikan serigala memperdaya keledai yang lengah hingga dua kali masuk ke sarang singa.",
    moral: "Orang yang pernah lolos dari bahaya namun kembali masuk ke perangkap yang sama karena rayuan manis tak akan selamat untuk kedua kalinya.",
    setting: "TEPI HUTAN · PANCHATANTRA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Petikan kecapi dan suling bambu bernuansa satir klasik Nusantara yang mengalir jernih, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Rencana Licik Demi Sang Singa yang Lemah",
        scenePrompt:
          "Seekor serigala kurus berbincang manis dengan seekor keledai di padang rumput kering dekat pinggir desa",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, mengalir, penuh ketajaman kisah klasik.",
            text: "Di sebuah gua rimba, seekor singa tua jatuh sakit sehingga tak sanggup lagi berburu. Ia mengutus serigala pembantunya untuk membujuk seekor keledai dari pinggir desa agar datang sendiri ke mulut gua.",
          },
          {
            speaker: "Serigala",
            speakerLabel: "SERIGALA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Bermanis muka, membujuk penuh rayuan.",
            text: "“Sahabatku Keledai, mengapa kau terus menyiksa dirimu membawa beban berat di desa ini? Di balik bukit sana terdapat padang rumput hijau luas tanpa pemilik, dan kawan-kawanmu sudah menunggumu di sana.”",
          },
          {
            speaker: "Keledai",
            speakerLabel: "KELEDAI",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Polos, mudah terbujuk, dan lelah bekerja.",
            text: "“Benarkah ada padang rumput seluas itu? Baiklah, tunjukkan jalannya! Aku sudah terlalu penat memikul kayu bakar setiap hari.”",
          },
        ],
      },
      {
        caption: "Lolos Sekali Namun Terpedaya Kembali",
        scenePrompt:
          "Keledai berlari menjauh dari gua berbatu lalu berhenti mendengarkan kembali bujukan serigala di padang ilalang",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah dan jernih, membawa ritme cerita yang hidup.",
            text: "Begitu tiba di depan gua, singa yang masih lemah melompat terlalu cepat sehingga cakarnya meleset, dan keledai pun berlari kencang menyelamatkan diri. Namun serigala licik kembali mengejarnya dengan dusta yang baru.",
          },
          {
            speaker: "Serigala",
            speakerLabel: "SERIGALA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tertawa kecil meyakinkan, sangat pandai bersilat lidah.",
            text: "“Hahaha, mengapa kau lari ketakutan, Sahabat? Yang tadi melompat itu bukan pemangsa, melainkan penjaga padang rumput yang terlalu bersemangat menyambut kedatanganmu! Ayo kembali, jangan sia-siakan kesempatan emas ini.”",
          },
          {
            speaker: "Keledai",
            speakerLabel: "KELEDAI",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Bimbang sesaat lalu kembali percaya begitu saja.",
            text: "“Oh, begitu rupanya? Syukurlah kalau ia hanya hendak menyambutku. Mari kita kembali ke sana sekarang.”",
          },
        ],
      },
      {
        caption: "Alasan Cerdik Si Serigala di Hadapan Singa",
        scenePrompt:
          "Singa tua duduk di depan gua berbatu menatap heran serigala yang menjawab dengan tenang dan cerdik",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Jernih, tenang, dan menyimpan ironi halus.",
            text: "Pada kunjungan kedua itu, sang singa sudah bersiap penuh sehingga keledai tak lagi bisa melarikan diri. Ketika singa pergi mandi ke sungai sebelum bersantap, serigala diam-diam memakan bagian hati dan telinga sang keledai terlebih dahulu.",
          },
          {
            speaker: "Singa Tua",
            speakerLabel: "SINGA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Heran dan curiga, suara berat.",
            text: "“Hai Serigala! Ke mana perginya hati dan telinga keledai ini? Bukankah tadi masih utuh sebelum aku ke sungai?”",
          },
          {
            speaker: "Serigala",
            speakerLabel: "SERIGALA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Tenang, jenaka tajam, penuh sindiran bijak.",
            text: "“Baginda, keledai ini memang sejak lahir tak punya hati maupun telinga. Seandainya ia punya akal di hatinya dan mau mendengar tanda bahaya dengan telinganya, tak mungkin ia kembali dua kali ke sarang singa setelah sekali selamat!”",
          },
        ],
      },
    ],
  },
  {
    id: 15,
    theme: "Pengkhianatan, Fitnah, dan Intrik Kekuasaan",
    title: "Menteri Raja dan Burung Bangau Emas",
    status: "pending",
    source: "Hikayat Kalilah dan Dimnah",
    paletteKey: "chronos",
    subtitle: "Bagaimana kelicikan pejabat serakah yang merampas hak rakyat terbongkar di hadapan sang raja.",
    moral: "Kekuasaan yang dipakai untuk menipu dan menindas yang lemah pada akhirnya akan runtuh oleh kebenaran.",
    setting: "PENDAPA KERATON · KALILAH DAN DIMNAH",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Gamelan keraton lembut dengan suling bambu berwibawa dan kecapi jernih, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Hadiah Burung Bangau Emas di Balairung Istana",
        scenePrompt:
          "Seorang menteri keraton berwajah licik menerima burung bangau berbulu keemasan di pendapa istana berlampu minyak",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Agung dan jernih seperti pembaca hikayat keraton.",
            text: "Di sebuah kerajaan makmur, seorang raja yang adil memelihara seekor burung bangau berbulu keemasan yang sangat cerdas dan mampu berbicara jujur. Namun sang menteri utama sangat membenci burung itu karena kejujurannya kerap menghalangi siasat korupsi di istana.",
          },
          {
            speaker: "Menteri Licik",
            speakerLabel: "MENTERI",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Halus, manipulatif, berpura-pura cemas demi raja.",
            text: "“Ampun Paduka Raja, hamba mendengar desas-desus bahwa burung bangau emas itu kerap membocorkan rahasia keraton kepada kerajaan tetangga. Demi keselamatan negeri, izinkan hamba menyingkirkannya.”",
          },
          {
            speaker: "Burung Bangau Emas",
            speakerLabel: "BANGAU EMAS",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Tenang, bening, jujur, dan tak gentar.",
            text: "“Paduka yang mulia, janganlah menghukum sebelum memeriksa bukti. Bila hamba bersalah, tunjukkanlah saksinya; namun bila ada yang takut pada kebenaran, periksalah catatan pajak rakyat di gudang istana.”",
          },
        ],
      },
      {
        caption: "Ujian Kebenaran di Hadapan Sang Raja",
        scenePrompt:
          "Raja duduk berwibawa di pendapa menyaksikan gulungan catatan kerajaan dibuka di hadapan menteri yang mulai pucat",
        turns: [
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Adil, tegas, dan berwibawa.",
            text: "“Perkataan burung ini masuk akal. Seorang raja tidak boleh memutuskan perkara hanya dari satu telinga. Bawa kemari kitab pembukuan lumbung dan panggil para kepala desa sekarang juga!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas dan mengalir dengan kejelasan tinggi.",
            text: "Ketika gulungan catatan pajak diperiksa di hadapan para saksi desa, terbukalah segala kecurangan sang menteri. Selama bertahun-tahun ia menaikkan upeti rakyat kecil lalu menimbun emasnya di kediaman pribadinya.",
          },
          {
            speaker: "Menteri Licik",
            speakerLabel: "MENTERI",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Gugup, terbata, kehilangan ketenangan.",
            text: "“Ampun Paduka... hamba khilaf! Hamba hanya khawatir jabatan hamba tersingkir apabila burung itu terus berbicara blak-blakan di hadapan Paduka.”",
          },
        ],
      },
      {
        caption: "Keadilan yang Memulihkan Negeri",
        scenePrompt:
          "Burung bangau keemasan bertengger tenang di taman keraton pagi yang cerah sementara sang raja melangkah penuh ketenangan",
        turns: [
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tegas, bijak, dan menenteramkan.",
            text: "“Pengkhianatan terbesar di keraton bukanlah kritik yang jujur, melainkan penjilat yang menipu pemimpinnya demi keuntungan pribadi. Kembalikan seluruh harta rakyat, dan lepaskan jabatanmu hari ini juga!”",
          },
          {
            speaker: "Burung Bangau Emas",
            speakerLabel: "BANGAU EMAS",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Lembut, hormat, dan menenangkan.",
            text: "“Selama seorang pemimpin mau membuka mata dan telinga pada kebenaran, tak akan ada fitnah yang sanggup meruntuhkan keadilan di negeri ini.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan tuntas menutup hikayat.",
            text: "Negeri itu pun kembali sejahtera, dan kisah Menteri Raja dan Burung Bangau Emas menjadi cermin bagi setiap pemegang amanah bahwa kejujuran selalu menang atas intrik kekuasaan.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TEMA 4: KEBIJAKSANAAN HIDUP & KEPUTUSAN TERGESA-GESA (16 - 20)
  // =========================================================================
  {
    id: 16,
    theme: "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
    title: "Seorang Ibu dan Cerpelai yang Setia",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "wonderland",
    subtitle: "Kisah mengharukan tentang penyesalan seumur hidup akibat bertindak sebelum memeriksa fakta.",
    moral: "Jangan pernah mengambil keputusan besar dalam keadaan panik atau marah sebelum mengetahui kebenaran yang sesungguhnya.",
    setting: "DESA TEDUH · PANCHATANTRA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Alunan suling bambu menyentuh hati dan petikan kecapi pelan penuh keharuan, instrumental klasik Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Amanah di Sisi Ayunan Bayi",
        scenePrompt:
          "Seorang ibu desa meletakkan bayinya tidur tenang di ayunan kain sementara seekor cerpelai jinak berjaga setia di sampingnya",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lembut, hangat, dan penuh kasih.",
            text: "Di sebuah desa yang tenteram, hiduplah seorang ibu bersama bayinya yang masih kecil dan seekor cerpelai peliharaan yang amat setia. Suatu pagi, sang ibu hendak menimba air ke pancuran dan menitipkan bayinya kepada sang suami yang sedang berada di rumah.",
          },
          {
            speaker: "Sang Ibu",
            speakerLabel: "SANG IBU",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Keibuan, lembut, dan penuh perhatian.",
            text: "“Aku pergi sebentar ke pancuran membawa kendi air. Tolong awasi anak kita, dan biarkan cerpelai kecil ini menemani di dekat ayunannya.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Pelan, mulai membangun rasa cemas yang halus.",
            text: "Tak lama kemudian, sang suami dipanggil mendadak ke balai desa sehingga rumah menjadi sepi. Tepat saat itulah seekor ular berbisa merayap masuk dari celah dinding mendekati ayunan sang bayi. Dengan gagah berani, cerpelai yang setia segera menghadang dan melumpuhkan ular itu demi menyelamatkan sang anak.",
          },
        ],
      },
      {
        caption: "Salah Sangka di Ambang Pintu",
        scenePrompt:
          "Sang ibu berdiri terkejut di ambang pintu rumah memegang kendi air melihat cerpelai menyambutnya dengan moncong bernoda merah",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Dramatis, jernih, penuh ketegangan emosional.",
            text: "Ketika sang ibu pulang sambil memanggul kendi air yang berat, cerpelai berlari menyambutnya di depan pintu dengan gembira. Melihat noda merah bekas perkelahian pada moncong cerpelai, pikiran sang ibu langsung diliputi prasangka yang mengerikan.",
          },
          {
            speaker: "Sang Ibu",
            speakerLabel: "SANG IBU",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Panik, gemetar, berteriak tanpa sempat berpikir jernih.",
            text: "“Ya Tuhan! Darah siapa itu di mulutmu?! Apakah kau telah melukai bayiku di dalam rumah?!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Pilu dan khidmat, melambat di akhir kalimat.",
            text: "Tanpa terlebih dahulu melangkah masuk memeriksa keadaan anaknya, sang ibu menjatuhkan kendi tanah yang berat tepat ke arah cerpelai setia itu hingga sahabat kecilnya tak lagi bernyawa.",
          },
        ],
      },
      {
        caption: "Air Mata Penyesalan di Samping Ayunan",
        scenePrompt:
          "Sang ibu terduduk menangis menyesal di samping ayunan bayinya yang tidur pulas selamat sementara ular berbisa tergeletak jauh di sudut ruangan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Haru, lembut, dan penuh empati mendalam.",
            text: "Saat berlari masuk ke kamar, sang ibu mendapati bayinya tidur pulas tersenyum tanpa goresan sedikit pun. Di samping ayunan tergeletak ular berbisa yang telah dilumpuhkan oleh sang cerpelai.",
          },
          {
            speaker: "Sang Ibu",
            speakerLabel: "SANG IBU",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Tersedu pelan, penuh penyesalan yang mendalam.",
            text: "“Maafkan aku, sahabat kecil yang setia... Kau mempertaruhkan nyawamu demi menyelamatkan anakku, namun aku membalas kesetiaanmu dengan amarah yang tergesa-gesa.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Khidmat, bijaksana, menutup kisah dengan tenang dan tuntas.",
            text: "Itulah sebabnya para pujangga kuno selalu berpesan: periksalah kebenaran dengan kepala dingin sebelum bertindak, karena keputusan yang lahir dari kepanikan sering menyisakan penyesalan yang tak dapat ditebus.",
          },
        ],
      },
    ],
  },
  {
    id: 17,
    theme: "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
    title: "Kera dan Buaya di Tepi Sungai",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "regency",
    subtitle: "Persahabatan di pohon buah tepi sungai yang diuji oleh pengkhianatan dan diselamatkan oleh ketenangan akal.",
    moral: "Tetaplah tenang saat dikhianati di tengah bahaya, karena kecerdasan hanya bekerja ketika akal tidak panik.",
    setting: "TEPI SUNGAI BUAH · PANCHATANTRA",
    plateImage: fableKeraBuayaImg,
    musicPrompt:
      "Alunan suling bambu hangat dan kecapi mengalir seperti arus sungai tropis yang teduh, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Buah Manis Persahabatan di Tepi Sungai",
        scenePrompt:
          "Seekor kera ramah duduk di dahan pohon jambu tepi sungai melemparkan buah matang kepada seekor buaya besar di air tenang",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, ramah, bercerita dengan irama alami.",
            text: "Di tepi sebuah sungai lebar yang jernih, hiduplah seekor kera cerdas di atas pohon buah yang selalu berbuah manis. Setiap sore, ia berbagi buah matang dengan seekor buaya yang datang beristirahat di bawah naungan pohon itu.",
          },
          {
            speaker: "Kera",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Ramah, tulus, dan ceria.",
            text: "“Ini kupilihkan buah yang paling manis untukmu, Sahabat! Bawalah juga sebagian untuk istrimu di seberang sungai agar ia turut merasakan kelezatannya.”",
          },
          {
            speaker: "Buaya",
            speakerLabel: "BUAYA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Berat, awalnya ramah lalu terdengar bimbang menyembunyikan rencana.",
            text: "“Terima kasih banyak, Sahabat. Istriku amat menyukai buahmu dan mengundangmu makan malam di rumah kami di pulau seberang. Naiklah ke punggungku, biar kuseberangkan kau sekarang.”",
          },
        ],
      },
      {
        caption: "Pengakuan di Tengah Arus yang Dalam",
        scenePrompt:
          "Kera duduk di punggung buaya di tengah sungai yang luas dengan ekspresi tenang penuh akal sementara buaya menoleh kepadanya",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Menegangkan namun tetap jernih dan terkendali.",
            text: "Setibanya di bagian sungai yang dalam dan jauh dari tepian, sang buaya mulai menyelam perlahan. Karena merasa sudah memegang kendali penuh, ia pun membocorkan niat sebenarnya bahwa istrinya menginginkan hati si kera yang dianggap semanis buah yang dimakannya.",
          },
          {
            speaker: "Buaya",
            speakerLabel: "BUAYA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Berat, merasa bersalah namun tetap menuruti nafsu istrinya.",
            text: "“Maafkan aku, Sahabat. Istriku bersikeras ingin menyantap hatimu karena katanya pasti terasa jauh lebih manis daripada buah-buah di pohonmu.”",
          },
          {
            speaker: "Kera",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tetap tenang luar biasa, lancar bersiasat tanpa sedikit pun panik.",
            text: "“Aduh, mengapa tidak kaubilang sejak di tepi tadi, Sahabat? Hatiku justru kusimpan baik-baik di dahan tertinggi pohon agar tetap segar. Ayo kita kembali sebentar untuk mengambilnya demi istrimu!”",
          },
        ],
      },
      {
        caption: "Kembali Selamat ke Pucuk Pohon",
        scenePrompt:
          "Kera melompat tangkas kembali ke cabang tinggi pohon buah sambil tersenyum tenang memandang buaya yang menyesal di air sungai",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lega, lincah, dan sangat jelas setiap kalimatnya.",
            text: "Buaya yang kurang cerdas itu percaya begitu saja dan segera berenang pulang ke tepi sungai. Begitu dekat dengan akar pohon, si kera langsung melompat tangkas naik ke dahan tertinggi yang tak mungkin dijangkau buaya.",
          },
          {
            speaker: "Kera",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tegas, bijak, tidak marah berlebihan namun mantap.",
            text: "“Hatiku tentu selalu ada di dalam dadaku, wahai Buaya! Persahabatan kita berakhir hari ini, karena orang yang mengkhianati kepercayaan sahabatnya tak layak dipercaya untuk kedua kalinya.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, tenang, dan tuntas di akhir kalimat.",
            text: "Buaya itu pun berenang menjauh dengan rasa malu dan kehilangan sahabat terbaiknya. Sementara sang kera membuktikan bahwa ketenangan pikiran adalah penyelamat paling ampuh di saat terjepit.",
          },
        ],
      },
    ],
  },
  {
    id: 18,
    theme: "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
    title: "Pedagang Besi dan Tikus Pemakan Timbangan",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "victorian",
    subtitle: "Bagaimana kecurangan seorang sahabat dijawab dengan kecerdikan yang tak terbantahkan di depan hakim.",
    moral: "Kebohongan yang tak masuk akal akan selalu terpatahkan oleh logika yang jernih dan kejujuran.",
    setting: "PASAR KOTA TUA · PANCHATANTRA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Petikan kecapi ceria lembut dan suling bambu khas pasar klasik Nusantara, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Titipan Timbangan Besi Sebelum Merantau",
        scenePrompt:
          "Dua saudagar berbincang di depan kedai kayu pasar klasik dengan sebuah timbangan besi besar di atas meja kayu",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, jernih, bergaya kisah saudagar klasik.",
            text: "Seorang pedagang jujur bernama Naduka hendak merantau jauh demi memperbaiki nasib. Sebelum berangkat, ia menitipkan satu-satunya pusaka berharganya—sebuah timbangan besi berat—kepada rekannya yang kaya bernama Laksmana.",
          },
          {
            speaker: "Pedagang Curang",
            speakerLabel: "LAKSMANA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Pura-pura menyesal, licik, berbohong tanpa rasa malu.",
            text: "“Maaf sekali, Naduka. Selama bertahun-tahun kau pergi, gudangku diserbu kawanan tikus lapar. Timbangan besimu yang berat itu habis dimakan tikus sampai tak bersisa.”",
          },
          {
            speaker: "Pedagang Bijak",
            speakerLabel: "NADUKA",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Tenang luar biasa, sabar, dan menyembunyikan siasat jernih.",
            text: "“Oh, tidak apa-apa, Sahabat, jika memang sudah nasibnya begitu. Kebetulan aku hendak mandi ke sungai, bolehkah putramu menemaniku sebentar untuk membawakan handukku?”",
          },
        ],
      },
      {
        caption: "Pengaduan yang Menggemparkan Sidang Hakim",
        scenePrompt:
          "Di balai pengadilan kayu tradisional, dua saudagar berdiri di hadapan hakim tua yang bijaksana sementara warga menyimak",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah dan terjaga ritmenya.",
            text: "Naduka mengajak anak itu singgah dengan aman dan nyaman di rumah sahabatnya yang tepercaya, lalu kembali seorang diri. Begitu Laksmana menanyakan anaknya, Naduka memasang wajah sedih dan mengabarkan bahwa seekor burung elang menyambar anak itu di tepi sungai.",
          },
          {
            speaker: "Pedagang Curang",
            speakerLabel: "LAKSMANA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Marah besar dan panik mengadu kepada hakim.",
            text: "“Yang Mulia Hakim! Tangkap orang ini! Mana mungkin di dunia ini seekor burung elang sanggup mengangkat dan menerbangkan seorang anak laki-laki yang besar?!”",
          },
          {
            speaker: "Pedagang Bijak",
            speakerLabel: "NADUKA",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Tenang, tajam, sopan namun tak terbantahkan.",
            text: "“Yang Mulia, di negeri tempat tikus sanggup memakan habis sebatang timbangan besi seberat seratus kati, tidaklah aneh apabila seekor burung elang sanggup mengangkat seorang anak manusia.”",
          },
        ],
      },
      {
        caption: "Kebenaran yang Mengembalikan Amanah",
        scenePrompt:
          "Hakim tua tersenyum bijak sementara saudagar curang menunduk malu menyerahkan kembali timbangan besi besar kepada pemiliknya",
        turns: [
          {
            speaker: "Hakim Bijaksana",
            speakerLabel: "HAKIM",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tegas, jenaka berwibawa, adil.",
            text: "“Hahaha! Sungguh cemerlang caramu membuka kebenaran! Hai Laksmana, kembalikan timbangan besi milik Naduka hari ini juga, maka ia pun akan mengantar pulang putramu dalam keadaan sehat dan selamat!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang, puas, dan mengalir jernih.",
            text: "Dengan wajah merah padam menahan malu di hadapan seluruh warga, Laksmana terpaksa mengembalikan timbangan besi tersebut, dan Naduka segera mempertemukannya kembali dengan putranya yang sejak awal dirawat baik-baik.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, lembut, tuntas di akhir kalimat.",
            text: "Kisah ini mengajarkan bahwa menghadapi kecurangan tidak selalu membutuhkan amarah; cukup dengan akal jernih yang memantulkan kembali kebohongan itu kepada pembuatnya.",
          },
        ],
      },
    ],
  },
  {
    id: 19,
    theme: "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
    title: "Pendeta yang Bermimpi tentang Kendi Tepung",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "regency",
    subtitle: "Ketika angan-angan melambung terlalu tinggi hingga memecahkan kenyataan yang ada di depan mata.",
    moral: "Bermimpilah dengan bijak, namun jangan pernah mengabaikan langkah nyata di hadapan kita karena larut dalam khayalan.",
    setting: "PONDOK BAMBU · PANCHATANTRA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Alunan kecapi ringan dan suling bambu melamun yang hangat serta jenaka halus, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Kendi Tepung yang Tergantung di Atas Balai-Balai",
        scenePrompt:
          "Seorang pertapa sederhana berbaring di balai-balai bambu memandang sebuah kendi tanah liat penuh tepung yang tergantung di langit-langit pondok",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, ringan, dengan sentuhan humor sastra klasik.",
            text: "Di sebuah pondok bambu yang sederhana, tinggallah seorang pertapa miskin yang mengumpulkan sisa tepung pemberian warga di dalam sebuah kendi tanah liat. Kendi itu ia gantung tepat di atas balai-balai tempatnya beristirahat sambil memegang tongkat kayunya.",
          },
          {
            speaker: "Sang Pertapa",
            speakerLabel: "PERTAPA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Melamun gembira, semakin lama semakin bersemangat.",
            text: "“Kendi ini sudah hampir penuh! Kelak saat musim paceklik tiba, akan kujual tepung ini dengan harga tinggi. Dari uangnya kubeli sepasang kambing, lalu berkembang menjadi kawanan sapi dan kuda!”",
          },
          {
            speaker: "Sang Pertapa",
            speakerLabel: "PERTAPA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Tersenyum bangga membayangkan kekayaan besar.",
            text: "“Setelah menjadi orang kaya raya, aku akan membangun rumah besar berhalaman luas, menikah dengan putri saudagar, dan memiliki seorang anak yang pintar.”",
          },
        ],
      },
      {
        caption: "Ayunan Tongkat yang Memecahkan Khayalan",
        scenePrompt:
          "Sang pertapa mengayunkan tongkat kayunya ke atas hingga kendi tanah liat pecah dan tepung putih menghujani seluruh balai-balai pondok",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah, jernih, menuntun ke puncak kelucuan yang menyentil.",
            text: "Semakin larut malam, semakin nyata pula lamunannya. Ia membayangkan anaknya kelak berlari terlalu dekat dengan kandang kuda sehingga ia menegur istrinya dalam angan-angan, namun sang istri khayalan tak juga mendengarnya.",
          },
          {
            speaker: "Sang Pertapa",
            speakerLabel: "PERTAPA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Berteriak spontan penuh emosi dalam lamunan lalu kaget seketika.",
            text: "“Mengapa kau tidak segera menjaga anak kita?! Begini caraku memberimu peringatan!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas namun jenaka lembut.",
            text: "Tanpa sadar ia mengayunkan tongkat kayunya tinggi ke udara. Prak! Tongkat itu menghantam kendi tanah liat di atas kepalanya hingga pecah berkeping-keping, menumpahkan seluruh tepung putih menutupi wajah dan tubuhnya.",
          },
        ],
      },
      {
        caption: "Bangun dari Angan-Angan Kosong",
        scenePrompt:
          "Sang pertapa duduk tertegun berlumur tepung putih di pondok bambu diterangi cahaya pagi yang tenang",
        turns: [
          {
            speaker: "Sang Pertapa",
            speakerLabel: "PERTAPA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Pelan, malu pada diri sendiri, lalu tertawa pasrah penuh kesadaran.",
            text: "“Astaga... lenyap sudah kambing, sapi, rumah megah, dan bahkan tepung makan malamku sendiri! Semuanya hancur sebelum satu langkah kerja nyata pun kumulai.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Bijaksana, hangat, jernih.",
            text: "Sejak malam itu, sang pertapa meninggalkan kebiasaan melamun berlebihan dan memilih bekerja dengan tekun sedikit demi sedikit.",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan tuntas di akhir kalimat.",
            text: "Sebab cita-cita setinggi langit hanya akan menjadi nyata melalui usaha yang sabar, bukan dengan menghitung hasil dari sesuatu yang belum digenggam di tangan.",
          },
        ],
      },
    ],
  },
  {
    id: 20,
    theme: "Kebijaksanaan Hidup & Keputusan Tergesa-gesa",
    title: "Gajah dan Kawanan Tikus",
    status: "pending",
    source: "Panchatantra",
    paletteKey: "regency",
    subtitle: "Bagaimana kebaikan hati raja gajah kepada makhluk terkecil menyelamatkan seluruh kawanannya dari jerat.",
    moral: "Jangan pernah meremehkan kebaikan kepada yang kecil dan lemah, karena suatu hari mereka bisa menjadi penyelamat terbesar kita.",
    setting: "DANAU BULAN · PANCHATANTRA",
    plateImage: fableKuraAngsaImg,
    musicPrompt:
      "Alunan gamelan halus, suling bambu megah namun hangat di tepi danau hutan Nusantara, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Permohonan Kawanan Tikus kepada Raja Gajah",
        scenePrompt:
          "Kawanan gajah besar berhenti melangkah di jalur menuju danau hutan saat seekor tikus pemimpin berdiri berani menyampaikan permohonan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Agung, hangat, bergaya fabel klasik yang jernih.",
            text: "Pada musim kemarau panjang, serombongan gajah besar berjalan menuju sebuah danau jernih di pinggir reruntuhan kota tua. Tanpa disengaja, langkah kaki mereka yang berat menginjak banyak liang tempat tinggal kawanan tikus kecil.",
          },
          {
            speaker: "Pemimpin Tikus",
            speakerLabel: "PEMIMPIN TIKUS",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Sopan, berani, dan memohon dengan tulus.",
            text: "“Wahai Raja Gajah yang mulia, rumah kami berada tepat di jalur yang kaulewati. Jika berkenan mengambil jalan memutar menuju danau, kami bersumpah akan membalas kebaikanmu kapan pun kau membutuhkan pertolongan.”",
          },
          {
            speaker: "Raja Gajah",
            speakerLabel: "RAJA GAJAH",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Suara berat penuh belas kasih, tenang, dan berjiwa besar.",
            text: "“Meski tubuh kalian kecil, nyawa setiap makhluk sama berharganya. Baiklah, mulai hari ini seluruh kawananku akan menempuh jalan lain agar rumah kalian tetap selamat.”",
          },
        ],
      },
      {
        caption: "Kawanan Gajah Terperangkap Jaring Pemburu",
        scenePrompt:
          "Beberapa gajah besar terjerat tali tambang kuat di tengah hutan senja sementara puluhan tikus kecil berlari cepat datang menolong",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Dramatis dan jernih, membangun rasa haru dan semangat.",
            text: "Beberapa purnama berlalu. Suatu hari, para pemburu memasang jaring tambang besar di hutan hingga Raja Gajah dan kawanannya terperangkap tak berdaya. Seekor gajah muda yang lolos segera berlari memanggil kawanan tikus di kota tua.",
          },
          {
            speaker: "Pemimpin Tikus",
            speakerLabel: "PEMIMPIN TIKUS",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Bersemangat, setia budi, memberi komando cepat.",
            text: "“Inilah saatnya kita menepati janji! Ayo seluruh saudara-saudaraku, gigit setiap simpul tambang tebal ini bersama-sama sebelum para pemburu datang!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Penuh energi hangat dan kebahagiaan.",
            text: "Ratusan tikus bekerja serentak tanpa lelah menggerogoti tali tambang dengan gigi-gigi tajam mereka. Tak lama kemudian, seluruh simpul kuat itu pun putus satu per satu hingga kawanan gajah kembali bebas.",
          },
        ],
      },
      {
        caption: "Persahabatan Tanpa Memandang Besar atau Kecil",
        scenePrompt:
          "Raja gajah menundukkan belalainya dengan hormat kepada pemimpin tikus di padang rumput pagi yang bermandikan cahaya keemasan",
        turns: [
          {
            speaker: "Raja Gajah",
            speakerLabel: "RAJA GAJAH",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Haru, rendah hati, dan penuh terima kasih.",
            text: "“Hari ini aku belajar pelajaran termulia sepanjang hidupku: kekuatan sebesar apa pun suatu saat memerlukan pertolongan dari sahabat yang tulus, sekecil apa pun tubuhnya.”",
          },
          {
            speaker: "Pemimpin Tikus",
            speakerLabel: "PEMIMPIN TIKUS",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Hangat, tulus, dan bersahaja.",
            text: "“Kebaikan hatimu yang lebih dulu menyelamatkan kami, Raja Gajah. Persahabatan sejati tidak pernah diukur dari ukuran raga, melainkan dari kesetiaan budi.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Teduh, mulia, menutup kisah dengan utuh.",
            text: "Sejak hari itu, kawanan gajah dan kawanan tikus hidup berdampingan saling menjaga di sekitar danau, menjadi bukti bahwa setiap kebaikan sekecil apa pun tak pernah sia-sia.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TEMA 5: KISAH KHAS NUSANTARA (TANTRI KAMANDAKA) (21 - 25)
  // =========================================================================
  {
    id: 21,
    theme: "Kisah Khas Nusantara (Tantri Kamandaka)",
    title: "Dyah Tantri dan Raja Eswaryadala",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "chronos",
    subtitle: "Bagaimana kecerdasan dan dongeng bersambung Dyah Tantri meluluhkan hati sang raja dan menyelamatkan negeri.",
    moral: "Kebijaksanaan yang disampaikan dengan kelembutan kisah mampu melunakkan hati paling keras sekalipun.",
    setting: "KERATON PATALIPUTRA NUSANTARA · TANTRI KAMANDAKA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Alunan gamelan Jawa lembut, suling bambu malam keraton, dan kecapi klasik bernuansa agung dan tenang, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Kegelisahan Negeri di Bawah Titah Raja",
        scenePrompt:
          "Dyah Tantri yang anggun dan cerdas berdiri tenang di pendapa keraton kayu berukir di hadapan ayahnya sang patih yang sedang gelisah",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Agung, anggun, bercerita dengan irama sastra Jawa-Nusantara klasik.",
            text: "Di sebuah kerajaan makmur pada masa silam, berkuasalah Raja Eswaryadala yang sebenarnya gagah dan cerdas, namun terjerumus pada kebiasaan egois mengganti permaisuri setiap malam. Seluruh negeri diliputi kegelisahan, termasuk Patih Bandeswarya yang hatinya amat berat.",
          },
          {
            speaker: "Dyah Tantri",
            speakerLabel: "DYAH TANTRI",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Anggun, tenang, cerdas, penuh keberanian lembut.",
            text: "“Janganlah Ayahanda terus bersedih. Biarlah ananda sendiri yang menghadap ke keraton malam ini. Dengan izin Yang Maha Kuasa, ananda akan menyadarkan hati Baginda tanpa setetes pun kekerasan.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan khidmat.",
            text: "Dyah Tantri terkenal bukan hanya karena keanggunannya, melainkan karena luasnya pengetahuan dan kepiawaiannya merangkai hikayat penuh kebijaksanaan. Malam itu ia melangkah tenang memasuki pendapa istana.",
          },
        ],
      },
      {
        caption: "Untaian Dongeng di Bawah Pelita Malam",
        scenePrompt:
          "Dyah Tantri duduk anggun bertutur kisah di pendapa keraton berpelita hangat sementara Raja Eswaryadala menyimak dengan penuh perhatian di bawah sinar bulan",
        turns: [
          {
            speaker: "Dyah Tantri",
            speakerLabel: "DYAH TANTRI",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Merdu, mengalir memikat, penuh ketenangan batin.",
            text: "“Ampun Paduka Raja, sebelum malam larut, izinkan hamba menuturkan sebuah kisah tentang persahabatan, kesetiaan, dan kebijaksanaan para pemimpin di rimba. Sebab setiap kisah menyimpan cermin bagi jiwa kita.”",
          },
          {
            speaker: "Raja Eswaryadala",
            speakerLabel: "RAJA ESWARYADALA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Berwibawa, terpikat, dan ingin tahu kelanjutannya.",
            text: "“Sungguh memikat cara bicaramu, Dyah Tantri. Namun fajar sudah menyingsing padahal kisahmu baru sampai pada puncak yang paling menegangkan. Lanjutkanlah ceritamu malam esok!”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat dan jernih, penuh keanggunan.",
            text: "Malam demi malam berlalu, dan setiap kisah yang dituturkan Dyah Tantri perlahan menanamkan benih empati, keadilan, dan rasa tanggung jawab ke dalam lubuk hati sang raja.",
          },
        ],
      },
      {
        caption: "Terbitnya Kebijaksanaan di Takhta Keraton",
        scenePrompt:
          "Mentari pagi menyinari pendapa keraton Nusantara yang damai sementara Raja Eswaryadala dan Dyah Tantri menatap negeri yang kembali tenteram",
        turns: [
          {
            speaker: "Raja Eswaryadala",
            speakerLabel: "RAJA ESWARYADALA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tulus, lembut berwibawa, penuh kesadaran baru.",
            text: "“Melalui kisah-kisahmu, Dyah Tantri, mataku kini terbuka lebar. Seorang raja sejati bukanlah penguasa yang menuruti hawa nafsunya, melainkan pelindung yang menjaga ketenteraman rakyatnya.”",
          },
          {
            speaker: "Dyah Tantri",
            speakerLabel: "DYAH TANTRI",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Teduh, bersyukur, dan rendah hati.",
            text: "“Kebahagiaan terbesar hamba adalah melihat negeri kembali damai dan Baginda memimpin dengan hati yang jernih serta bijaksana.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Mulia, tenang, dan tuntas di akhir kalimat.",
            text: "Raja Eswaryadala pun menghentikan kebiasaan buruknya dan menjadikan Dyah Tantri permaisuri sekaligus pendamping bijak. Dari mulutnya lahirlah untaian kisah Tantri Kamandaka yang abadi sepanjang zaman.",
          },
        ],
      },
    ],
  },
  {
    id: 22,
    theme: "Kisah Khas Nusantara (Tantri Kamandaka)",
    title: "Harimau yang Terjebak di Dalam Sangkar",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "wonderland",
    subtitle: "Ketika kebaikan seorang pengembara dibalas pengkhianatan harimau, hingga seekor kancil bijak memulihkan keadilan.",
    moral: "Berbuat baik harus disertai kewaspadaan, dan kebenaran selalu menemukan pembela yang cerdik.",
    setting: "PINGGIR RIMBA · TANTRI KAMANDAKA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Alunan suling bambu dan gamelan lirih penuh ketegangan halus di hutan Nusantara, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Janji Manis dari Balik Jeruji Kayu",
        scenePrompt:
          "Seekor harimau loreng terkurung di dalam sangkar kayu besar di pinggir hutan memohon belas kasihan kepada seorang pengembara yang melintas",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Jernih, hangat, mengalir seperti hikayat Nusantara.",
            text: "Di sebuah jalan setapak pinggir rimba, seorang pengembara berhati lembut melihat seekor harimau besar terkurung di dalam sangkar kayu perangkap. Dengan suara memelas, harimau itu memohon dibebaskan dan bersumpah tidak akan menyakitinya.",
          },
          {
            speaker: "Harimau",
            speakerLabel: "HARIMAU",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Awalnya memelas lalu seketika berubah buas dan licik.",
            text: "“Terima kasih telah membuka pintu sangkar ini, manusia! Namun sudah tiga hari aku kelaparan. Mana mungkin aku melepaskan santapan yang berdiri tepat di hadapanku?”",
          },
          {
            speaker: "Pengembara",
            speakerLabel: "PENGEMBARA",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Terkejut, kecewa, memohon keadilan.",
            text: "“Bukankah kau baru saja bersumpah takkan melukaiku? Ini sungguh tidak adil! Sebelum kau bertindak, mari kita tanyakan dahulu pendapat makhluk bijak yang melintas di jalan ini.”",
          },
        ],
      },
      {
        caption: "Kancil yang Pura-Pura Tidak Mengerti",
        scenePrompt:
          "Seekor kancil kecil berdiri tenang di depan sangkar kayu terbuka, mendengarkan harimau dan pengembara dengan raut penuh akal",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Cerdas, ringan, dan jernih.",
            text: "Tak lama kemudian melintaslah seekor kancil yang terkenal bijaksana. Setelah mendengar pengaduan sang pengembara, kancil menggelengkan kepala seolah kebingungan memahami bagaimana kejadian itu bermula.",
          },
          {
            speaker: "Kancil Bijak",
            speakerLabel: "KANCIL",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Polos dibuat-buat, cerdik, dan meyakinkan.",
            text: "“Maaf, aku masih bingung! Bagaimana mungkin harimau sebesar dan segagah dirimu bisa muat berada di dalam sangkar sekecil itu? Tunjukkan dulu posisi aslimu tadi agar aku bisa memberi keputusan yang adil.”",
          },
          {
            speaker: "Harimau",
            speakerLabel: "HARIMAU",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Kesal namun terpancing ego, melangkah masuk kembali.",
            text: "“Dasar kancil bodoh! Lihat sendiri, begini caraku tadi terkurung di dalam sini sebelum manusia ini membuka palang kayunya!”",
          },
        ],
      },
      {
        caption: "Palang Kayu yang Kembali Terkunci",
        scenePrompt:
          "Pengembara menutup kembali palang sangkar kayu dengan sigap sementara kancil mengangguk tenang di sisi jalan hutan",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas, lega, dan penuh ketepatan irama.",
            text: "Begitu harimau masuk sepenuhnya ke dalam sangkar, Kancil segera memberi isyarat kepada sang pengembara untuk menutup dan mengunci kembali palang kayu itu rapat-rapat.",
          },
          {
            speaker: "Kancil Bijak",
            speakerLabel: "KANCIL",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tegas, bijak, dan berwibawa meski bertubuh kecil.",
            text: "“Sekarang semuanya sudah kembali ke tempatnya semula! Wahai pengembara, berbuat baik itu mulia, tetapi jangan lupa menilai kepada siapa kau membuka pintu bahaya.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tenang dan tuntas menutup hikayat.",
            text: "Sang pengembara mengucapkan terima kasih tulus lalu melanjutkan perjalanannya dengan hati yang jauh lebih bijak, meninggalkan harimau yang tak tahu balas budi itu merenungi perbuatannya.",
          },
        ],
      },
    ],
  },
  {
    id: 23,
    theme: "Kisah Khas Nusantara (Tantri Kamandaka)",
    title: "Kambing Hutan yang Mengakali Harimau",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "regency",
    subtitle: "Keberanian dan akal jernih seekor kambing hutan yang membuat harimau perkasa lari ketakutan.",
    moral: "Rasa takut membuat lawan tampak raksasa, sedangkan keberanian yang cerdas mampu menggetarkan pemangsa terbesar.",
    setting: "PERBUKITAN RIMBA · TANTRI KAMANDAKA",
    plateImage: fableSingaLembuImg,
    musicPrompt:
      "Petikan kecapi lincah dan suling bambu pegunungan Nusantara yang penuh semangat cerdik, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Pertemuan Tak Terduga di Mulut Gua Bukit",
        scenePrompt:
          "Seekor kambing hutan berjenggot panjang berdiri tegak penuh percaya diri di depan gua berbatu menghadapi harimau besar yang terkejut",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hidup, jernih, penuh ritme dongeng rakyat.",
            text: "Suatu sore di lereng bukit berbatu, seekor kambing hutan tua terjebak berhadapan langsung dengan seekor harimau besar di depan mulut gua. Sadar bahwa melarikan diri justru akan membuatnya cepat diterkam, sang kambing memilih bersikap sangat tenang.",
          },
          {
            speaker: "Harimau",
            speakerLabel: "HARIMAU",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Terkejut dan ragu melihat sikap berani sang kambing.",
            text: "“Siapakah engkau, makhluk berjenggot panjang dan bertanduk lengkung? Mengapa kau tidak lari ketakutan melihat raja hutan berdiri di hadapanmu?”",
          },
          {
            speaker: "Kambing Hutan",
            speakerLabel: "KAMBING HUTAN",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Dalam, berwibawa dibuat-buat sangat tenang, penuh gertakan cerdas.",
            text: "“Haha! Kebetulan sekali engkau datang sendiri kemari! Aku sudah bersumpah memakan sepuluh ekor harimau hari ini; sembilan sudah kusantap, dan kini tinggal satu lagi untuk menggenapi janjiku!”",
          },
        ],
      },
      {
        caption: "Harimau Terbirit-birit dan Keraguan Si Kera",
        scenePrompt:
          "Harimau berlari kencang menuruni lereng bukit melewati seekor kera yang tertawa heran di atas dahan pohon",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Jenaka halus, cepat namun sangat jelas.",
            text: "Mendengar ucapan yang begitu meyakinkan tanpa sedikit pun rasa gentar, nyali sang harimau seketika ciut. Ia berbalik dan berlari tunggang langgang menuruni bukit hingga bertemu seekor kera yang menertawakannya.",
          },
          {
            speaker: "Kera",
            speakerLabel: "KERA",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Tertawa geli dan membujuk harimau kembali.",
            text: "“Hahaha, itu cuma seekor kambing pemakan daun! Mari kita kembali ke atas bukit bersama. Jika kau masih ragu, ikat saja ekorku dengan ekormu agar aku tak bisa lari meninggalkanmu!”",
          },
          {
            speaker: "Kambing Hutan",
            speakerLabel: "KAMBING HUTAN",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Cepat tanggap, berseru lantang penuh sandiwara cerdas.",
            text: "“Wah, akhirnya kau datang juga, Kera! Bukankah kau berjanji membawakanku tiga ekor harimau gemuk? Mengapa hari ini kau cuma membawa satu ekor yang kurus ini?”",
          },
        ],
      },
      {
        caption: "Kemenangan Ketenangan Atas Ketakutan",
        scenePrompt:
          "Kambing hutan berdiri tenang di puncak bukit hijau diterangi cahaya senja keemasan memandang lembah yang damai",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah, lega, dan sangat jernih sampai akhir.",
            text: "Mendengar seruan itu, harimau langsung yakin bahwa si kera memang berniat menjebaknya. Tanpa menoleh lagi, ia melompat kabur secepat kilat menembus semak belukar sambil menyeret kera yang berteriak kebingungan di belakangnya.",
          },
          {
            speaker: "Kambing Hutan",
            speakerLabel: "KAMBING HUTAN",
            isDialogue: true,
            voiceName: "Iapetus",
            stylePrompt: "Tenang, bijak, sedikit tersenyum lega.",
            text: "“Ketika bahaya menghadang tanpa jalan lari, kepanikan hanyalah kekalahan pertama. Namun akal yang tenang mampu mengubah ketakutan lawan menjadi senjata kita sendiri.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, damai, menutup hikayat dengan sempurna.",
            text: "Sang kambing hutan pun melanjutkan perjalanan pulangnya dengan selamat, mewariskan teladan kecerdasan khas Nusantara bahwa keberanian dan kejernihan pikir lebih ampuh daripada taring yang tajam.",
          },
        ],
      },
    ],
  },
  {
    id: 24,
    theme: "Kisah Khas Nusantara (Tantri Kamandaka)",
    title: "Burung Puyuh dan Gajah Pemarah",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "chronos",
    subtitle: "Bagaimana makhluk-makhluk mungil bersatu menundukkan gajah sombong yang menghancurkan sarang mereka.",
    moral: "Jangan sekali-kali menindas makhluk kecil dengan kesombongan, karena persatuan yang lemah sanggup meruntuhkan yang congkak.",
    setting: "PADANG ALANG-ALANG · TANTRI KAMANDAKA",
    plateImage: fableKuraAngsaImg,
    musicPrompt:
      "Alunan suling bambu jernih dan gamelan ritmis lembut khas Nusantara yang bersemangat, instrumental tanpa vokal.",
    folios: [
      {
        caption: "Sarang Mungil yang Terinjak Kesombongan",
        scenePrompt:
          "Sepasang burung puyuh kecil bersedih di dekat ranting patah di padang rumput sementara gajah besar berjalan angkuh menjauh",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Empatik, tenang, mengalir jernih.",
            text: "Di sebuah dahan rendah tepi padang rumput, sepasang burung puyuh menjaga telur-telur mereka dengan penuh kasih. Suatu siang, seekor gajah pemarah yang sedang mengamuk menabrak pohon itu hingga sarang mungil mereka jatuh berantakan.",
          },
          {
            speaker: "Burung Puyuh",
            speakerLabel: "BURUNG PUYUH",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Sedih namun bertekad kuat mencari keadilan.",
            text: "“Ia menghancurkan rumah kami tanpa sedikit pun rasa iba hanya karena merasa tubuhnya paling besar! Aku tidak akan membiarkan kesewenang-wenangan ini terus menindas makhluk kecil.”",
          },
          {
            speaker: "Burung Pelatuk",
            speakerLabel: "PELATUK",
            isDialogue: true,
            voiceName: "Puck",
            stylePrompt: "Setia kawan, cerdas, dan mantap.",
            text: "“Tenanglah, Sahabat. Kita memang kecil jika sendirian, tetapi bila kau, aku, Lalat Hutan, dan Katak Rawa bersatu dalam satu siasat, gajah sombong itu pasti menerima pelajarannya.”",
          },
        ],
      },
      {
        caption: "Siasat Serentak Empat Makhluk Kecil",
        scenePrompt:
          "Lalat hutan berdengung di telinga gajah, burung pelatuk terbang lincah di depan matanya, dan katak bersuara dari tepi rawa berlumpur",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Lincah, teratur, dan penuh ketegangan bersih.",
            text: "Siasat pun dijalankan dengan rapi. Lalat Hutan berdengung merdu di telinga sang gajah hingga ia terbuai memejamkan mata, lalu Burung Pelatuk mematuk kelopak matanya agar ia tak sanggup melihat jelas di terik matahari.",
          },
          {
            speaker: "Katak Rawa",
            speakerLabel: "KATAK RAWA",
            isDialogue: true,
            voiceName: "Orus",
            stylePrompt: "Nyaring dan memancing dari kejauhan di tepi rawa.",
            text: "“Krook... krook! Di sini air sejuk dan dalam! Ayo melangkah kemari bila kau kehausan, hai raksasa rimba!”",
          },
          {
            speaker: "Gajah Pemarah",
            speakerLabel: "GAJAH",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Kepanasan, haus, lalu terperosok terkejut ke lumpur.",
            text: "“Suara katak itu pasti tanda kolam air! Ah—celaka! Mengapa kakiku malah terperosok ke dalam lumpur rawa yang sangat dalam ini?!”",
          },
        ],
      },
      {
        caption: "Kekuatan Persatuan yang Kecil",
        scenePrompt:
          "Burung puyuh, pelatuk, dan katak berkumpul tenang di atas ranting tepi padang rumput bermandikan cahaya senja yang adil",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Tegas, jernih, penuh kewibawaan moral.",
            text: "Gajah pemarah yang sebelumnya begitu congkak itu kini tak berdaya terbenam di lumpur rawa. Ia baru menyadari bahwa tubuh raksasa dan amarah tak ada artinya di hadapan persatuan yang teratur.",
          },
          {
            speaker: "Burung Puyuh",
            speakerLabel: "BURUNG PUYUH",
            isDialogue: true,
            voiceName: "Leda",
            stylePrompt: "Tenang, tegas, dan penuh harga diri.",
            text: "“Ingatlah baik-baik, wahai penguasa bertubuh besar: jangan pernah menghina makhluk kecil. Kekuatan sejati bukan terletak pada amarah yang merusak, melainkan pada kerukunan dan akal budi.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Teduh, bijak, menutup kisah dengan utuh.",
            text: "Begitulah hikmah abadi dari Tantri Kamandaka: persatuan hati yang tulus dari mereka yang lemah sanggup menegakkan keadilan di hadapan kesombongan sebesar apa pun.",
          },
        ],
      },
    ],
  },
  {
    id: 25,
    theme: "Kisah Khas Nusantara (Tantri Kamandaka)",
    title: "Raja, Pemburu, dan Burung Nuri Bijaksana",
    status: "pending",
    source: "Tantri Kamandaka",
    paletteKey: "victorian",
    subtitle: "Pengaruh lingkungan pergaulan yang membentuk bahasa dan budi pekerti dua ekor burung nuri bersaudara.",
    moral: "Pergaulan dan lingkungan tempat kita tumbuh sangat menentukan kehalusan budi serta tutur kata kita.",
    setting: "PERTAPAAN GUNUNG · TANTRI KAMANDAKA",
    plateImage: fableDyahTantriImg,
    musicPrompt:
      "Alunan suling bambu pegunungan yang jernih dan petikan kecapi lembut penuh ketenteraman, instrumental Nusantara tanpa vokal.",
    folios: [
      {
        caption: "Burung Nuri Pertama di Pondok Pemburu",
        scenePrompt:
          "Seorang raja berkuda berhenti terkejut di depan gubuk pemburu di pinggir hutan saat seekor burung nuri berseru kasar dari atas ranting",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Hangat, jernih, mengawali kisah dengan tenang.",
            text: "Suatu siang, seorang raja yang terpisah dari rombongannya saat berkeliling hutan beristirahat di dekat sebuah gubuk pemburu. Tiba-tiba seekor burung nuri yang hinggap di atap gubuk berteriak keras dengan kata-kata kasar.",
          },
          {
            speaker: "Nuri Pemburu",
            speakerLabel: "NURI PERTAMA",
            isDialogue: true,
            voiceName: "Charon",
            stylePrompt: "Kasar, tergesa-gesa, keras dan curiga.",
            text: "“Hei Tuan! Ada orang asing datang! Cepat ikat kudanya, ambil perbekalannya, dan jangan biarkan ia pergi begitu saja!”",
          },
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Terkejut namun tetap tenang dan berhati-hati.",
            text: "“Aneh sekali burung ini, bahasanya begitu garang. Lebih baik aku segera melanjutkan perjalanan mencari tempat berteduh yang lebih tenang.”",
          },
        ],
      },
      {
        caption: "Sambutan Hangat di Pertapaan Gunung",
        scenePrompt:
          "Raja tiba di halaman pertapaan kayu yang asri disambut seekor burung nuri berbulu cerah yang bertutur lembut dari dahan pohon kemuning",
        turns: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Teduh, merdu, membawa suasana damai pegunungan.",
            text: "Tak jauh dari sana, sang raja tiba di sebuah pertapaan yang teduh dan wangi bunga kemuning. Di dahan depan gerbang, hinggap seekor burung nuri yang rupanya persis sama, namun tutur katanya sungguh berbeda.",
          },
          {
            speaker: "Nuri Bijaksana",
            speakerLabel: "NURI KEDUA",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Sangat santun, hangat, lembut, dan menyejukkan.",
            text: "“Selamat datang, Paduka yang mulia. Silakan duduk beristirahat di serambi ini, teguklah air sejuk di kendi tanah liat, sambil menanti Sang Resi pulang dari mata air.”",
          },
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Takjub, lembut, penuh rasa ingin tahu.",
            text: "“Sungguh mengherankan! Baru saja aku bertemu burung yang rupanya serupa denganmu, tetapi ucapannya kasar. Mengapa tutur katamu begitu halus dan penuh budi?”",
          },
        ],
      },
      {
        caption: "Cermin Pergaulan dan Budi Pekerti",
        scenePrompt:
          "Raja berbincang khidmat dengan Resi tua dan burung nuri bijaksana di serambi pertapaan menghadap lembah berkabut sore",
        turns: [
          {
            speaker: "Nuri Bijaksana",
            speakerLabel: "NURI KEDUA",
            isDialogue: true,
            voiceName: "Aoede",
            stylePrompt: "Lembut, jernih, penuh kearifan.",
            text: "“Ia sebenarnya adalah saudara kandungku sendiri, Paduka. Dahulu badai memisahkan sarang kami; ia jatuh di halaman pemburu yang keras, sedangkan aku dibesarkan di pertapaan yang penuh kedamaian.”",
          },
          {
            speaker: "Baginda Raja",
            speakerLabel: "RAJA",
            isDialogue: true,
            voiceName: "Fenrir",
            stylePrompt: "Tersentuh, bijak, dan merenung dalam.",
            text: "“Kini aku mengerti. Kita semua menyerap bahasa, kebiasaan, dan budi pekerti dari lingkungan tempat kita memilih tinggal dan bergaul setiap hari.”",
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            isDialogue: false,
            voiceName: "Kore",
            stylePrompt: "Damai, agung, menutup koleksi 25 fabel dengan sempurna.",
            text: "Sang raja pun pulang ke istana membawa hikmah yang tak ternilai: pilihlah lingkungan yang baik dan sahabat yang luhur budinya, karena dari sanalah kejernihan jiwa seseorang dibentuk.",
          },
        ],
      },
    ],
  },
];

function getPaletteForKey(key: string): StorybookPalette {
  const entry = LOCAL_EDITION_PALETTES[key] || LOCAL_EDITION_PALETTES.regency;
  return entry.palette;
}

export function buildFableCommissionPrompt(item: FableCatalogItem): string {
  const folderHint = item.folder ? ` (Subjudul/Folder: "${item.folder}")` : "";
  return `Fabel klasik Nusantara berjudul "${item.title}"${folderHint} dari sumber ${item.source} bertema "${item.theme}". ${item.subtitle} Pesan moral: ${item.moral} Susun menjadi 3 folio narasi dan dialog sastra Bahasa Indonesia yang hidup, jernih, dan utuh di setiap akhir kalimat.`;
}

export function buildFableStorybook(item: FableCatalogItem): Storybook {
  const palette = getPaletteForKey(item.paletteKey);
  const romans = ["I", "II", "III"];
  const numStr = String(item.id).padStart(2, "0");

  // Compute realistic initial timestamps (approx 11.5 chars/sec for natural Indonesian cadence)
  const titleCardEndSec = 2.6;
  let cursor = titleCardEndSec + 2.6;

  const pages = item.folios.map((folio, idx) => {
    const folioStartSec = idx === 0 ? titleCardEndSec : Number(cursor.toFixed(2));
    if (idx > 0) cursor += 0.85;

    const dialogueLines: DialogueLine[] = folio.turns.map((turn) => {
      const estDur = Number(Math.max(4.5, turn.text.length / 11.5).toFixed(2));
      const startSec = Number(cursor.toFixed(2));
      const endSec = Number((cursor + estDur).toFixed(2));
      cursor = endSec + (turn.isDialogue ? 0.55 : 0.7);
      return {
        speaker: turn.speaker,
        speakerLabel: turn.speakerLabel,
        voiceRoleLabel: turn.isDialogue ? "Dialog Fabel" : "Narasi Sastra",
        isDialogue: turn.isDialogue,
        voiceName: turn.voiceName,
        stylePrompt: turn.stylePrompt,
        text: turn.text,
        ttsText: turn.text.replace(/[“”"]/g, ""),
        durationSeconds: estDur,
        startSec,
        endSec,
        plateIndex: 0,
      };
    });

    const folioEndSec = Number((cursor + 0.65).toFixed(2));
    cursor = folioEndSec;

    return {
      pageNumber: idx + 1,
      sceneIdx: idx,
      sceneLabel: `ADEGAN ${romans[idx] || idx + 1}`,
      folioLabel: `FOLIO ${numStr}.${idx + 1}`,
      chapterTitle: `BAGIAN ${romans[idx] || idx + 1}`,
      narrativeText: dialogueLines[0]?.text || item.subtitle,
      illustrationPrompt: folio.scenePrompt,
      imageCaption: folio.caption,
      imageUrl: item.plateImage,
      dioramaUrl: item.plateImage,
      startSec: folioStartSec,
      endSec: folioEndSec,
      durationSeconds: Number((folioEndSec - folioStartSec).toFixed(2)),
      plates: [
        {
          plateNumberRoman: romans[idx] || String(idx + 1),
          plateLabel: `PELAT ${romans[idx] || idx + 1} DARI III`,
          title: folio.caption,
          illustrationPrompt: folio.scenePrompt,
          imageUrl: item.plateImage,
        },
      ],
      dialogueLines,
    };
  });

  const totalDurationSeconds = Number((cursor + 2.0).toFixed(2));

  return {
    id: `fabel_${numStr}`,
    roman: numStr,
    bookHeaderLeft: `FABEL ${numStr}  ·  ${item.source.toUpperCase()}`,
    year: item.folder ? item.folder.toUpperCase() : item.source.toUpperCase(),
    genreFooterLeft: item.theme.toUpperCase(),
    settingFooterRight: item.setting,
    title: item.title,
    subtitle: item.folder ? `${item.folder} — ${item.subtitle}` : item.subtitle,
    author: item.source,
    mood: item.theme,
    visualStyle:
      "Ilustrasi pena tinta sepia dan cat air lembut khas Nusantara di atas kertas krem arsip (#F6F2EA)",
    palette,
    coverImagePrompt: item.folios[0]?.scenePrompt || item.title,
    coverImageUrl: item.plateImage,
    charSheetPrompt: `Lembar tokoh fabel klasik Nusantara "${item.title}" dari ${item.source}, pena tinta sepia dan cat air lembut di kertas krem (#F6F2EA)`,
    charSheetImageUrl: item.plateImage,
    musicPrompt: item.musicPrompt,
    titleCardEndSec,
    totalDurationSeconds,
    characters: [],
    modelsUsed: {
      orchestrator: "antigravity-preview-09-2026",
      cli: "gemini-api-cli",
      writer: "gemini-4-hydrogen",
      illustrator: "gemini-3.1-flash-lite-image",
      narrator: "gemini-3.8-flash-tts",
      composer: "lyria-3-clip-preview",
    },
    pages,
  };
}

export const ALL_FABLE_STORYBOOKS: Storybook[] = FABLE_CATALOG_ITEMS.map(buildFableStorybook);

// Featured default book: #11 "Singa Pinggalaka dan Lembu Sanjiwaka" (status: done — "Bisikan yang Lebih Tajam dari Keris")
export const FEATURED_FABLE_ITEM =
  FABLE_CATALOG_ITEMS.find((item) => item.id === 11) || FABLE_CATALOG_ITEMS[0];

export const INITIAL_FABLE_STORYBOOK: Storybook =
  ALL_FABLE_STORYBOOKS.find((b) => b.id === "fabel_11") || ALL_FABLE_STORYBOOKS[0];

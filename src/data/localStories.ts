import malinHarborImg from "../assets/images/malin_kundang_harbor_1796013387694.jpg";
import malinStormImg from "../assets/images/malin_kundang_storm_1796013389460.jpg";
import timunMasImg from "../assets/images/timun_mas_forest_1796013391457.jpg";
import danauTobaImg from "../assets/images/danau_toba_lake_1796013393572.jpg";
import sangkuriangImg from "../assets/images/sangkuriang_boat_1796013394471.jpg";
import roroJonggrangImg from "../assets/images/roro_jonggrang_temples_1796013396017.jpg";
import { Storybook, StorybookPalette } from "../types";

export const LOCAL_EDITION_PALETTES: Record<
  string,
  { label: string; palette: StorybookPalette }
> = {
  regency: {
    label: "Hijau Pesisir Minang",
    palette: {
      paper: "#F6F2EA",
      card: "#EFE9DC",
      ink: "#1E1B18",
      muted: "#7A7267",
      accent: "#4A6B53",
      rule: "#D5CBB8",
      coverCloth: "#3D5845",
      coverSpine: "#2B3F31",
    },
  },
  victorian: {
    label: "Kuning Soga Jawa",
    palette: {
      paper: "#F4EFE4",
      card: "#EAE2D3",
      ink: "#1B1917",
      muted: "#6E685F",
      accent: "#9E6B2E",
      rule: "#CFC5B2",
      coverCloth: "#5A3E28",
      coverSpine: "#3E2A1B",
    },
  },
  wonderland: {
    label: "Merah Ulos Batak",
    palette: {
      paper: "#F8F5EE",
      card: "#EFEAE0",
      ink: "#1C1F24",
      muted: "#707378",
      accent: "#9E332B",
      rule: "#D8D0C1",
      coverCloth: "#6E2B26",
      coverSpine: "#4C1D19",
    },
  },
  chronos: {
    label: "Biru Kabut Priangan",
    palette: {
      paper: "#F1F3F4",
      card: "#E5E9EC",
      ink: "#18222C",
      muted: "#636E7A",
      accent: "#9C7324",
      rule: "#C8D0D8",
      coverCloth: "#2E3D4F",
      coverSpine: "#1F2936",
    },
  },
  americana: {
    label: "Terakota Candi Keraton",
    palette: {
      paper: "#F6EFE4",
      card: "#EDE3D3",
      ink: "#261E19",
      muted: "#7A6D61",
      accent: "#B85733",
      rule: "#D6C8B4",
      coverCloth: "#6B3B28",
      coverSpine: "#4A281B",
    },
  },
};

export const LOCAL_VISUAL_STYLE_PRESETS = [
  {
    id: "nusantara-watercolour",
    label: "Tinta Pena & Cat Air Klasik Nusantara",
    value:
      "Archival fine-press pen-and-ink and muted watercolour bookplate illustration of Indonesian Nusantara heritage on warm cream laid paper (#F6F2EA), delicate sepia dip-pen linework with sage green, soga ochre, and muted earth wash",
  },
  {
    id: "botani-tropis",
    label: "Dongeng Tropis & Ilustrasi Botani",
    value:
      "Golden-age tropical fairytale pen-and-ink illustration with botanical watercolour wash of Indonesian flora, bamboo forests, and traditional architecture on warm cream archival laid paper (#F6F2EA)",
  },
  {
    id: "batik-wayang",
    label: "Sentuhan Batik Soga & Ukiran Klasik",
    value:
      "Refined Indonesian editorial book illustration blending fine dip-pen crosshatching with subtle traditional batik soga brown, indigo, and warm ochre watercolour washes on archival cream paper (#F6F2EA)",
  },
  {
    id: "cukil-arsip",
    label: "Sketsa Arsip & Wash Sepia Hindia",
    value:
      "Minimalist museum fine-press archival ink engraving with soft bistre sepia and charcoal watercolour wash on warm rag paper (#F6F2EA), serene atmospheric depth",
  },
];

export const LOCAL_GEMINI_TTS_VOICES = [
  { id: "Kore", label: "Kore — Narator Sastra Hangat & Tenang" },
  { id: "Aoede", label: "Aoede — Ekspresif & Penuh Perasaan" },
  { id: "Charon", label: "Charon — Bariton Berwibawa & Tegas" },
  { id: "Fenrir", label: "Fenrir — Pencerita Klasik Mendalam" },
  { id: "Orus", label: "Orus — Pemuda Tegas & Karismatik" },
  { id: "Leda", label: "Leda — Tokoh Muda Lembut & Pemberani" },
  { id: "Puck", label: "Puck — Lincah & Ceria" },
  { id: "Iapetus", label: "Iapetus — Tokoh Bijak & Kritis" },
];

export const LOCAL_COMMISSION_PROMPTS = [
  {
    id: "bawang-merah-putih",
    title: "Bawang Merah & Bawang Putih",
    subtitle: "Cerita Rakyat Riau & Nusantara",
    paletteKey: "victorian",
    prompt:
      "Ceritakan kembali kisah rakyat Bawang Merah dan Bawang Putih dari tepi sungai desa yang tenang. Bawang Putih yang sabar membantu seorang nenek tua di pondok tepi hutan dan diberi pilihan labu kecil yang kelak membawa berkah, sementara keserakahan membawa pelajaran berharga.",
  },
  {
    id: "lutung-kasarung",
    title: "Lutung Kasarung & Purbasari",
    subtitle: "Legenda Tanah Pasundan, Jawa Barat",
    paletteKey: "regency",
    prompt:
      "Adaptasikan legenda Pasundan tentang Putri Purbasari yang diasingkan ke hutan berkabut akibat iri hati saudarinya, lalu bersahabat dengan seekor lutung hitam bijaksana yang diam-diam adalah pangeran dari kahyangan.",
  },
  {
    id: "keong-mas",
    title: "Keong Mas dari Daha",
    subtitle: "Cerita Rakyat Jawa Timur",
    paletteKey: "americana",
    prompt:
      "Kisah Dewi Candra Kirana dari Kerajaan Daha yang dikutuk menjadi keong keemasan dan hanyut ke sungai hingga ditemukan oleh Mbok Rondo Dadapan, sebelum akhirnya dipertemukan kembali dengan Raden Inu Kertapati.",
  },
  {
    id: "cindelaras",
    title: "Cindelaras & Ayam Jantan Ajaib",
    subtitle: "Kisah Rakyat Jenggala, Jawa Timur",
    paletteKey: "chronos",
    prompt:
      "Di tengah hutan rimba Jenggala, seorang anak pemberani bernama Cindelaras membesarkan seekor ayam jantan ajaib yang kokoknya menuturkan kebenaran tentang asal-usul sang ibu dan takhta Kerajaan Jenggala.",
  },
];

const DEFAULT_MODELS_USED = {
  orchestrator: "antigravity-preview-09-2026 (gemini-4-neon)",
  cli: "gemini-api-cli",
  writer: "gemini-4-neon",
  illustrator: "gemini-3.1-flash-lite-image",
  narrator: "gemini-3.1-flash-tts-preview",
  composer: "lyria-3-clip-preview",
};

export const MALIN_KUNDANG_STORYBOOK: Storybook = {
  id: "lokal_01_malin_kundang",
  roman: "I",
  bookHeaderLeft: "BUKU I  ·  CERITA RAKYAT SUMATERA BARAT",
  year: "NUSANTARA",
  genreFooterLeft: "LEGENDA PESISIR MINANGKABAU",
  settingFooterRight: "PANTAI AIR MANIS, PADANG",
  title: "Malin Kundang",
  subtitle: "Kisah Si Anak Durhaka",
  author: "Cerita Rakyat Minangkabau",
  palette: LOCAL_EDITION_PALETTES.regency.palette,
  sourceType: "classic-adaptation",
  visualStyle: LOCAL_VISUAL_STYLE_PRESETS[0].value,
  mood: "Hangat, haru, dramatis dengan iringan saluang dan dawai akustik pesisir",
  musicPrompt:
    "Gentle Minangkabau acoustic chamber score with soft bamboo flute saluang, warm plucked strings, and resonant cello reflecting a misty Sumatra shoreline, instrumental only, no vocals.",
  charSheetPrompt:
    "Two Indonesian Minangkabau figures standing in three-quarter profile on warm cream archival paper (#F6F2EA): a proud young merchant in embroidered emerald silk tunic and destar headscarf facing an elderly humble mother in woven kain sarong and headcloth, pen-and-ink and muted watercolour, zero text.",
  charSheetImageUrl: malinHarborImg,
  coverImagePrompt:
    "Grand wooden Nusantara sailing ship anchored at rocky West Sumatra shoreline with palm trees.",
  coverImageUrl: malinHarborImg,
  titleCardEndSec: 2.6,
  totalDurationSeconds: 76.5,
  modelsUsed: DEFAULT_MODELS_USED,
  characters: [
    {
      id: "narator",
      name: "Narator",
      role: "Narasi Sastra",
      description: "Pencerita Nusantara yang tenang, hangat, dan menyentuh",
      voiceName: "Kore",
      voiceStyle: "tenang, puitis, hangat seperti pendongeng klasik",
    },
    {
      id: "mande_rubayah",
      name: "Mande Rubayah",
      role: "Dialog Tokoh",
      description: "Ibu tua yang tulus, renta, namun penuh kerinduan",
      voiceName: "Aoede",
      voiceStyle: "bergetar penuh haru, tulus, dan penuh kasih ibu",
    },
    {
      id: "malin_kundang",
      name: "Malin Kundang",
      role: "Dialog Tokoh",
      description: "Saudagar muda yang angkuh dan malu pada masa lalunya",
      voiceName: "Orus",
      voiceStyle: "tegas, dingin, dan angkuh",
    },
  ],
  pages: [
    {
      pageNumber: 1,
      sceneIdx: 0,
      sceneLabel: "ADEGAN I",
      folioLabel: "FOLIO I.1",
      chapterTitle: "BAGIAN I",
      narrativeText:
        "Di pesisir Pantai Air Manis yang disapu angin laut, sebuah kapal dagang besar berlabuh membawa seorang saudagar muda berpakaian sutra hijau.",
      illustrationPrompt:
        "Grand 19th-century wooden Nusantara merchant sailing ship anchored at a rocky West Sumatra shoreline with swaying coastal palms.",
      imageCaption: "Pelabuhan Pantai Air Manis",
      imageUrl: malinHarborImg,
      dioramaUrl: malinHarborImg,
      plates: [
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I DARI III",
          title: "Pelabuhan Pantai Air Manis",
          illustrationPrompt: "Merchant sailing ship anchored at rocky West Sumatra shoreline.",
          imageUrl: malinHarborImg,
        },
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT BADAI",
          title: "Amuk Ombak di Pesisir",
          illustrationPrompt: "Dramatic monsoon storm over rocky Minangkabau coast.",
          imageUrl: malinStormImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "warm poetic Indonesian storyteller",
          text: "Bertahun-tahun lamanya Mande Rubayah menatap cakrawala Pantai Air Manis, menanti kepulangan putra tunggalnya yang pergi merantau ke negeri seberang.",
          durationSeconds: 7.4,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "building quiet anticipation",
          text: "Suatu pagi yang cerah, sebuah kapal dagang besar berlayar megah merapat ke dermaga. Dari tangga kayu turunlah seorang saudagar muda berbusana sutra dengan wajah yang begitu dikenalinya.",
          durationSeconds: 8.6,
        },
        {
          speaker: "Mande Rubayah",
          speakerLabel: "MANDE RUBAYAH",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Aoede",
          stylePrompt: "emotional tearful joy of an elderly mother",
          text: "“Malin! Anakku, Malin Kundang! Akhirnya kau pulang juga, Nak. Setiap senja Ibu selalu mendoakan keselamatanmu di laut.”",
          durationSeconds: 6.5,
        },
      ],
    },
    {
      pageNumber: 2,
      sceneIdx: 1,
      sceneLabel: "ADEGAN II",
      folioLabel: "FOLIO I.2",
      chapterTitle: "BAGIAN II",
      narrativeText:
        "Di hadapan istri dan para awak kapalnya, Malin Kundang justru memalingkan muka dan mengingkari ibu kandungnya sendiri.",
      illustrationPrompt:
        "Proud young Sumatra merchant stepping back coldly on the beach while an elderly mother in woven sarong reaches out with sorrow.",
      imageCaption: "Penolakan di Tepi Dermaga",
      imageUrl: malinHarborImg,
      dioramaUrl: malinHarborImg,
      plates: [
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT II DARI III",
          title: "Penolakan di Tepi Dermaga",
          illustrationPrompt: "Confrontation at the Minangkabau cove shoreline.",
          imageUrl: malinHarborImg,
        },
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT BADAI",
          title: "Badai di Laut Padang",
          illustrationPrompt: "Storm waves rising over the merchant ship.",
          imageUrl: malinStormImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "solemn and tense",
          text: "Namun senyum sang saudagar seketika sirna. Ia menatap pakaian lusuh perempuan tua itu dengan rasa malu di hadapan rombongan kapalnya.",
          durationSeconds: 7.2,
        },
        {
          speaker: "Malin Kundang",
          speakerLabel: "MALIN KUNDANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "cold arrogant dismissal",
          text: "“Siapa engkau, perempuan tua? Jangan sembarangan mengaku sebagai ibuku! Ibuku bukanlah seorang pengemis lusuh di pantai ini!”",
          durationSeconds: 6.8,
        },
        {
          speaker: "Mande Rubayah",
          speakerLabel: "MANDE RUBAYAH",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Aoede",
          stylePrompt: "heartbroken pleading",
          text: "“Malin… lihatlah bekas luka di lenganmu itu, Nak. Aku ibumu yang membesarkanmu dengan peluh dan air mata…”",
          durationSeconds: 6.2,
        },
        {
          speaker: "Malin Kundang",
          speakerLabel: "MALIN KUNDANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "sharp commanding anger",
          text: "“Cukup! Angkat sauh sekarang juga! Kita tinggalkan pantai ini sebelum hari beranjak siang!”",
          durationSeconds: 5.2,
        },
      ],
    },
    {
      pageNumber: 3,
      sceneIdx: 2,
      sceneLabel: "ADEGAN III",
      folioLabel: "FOLIO I.3",
      chapterTitle: "BAGIAN III",
      narrativeText:
        "Langit cerah mendadak gelap gulita. Badai dahsyat menghantam kapal Malin hingga tubuhnya membatu di tepi karang.",
      illustrationPrompt:
        "Dramatic monsoon storm over rocky Minangkabau coast as giant waves smash a wooden sailing ship and a figure kneels turning to stone.",
      imageCaption: "Badai dan Batu di Karang",
      imageUrl: malinStormImg,
      dioramaUrl: malinStormImg,
      plates: [
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT III DARI III",
          title: "Badai dan Batu di Karang",
          illustrationPrompt: "Storm over Minangkabau coast with kneeling figure turning to stone.",
          imageUrl: malinStormImg,
        },
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I",
          title: "Pelabuhan Pantai Air Manis",
          illustrationPrompt: "Harbor scene before the storm.",
          imageUrl: malinHarborImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Mande Rubayah",
          speakerLabel: "MANDE RUBAYAH",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Aoede",
          stylePrompt: "deep sorrowful prayer to heaven",
          text: "“Ya Tuhan Yang Maha Adil… jika ia sungguh anakku Malin Kundang yang telah melupakan ibunya, tunjukkanlah kuasa-Mu dan jadikanlah ia batu.”",
          durationSeconds: 7.6,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "dramatic literary crescendo",
          text: "Seketika angin menderu dan ombak setinggi bukit menghantam kapal megah itu hingga karam. Malin terhempas ke atas karang sambil bersujud memohon ampun, namun segalanya telah terlambat.",
          durationSeconds: 8.8,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "quiet reflective ending",
          text: "Ketika badai reda, yang tersisa di Pantai Air Manis hanyalah sebongkah batu menyerupai sosok manusia yang bersujud—pengingat abadi agar tak pernah durhaka kepada orang tua.",
          durationSeconds: 8.2,
        },
      ],
    },
  ],
};

export const TIMUN_MAS_STORYBOOK: Storybook = {
  id: "lokal_02_timun_mas",
  roman: "II",
  bookHeaderLeft: "BUKU II  ·  CERITA RAKYAT JAWA TENGAH",
  year: "NUSANTARA",
  genreFooterLeft: "DONGENG RIMBA JAWA",
  settingFooterRight: "DESA TEPI HUTAN, JAWA TENGAH",
  title: "Timun Mas",
  subtitle: "Empat Bungkusan Ajaib",
  author: "Cerita Rakyat Jawa Tengah",
  palette: LOCAL_EDITION_PALETTES.victorian.palette,
  sourceType: "classic-adaptation",
  visualStyle: LOCAL_VISUAL_STYLE_PRESETS[1].value,
  mood: "Tegang sekaligus hangat dengan alunan gender gamelan dan suling bambu",
  musicPrompt:
    "Atmospheric Javanese acoustic chamber score with soft metallophone gender, gentle bamboo suling flute, and warm pizzicato strings, instrumental only, no vocals.",
  charSheetPrompt:
    "A courageous young Javanese girl in warm ochre kebaya and batik sarong beside a humble Javanese village mother in dark soga batik, archival pen-and-ink and watercolour on #F6F2EA cream paper, zero text.",
  charSheetImageUrl: timunMasImg,
  coverImagePrompt:
    "Brave young Javanese girl scattering shimmering golden cucumber seeds along a misty forest path.",
  coverImageUrl: timunMasImg,
  titleCardEndSec: 2.6,
  totalDurationSeconds: 74.0,
  modelsUsed: DEFAULT_MODELS_USED,
  characters: [
    {
      id: "narator",
      name: "Narator",
      role: "Narasi Sastra",
      description: "Pencerita dongeng Jawa yang hangat dan memikat",
      voiceName: "Fenrir",
      voiceStyle: "hangat, mendalam, penuh penghayatan dongeng",
    },
    {
      id: "mbok_srini",
      name: "Mbok Srini",
      role: "Dialog Tokoh",
      description: "Ibu angkat yang penuh kasih dan pantang menyerah",
      voiceName: "Aoede",
      voiceStyle: "lembut, cemas, namun penuh keteguhan",
    },
    {
      id: "timun_mas",
      name: "Timun Mas",
      role: "Dialog Tokoh",
      description: "Gadis cerdas dan pemberani yang lahir dari timun emas",
      voiceName: "Leda",
      voiceStyle: "jernih, berani, dan sigap",
    },
    {
      id: "buto_ijo",
      name: "Buto Ijo",
      role: "Dialog Tokoh",
      description: "Raksasa penjaga rimba yang menagih janji lama",
      voiceName: "Charon",
      voiceStyle: "berat, menggelegar, dan menakutkan",
    },
  ],
  pages: [
    {
      pageNumber: 1,
      sceneIdx: 0,
      sceneLabel: "ADEGAN I",
      folioLabel: "FOLIO II.1",
      chapterTitle: "BAGIAN I",
      narrativeText:
        "Menjelang usia tujuh belas tahun Timun Mas, Mbok Srini menyerahkan empat bungkusan kecil dari seorang pertapa bijak di gunung.",
      illustrationPrompt:
        "Javanese forest path in golden morning mist with bamboo thickets and glowing seeds.",
      imageCaption: "Bekal dari Sang Pertapa",
      imageUrl: timunMasImg,
      dioramaUrl: timunMasImg,
      plates: [
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I DARI III",
          title: "Bekal dari Sang Pertapa",
          illustrationPrompt: "Timun Mas running through misty Javanese forest scattering golden seeds.",
          imageUrl: timunMasImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "warm classic folklore narrator",
          text: "Dari sebiji mentimun berwarna keemasan, tumbuhlah seorang gadis cerdas bernama Timun Mas yang menjadi cahaya hidup Mbok Srini. Namun hari yang paling ditakutkan akhirnya tiba.",
          durationSeconds: 8.2,
        },
        {
          speaker: "Mbok Srini",
          speakerLabel: "MBOK SRINI",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Aoede",
          stylePrompt: "urgent loving motherly whisper",
          text: "“Bawalah empat bungkusan ini, Nak—biji mentimun, jarum, garam, dan terasi. Berlarilah ke arah matahari terbit bila raksasa itu datang, dan tebarkan satu per satu saat ia mendekat.”",
          durationSeconds: 7.8,
        },
        {
          speaker: "Timun Mas",
          speakerLabel: "TIMUN MAS",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "brave and reassuring",
          text: "“Jangan takut, Ibu. Doakan aku selamat agar kita bisa berkumpul kembali di pondok ini.”",
          durationSeconds: 5.0,
        },
      ],
    },
    {
      pageNumber: 2,
      sceneIdx: 1,
      sceneLabel: "ADEGAN II",
      folioLabel: "FOLIO II.2",
      chapterTitle: "BAGIAN II",
      narrativeText:
        "Langkah berat Buto Ijo mengguncang pepohonan jati. Timun Mas menebarkan biji mentimun dan jarum yang menjelma hutan bambu berduri.",
      illustrationPrompt:
        "Young Javanese girl running through misty forest tossing glowing seeds as thorny bamboo rises behind her.",
      imageCaption: "Pengejaran di Rimba Jati",
      imageUrl: timunMasImg,
      dioramaUrl: timunMasImg,
      plates: [
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT II DARI III",
          title: "Pengejaran di Rimba Jati",
          illustrationPrompt: "Chase through bamboo forest.",
          imageUrl: timunMasImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Buto Ijo",
          speakerLabel: "BUTO IJO",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Charon",
          stylePrompt: "booming menacing giant voice",
          text: "“Ke mana pun kau berlari, Timun Mas, langkahku akan selalu mengejarmu! Janji adalah janji!”",
          durationSeconds: 5.8,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "swift dramatic storytelling",
          text: "Tanpa menoleh ragu, Timun Mas menebarkan biji mentimun—seketika ladang sulur lebat melilit kaki sang raksasa. Saat Buto Ijo lolos, ia melemparkan segenggam jarum yang berubah menjadi rimba bambu runcing menjulang tinggi.",
          durationSeconds: 9.6,
        },
        {
          speaker: "Timun Mas",
          speakerLabel: "TIMUN MAS",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "breathless determination",
          text: "“Tinggal dua bungkusan lagi… aku tidak boleh menyerah sekarang!”",
          durationSeconds: 4.4,
        },
      ],
    },
    {
      pageNumber: 3,
      sceneIdx: 2,
      sceneLabel: "ADEGAN III",
      folioLabel: "FOLIO II.3",
      chapterTitle: "BAGIAN III",
      narrativeText:
        "Garam menjelma lautan luas dan terasi berubah menjadi lautan lumpur mendidih yang menghentikan pengejaran Buto Ijo selamanya.",
      illustrationPrompt:
        "Golden mist clearing over a peaceful Javanese forest edge as dawn light returns.",
      imageCaption: "Kemenangan dan Kepulangan",
      imageUrl: timunMasImg,
      dioramaUrl: timunMasImg,
      plates: [
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT III DARI III",
          title: "Kemenangan dan Kepulangan",
          illustrationPrompt: "Timun Mas triumph in misty Javanese forest.",
          imageUrl: timunMasImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "climactic and resonant",
          text: "Saat bayangan raksasa hampir menyentuh pundaknya, Timun Mas menebarkan garam hingga terbentang lautan luas, lalu melemparkan bungkusan terakhir—terasi—yang menjelma kawah lumpur pekat dan menelan Buto Ijo untuk selamanya.",
          durationSeconds: 9.8,
        },
        {
          speaker: "Mbok Srini",
          speakerLabel: "MBOK SRINI",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Aoede",
          stylePrompt: "overjoyed relief",
          text: "“Syukurlah, Timun Mas! Keberanian dan ketulusanmu telah membebaskan kita berdua.”",
          durationSeconds: 5.2,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "gentle peaceful conclusion",
          text: "Sejak hari itu, Mbok Srini dan Timun Mas hidup damai di tepi hutan, dengan kisah keberanian yang terus dituturkan turun-temurun.",
          durationSeconds: 6.8,
        },
      ],
    },
  ],
};

export const DANAU_TOBA_STORYBOOK: Storybook = {
  id: "lokal_03_danau_toba",
  roman: "III",
  bookHeaderLeft: "BUKU III  ·  CERITA RAKYAT SUMATERA UTARA",
  year: "NUSANTARA",
  genreFooterLeft: "LEGENDA TANAH BATAK",
  settingFooterRight: "LEMBAH TOBA, SUMATERA UTARA",
  title: "Legenda Danau Toba",
  subtitle: "Janji di Lembah Utara",
  author: "Cerita Rakyat Batak",
  palette: LOCAL_EDITION_PALETTES.wonderland.palette,
  sourceType: "classic-adaptation",
  visualStyle: LOCAL_VISUAL_STYLE_PRESETS[0].value,
  mood: "Sendu, agung, dan syahdu diiringi hasapi dan sulim Batak",
  musicPrompt:
    "Serene North Sumatra highland acoustic chamber music with plucked lute hasapi, gentle bamboo flute, and soft cello beneath misty mountains, instrumental only, no vocals.",
  charSheetPrompt:
    "A humble Batak farmer in woven dark crimson ulos cloth standing beside a traditional Batak saddle-roofed wooden house on warm cream archival paper (#F6F2EA), pen-and-ink watercolour, zero text.",
  charSheetImageUrl: danauTobaImg,
  coverImagePrompt:
    "Serene misty highland lake in North Sumatra with a traditional Batak wooden house and a luminous golden fish.",
  coverImageUrl: danauTobaImg,
  titleCardEndSec: 2.6,
  totalDurationSeconds: 72.0,
  modelsUsed: DEFAULT_MODELS_USED,
  characters: [
    {
      id: "narator",
      name: "Narator",
      role: "Narasi Sastra",
      description: "Pencerita legenda yang tenang dan jernih",
      voiceName: "Kore",
      voiceStyle: "jernih, tenang, penuh nuansa legenda",
    },
    {
      id: "toba",
      name: "Toba",
      role: "Dialog Tokoh",
      description: "Petani sederhana yang tekun namun mudah tersulut amarah",
      voiceName: "Charon",
      voiceStyle: "hangat di awal, lalu tegas saat marah",
    },
    {
      id: "putri_ikan",
      name: "Putri Ikan",
      role: "Dialog Tokoh",
      description: "Perempuan anggun penjaga rahasia asal-usulnya",
      voiceName: "Leda",
      voiceStyle: "halus, bijaksana, dan penuh wibawa",
    },
    {
      id: "samosir",
      name: "Samosir",
      role: "Dialog Tokoh",
      description: "Anak kecil yang lincah dan sering lupa diri",
      voiceName: "Puck",
      voiceStyle: "polos, ceria, kekanak-kanakan",
    },
  ],
  pages: [
    {
      pageNumber: 1,
      sceneIdx: 0,
      sceneLabel: "ADEGAN I",
      folioLabel: "FOLIO III.1",
      chapterTitle: "BAGIAN I",
      narrativeText:
        "Di sebuah lembah hijau yang subur di Sumatera Utara, seorang petani bernama Toba memancing seekor ikan mas berkilau yang menjelma menjadi perempuan jelita.",
      illustrationPrompt:
        "Misty highland river valley in North Sumatra with Batak house and golden fish rising from still water.",
      imageCaption: "Ikan Mas di Sungai Lembah",
      imageUrl: danauTobaImg,
      dioramaUrl: danauTobaImg,
      plates: [
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I DARI III",
          title: "Ikan Mas di Sungai Lembah",
          illustrationPrompt: "Batak highland lake and golden fish.",
          imageUrl: danauTobaImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "calm poetic storyteller",
          text: "Dahulu kala di sebuah lembah berhawa sejuk di tanah Sumatera Utara, hiduplah seorang petani yatim piatu bernama Toba. Suatu sore, kailnya mengangkat seekor ikan mas besar bersisik keemasan.",
          durationSeconds: 8.4,
        },
        {
          speaker: "Putri Ikan",
          speakerLabel: "PUTRI IKAN",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "graceful earnest voice",
          text: "“Aku bersedia menjadi istrimu, Toba. Namun berjanjilah satu hal: jangan pernah sekali pun kau mengungkit asal-usulku sebagai jelmaan ikan di hadapan siapa pun.”",
          durationSeconds: 7.4,
        },
        {
          speaker: "Toba",
          speakerLabel: "TOBA",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Charon",
          stylePrompt: "sincere solemn promise",
          text: "“Aku bersumpah menjaga rahasia itu seumur hidupku.”",
          durationSeconds: 4.0,
        },
      ],
    },
    {
      pageNumber: 2,
      sceneIdx: 1,
      sceneLabel: "ADEGAN II",
      folioLabel: "FOLIO III.2",
      chapterTitle: "BAGIAN II",
      narrativeText:
        "Bertahun kemudian lahirlah putra mereka, Samosir. Suatu siang yang terik, rasa lapar membuat amarah Toba melampaui batas janjinya.",
      illustrationPrompt:
        "Highland hills and traditional Batak wooden house overlooking the valley under gathering mist.",
      imageCaption: "Janji yang Terlupa",
      imageUrl: danauTobaImg,
      dioramaUrl: danauTobaImg,
      plates: [
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT II DARI III",
          title: "Janji yang Terlupa",
          illustrationPrompt: "North Sumatra valley under gathering clouds.",
          imageUrl: danauTobaImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "gentle narrative pacing",
          text: "Kebahagiaan mereka kian lengkap dengan lahirnya seorang anak bernama Samosir. Suatu siang, Samosir diminta mengantar bekal makan ke ladang, tetapi di tengah jalan ia memakan hampir seluruh bekal ayahnya.",
          durationSeconds: 8.6,
        },
        {
          speaker: "Samosir",
          speakerLabel: "SAMOSIR",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Puck",
          stylePrompt: "sheepish nervous child",
          text: "“Maafkan aku, Ayah… tadi di jalan aku sangat lapar setelah bermain di bukit.”",
          durationSeconds: 4.8,
        },
        {
          speaker: "Toba",
          speakerLabel: "TOBA",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Charon",
          stylePrompt: "sudden thunderous anger",
          text: "“Anak tidak tahu diri! Dasar engkau memang anak keturunan ikan!”",
          durationSeconds: 4.6,
        },
      ],
    },
    {
      pageNumber: 3,
      sceneIdx: 2,
      sceneLabel: "ADEGAN III",
      folioLabel: "FOLIO III.3",
      chapterTitle: "BAGIAN III",
      narrativeText:
        "Ucapan yang melanggar sumpah itu memicu hujan deras dan mata air raksasa yang menenggelamkan lembah menjadi Danau Toba.",
      illustrationPrompt:
        "Vast misty highland lake surrounding an emerald island hill beneath quiet skies.",
      imageCaption: "Lahirnya Danau dan Pulau Samosir",
      imageUrl: danauTobaImg,
      dioramaUrl: danauTobaImg,
      plates: [
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT III DARI III",
          title: "Lahirnya Danau dan Pulau Samosir",
          illustrationPrompt: "Lake Toba serene waters and misty hills.",
          imageUrl: danauTobaImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Putri Ikan",
          speakerLabel: "PUTRI IKAN",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "sorrowful dignified farewell",
          text: "“Sumpah telah terlanggar, Toba. Pergilah ke puncak bukit yang paling tinggi, Samosir, jangan pernah menoleh ke belakang.”",
          durationSeconds: 6.4,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Kore",
          stylePrompt: "majestic solemn narration",
          text: "Langit pun bergemuruh dan air memancar deras dari bekas pijakan sang ibu, perlahan menggenangi seluruh lembah hingga menjelma danau luas berkabut—Danau Toba—dengan bukit di tengahnya yang kini dikenal sebagai Pulau Samosir.",
          durationSeconds: 9.8,
        },
      ],
    },
  ],
};

export const SANGKURIANG_STORYBOOK: Storybook = {
  id: "lokal_04_sangkuriang",
  roman: "IV",
  bookHeaderLeft: "BUKU IV  ·  CERITA RAKYAT JAWA BARAT",
  year: "NUSANTARA",
  genreFooterLeft: "LEGENDA TANAH SUNDA",
  settingFooterRight: "PRIANGAN, JAWA BARAT",
  title: "Sangkuriang",
  subtitle: "Asal Mula Gunung Tangkuban Perahu",
  author: "Cerita Rakyat Sunda",
  palette: LOCAL_EDITION_PALETTES.chronos.palette,
  sourceType: "classic-adaptation",
  visualStyle: LOCAL_VISUAL_STYLE_PRESETS[3].value,
  mood: "Misterius dan puitis dengan alunan kecapi suling Sunda",
  musicPrompt:
    "Poetic West Java Sundanese acoustic chamber ensemble with gentle plucked kecapi zither, bamboo suling flute, and warm low cello in twilight mountains, instrumental only, no vocals.",
  charSheetPrompt:
    "A young Sundanese warrior hunter in traditional dark iket headband holding a wooden bow standing near a half-built wooden boat by a misty West Java mountain lake, pen-and-ink watercolour on #F6F2EA cream paper, zero text.",
  charSheetImageUrl: sangkuriangImg,
  coverImagePrompt:
    "Monumental wooden boat hull resting beside a misty highland lake in West Java at pale golden dawn.",
  coverImageUrl: sangkuriangImg,
  titleCardEndSec: 2.6,
  totalDurationSeconds: 73.0,
  modelsUsed: DEFAULT_MODELS_USED,
  characters: [
    {
      id: "narator",
      name: "Narator",
      role: "Narasi Sastra",
      description: "Pencerita legenda Priangan yang tenang dan puitis",
      voiceName: "Fenrir",
      voiceStyle: "puitis, tenang, penuh atmosfer pegunungan",
    },
    {
      id: "dayang_sumbi",
      name: "Dayang Sumbi",
      role: "Dialog Tokoh",
      description: "Perempuan awet muda yang cerdas dan tabah",
      voiceName: "Kore",
      voiceStyle: "anggun, bijaksana, dan penuh kecerdikan",
    },
    {
      id: "sangkuriang",
      name: "Sangkuriang",
      role: "Dialog Tokoh",
      description: "Pemuda sakti yang gigih dan bertekad baja",
      voiceName: "Orus",
      voiceStyle: "mantap, berapi-api, dan penuh keyakinan",
    },
  ],
  pages: [
    {
      pageNumber: 1,
      sceneIdx: 0,
      sceneLabel: "ADEGAN I",
      folioLabel: "FOLIO IV.1",
      chapterTitle: "BAGIAN I",
      narrativeText:
        "Setelah bertahun-tahun mengembara, Sangkuriang kembali ke lereng Priangan dan jatuh hati pada Dayang Sumbi tanpa menyadari bahwa perempuan itu adalah ibu kandungnya.",
      illustrationPrompt:
        "Misty volcanic mountain lake in West Java with a wooden boat frame on the shore.",
      imageCaption: "Syarat Semalam di Priangan",
      imageUrl: sangkuriangImg,
      dioramaUrl: sangkuriangImg,
      plates: [
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I DARI III",
          title: "Syarat Semalam di Priangan",
          illustrationPrompt: "Sangkuriang beside the great wooden boat at dawn.",
          imageUrl: sangkuriangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "poetic mountain folklore tone",
          text: "Ketika Dayang Sumbi melihat bekas luka lama di dahi pemuda yang melamarnya, bergetarlah hatinya. Ia tahu pemuda sakti di hadapannya adalah Sangkuriang, putranya sendiri yang telah lama pergi.",
          durationSeconds: 8.4,
        },
        {
          speaker: "Dayang Sumbi",
          speakerLabel: "DAYANG SUMBI",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Kore",
          stylePrompt: "composed and clever",
          text: "“Bila kau tetap bersikeras, bendunglah Sungai Citarum menjadi sebuah telaga luas dan bangunlah perahu besar untuk menyeberanginya—semua harus selesai sebelum fajar menyingsing.”",
          durationSeconds: 7.8,
        },
        {
          speaker: "Sangkuriang",
          speakerLabel: "SANGKURIANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "bold unshakable confidence",
          text: "“Permintaanmu akan kutunaikan malam ini juga, sebelum matahari menampakkan cahayanya!”",
          durationSeconds: 5.0,
        },
      ],
    },
    {
      pageNumber: 2,
      sceneIdx: 1,
      sceneLabel: "ADEGAN II",
      folioLabel: "FOLIO IV.2",
      chapterTitle: "BAGIAN II",
      narrativeText:
        "Dengan kesaktiannya, Sangkuriang membendung sungai dan memahat batang pohon raksasa hingga perahu hampir rampung di tengah malam.",
      illustrationPrompt:
        "Massive wooden boat hull rising beside curling fog and glowing horizon light in West Java highlands.",
      imageCaption: "Selendang Merah di Ufuk Timur",
      imageUrl: sangkuriangImg,
      dioramaUrl: sangkuriangImg,
      plates: [
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT II DARI III",
          title: "Selendang Merah di Ufuk Timur",
          illustrationPrompt: "Boat construction beneath misty Priangan mountains.",
          imageUrl: sangkuriangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "tense nocturnal suspense",
          text: "Menjelang dini hari, bendungan telah penuh air dan perahu raksasa tinggal menunggu sentuhan akhir. Melihat hal itu, Dayang Sumbi memanjatkan doa lalu membentangkan kain sutra putih di puncak bukit timur sambil menyalakan obor.",
          durationSeconds: 9.2,
        },
        {
          speaker: "Dayang Sumbi",
          speakerLabel: "DAYANG SUMBI",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Kore",
          stylePrompt: "quiet urgent prayer",
          text: "“Bangunlah ayam-ayam di desa… biarlah ufuk timur berkilau seolah fajar telah tiba.”",
          durationSeconds: 5.2,
        },
      ],
    },
    {
      pageNumber: 3,
      sceneIdx: 2,
      sceneLabel: "ADEGAN III",
      folioLabel: "FOLIO IV.3",
      chapterTitle: "BAGIAN III",
      narrativeText:
        "Mengira fajar benar-benar menyingsing, Sangkuriang menendang perahu raksasa itu hingga terbalik dan menjelma Gunung Tangkuban Perahu.",
      illustrationPrompt:
        "Dawn light breaking behind layered volcanic mountain ridges above a serene highland lake.",
      imageCaption: "Gunung Tangkuban Perahu",
      imageUrl: sangkuriangImg,
      dioramaUrl: sangkuriangImg,
      plates: [
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT III DARI III",
          title: "Gunung Tangkuban Perahu",
          illustrationPrompt: "Volcanic ridge silhouette at dawn in West Java.",
          imageUrl: sangkuriangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Sangkuriang",
          speakerLabel: "SANGKURIANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "shocked and furious",
          text: "“Tidak mungkin! Fajar datang terlalu cepat—semua usahaku sia-sia belaka!”",
          durationSeconds: 5.0,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Fenrir",
          stylePrompt: "grand mythic epilogue",
          text: "Dengan amarah meluap, Sangkuriang menendang perahu setengah jadi itu hingga melayang dan jatuh tertelungkup di utara lembah. Perahu terbalik itulah yang hingga kini berdiri megah sebagai Gunung Tangkuban Perahu.",
          durationSeconds: 9.6,
        },
      ],
    },
  ],
};

export const RORO_JONGGRANG_STORYBOOK: Storybook = {
  id: "lokal_05_roro_jonggrang",
  roman: "V",
  bookHeaderLeft: "BUKU V  ·  CERITA RAKYAT YOGYAKARTA",
  year: "NUSANTARA",
  genreFooterLeft: "LEGENDA CANDI PRAMBANAN",
  settingFooterRight: "PRAMBANAN, YOGYAKARTA",
  title: "Roro Jonggrang",
  subtitle: "Seribu Candi Sebelum Fajar",
  author: "Cerita Rakyat Jawa",
  palette: LOCAL_EDITION_PALETTES.americana.palette,
  sourceType: "classic-adaptation",
  visualStyle: LOCAL_VISUAL_STYLE_PRESETS[2].value,
  mood: "Megah, mistis, dan elegan dengan gending keraton lembut",
  musicPrompt:
    "Majestic Javanese royal court acoustic chamber music with soft gamelan saron, warm siter harp, and resonant cello under moonlight at ancient stone temples, instrumental only, no vocals.",
  charSheetPrompt:
    "A graceful Javanese royal princess in woven batik and subtle gold hair ornaments standing on a carved stone temple terrace at twilight, archival pen-and-ink watercolour on #F6F2EA paper, zero text.",
  charSheetImageUrl: roroJonggrangImg,
  coverImagePrompt:
    "Ancient Javanese stone candi temple spires rising in silvery pre-dawn mist across a royal plain.",
  coverImageUrl: roroJonggrangImg,
  titleCardEndSec: 2.6,
  totalDurationSeconds: 74.0,
  modelsUsed: DEFAULT_MODELS_USED,
  characters: [
    {
      id: "narator",
      name: "Narator",
      role: "Narasi Sastra",
      description: "Pencerita sejarah keraton yang berwibawa",
      voiceName: "Charon",
      voiceStyle: "berwibawa, tenang, bak pujangga keraton",
    },
    {
      id: "roro_jonggrang",
      name: "Roro Jonggrang",
      role: "Dialog Tokoh",
      description: "Putri Kerajaan Prambanan yang anggun dan cerdas",
      voiceName: "Leda",
      voiceStyle: "anggun, halus, namun tegas menolak",
    },
    {
      id: "bandung_bondowoso",
      name: "Bandung Bondowoso",
      role: "Dialog Tokoh",
      description: "Pangeran sakti dari Pengging yang tak kenal kompromi",
      voiceName: "Orus",
      voiceStyle: "lantang, berapi-api, penuh kuasa",
    },
  ],
  pages: [
    {
      pageNumber: 1,
      sceneIdx: 0,
      sceneLabel: "ADEGAN I",
      folioLabel: "FOLIO V.1",
      chapterTitle: "BAGIAN I",
      narrativeText:
        "Untuk menolak pinangan Bandung Bondowoso secara halus, Putri Roro Jonggrang mengajukan syarat yang tampak mustahil: seribu candi dalam satu malam.",
      illustrationPrompt:
        "Javanese princess watching from a carved stone temple terrace as mist rises over ancient candi spires.",
      imageCaption: "Syarat Seribu Candi",
      imageUrl: roroJonggrangImg,
      dioramaUrl: roroJonggrangImg,
      plates: [
        {
          plateNumberRoman: "I",
          plateLabel: "PELAT I DARI III",
          title: "Syarat Seribu Candi",
          illustrationPrompt: "Roro Jonggrang overlooking Prambanan temple spires.",
          imageUrl: roroJonggrangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Charon",
          stylePrompt: "dignified royal chronicle narrator",
          text: "Di bawah cahaya bulan purnama di dataran Prambanan, Putri Roro Jonggrang berdiri di beranda batu menghadapi pinangan Bandung Bondowoso, pangeran sakti yang telah menaklukkan kerajaannya.",
          durationSeconds: 8.6,
        },
        {
          speaker: "Roro Jonggrang",
          speakerLabel: "RORO JONGGRANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "poised royal resolve",
          text: "“Jika Paduka sungguh ingin meminangku, bangunkanlah seribu candi megah di dataran ini dalam satu malam—selesai sebelum kokok ayam fajar terdengar.”",
          durationSeconds: 7.0,
        },
        {
          speaker: "Bandung Bondowoso",
          speakerLabel: "BANDUNG BONDOWOSO",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "commanding royal pride",
          text: "“Baiklah, Putri! Malam ini juga batu-batu akan tersusun menjadi seribu candi atas namamu.”",
          durationSeconds: 5.4,
        },
      ],
    },
    {
      pageNumber: 2,
      sceneIdx: 1,
      sceneLabel: "ADEGAN II",
      folioLabel: "FOLIO V.2",
      chapterTitle: "BAGIAN II",
      narrativeText:
        "Ketika candi ke-999 hampir selesai dibangun oleh pasukan gaib, Roro Jonggrang meminta para dayang membakar jerami dan menumbuk lesung.",
      illustrationPrompt:
        "Hundreds of stone candi spires rising in moonlight while warm amber torches glow along the eastern horizon.",
      imageCaption: "Obor dan Lesung Menjelang Subuh",
      imageUrl: roroJonggrangImg,
      dioramaUrl: roroJonggrangImg,
      plates: [
        {
          plateNumberRoman: "II",
          plateLabel: "PELAT II DARI III",
          title: "Obor dan Lesung Menjelang Subuh",
          illustrationPrompt: "Torches glowing at the horizon near Prambanan.",
          imageUrl: roroJonggrangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Charon",
          stylePrompt: "tense rhythmic buildup",
          text: "Batu demi batu melayang tertata rapi hingga berdirilah sembilan ratus sembilan puluh sembilan candi. Dengan gelisah, Roro Jonggrang segera mengutus para perempuan desa menyalakan api di ufuk timur dan menumbuk padi bersama-sama.",
          durationSeconds: 9.4,
        },
        {
          speaker: "Roro Jonggrang",
          speakerLabel: "RORO JONGGRANG",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Leda",
          stylePrompt: "hushed urgent command",
          text: "“Tumbuklah lesung lebih kencang dan nyalakan obor di timur, agar langit tampak memerah seperti pagi!”",
          durationSeconds: 5.4,
        },
      ],
    },
    {
      pageNumber: 3,
      sceneIdx: 2,
      sceneLabel: "ADEGAN III",
      folioLabel: "FOLIO V.3",
      chapterTitle: "BAGIAN III",
      narrativeText:
        "Mengetahui fajar itu hanyalah muslihat, Bandung Bondowoso murka dan menggenapi candi keseribu dengan kutukan abadi.",
      illustrationPrompt:
        "Majestic ancient stone candi complex bathed in golden dawn mist on the Javanese plain.",
      imageCaption: "Arca Candi Keseribu",
      imageUrl: roroJonggrangImg,
      dioramaUrl: roroJonggrangImg,
      plates: [
        {
          plateNumberRoman: "III",
          plateLabel: "PELAT III DARI III",
          title: "Arca Candi Keseribu",
          illustrationPrompt: "Prambanan temple complex at sunrise.",
          imageUrl: roroJonggrangImg,
        },
      ],
      dialogueLines: [
        {
          speaker: "Bandung Bondowoso",
          speakerLabel: "BANDUNG BONDOWOSO",
          voiceRoleLabel: "Dialog Tokoh",
          isDialogue: true,
          voiceName: "Orus",
          stylePrompt: "thunderous betrayed wrath",
          text: "“Engkau telah menipuku, Roro Jonggrang! Candi ini baru sembilan ratus sembilan puluh sembilan—maka engkaulah yang akan menggenapinya menjadi arca keseribu!”",
          durationSeconds: 7.4,
        },
        {
          speaker: "Narator",
          speakerLabel: "NARATOR",
          voiceRoleLabel: "Narasi Sastra",
          isDialogue: false,
          voiceName: "Charon",
          stylePrompt: "reverent lasting epilogue",
          text: "Ketika fajar sejati akhirnya menyinari dataran Prambanan, berdirilah gugusan candi batu yang agung—menyimpan legenda abadi Putri Roro Jonggrang di jantung tanah Jawa.",
          durationSeconds: 8.2,
        },
      ],
    },
  ],
};

export const ALL_LOCAL_STORYBOOKS: Storybook[] = [
  MALIN_KUNDANG_STORYBOOK,
  TIMUN_MAS_STORYBOOK,
  DANAU_TOBA_STORYBOOK,
  SANGKURIANG_STORYBOOK,
  RORO_JONGGRANG_STORYBOOK,
];

export const INITIAL_LOCAL_STORYBOOK: Storybook = MALIN_KUNDANG_STORYBOOK;

export function createBespokeLocalStorybook(
  prompt: string,
  visualStyle: string,
  narratorVoice: string,
  paletteKey = "regency"
): Storybook {
  const pal =
    LOCAL_EDITION_PALETTES[paletteKey]?.palette ||
    LOCAL_EDITION_PALETTES.regency.palette;
  const cleanPrompt =
    prompt.trim() ||
    "Kisah rakyat Nusantara di sebuah desa berkabut tepi sungai yang penuh kearifan lokal.";
  const firstClause = cleanPrompt.split(/[.,;!?]/)[0].trim();
  const title =
    firstClause.length > 4 && firstClause.length <= 54
      ? firstClause
      : "Kisah Pilihan Nusantara";

  const plateMap: Record<string, string> = {
    regency: malinHarborImg,
    victorian: timunMasImg,
    wonderland: danauTobaImg,
    chronos: sangkuriangImg,
    americana: roroJonggrangImg,
  };
  const basePlate = plateMap[paletteKey] || malinHarborImg;

  return {
    id: `lokal_custom_${Date.now()}`,
    roman: "VI",
    bookHeaderLeft: "BUKU VI  ·  KISAH LOKAL NUSANTARA",
    year: "2026",
    genreFooterLeft: "CERITA RAKYAT NUSANTARA",
    settingFooterRight: "EDISI KISAH LOKAL",
    title,
    subtitle: "Bagian I",
    author: "Pustaka Kisah Nusantara",
    palette: pal,
    sourceType: "original-story",
    visualStyle,
    mood: "Hangat, puitis, bernuansa kearifan lokal Nusantara",
    musicPrompt:
      "Warm Indonesian acoustic chamber music with soft bamboo suling flute, gentle plucked kecapi, and resonant cello, instrumental only, no vocals.",
    charSheetPrompt: `Archival fine-press pen-and-ink watercolour illustration on warm cream paper (#F6F2EA) depicting Indonesian local folklore characters for: ${cleanPrompt}. Zero text.`,
    charSheetImageUrl: basePlate,
    coverImagePrompt: cleanPrompt,
    coverImageUrl: basePlate,
    titleCardEndSec: 2.6,
    totalDurationSeconds: 58.0,
    modelsUsed: DEFAULT_MODELS_USED,
    characters: [
      {
        id: "narator",
        name: "Narator",
        role: "Narasi Sastra",
        description: "Pencerita kisah lokal yang hangat dan tenang",
        voiceName: narratorVoice || "Kore",
        voiceStyle: "hangat, tenang, puitis",
      },
      {
        id: "tokoh_utama",
        name: "Kirana",
        role: "Dialog Tokoh",
        description: "Tokoh muda yang tulus dan pemberani",
        voiceName: "Leda",
        voiceStyle: "lembut, tulus, dan berani",
      },
      {
        id: "sesepuh",
        name: "Ki Ageng",
        role: "Dialog Tokoh",
        description: "Sesepuh desa yang arif dan berwibawa",
        voiceName: "Charon",
        voiceStyle: "tenang, bijaksana, dan berwibawa",
      },
    ],
    pages: [
      {
        pageNumber: 1,
        sceneIdx: 0,
        sceneLabel: "ADEGAN I",
        folioLabel: "FOLIO VI.1",
        chapterTitle: "BAGIAN I",
        narrativeText: cleanPrompt,
        illustrationPrompt: `Scene I for Indonesian local folklore: ${cleanPrompt}`,
        imageCaption: "Pembuka Kisah di Desa",
        imageUrl: basePlate,
        dioramaUrl: basePlate,
        plates: [
          {
            plateNumberRoman: "I",
            plateLabel: "PELAT I DARI III",
            title: "Pembuka Kisah di Desa",
            illustrationPrompt: cleanPrompt,
            imageUrl: basePlate,
          },
        ],
        dialogueLines: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            voiceRoleLabel: "Narasi Sastra",
            isDialogue: false,
            voiceName: narratorVoice || "Kore",
            text: `Di sebuah sudut Nusantara yang masih diselimuti kabut pagi, tuturan lama ini bermula: ${cleanPrompt}`,
            durationSeconds: 8.5,
          },
          {
            speaker: "Kirana",
            speakerLabel: "KIRANA",
            voiceRoleLabel: "Dialog Tokoh",
            isDialogue: true,
            voiceName: "Leda",
            text: "“Lihatlah tanda di tepi sungai itu, Ki Ageng—seolah alam sendiri sedang menyampaikan pesan kepada kita.”",
            durationSeconds: 5.5,
          },
          {
            speaker: "Ki Ageng",
            speakerLabel: "KI AGENG",
            voiceRoleLabel: "Dialog Tokoh",
            isDialogue: true,
            voiceName: "Charon",
            text: "“Setiap kisah yang jujur selalu menemukan jalannya sendiri, Nak. Dengarkanlah dengan hati yang tenang.”",
            durationSeconds: 5.8,
          },
        ],
      },
      {
        pageNumber: 2,
        sceneIdx: 1,
        sceneLabel: "ADEGAN II",
        folioLabel: "FOLIO VI.2",
        chapterTitle: "BAGIAN II",
        narrativeText:
          "Langkah perjalanan membawa mereka melewati rimba dan bukit, tempat ketulusan diuji di hadapan angin senja.",
        illustrationPrompt: `Scene II for Indonesian local folklore: ${cleanPrompt}`,
        imageCaption: "Ujian di Tepi Rimba",
        imageUrl: basePlate,
        dioramaUrl: basePlate,
        plates: [
          {
            plateNumberRoman: "II",
            plateLabel: "PELAT II DARI III",
            title: "Ujian di Tepi Rimba",
            illustrationPrompt: cleanPrompt,
            imageUrl: basePlate,
          },
        ],
        dialogueLines: [
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            voiceRoleLabel: "Narasi Sastra",
            isDialogue: false,
            voiceName: narratorVoice || "Kore",
            text: "Ketika senja mulai turun mewarnai pepohonan, keteguhan hati menjadi satu-satunya pelita di sepanjang jalan setapak.",
            durationSeconds: 7.0,
          },
          {
            speaker: "Kirana",
            speakerLabel: "KIRANA",
            voiceRoleLabel: "Dialog Tokoh",
            isDialogue: true,
            voiceName: "Leda",
            text: "“Aku tidak akan berpaling, sebab janji kebaikan harus selalu ditepati sampai akhir.”",
            durationSeconds: 5.2,
          },
        ],
      },
      {
        pageNumber: 3,
        sceneIdx: 2,
        sceneLabel: "ADEGAN III",
        folioLabel: "FOLIO VI.3",
        chapterTitle: "BAGIAN III",
        narrativeText:
          "Fajar kembali menyingsing dengan damai, meninggalkan hikmah yang hidup sepanjang masa.",
        illustrationPrompt: `Scene III for Indonesian local folklore: ${cleanPrompt}`,
        imageCaption: "Fajar dan Hikmah Nusantara",
        imageUrl: basePlate,
        dioramaUrl: basePlate,
        plates: [
          {
            plateNumberRoman: "III",
            plateLabel: "PELAT III DARI III",
            title: "Fajar dan Hikmah Nusantara",
            illustrationPrompt: cleanPrompt,
            imageUrl: basePlate,
          },
        ],
        dialogueLines: [
          {
            speaker: "Ki Ageng",
            speakerLabel: "KI AGENG",
            voiceRoleLabel: "Dialog Tokoh",
            isDialogue: true,
            voiceName: "Charon",
            text: "“Ingatlah hari ini, agar kelak anak cucu tahu bahwa kebijaksanaan selalu melampaui keserakahan.”",
            durationSeconds: 6.0,
          },
          {
            speaker: "Narator",
            speakerLabel: "NARATOR",
            voiceRoleLabel: "Narasi Sastra",
            isDialogue: false,
            voiceName: narratorVoice || "Kore",
            text: "Dan begitulah kisah itu terus hidup dari generasi ke generasi, sehangat cahaya matahari pagi di bumi Nusantara.",
            durationSeconds: 6.8,
          },
        ],
      },
    ],
  };
}

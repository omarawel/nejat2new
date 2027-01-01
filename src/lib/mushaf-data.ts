/**
 * Authentic 604-Page Madani Mushaf Data, 30 Juz Index, 114 Surahs,
 * 11 Verified Live Qari Audio Reciters, and Reading Position / Bookmark Storage.
 */

export const TOTAL_MUSHAF_PAGES = 604;

export interface MushafJuzInfo {
  juz: number;
  startPage: number;
  startSurah: number;
  startAyah: number;
  arabic: string;
  name: string;
  rangeDe: string;
  rangeEn: string;
}

export interface MushafSurahInfo {
  number: number;
  arabicName: string;
  latinName: string;
  ayahCount: number;
  revelation: "Meccan" | "Medinan";
  startPage: number;
}

export interface MushafReciter {
  id: string;
  nameLatin: string;
  nameArabic: string;
  styleDe: string;
  styleEn: string;
  cdn: "islamic-network" | "everyayah";
  path: string;
}

export interface MushafAyah {
  /** Global ayah number 1..6236 */
  number: number;
  /** Ayah number inside its surah */
  numberInSurah: number;
  /** Pure Arabic Uthmani text (cleaned of BOM and inline Bismillah prefix) */
  text: string;
  juz: number;
  page: number;
  hizbQuarter: number;
  sajda: boolean;
  surah: {
    number: number;
    name: string;
    englishName: string;
    revelationType: string;
    numberOfAyahs: number;
  };
}

export interface MushafWord {
  id: number;
  position: number;
  /** Exact printed Madani Mushaf line number (1..15) */
  lineNumber: number;
  charType: "word" | "end";
  /** Official King Fahd Complex QCF V1 glyph code for this page's WOFF2 font */
  codeV1: string;
  /** Pure Unicode Uthmani word text (for accessibility, copy, and fallback) */
  textUthmani: string;
  globalAyahNumber: number;
  surahNumber: number;
  ayahNumberInSurah: number;
}

export type MushafPageRow =
  | {
      kind: "surah_header";
      key: string;
      surah: MushafAyah["surah"];
      lineSlot: number;
    }
  | {
      kind: "bismillah";
      key: string;
      surahNumber: number;
      lineSlot: number;
    }
  | {
      kind: "text_line";
      key: string;
      lineNumber: number;
      centered: boolean;
      words: MushafWord[];
    };

export interface MushafPageData {
  pageNumber: number;
  juz: number;
  primarySurah: MushafAyah["surah"];
  surahsOnPage: MushafAyah["surah"][];
  ayahs: MushafAyah[];
  /** Exact 15-line King Fahd Madani Mushaf rows (headers, Bismillah, and word lines) */
  rows: MushafPageRow[];
  /** True when page data carries authentic KFGQPC QCF V1 glyphs & exact 15-line coordinates */
  hasQcfLayout: boolean;
}

export interface MushafTranslationEdition {
  id: string;
  languageCode: string;
  languageNative: string;
  labelDe: string;
  labelEn: string;
  translator: string;
  rtl?: boolean;
}

export interface MushafBookmark {
  id: string;
  page: number;
  juz: number;
  surahNumber: number;
  surahArabic: string;
  surahLatin: string;
  ayahNumberInSurah: number;
  globalAyahNumber: number;
  snippetArabic: string;
  note: string;
  createdAtIso: string;
  isFavorite?: boolean;
  isPinned?: boolean;
  savedTranslationText?: string;
  savedTranslationEdition?: string;
}

export interface MushafLastRead {
  page: number;
  juz: number;
  surahNumber: number;
  surahLatin: string;
  surahArabic: string;
  ayahNumberInSurah?: number;
  updatedAtIso: string;
}

export const MUSHAF_JUZ_LIST: MushafJuzInfo[] = [
  { juz: 1, startPage: 1, startSurah: 1, startAyah: 1, arabic: "الم", name: "Alif Lam Mim", rangeDe: "Al-Fatiha 1:1 – Al-Baqara 2:141", rangeEn: "Al-Fatihah 1:1 – Al-Baqarah 2:141" },
  { juz: 2, startPage: 22, startSurah: 2, startAyah: 142, arabic: "سَيَقُولُ", name: "Sayaqul", rangeDe: "Al-Baqara 2:142 – 2:252", rangeEn: "Al-Baqarah 2:142 – 2:252" },
  { juz: 3, startPage: 42, startSurah: 2, startAyah: 253, arabic: "تِلْكَ الرُّسُلُ", name: "Tilka r-Rusul", rangeDe: "Al-Baqara 2:253 – Ali Imran 3:92", rangeEn: "Al-Baqarah 2:253 – Ali Imran 3:92" },
  { juz: 4, startPage: 62, startSurah: 3, startAyah: 93, arabic: "لَنْ تَنَالُوا", name: "Lan Tanalu", rangeDe: "Ali Imran 3:93 – An-Nisa 4:23", rangeEn: "Ali Imran 3:93 – An-Nisa 4:23" },
  { juz: 5, startPage: 82, startSurah: 4, startAyah: 24, arabic: "وَالْمُحْصَنَاتُ", name: "Wal-Muhsanat", rangeDe: "An-Nisa 4:24 – 4:147", rangeEn: "An-Nisa 4:24 – 4:147" },
  { juz: 6, startPage: 102, startSurah: 4, startAyah: 148, arabic: "لَا يُحِبُّ اللَّهُ", name: "La Yuhibbu Allah", rangeDe: "An-Nisa 4:148 – Al-Maida 5:81", rangeEn: "An-Nisa 4:148 – Al-Maidah 5:81" },
  { juz: 7, startPage: 121, startSurah: 5, startAyah: 82, arabic: "وَإِذَا سَمِعُوا", name: "Wa Idha Samiu", rangeDe: "Al-Maida 5:82 – Al-Anam 6:110", rangeEn: "Al-Maidah 5:82 – Al-Anam 6:110" },
  { juz: 8, startPage: 142, startSurah: 6, startAyah: 111, arabic: "وَلَوْ أَنَّنَا", name: "Wa Law Annana", rangeDe: "Al-Anam 6:111 – Al-Araf 7:87", rangeEn: "Al-Anam 6:111 – Al-Araf 7:87" },
  { juz: 9, startPage: 162, startSurah: 7, startAyah: 88, arabic: "قَالَ الْمَلَأُ", name: "Qala l-Mala", rangeDe: "Al-Araf 7:88 – Al-Anfal 8:40", rangeEn: "Al-Araf 7:88 – Al-Anfal 8:40" },
  { juz: 10, startPage: 182, startSurah: 8, startAyah: 41, arabic: "وَاعْلَمُوا", name: "Wa'lamu", rangeDe: "Al-Anfal 8:41 – At-Tauba 9:92", rangeEn: "Al-Anfal 8:41 – At-Tawbah 9:92" },
  { juz: 11, startPage: 201, startSurah: 9, startAyah: 93, arabic: "يَعْتَذِرُونَ", name: "Ya'tadhirun", rangeDe: "At-Tauba 9:93 – Hud 11:5", rangeEn: "At-Tawbah 9:93 – Hud 11:5" },
  { juz: 12, startPage: 222, startSurah: 11, startAyah: 6, arabic: "وَمَا مِنْ دَابَّةٍ", name: "Wa Ma Min Dabbah", rangeDe: "Hud 11:6 – Yusuf 12:52", rangeEn: "Hud 11:6 – Yusuf 12:52" },
  { juz: 13, startPage: 242, startSurah: 12, startAyah: 53, arabic: "وَمَا أُبَرِّئُ", name: "Wa Ma Ubarri'u", rangeDe: "Yusuf 12:53 – Ibrahim 14:52", rangeEn: "Yusuf 12:53 – Ibrahim 14:52" },
  { juz: 14, startPage: 262, startSurah: 15, startAyah: 1, arabic: "رُبَمَا", name: "Rubama", rangeDe: "Al-Hijr 15:1 – An-Nahl 16:128", rangeEn: "Al-Hijr 15:1 – An-Nahl 16:128" },
  { juz: 15, startPage: 282, startSurah: 17, startAyah: 1, arabic: "سُبْحَانَ الَّذِي", name: "Subhana lladhi", rangeDe: "Al-Isra 17:1 – Al-Kahf 18:74", rangeEn: "Al-Isra 17:1 – Al-Kahf 18:74" },
  { juz: 16, startPage: 302, startSurah: 18, startAyah: 75, arabic: "قَالَ أَلَمْ", name: "Qala Alam", rangeDe: "Al-Kahf 18:75 – Ta-Ha 20:135", rangeEn: "Al-Kahf 18:75 – Ta-Ha 20:135" },
  { juz: 17, startPage: 322, startSurah: 21, startAyah: 1, arabic: "اقْتَرَبَ", name: "Iqtaraba", rangeDe: "Al-Anbiya 21:1 – Al-Hajj 22:78", rangeEn: "Al-Anbiya 21:1 – Al-Hajj 22:78" },
  { juz: 18, startPage: 342, startSurah: 23, startAyah: 1, arabic: "قَدْ أَفْلَحَ", name: "Qad Aflaha", rangeDe: "Al-Muminun 23:1 – Al-Furqan 25:20", rangeEn: "Al-Muminun 23:1 – Al-Furqan 25:20" },
  { juz: 19, startPage: 362, startSurah: 25, startAyah: 21, arabic: "وَقَالَ الَّذِينَ", name: "Wa Qala lladhina", rangeDe: "Al-Furqan 25:21 – An-Naml 27:55", rangeEn: "Al-Furqan 25:21 – An-Naml 27:55" },
  { juz: 20, startPage: 382, startSurah: 27, startAyah: 56, arabic: "أَمَّنْ خَلَقَ", name: "Amman Khalaqa", rangeDe: "An-Naml 27:56 – Al-Ankabut 29:45", rangeEn: "An-Naml 27:56 – Al-Ankabut 29:45" },
  { juz: 21, startPage: 402, startSurah: 29, startAyah: 46, arabic: "اتْلُ مَا أُوحِيَ", name: "Utlu Ma Uhiya", rangeDe: "Al-Ankabut 29:46 – Al-Ahzab 33:30", rangeEn: "Al-Ankabut 29:46 – Al-Ahzab 33:30" },
  { juz: 22, startPage: 422, startSurah: 33, startAyah: 31, arabic: "وَمَنْ يَقْنُتْ", name: "Wa Man Yaqnut", rangeDe: "Al-Ahzab 33:31 – Ya-Sin 36:27", rangeEn: "Al-Ahzab 33:31 – Ya-Sin 36:27" },
  { juz: 23, startPage: 442, startSurah: 36, startAyah: 28, arabic: "وَمَا لِيَ", name: "Wa Mali", rangeDe: "Ya-Sin 36:28 – Az-Zumar 39:31", rangeEn: "Ya-Sin 36:28 – Az-Zumar 39:31" },
  { juz: 24, startPage: 462, startSurah: 39, startAyah: 32, arabic: "فَمَنْ أَظْلَمُ", name: "Faman Azlamu", rangeDe: "Az-Zumar 39:32 – Fussilat 41:46", rangeEn: "Az-Zumar 39:32 – Fussilat 41:46" },
  { juz: 25, startPage: 482, startSurah: 41, startAyah: 47, arabic: "إِلَيْهِ يُرَدُّ", name: "Ilayhi Yuraddu", rangeDe: "Fussilat 41:47 – Al-Jathiya 45:37", rangeEn: "Fussilat 41:47 – Al-Jathiyah 45:37" },
  { juz: 26, startPage: 502, startSurah: 46, startAyah: 1, arabic: "حم", name: "Ha Mim", rangeDe: "Al-Ahqaf 46:1 – Adh-Dhariyat 51:30", rangeEn: "Al-Ahqaf 46:1 – Adh-Dhariyat 51:30" },
  { juz: 27, startPage: 522, startSurah: 51, startAyah: 31, arabic: "قَالَ فَمَا خَطْبُكُمْ", name: "Qala Fama Khatbukum", rangeDe: "Adh-Dhariyat 51:31 – Al-Hadid 57:29", rangeEn: "Adh-Dhariyat 51:31 – Al-Hadid 57:29" },
  { juz: 28, startPage: 542, startSurah: 58, startAyah: 1, arabic: "قَدْ سَمِعَ اللَّهُ", name: "Qad Sami'a Allah", rangeDe: "Al-Mujadila 58:1 – At-Tahrim 66:12", rangeEn: "Al-Mujadilah 58:1 – At-Tahrim 66:12" },
  { juz: 29, startPage: 562, startSurah: 67, startAyah: 1, arabic: "تَبَارَكَ الَّذِي", name: "Tabaraka lladhi", rangeDe: "Al-Mulk 67:1 – Al-Mursalat 77:50", rangeEn: "Al-Mulk 67:1 – Al-Mursalat 77:50" },
  { juz: 30, startPage: 582, startSurah: 78, startAyah: 1, arabic: "عَمَّ", name: "Amma (Juz Amma)", rangeDe: "An-Naba 78:1 – An-Nas 114:6", rangeEn: "An-Naba 78:1 – An-Nas 114:6" },
];

const RAW_SURAHS: [number, string, string, number, "M" | "D", number][] = [
  [1,"سُورَةُ ٱلْفَاتِحَةِ","Al-Fatihah",7,"M",1],[2,"سُورَةُ البَقَرَةِ","Al-Baqarah",286,"D",2],[3,"سُورَةُ آلِ عِمۡرَانَ","Ali Imran",200,"D",50],[4,"سُورَةُ النِّسَاءِ","An-Nisa",176,"D",77],[5,"سُورَةُ المَائـِدَةِ","Al-Maidah",120,"D",106],[6,"سُورَةُ الأَنۡعَامِ","Al-An'am",165,"M",128],[7,"سُورَةُ الأَعۡرَافِ","Al-A'raf",206,"M",151],[8,"سُورَةُ الأَنفَالِ","Al-Anfal",75,"D",177],[9,"سُورَةُ التَّوۡبَةِ","At-Tawbah",129,"D",187],[10,"سُورَةُ يُونُسَ","Yunus",109,"M",208],
  [11,"سُورَةُ هُودٍ","Hud",123,"M",221],[12,"سُورَةُ يُوسُفَ","Yusuf",111,"M",235],[13,"سُورَةُ الرَّعۡدِ","Ar-Ra'd",43,"D",249],[14,"سُورَةُ إِبۡرَاهِيمَ","Ibrahim",52,"M",255],[15,"سُورَةُ الحِجۡرِ","Al-Hijr",99,"M",262],[16,"سُورَةُ النَّحۡلِ","An-Nahl",128,"M",267],[17,"سُورَةُ الإِسۡرَاءِ","Al-Isra",111,"M",282],[18,"سُورَةُ الكَهۡفِ","Al-Kahf",110,"M",293],[19,"سُورَةُ مَرۡيَمَ","Maryam",98,"M",305],[20,"سُورَةُ طه","Ta-Ha",135,"M",312],
  [21,"سُورَةُ الأَنبِيَاءِ","Al-Anbiya",112,"M",322],[22,"سُورَةُ الحَجِّ","Al-Hajj",78,"D",332],[23,"سُورَةُ المُؤۡمِنُونَ","Al-Mu'minun",118,"M",342],[24,"سُورَةُ النُّورِ","An-Nur",64,"D",350],[25,"سُورَةُ الفُرۡقَانِ","Al-Furqan",77,"M",359],[26,"سُورَةُ الشُّعَرَاءِ","Ash-Shu'ara",227,"M",367],[27,"سُورَةُ النَّمۡلِ","An-Naml",93,"M",377],[28,"سُورَةُ القَصَصِ","Al-Qasas",88,"M",385],[29,"سُورَةُ العَنكَبُوتِ","Al-Ankabut",69,"M",396],[30,"سُورَةُ الرُّومِ","Ar-Rum",60,"M",404],
  [31,"سُورَةُ لُقۡمَانَ","Luqman",34,"M",411],[32,"سُورَةُ السَّجۡدَةِ","As-Sajdah",30,"M",415],[33,"سُورَةُ الأَحۡزَابِ","Al-Ahzab",73,"D",418],[34,"سُورَةُ سَبَإٍ","Saba",54,"M",428],[35,"سُورَةُ فَاطِرٍ","Fatir",45,"M",434],[36,"سُورَةُ يسٓ","Ya-Sin",83,"M",440],[37,"سُورَةُ الصَّافَّاتِ","As-Saffat",182,"M",446],[38,"سُورَةُ صٓ","Sad",88,"M",453],[39,"سُورَةُ الزُّمَرِ","Az-Zumar",75,"M",458],[40,"سُورَةُ غَافِرٍ","Ghafir",85,"M",467],
  [41,"سُورَةُ فُصِّلَتۡ","Fussilat",54,"M",477],[42,"سُورَةُ الشُّورَىٰ","Ash-Shura",53,"M",483],[43,"سُورَةُ الزُّخۡرُفِ","Az-Zukhruf",89,"M",489],[44,"سُورَةُ الدُّخَانِ","Ad-Dukhan",59,"M",496],[45,"سُورَةُ الجَاثِيَةِ","Al-Jathiyah",37,"M",499],[46,"سُورَةُ الأَحۡقَافِ","Al-Ahqaf",35,"M",502],[47,"سُورَةُ مُحَمَّدٍ","Muhammad",38,"D",507],[48,"سُورَةُ الفَتۡحِ","Al-Fath",29,"D",511],[49,"سُورَةُ الحُجُرَاتِ","Al-Hujurat",18,"D",515],[50,"سُورَةُ قٓ","Qaf",45,"M",518],
  [51,"سُورَةُ الذَّارِيَاتِ","Adh-Dhariyat",60,"M",520],[52,"سُورَةُ الطُّورِ","At-Tur",49,"M",523],[53,"سُورَةُ النَّجۡمِ","An-Najm",62,"M",526],[54,"سُورَةُ القَمَرِ","Al-Qamar",55,"M",528],[55,"سُورَةُ الرَّحۡمَٰن","Ar-Rahman",78,"D",531],[56,"سُورَةُ الوَاقِعَةِ","Al-Waqi'ah",96,"M",534],[57,"سُورَةُ الحَدِيدِ","Al-Hadid",29,"D",537],[58,"سُورَةُ المُجَادلَةِ","Al-Mujadilah",22,"D",542],[59,"سُورَةُ الحَشۡرِ","Al-Hashr",24,"D",545],[60,"سُورَةُ المُمۡتَحنَةِ","Al-Mumtahanah",13,"D",549],
  [61,"سُورَةُ الصَّفِّ","As-Saff",14,"D",551],[62,"سُورَةُ الجُمُعَةِ","Al-Jumu'ah",11,"D",553],[63,"سُورَةُ المُنَافِقُونَ","Al-Munafiqun",11,"D",554],[64,"سُورَةُ التَّغَابُنِ","At-Taghabun",18,"D",556],[65,"سُورَةُ الطَّلَاقِ","At-Talaq",12,"D",558],[66,"سُورَةُ التَّحۡرِيمِ","At-Tahrim",12,"D",560],[67,"سُورَةُ المُلۡكِ","Al-Mulk",30,"M",562],[68,"سُورَةُ القَلَمِ","Al-Qalam",52,"M",564],[69,"سُورَةُ الحَاقَّةِ","Al-Haqqah",52,"M",566],[70,"سُورَةُ المَعَارِجِ","Al-Ma'arij",44,"M",568],
  [71,"سُورَةُ نُوحٍ","Nuh",28,"M",570],[72,"سُورَةُ الجِنِّ","Al-Jinn",28,"M",572],[73,"سُورَةُ المُزَّمِّلِ","Al-Muzzammil",20,"M",574],[74,"سُورَةُ المُدَّثِّرِ","Al-Muddaththir",56,"M",575],[75,"سُورَةُ القِيَامَةِ","Al-Qiyamah",40,"M",577],[76,"سُورَةُ الإِنسَانِ","Al-Insan",31,"D",578],[77,"سُورَةُ المُرۡسَلَاتِ","Al-Mursalat",50,"M",580],[78,"سُورَةُ النَّبَإِ","An-Naba",40,"M",582],[79,"سُورَةُ النَّازِعَاتِ","An-Nazi'at",46,"M",583],[80,"سُورَةُ عَبَسَ","Abasa",42,"M",585],
  [81,"سُورَةُ التَّكۡوِيرِ","At-Takwir",29,"M",586],[82,"سُورَةُ الانفِطَارِ","Al-Infitar",19,"M",587],[83,"سُورَةُ المُطَفِّفِينَ","Al-Mutaffifin",36,"M",587],[84,"سُورَةُ الانشِقَاقِ","Al-Inshiqaq",25,"M",589],[85,"سُورَةُ البُرُوجِ","Al-Buruj",22,"M",590],[86,"سُورَةُ الطَّارِقِ","At-Tariq",17,"M",591],[87,"سُورَةُ الأَعۡلَىٰ","Al-A'la",19,"M",591],[88,"سُورَةُ الغَاشِيَةِ","Al-Ghashiyah",26,"M",592],[89,"سُورَةُ الفَجۡرِ","Al-Fajr",30,"M",593],[90,"سُورَةُ البَلَدِ","Al-Balad",20,"M",594],
  [91,"سُورَةُ الشَّمۡسِ","Ash-Shams",15,"M",595],[92,"سُورَةُ اللَّيۡلِ","Al-Layl",21,"M",595],[93,"سُورَةُ الضُّحَىٰ","Ad-Duha",11,"M",596],[94,"سُورَةُ الشَّرۡحِ","Ash-Sharh",8,"M",596],[95,"سُورَةُ التِّينِ","At-Tin",8,"M",597],[96,"سُورَةُ العَلَقِ","Al-Alaq",19,"M",597],[97,"سُورَةُ القَدۡرِ","Al-Qadr",5,"M",598],[98,"سُورَةُ البَيِّنَةِ","Al-Bayyinah",8,"D",598],[99,"سُورَةُ الزَّلۡزَلَةِ","Az-Zalzalah",8,"D",599],[100,"سُورَةُ العَادِيَاتِ","Al-Adiyat",11,"M",599],
  [101,"سُورَةُ القَارِعَةِ","Al-Qari'ah",11,"M",600],[102,"سُورَةُ التَّكَاثُرِ","At-Takathur",8,"M",600],[103,"سُورَةُ العَصۡرِ","Al-Asr",3,"M",601],[104,"سُورَةُ الهُمَزَةِ","Al-Humazah",9,"M",601],[105,"سُورَةُ الفِيلِ","Al-Fil",5,"M",601],[106,"سُورَةُ قُرَيۡشٍ","Quraysh",4,"M",602],[107,"سُورَةُ المَاعُونِ","Al-Ma'un",7,"M",602],[108,"سُورَةُ الكَوۡثَرِ","Al-Kawthar",3,"M",602],[109,"سُورَةُ الكَافِرُونَ","Al-Kafirun",6,"M",603],[110,"سُورَةُ النَّصۡرِ","An-Nasr",3,"D",603],
  [111,"سُورَةُ المَسَدِ","Al-Masad",5,"M",603],[112,"سُورَةُ الإِخۡلَاصِ","Al-Ikhlas",4,"M",604],[113,"سُورَةُ الفَلَقِ","Al-Falaq",5,"M",604],[114,"سُورَةُ النَّاسِ","An-Nas",6,"M",604],
];

export const MUSHAF_SURAHS: MushafSurahInfo[] = RAW_SURAHS.map(
  ([number, arabicName, latinName, ayahCount, rev, startPage]) => ({
    number,
    arabicName,
    latinName,
    ayahCount,
    revelation: rev === "M" ? "Meccan" : "Medinan",
    startPage,
  })
);

/**
 * 11 Beloved, Live-Verified Qari Reciters (all HTTP 200 tested).
 */
export const MUSHAF_RECITERS: MushafReciter[] = [
  {
    id: "alafasy",
    nameLatin: "Mishary Rashid Alafasy",
    nameArabic: "مشاري راشد العفاسي",
    styleDe: "Kuwait · Klar & Melodisch",
    styleEn: "Kuwait · Clear & Melodic",
    cdn: "islamic-network",
    path: "128/ar.alafasy",
  },
  {
    id: "abdulbasit",
    nameLatin: "Abdul Basit Abdus Samad",
    nameArabic: "عبد الباسط عبد الصمد",
    styleDe: "Ägypten · Klassisch Murattal",
    styleEn: "Egypt · Classic Murattal",
    cdn: "islamic-network",
    path: "64/ar.abdulbasitmurattal",
  },
  {
    id: "husary",
    nameLatin: "Mahmoud Khalil Al-Husary",
    nameArabic: "محمود خليل الحصري",
    styleDe: "Ägypten · Präzises Tajwid",
    styleEn: "Egypt · Precise Tajweed",
    cdn: "islamic-network",
    path: "128/ar.husary",
  },
  {
    id: "minshawi",
    nameLatin: "Mohamed Siddiq El-Minshawi",
    nameArabic: "محمد صديق المنشاوي",
    styleDe: "Ägypten · Herzergreifend",
    styleEn: "Egypt · Soulful Murattal",
    cdn: "islamic-network",
    path: "128/ar.minshawi",
  },
  {
    id: "mahermuaiqly",
    nameLatin: "Maher Al-Muaiqly",
    nameArabic: "ماهر المعيقلي",
    styleDe: "Mekka · Imam der Kaaba",
    styleEn: "Makkah · Haram Imam",
    cdn: "islamic-network",
    path: "128/ar.mahermuaiqly",
  },
  {
    id: "sudais",
    nameLatin: "Abdur-Rahman As-Sudais",
    nameArabic: "عبد الرحمن السديس",
    styleDe: "Mekka · Masjid al-Haram",
    styleEn: "Makkah · Masjid al-Haram",
    cdn: "islamic-network",
    path: "64/ar.abdurrahmaansudais",
  },
  {
    id: "yasser",
    nameLatin: "Yasser Al-Dosari",
    nameArabic: "ياسر الدوسري",
    styleDe: "Mekka · Gefühlvoll & Tief",
    styleEn: "Makkah · Deep & Emotional",
    cdn: "everyayah",
    path: "Yasser_Ad-Dussary_128kbps",
  },
  {
    id: "ghamdi",
    nameLatin: "Saad Al-Ghamdi",
    nameArabic: "سعد الغامدي",
    styleDe: "Saudi-Arabien · Ruhig & Sanft",
    styleEn: "Saudi Arabia · Calm & Gentle",
    cdn: "everyayah",
    path: "Ghamadi_40kbps",
  },
  {
    id: "shuraim",
    nameLatin: "Saud Al-Shuraim",
    nameArabic: "سعود الشريم",
    styleDe: "Mekka · Kraftvoll & Klar",
    styleEn: "Makkah · Strong & Crisp",
    cdn: "everyayah",
    path: "Saood_ash-Shuraym_128kbps",
  },
  {
    id: "qatami",
    nameLatin: "Nasser Al-Qatami",
    nameArabic: "ناصر القطامي",
    styleDe: "Riad · Bewegend & Warm",
    styleEn: "Riyadh · Moving & Warm",
    cdn: "everyayah",
    path: "Nasser_Alqatami_128kbps",
  },
  {
    id: "shatri",
    nameLatin: "Abu Bakr Al-Shatri",
    nameArabic: "أبو بكر الشاطري",
    styleDe: "Dschidda · Sanft & Fließend",
    styleEn: "Jeddah · Smooth & Serene",
    cdn: "islamic-network",
    path: "128/ar.shaatree",
  },
];

export function getReciterById(id: string): MushafReciter {
  return MUSHAF_RECITERS.find((r) => r.id === id) || MUSHAF_RECITERS[0];
}

/**
 * 32 Live-Verified Multi-Language Quran Translation & Tafsir Editions (AlQuran Cloud).
 */
export const MUSHAF_TRANSLATION_EDITIONS: MushafTranslationEdition[] = [
  {
    id: "de.bubenheim",
    languageCode: "de",
    languageNative: "Deutsch",
    labelDe: "Deutsch (Bubenheim & Elyas)",
    labelEn: "German (Bubenheim & Elyas)",
    translator: "A. S. F. Bubenheim & N. Elyas",
  },
  {
    id: "de.aburida",
    languageCode: "de",
    languageNative: "Deutsch",
    labelDe: "Deutsch (Abu Rida)",
    labelEn: "German (Abu Rida)",
    translator: "Abu Rida Muhammad ibn Ahmad",
  },
  {
    id: "en.sahih",
    languageCode: "en",
    languageNative: "English",
    labelDe: "Englisch (Saheeh International)",
    labelEn: "English (Saheeh International)",
    translator: "Saheeh International",
  },
  {
    id: "en.yusufali",
    languageCode: "en",
    languageNative: "English",
    labelDe: "Englisch (Yusuf Ali)",
    labelEn: "English (Yusuf Ali)",
    translator: "Abdullah Yusuf Ali",
  },
  {
    id: "tr.diyanet",
    languageCode: "tr",
    languageNative: "Türkçe",
    labelDe: "Türkisch (Diyanet İşleri)",
    labelEn: "Turkish (Diyanet İşleri)",
    translator: "Diyanet İşleri",
  },
  {
    id: "am.sadiq",
    languageCode: "am",
    languageNative: "አማርኛ",
    labelDe: "Amharisch (Sadiq & Sani)",
    labelEn: "Amharic (Sadiq & Sani)",
    translator: "Muhammed Sadiq & Muhammed Sani Habib",
  },
  {
    id: "fr.hamidullah",
    languageCode: "fr",
    languageNative: "Français",
    labelDe: "Französisch (Hamidullah)",
    labelEn: "French (Hamidullah)",
    translator: "Muhammad Hamidullah",
  },
  {
    id: "es.cortes",
    languageCode: "es",
    languageNative: "Español",
    labelDe: "Spanisch (Julio Cortés)",
    labelEn: "Spanish (Julio Cortés)",
    translator: "Julio Cortés",
  },
  {
    id: "nl.keyzer",
    languageCode: "nl",
    languageNative: "Nederlands",
    labelDe: "Niederländisch (Salomo Keyzer)",
    labelEn: "Dutch (Salomo Keyzer)",
    translator: "Salomo Keyzer",
  },
  {
    id: "it.piccardo",
    languageCode: "it",
    languageNative: "Italiano",
    labelDe: "Italienisch (Hamza Piccardo)",
    labelEn: "Italian (Hamza Piccardo)",
    translator: "Hamza Roberto Piccardo",
  },
  {
    id: "pt.elhayek",
    languageCode: "pt",
    languageNative: "Português",
    labelDe: "Portugiesisch (Samir El-Hayek)",
    labelEn: "Portuguese (Samir El-Hayek)",
    translator: "Samir El-Hayek",
  },
  {
    id: "bs.korkut",
    languageCode: "bs",
    languageNative: "Bosanski",
    labelDe: "Bosnisch (Besim Korkut)",
    labelEn: "Bosnian (Besim Korkut)",
    translator: "Besim Korkut",
  },
  {
    id: "sq.ahmeti",
    languageCode: "sq",
    languageNative: "Shqip",
    labelDe: "Albanisch (Sherif Ahmeti)",
    labelEn: "Albanian (Sherif Ahmeti)",
    translator: "Sherif Ahmeti",
  },
  {
    id: "so.abduh",
    languageCode: "so",
    languageNative: "Soomaali",
    labelDe: "Somali (Mahmud Abduh)",
    labelEn: "Somali (Mahmud Abduh)",
    translator: "Mahmud Muhammad Abduh",
  },
  {
    id: "sw.barwani",
    languageCode: "sw",
    languageNative: "Kiswahili",
    labelDe: "Suaheli (Ali Muhsin Al-Barwani)",
    labelEn: "Swahili (Ali Muhsin Al-Barwani)",
    translator: "Ali Muhsin Al-Barwani",
  },
  {
    id: "ha.gumi",
    languageCode: "ha",
    languageNative: "Hausa",
    labelDe: "Hausa (Abubakar Gumi)",
    labelEn: "Hausa (Abubakar Gumi)",
    translator: "Abubakar Mahmoud Gumi",
  },
  {
    id: "ur.jalandhry",
    languageCode: "ur",
    languageNative: "اردو",
    labelDe: "Urdu (Jalandhry)",
    labelEn: "Urdu (Jalandhry)",
    translator: "Fateh Muhammad Jalandhry",
    rtl: true,
  },
  {
    id: "fa.ayati",
    languageCode: "fa",
    languageNative: "فارسی",
    labelDe: "Persisch / Farsi (Ayati)",
    labelEn: "Persian / Farsi (Ayati)",
    translator: "AbdolMohammad Ayati",
    rtl: true,
  },
  {
    id: "ku.asan",
    languageCode: "ku",
    languageNative: "کوردی",
    labelDe: "Kurdisch (Tafsiri Asan)",
    labelEn: "Kurdish (Tafsiri Asan)",
    translator: "Burhan Muhammad-Amin",
    rtl: true,
  },
  {
    id: "bn.bengali",
    languageCode: "bn",
    languageNative: "বাংলা",
    labelDe: "Bengalisch (Muhiuddin Khan)",
    labelEn: "Bengali (Muhiuddin Khan)",
    translator: "Muhiuddin Khan",
  },
  {
    id: "hi.hindi",
    languageCode: "hi",
    languageNative: "हिन्दी",
    labelDe: "Hindi (Farooq Khan & Nadwi)",
    labelEn: "Hindi (Farooq Khan & Nadwi)",
    translator: "Suhel Farooq Khan & Saifur Rahman Nadwi",
  },
  {
    id: "ta.tamil",
    languageCode: "ta",
    languageNative: "தமிழ்",
    labelDe: "Tamil (Jan Trust Foundation)",
    labelEn: "Tamil (Jan Trust Foundation)",
    translator: "Jan Trust Foundation",
  },
  {
    id: "ml.abdulhameed",
    languageCode: "ml",
    languageNative: "മലയാളം",
    labelDe: "Malayalam (Abdul Hameed)",
    labelEn: "Malayalam (Abdul Hameed)",
    translator: "Abdul Hameed & Parappoor",
  },
  {
    id: "id.indonesian",
    languageCode: "id",
    languageNative: "Bahasa Indonesia",
    labelDe: "Indonesisch (Kemenag)",
    labelEn: "Indonesian (Kemenag)",
    translator: "Bahasa Indonesia",
  },
  {
    id: "ms.basmeih",
    languageCode: "ms",
    languageNative: "Bahasa Melayu",
    labelDe: "Malaiisch (Abdullah Basmeih)",
    labelEn: "Malay (Abdullah Basmeih)",
    translator: "Abdullah Muhammad Basmeih",
  },
  {
    id: "ru.kuliev",
    languageCode: "ru",
    languageNative: "Русский",
    labelDe: "Russisch (Elmir Kuliev)",
    labelEn: "Russian (Elmir Kuliev)",
    translator: "Elmir Kuliev",
  },
  {
    id: "az.mammadaliyev",
    languageCode: "az",
    languageNative: "Azərbaycanca",
    labelDe: "Aserbaidschanisch (Məmmədəliyev)",
    labelEn: "Azerbaijani (Mammadaliyev)",
    translator: "V. Mammadaliyev & Z. Bunyadov",
  },
  {
    id: "uz.sodik",
    languageCode: "uz",
    languageNative: "Oʻzbekcha",
    labelDe: "Usbekisch (Muhammad Sodik)",
    labelEn: "Uzbek (Muhammad Sodik)",
    translator: "Muhammad Sodik Muhammad Yusuf",
  },
  {
    id: "pl.bielawskiego",
    languageCode: "pl",
    languageNative: "Polski",
    labelDe: "Polnisch (Józef Bielawski)",
    labelEn: "Polish (Józef Bielawski)",
    translator: "Józef Bielawski",
  },
  {
    id: "sv.bernstrom",
    languageCode: "sv",
    languageNative: "Svenska",
    labelDe: "Schwedisch (Knut Bernström)",
    labelEn: "Swedish (Knut Bernström)",
    translator: "Knut Bernström",
  },
  {
    id: "zh.jian",
    languageCode: "zh",
    languageNative: "中文",
    labelDe: "Chinesisch (Ma Jian)",
    labelEn: "Chinese (Ma Jian)",
    translator: "Ma Jian",
  },
  {
    id: "ar.muyassar",
    languageCode: "ar",
    languageNative: "التفسير الميسر",
    labelDe: "Arabisch (Tafsir Al-Muyassar)",
    labelEn: "Arabic (Tafsir Al-Muyassar)",
    translator: "King Fahd Quran Complex",
    rtl: true,
  },
];

export function getTranslationEditionById(id: string): MushafTranslationEdition {
  return (
    MUSHAF_TRANSLATION_EDITIONS.find((e) => e.id === id) ||
    MUSHAF_TRANSLATION_EDITIONS[0]
  );
}

export function getAyahAudioUrl(
  reciter: MushafReciter,
  globalAyahNumber: number,
  surahNumber: number,
  ayahInSurah: number
): string {
  if (reciter.cdn === "everyayah") {
    const sss = String(surahNumber).padStart(3, "0");
    const aaa = String(ayahInSurah).padStart(3, "0");
    return `https://everyayah.com/data/${reciter.path}/${sss}${aaa}.mp3`;
  }
  return `https://cdn.islamic.network/quran/audio/${reciter.path}/${globalAyahNumber}.mp3`;
}

export function getFallbackAyahAudioUrl(globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
}

const ARABIC_INDIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicIndicDigits(value: number): string {
  return String(Math.max(0, Math.floor(value)))
    .split("")
    .map((ch) => {
      const idx = Number(ch);
      return Number.isNaN(idx) ? ch : ARABIC_INDIC_DIGITS[idx];
    })
    .join("");
}

export const BISMILLAH_UTHMANI = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

/**
 * Cleans BOM markers and removes the prepended Bismillah string that
 * AlQuran Cloud attaches to Ayah 1 of Surahs other than Al-Fatihah (1) & At-Tawbah (9),
 * so we can render the authentic Surah banner + centered Bismillah separately.
 */
export function cleanMushafAyahText(
  rawText: string,
  surahNumber: number,
  numberInSurah: number
): string {
  let cleaned = rawText.replace(/^\uFEFF/, "").trim();
  if (surahNumber !== 1 && surahNumber !== 9 && numberInSurah === 1) {
    if (cleaned.startsWith(BISMILLAH_UTHMANI)) {
      cleaned = cleaned.slice(BISMILLAH_UTHMANI.length).trim();
    } else {
      // Fallback regex in case Unicode normalization varies slightly
      cleaned = cleaned
        .replace(/^بِسْمِ\s+[ٱا]للَّهِ\s+[ٱا]لرَّحْمَ[ٰـ]?نِ\s+[ٱا]لرَّحِيمِ\s*/u, "")
        .trim();
    }
  }
  return cleaned;
}

export function getSurahLatinName(surahNumber: number, fallback?: string): string {
  return MUSHAF_SURAHS[surahNumber - 1]?.latinName || fallback || `Surah ${surahNumber}`;
}

export function getJuzForPage(pageNumber: number): MushafJuzInfo {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  let current = MUSHAF_JUZ_LIST[0];
  for (const item of MUSHAF_JUZ_LIST) {
    if (item.startPage <= clamped) {
      current = item;
    } else {
      break;
    }
  }
  return current;
}

// Fast in-memory page cache & KFGQPC QCF V1 per-page font cache
const pageCache = new Map<number, MushafPageData>();
const inflightRequests = new Map<number, Promise<MushafPageData>>();
const loadedPageFonts = new Map<number, string>();
const inflightFontLoads = new Map<number, Promise<string | null>>();

export function getMushafPageFontFamily(pageNumber: number): string {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  return `NejatQcfP${clamped}`;
}

export function getMushafPageFontUrls(pageNumber: number): string[] {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  const padded = String(clamped).padStart(3, "0");
  return [
    `https://verses.quran.foundation/fonts/quran/hafs/v1/woff2/p${clamped}.woff2`,
    `https://static.qurancdn.com/fonts/quran/hafs/v1/woff2/p${clamped}.woff2`,
    `https://cdn.jsdelivr.net/gh/mustafa0x/qpc-fonts@f93bf5f3/mushaf-woff2/QCF_P${padded}.woff2`,
  ];
}

/**
 * Loads the official King Fahd Glorious Quran Printing Complex (KFGQPC) QCF V1 WOFF2 font
 * for a specific Madani Mushaf page (1..604) using the browser FontFace API.
 */
export async function loadMushafPageFont(pageNumber: number): Promise<string | null> {
  if (typeof window === "undefined" || typeof FontFace === "undefined") {
    return null;
  }
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  const cached = loadedPageFonts.get(clamped);
  if (cached) return cached;

  const existing = inflightFontLoads.get(clamped);
  if (existing) return existing;

  const family = getMushafPageFontFamily(clamped);
  const urls = getMushafPageFontUrls(clamped);

  const promise = (async () => {
    for (const url of urls) {
      try {
        const face = new FontFace(family, `url("${url}") format("woff2")`, {
          display: "block",
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
        loadedPageFonts.set(clamped, family);
        return family;
      } catch {
        // Try next official mirror
      }
    }
    return null;
  })().finally(() => {
    inflightFontLoads.delete(clamped);
  });

  inflightFontLoads.set(clamped, promise);
  return promise;
}

function buildSurahMetaFromIndex(surahNumber: number): MushafAyah["surah"] {
  const info = MUSHAF_SURAHS[surahNumber - 1];
  if (info) {
    return {
      number: info.number,
      name: info.arabicName,
      englishName: info.latinName,
      revelationType: info.revelation,
      numberOfAyahs: info.ayahCount,
    };
  }
  return {
    number: surahNumber,
    name: `سُورَةُ ${toArabicIndicDigits(surahNumber)}`,
    englishName: `Surah ${surahNumber}`,
    revelationType: "Meccan",
    numberOfAyahs: 0,
  };
}

/**
 * Builds the exact ordered 15-line King Fahd Madani Mushaf rows (Surah banners,
 * Bismillah lines, and exact word-by-word text lines) from Quran.com API v4 words.
 */
function buildExactMadaniRows(
  pageNumber: number,
  words: MushafWord[]
): MushafPageRow[] {
  const wordsByLine = new Map<number, MushafWord[]>();
  for (const w of words) {
    const arr = wordsByLine.get(w.lineNumber) || [];
    arr.push(w);
    wordsByLine.set(w.lineNumber, arr);
  }

  const lineNumbers = Array.from(wordsByLine.keys()).sort((a, b) => a - b);
  const rows: MushafPageRow[] = [];
  const emittedSurahHeaders = new Set<number>();

  for (let i = 0; i < lineNumbers.length; i += 1) {
    const ln = lineNumbers[i];
    const lineWords = wordsByLine.get(ln) || [];
    if (lineWords.length === 0) continue;

    // If a new Surah's Ayah 1 begins on this line, insert its Surah banner (+ Bismillah) right before it
    const firstWordOfLine = lineWords[0];
    if (
      firstWordOfLine.ayahNumberInSurah === 1 &&
      firstWordOfLine.position === 1 &&
      !emittedSurahHeaders.has(firstWordOfLine.surahNumber)
    ) {
      const sNum = firstWordOfLine.surahNumber;
      emittedSurahHeaders.add(sNum);
      const surahMeta = buildSurahMetaFromIndex(sNum);
      const hasBismillah = sNum !== 1 && sNum !== 9;

      rows.push({
        kind: "surah_header",
        key: `sh-${pageNumber}-${sNum}-${ln}`,
        surah: surahMeta,
        lineSlot: Math.max(1, hasBismillah ? ln - 2 : ln - 1),
      });

      if (hasBismillah) {
        rows.push({
          kind: "bismillah",
          key: `bsml-${pageNumber}-${sNum}-${ln}`,
          surahNumber: sNum,
          lineSlot: Math.max(1, ln - 1),
        });
      }
    }

    // Determine whether this line should be centered (Pages 1 & 2, or short closing line of a Surah)
    const lastWordOfLine = lineWords[lineWords.length - 1];
    const nextLineWords = i + 1 < lineNumbers.length ? wordsByLine.get(lineNumbers[i + 1]) : null;
    const surahEndsOnThisLine =
      lastWordOfLine.charType === "end" &&
      (pageNumber >= 582 ||
        (nextLineWords && nextLineWords[0]?.surahNumber !== lastWordOfLine.surahNumber));
    const nonEndWordCount = lineWords.filter((w) => w.charType === "word").length;

    const centered =
      pageNumber <= 2 ||
      (Boolean(surahEndsOnThisLine) && nonEndWordCount <= 5) ||
      (pageNumber >= 596 && nonEndWordCount <= 4);

    rows.push({
      kind: "text_line",
      key: `ln-${pageNumber}-${ln}`,
      lineNumber: ln,
      centered,
      words: lineWords,
    });
  }

  return rows;
}

async function fetchPageFromQuranComV4(clamped: number): Promise<MushafPageData> {
  const res = await fetch(
    `https://api.quran.com/api/v4/verses/by_page/${clamped}?words=true&per_page=50&word_fields=code_v1,line_number,text_uthmani,char_type_name&fields=text_uthmani,verse_key,juz_number,page_number,chapter_id`,
    { cache: "force-cache" }
  );
  if (!res.ok) {
    throw new Error(`Quran.com API v4 failed for page ${clamped}: ${res.status}`);
  }

  const json = (await res.json()) as {
    verses?: Array<{
      id: number;
      verse_number: number;
      verse_key: string;
      juz_number: number;
      page_number: number;
      hizb_number?: number;
      sajdah_number?: number | null;
      text_uthmani?: string;
      words?: Array<{
        id: number;
        position: number;
        line_number: number;
        char_type_name: string;
        code_v1?: string;
        text_uthmani?: string;
        text?: string;
      }>;
    }>;
  };

  const rawVerses = json.verses;
  if (!Array.isArray(rawVerses) || rawVerses.length === 0) {
    throw new Error(`Empty Quran.com page ${clamped}`);
  }

  const ayahs: MushafAyah[] = [];
  const allWords: MushafWord[] = [];
  const seenSurahs = new Set<number>();
  const surahsOnPage: MushafAyah["surah"][] = [];

  for (const v of rawVerses) {
    const [surahStr, ayahStr] = (v.verse_key || "1:1").split(":");
    const surahNumber = Number(surahStr) || 1;
    const ayahNumberInSurah = Number(ayahStr) || v.verse_number || 1;
    const surahMeta = buildSurahMetaFromIndex(surahNumber);

    if (!seenSurahs.has(surahNumber)) {
      seenSurahs.add(surahNumber);
      surahsOnPage.push(surahMeta);
    }

    const rawText = (v.text_uthmani || "").replace(/^\uFEFF/, "").trim();
    const fallbackText = (v.words || [])
      .filter((w) => w.char_type_name !== "end")
      .map((w) => w.text_uthmani || "")
      .join(" ")
      .trim();

    ayahs.push({
      number: v.id,
      numberInSurah: ayahNumberInSurah,
      text: rawText || fallbackText,
      juz: v.juz_number || getJuzForPage(clamped).juz,
      page: clamped,
      hizbQuarter: v.hizb_number || 1,
      sajda: Boolean(v.sajdah_number),
      surah: surahMeta,
    });

    for (const w of v.words || []) {
      const charType: "word" | "end" = w.char_type_name === "end" ? "end" : "word";
      allWords.push({
        id: w.id,
        position: w.position,
        lineNumber: w.line_number || 1,
        charType,
        codeV1: w.code_v1 || "",
        textUthmani: (w.text_uthmani || w.text || "").trim(),
        globalAyahNumber: v.id,
        surahNumber,
        ayahNumberInSurah,
      });
    }
  }

  const rows = buildExactMadaniRows(clamped, allWords);

  return {
    pageNumber: clamped,
    juz: ayahs[0].juz,
    primarySurah: ayahs[0].surah,
    surahsOnPage,
    ayahs,
    rows,
    hasQcfLayout: allWords.some((w) => Boolean(w.codeV1)),
  };
}

async function fetchPageFallbackAlQuranCloud(clamped: number): Promise<MushafPageData> {
  const res = await fetch(
    `https://api.alquran.cloud/v1/page/${clamped}/quran-uthmani`,
    { cache: "force-cache" }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Mushaf page ${clamped}`);
  }
  const json = (await res.json()) as {
    data?: {
      ayahs?: Array<{
        number: number;
        numberInSurah: number;
        text: string;
        juz: number;
        page: number;
        hizbQuarter: number;
        sajda: boolean | object;
        surah: {
          number: number;
          name: string;
          englishName: string;
          revelationType: string;
          numberOfAyahs: number;
        };
      }>;
    };
  };

  const rawAyahs = json.data?.ayahs;
  if (!Array.isArray(rawAyahs) || rawAyahs.length === 0) {
    throw new Error(`Empty Mushaf page ${clamped}`);
  }

  const ayahs: MushafAyah[] = rawAyahs.map((a) => ({
    number: a.number,
    numberInSurah: a.numberInSurah,
    text: cleanMushafAyahText(a.text, a.surah.number, a.numberInSurah),
    juz: a.juz,
    page: a.page,
    hizbQuarter: a.hizbQuarter,
    sajda: Boolean(a.sajda),
    surah: {
      ...a.surah,
      englishName: getSurahLatinName(a.surah.number, a.surah.englishName),
    },
  }));

  const seenSurahs = new Set<number>();
  const surahsOnPage: MushafAyah["surah"][] = [];
  for (const a of ayahs) {
    if (!seenSurahs.has(a.surah.number)) {
      seenSurahs.add(a.surah.number);
      surahsOnPage.push(a.surah);
    }
  }

  return {
    pageNumber: clamped,
    juz: ayahs[0].juz,
    primarySurah: ayahs[0].surah,
    surahsOnPage,
    ayahs,
    rows: [],
    hasQcfLayout: false,
  };
}

export async function fetchMushafPage(pageNumber: number): Promise<MushafPageData> {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  const cached = pageCache.get(clamped);
  if (cached) return cached;

  const existing = inflightRequests.get(clamped);
  if (existing) return existing;

  const promise = (async () => {
    let data: MushafPageData;
    try {
      data = await fetchPageFromQuranComV4(clamped);
    } catch {
      data = await fetchPageFallbackAlQuranCloud(clamped);
    }
    pageCache.set(clamped, data);
    return data;
  })().finally(() => {
    inflightRequests.delete(clamped);
  });

  inflightRequests.set(clamped, promise);
  return promise;
}

export function prefetchAdjacentMushafPages(pageNumber: number): void {
  const offsets = [1, -1, 2, -2];
  for (const offset of offsets) {
    const target = pageNumber + offset;
    if (target >= 1 && target <= TOTAL_MUSHAF_PAGES) {
      void fetchMushafPage(target).catch(() => {});
      void loadMushafPageFont(target).catch(() => {});
    }
  }
}

// In-memory cache for on-demand single-ayah & full-page multi-language translations
const ayahTranslationCache = new Map<string, string>();
const inflightTranslationRequests = new Map<string, Promise<string>>();
const pageTranslationCache = new Map<string, Record<number, string>>();
const inflightPageTranslationRequests = new Map<string, Promise<Record<number, string>>>();
const preloadedImageUrls = new Set<string>();

export type MushafStyle =
  | "madani"
  | "tajweed"
  | "hafs1441"
  | "hafs1405"
  | "warsh"
  | "qaloon";

export type MushafPaperTheme =
  | "white"
  | "cream"
  | "sepia"
  | "slate"
  | "night"
  | "charcoal";

export type MushafPageTransition = "flip" | "slide" | "none";

export interface MushafEditionMeta {
  id: MushafStyle;
  labelDe: string;
  labelEn: string;
  shortDe: string;
  shortEn: string;
  descDe: string;
  descEn: string;
  isColorCoded?: boolean;
  isVector?: boolean;
}

export const MUSHAF_EDITIONS: readonly MushafEditionMeta[] = [
  {
    id: "madani",
    labelDe: "Madani 1421H",
    labelEn: "Madani 1421H",
    shortDe: "Madani",
    shortEn: "Madani",
    descDe: "König-Fahd-Druck (Hafs)",
    descEn: "King Fahd print (Hafs)",
  },
  {
    id: "tajweed",
    labelDe: "Tajwid Farbig",
    labelEn: "Tajweed Color",
    shortDe: "Tajwid",
    shortEn: "Tajweed",
    descDe: "Farbcodierte Regeln",
    descEn: "Color-coded rules",
    isColorCoded: true,
  },
  {
    id: "hafs1441",
    labelDe: "Hafs 1441H HD",
    labelEn: "Hafs 1441H HD",
    shortDe: "1441H",
    shortEn: "1441H",
    descDe: "Vektor-Schärfe (KFGQPC)",
    descEn: "Crisp vector SVG (KFGQPC)",
    isVector: true,
  },
  {
    id: "hafs1405",
    labelDe: "Hafs 1405H",
    labelEn: "Hafs 1405H",
    shortDe: "1405H",
    shortEn: "1405H",
    descDe: "Klassischer Druck (SVG)",
    descEn: "Classic Madinah print",
    isVector: true,
  },
  {
    id: "warsh",
    labelDe: "Warsh 'an Nafi'",
    labelEn: "Warsh 'an Nafi'",
    shortDe: "Warsh",
    shortEn: "Warsh",
    descDe: "Nord- & Westafrika",
    descEn: "North & West Africa",
  },
  {
    id: "qaloon",
    labelDe: "Qaloon 'an Nafi'",
    labelEn: "Qaloon 'an Nafi'",
    shortDe: "Qaloon",
    shortEn: "Qaloon",
    descDe: "Tunesien & Libyen",
    descEn: "Tunisia & Libya",
  },
] as const;

export function getMushafEditionById(id: string): MushafEditionMeta {
  return MUSHAF_EDITIONS.find((e) => e.id === id) || MUSHAF_EDITIONS[0];
}

/**
 * Synchronous lookup of the primary Surah active on any Madani Mushaf page (1..604).
 */
export function getSurahForPage(pageNumber: number): MushafSurahInfo {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  let current = MUSHAF_SURAHS[0];
  for (const s of MUSHAF_SURAHS) {
    if (s.startPage <= clamped) {
      current = s;
    } else {
      break;
    }
  }
  return current;
}

/**
 * Verified high-resolution 604-page printed Mushaf page URLs
 * with automatic CDN fallback chain across 6 authentic editions.
 */
export function getMushafPageImageUrls(
  pageNumber: number,
  style: MushafStyle,
  isNight: boolean
): string[] {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  const padded3 = String(clamped).padStart(3, "0");
  const madaniHi = `https://android.quran.com/data/width_1260/page${padded3}.png`;
  const madaniMid = `https://android.quran.com/data/width_1024/page${padded3}.png`;
  const tajweed = `https://cdn.jsdelivr.net/gh/SakinaDevGroup/mushaf-tajweed-cdn@main/${isNight ? "dark" : "light"}/p${clamped}.png`;
  const hafs1441 = `https://cdn.quran.ws/svg/pages/v3.0.0/hafs-kfgqpc-1441/${padded3}.svg`;
  const hafs1405 = `https://cdn.quran.ws/svg/pages/v3.0.0/hafs-kfgqpc-1405/${padded3}.svg`;
  const warsh = `https://android.quran.com/data/warsh/width_1260/page${padded3}.png`;
  const qaloon = `https://android.quran.com/data/qaloon/width_1260/page${padded3}.png`;

  switch (style) {
    case "tajweed":
      return [tajweed, madaniHi, madaniMid];
    case "hafs1441":
      return [hafs1441, madaniHi, madaniMid];
    case "hafs1405":
      return [hafs1405, madaniHi, madaniMid];
    case "warsh":
      return [warsh, madaniHi, madaniMid];
    case "qaloon":
      return [qaloon, madaniHi, madaniMid];
    case "madani":
    default:
      return [madaniHi, madaniMid, hafs1441];
  }
}

/**
 * Preloads adjacent printed Mushaf page images (±1, ±2) in the browser image cache
 * so horizontal page turns are instant and flicker-free.
 */
export function preloadMushafPageImages(
  pageNumber: number,
  style: MushafStyle,
  isNight: boolean
): void {
  if (typeof window === "undefined") return;
  const offsets = [1, -1, 2, -2];
  for (const offset of offsets) {
    const target = pageNumber + offset;
    if (target >= 1 && target <= TOTAL_MUSHAF_PAGES) {
      const primaryUrl = getMushafPageImageUrls(target, style, isNight)[0];
      if (primaryUrl && !preloadedImageUrls.has(primaryUrl)) {
        preloadedImageUrls.add(primaryUrl);
        const img = new window.Image();
        img.decoding = "async";
        img.src = primaryUrl;
      }
    }
  }
}

/**
 * Fetches translations for EVERY Ayah on a Mushaf page in one single request.
 * Returns a map of globalAyahNumber -> translated text.
 */
export async function fetchPageTranslations(
  pageNumber: number,
  editionId: string
): Promise<Record<number, string>> {
  const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
  const safeEdition = getTranslationEditionById(editionId).id;
  const cacheKey = `${clamped}:${safeEdition}`;

  const cached = pageTranslationCache.get(cacheKey);
  if (cached) return cached;

  const existing = inflightPageTranslationRequests.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    const res = await fetch(
      `https://api.alquran.cloud/v1/page/${clamped}/${encodeURIComponent(safeEdition)}`,
      { cache: "force-cache" }
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch page ${clamped} translation (${safeEdition})`);
    }
    const json = (await res.json()) as {
      data?: {
        ayahs?: Array<{
          number: number;
          text?: string;
        }>;
      };
    };
    const ayahs = json.data?.ayahs;
    if (!Array.isArray(ayahs) || ayahs.length === 0) {
      throw new Error(`Empty page ${clamped} translation (${safeEdition})`);
    }
    const map: Record<number, string> = {};
    for (const a of ayahs) {
      const cleaned = (a.text || "").replace(/^\uFEFF/, "").trim();
      if (cleaned) {
        map[a.number] = cleaned;
        ayahTranslationCache.set(`${a.number}:${safeEdition}`, cleaned);
      }
    }
    pageTranslationCache.set(cacheKey, map);
    return map;
  })().finally(() => {
    inflightPageTranslationRequests.delete(cacheKey);
  });

  inflightPageTranslationRequests.set(cacheKey, promise);
  return promise;
}

export async function fetchAyahTranslation(
  globalAyahNumber: number,
  editionId: string
): Promise<string> {
  const safeNum = Math.min(6236, Math.max(1, Math.floor(globalAyahNumber)));
  const safeEdition = getTranslationEditionById(editionId).id;
  const cacheKey = `${safeNum}:${safeEdition}`;

  const cached = ayahTranslationCache.get(cacheKey);
  if (cached) return cached;

  const existing = inflightTranslationRequests.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    const res = await fetch(
      `https://api.alquran.cloud/v1/ayah/${safeNum}/${encodeURIComponent(safeEdition)}`,
      { cache: "force-cache" }
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch Ayah ${safeNum} translation (${safeEdition})`);
    }
    const json = (await res.json()) as {
      code?: number;
      data?: { text?: string };
    };
    const text = (json.data?.text || "").replace(/^\uFEFF/, "").trim();
    if (!text) {
      throw new Error(`Empty translation for Ayah ${safeNum} (${safeEdition})`);
    }
    ayahTranslationCache.set(cacheKey, text);
    return text;
  })().finally(() => {
    inflightTranslationRequests.delete(cacheKey);
  });

  inflightTranslationRequests.set(cacheKey, promise);
  return promise;
}

// LocalStorage Persistence Helpers
const BOOKMARKS_KEY = "nejat_mushaf_bookmarks_v1";
const LAST_READ_KEY = "nejat_mushaf_last_read_v1";
const PREFS_KEY = "nejat_mushaf_prefs_v1";
const PINNED_SURAHS_KEY = "nejat_mushaf_pinned_surahs_v1";

export interface MushafPrefs {
  reciterId: string;
  paperTheme: MushafPaperTheme;
  mushafStyle: MushafStyle;
  pageZoom: number; // 75..100 (%)
  pageTransition: MushafPageTransition;
  fontStep: number; // 0..4
  playbackRate: number; // 0.75 | 1 | 1.25
  repeatCount: 1 | 3 | 0; // 0 = infinite single-ayah repeat
  translationEdition: string;
}

export const DEFAULT_MUSHAF_PREFS: MushafPrefs = {
  reciterId: "alafasy",
  paperTheme: "night",
  mushafStyle: "madani",
  pageZoom: 96,
  pageTransition: "flip",
  fontStep: 2,
  playbackRate: 1,
  repeatCount: 1,
  translationEdition: "de.bubenheim",
};

export function loadMushafBookmarks(): MushafBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMushafBookmarks(items: MushafBookmark[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(items.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMushafLastRead(): MushafLastRead | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_READ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MushafLastRead;
    if (parsed && typeof parsed.page === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveMushafLastRead(lastRead: MushafLastRead): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(lastRead));
  } catch {
    // Ignore storage errors
  }
}

export function loadMushafPrefs(): MushafPrefs {
  if (typeof window === "undefined") return DEFAULT_MUSHAF_PREFS;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_MUSHAF_PREFS;
    const parsed = JSON.parse(raw) as Partial<MushafPrefs>;
    return {
      reciterId:
        typeof parsed.reciterId === "string"
          ? parsed.reciterId
          : DEFAULT_MUSHAF_PREFS.reciterId,
      paperTheme:
        parsed.paperTheme === "white" ||
        parsed.paperTheme === "cream" ||
        parsed.paperTheme === "sepia" ||
        parsed.paperTheme === "slate" ||
        parsed.paperTheme === "night" ||
        parsed.paperTheme === "charcoal"
          ? parsed.paperTheme
          : DEFAULT_MUSHAF_PREFS.paperTheme,
      mushafStyle:
        MUSHAF_EDITIONS.some((e) => e.id === parsed.mushafStyle)
          ? (parsed.mushafStyle as MushafStyle)
          : DEFAULT_MUSHAF_PREFS.mushafStyle,
      pageZoom:
        typeof parsed.pageZoom === "number" && Number.isFinite(parsed.pageZoom)
          ? Math.min(100, Math.max(75, Math.round(parsed.pageZoom)))
          : DEFAULT_MUSHAF_PREFS.pageZoom,
      pageTransition:
        parsed.pageTransition === "flip" ||
        parsed.pageTransition === "slide" ||
        parsed.pageTransition === "none"
          ? parsed.pageTransition
          : DEFAULT_MUSHAF_PREFS.pageTransition,
      fontStep:
        typeof parsed.fontStep === "number"
          ? Math.min(4, Math.max(0, Math.floor(parsed.fontStep)))
          : DEFAULT_MUSHAF_PREFS.fontStep,
      playbackRate:
        parsed.playbackRate === 0.75 ||
        parsed.playbackRate === 1 ||
        parsed.playbackRate === 1.25
          ? parsed.playbackRate
          : 1,
      repeatCount:
        parsed.repeatCount === 1 ||
        parsed.repeatCount === 3 ||
        parsed.repeatCount === 0
          ? parsed.repeatCount
          : 1,
      translationEdition:
        typeof parsed.translationEdition === "string" &&
        MUSHAF_TRANSLATION_EDITIONS.some((e) => e.id === parsed.translationEdition)
          ? parsed.translationEdition
          : DEFAULT_MUSHAF_PREFS.translationEdition,
    };
  } catch {
    return DEFAULT_MUSHAF_PREFS;
  }
}

export function saveMushafPrefs(prefs: MushafPrefs): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadPinnedSurahs(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PINNED_SURAHS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique: number[] = [];
    for (const item of parsed) {
      const n = Number(item);
      if (Number.isInteger(n) && n >= 1 && n <= 114 && !unique.includes(n)) {
        unique.push(n);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function savePinnedSurahs(surahNumbers: number[]): void {
  if (typeof window === "undefined") return;
  try {
    const clean = Array.from(
      new Set(
        surahNumbers.filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
      )
    );
    localStorage.setItem(PINNED_SURAHS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors
  }
}

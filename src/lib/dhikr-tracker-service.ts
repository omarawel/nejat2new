"use client";

import {
  getTodayDateKey,
  getLocalDailyDhikrRecord,
  setLocalDailyDhikrRecord,
  saveDailyDhikrProgress,
  subscribeToDailyDhikrProgress,
  recalculateRecord,
  type DailyDhikrRecord,
} from "@/lib/dhikr-progress";

export type DhikrCategory =
  | "all"
  | "post_prayer"
  | "morning"
  | "evening"
  | "daily_praises"
  | "custom";

export interface DhikrDefinition {
  id: string;
  category: "post_prayer" | "morning" | "evening" | "daily_praises" | "custom";
  titleDe: string;
  titleEn: string;
  arabic: string;
  transliteration: string;
  meaningDe: string;
  meaningEn: string;
  benefitDe: string;
  benefitEn: string;
  target: number;
  prayerNoteDe?: string;
  prayerNoteEn?: string;
  isFajrMaghribException?: boolean;
  isCustom?: boolean;
}

export interface DhikrActiveItem extends DhikrDefinition {
  count: number;
}

export interface DhikrStreakStats {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalRepetitionsToday: number;
  completedGoalsToday: number;
  totalGoalsToday: number;
  streakDaysList: string[];
  totalAllTimeRepetitions: number;
}

export const PRESCRIBED_ADHKAR: DhikrDefinition[] = [
  // --- POST-PRAYER (Nach dem Gebet — vollständige Sunnah-Reihenfolge inkl. Ausnahmen nach Fajr & Maghrib) ---
  {
    id: "post_prayer_istighfar",
    category: "post_prayer",
    titleDe: "Astaghfirullah (3x)",
    titleEn: "Astaghfirullah (3x)",
    arabic: "أَسْتَغْفِرُ ٱللَّٰهَ",
    transliteration: "Astaghfirullah",
    meaningDe: "Ich bitte Allah um Vergebung.",
    meaningEn: "I seek forgiveness from Allah.",
    benefitDe:
      "Unmittelbar nach dem Friedensgruß (Taslim) des Pflichtgebets sprach der Prophet ﷺ dreimal 'Astaghfirullah'. (Sahih Muslim 591)",
    benefitEn:
      "Immediately after concluding the obligatory prayer with Taslim, the Prophet ﷺ said 'Astaghfirullah' three times. (Sahih Muslim 591)",
    target: 3,
    prayerNoteDe: "Nach jedem Gebet · 3x",
    prayerNoteEn: "After every prayer · 3x",
  },
  {
    id: "post_prayer_antas_salam",
    category: "post_prayer",
    titleDe: "Allahumma Antas-Salam (1x)",
    titleEn: "Allahumma Antas-Salam (1x)",
    arabic:
      "ٱللَّٰهُمَّ أَنْتَ ٱلسَّلَامُ وَمِنْكَ ٱلسَّلَامُ، تَبَارَكْتَ يَا ذَا ٱلْجَلَالِ وَٱلْإِكْرَامِ",
    transliteration:
      "Allahumma Antas-Salam wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram",
    meaningDe:
      "O Allah, Du bist der Frieden und von Dir kommt der Frieden. Gesegnet bist Du, o Besitzer der Majestät und Ehre.",
    meaningEn:
      "O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.",
    benefitDe:
      "Wird direkt im Anschluss an das dreimalige Istighfar nach jedem Pflichtgebet gesprochen. (Sahih Muslim 591)",
    benefitEn:
      "Recited immediately following the threefold Istighfar after every obligatory prayer. (Sahih Muslim 591)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_la_mania",
    category: "post_prayer",
    titleDe: "Tahlil & Allahumma la mani'a (1x)",
    titleEn: "Tahlil & Allahumma la mani'a (1x)",
    arabic:
      "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، ٱللَّٰهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا ٱلْجَدِّ مِنْكَ ٱلْجَدُّ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa Huwa 'ala kulli shay'in Qadir. Allahumma la mani'a lima a'tayta, wa la mu'tiya lima mana'ta, wa la yanfa'u dhal-jaddi minkal-jadd",
    meaningDe:
      "Es gibt keine Gottheit außer Allah allein ohne Partner. Sein ist die Herrschaft und Sein das Lob, und Er hat Macht über alle Dinge. O Allah, niemand kann zurückhalten, was Du gibst, und niemand kann geben, was Du zurückhältst, und dem Reichen nützt sein Reichtum nichts vor Dir.",
    meaningEn:
      "There is no deity except Allah alone without partner. His is the dominion and His the praise, and He is able to do all things. O Allah, none can withhold what You give, and none can give what You withhold, and the wealth of the wealthy does not avail them against You.",
    benefitDe:
      "Authentische Überlieferung über das Gedenken des Propheten ﷺ nach jedem Pflichtgebet. (Sahih al-Bukhari 844, Sahih Muslim 593)",
    benefitEn:
      "Authentic Sunnah remembrance recited by the Prophet ﷺ after every obligatory prayer. (Sahih al-Bukhari 844, Sahih Muslim 593)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_tahlil_hawqala",
    category: "post_prayer",
    titleDe: "Tahlil, Hawqala & Lobpreis (1x)",
    titleEn: "Tahlil, Hawqala & Praise (1x)",
    arabic:
      "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ، لَا إِلَٰهَ إِلَّا ٱللَّٰهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ ٱلنِّعْمَةُ وَلَهُ ٱلْفَضْلُ وَلَهُ ٱلثَّنَاءُ ٱلْحَسَنُ، لَا إِلَٰهَ إِلَّا ٱللَّٰهُ مُخْلِصِينَ لَهُ ٱلدِّينَ وَلَوْ كَرِهَ ٱلْكَافِرُونَ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir. La hawla wa la quwwata illa billah, la ilaha illallah, wa la na'budu illa iyyah, lahun-ni'matu wa lahul-fadlu wa lahuth-thana'ul-hasan, la ilaha illallahu mukhlisina lahud-dina wa law karihal-kafirun",
    meaningDe:
      "Es gibt keine Gottheit außer Allah allein ohne Partner. Sein ist die Herrschaft und Sein das Lob, und Er ist über alles mächtig. Es gibt keine Macht noch Kraft außer durch Allah. Es gibt keine Gottheit außer Allah, und wir dienen niemandem außer Ihm. Sein ist die Gnade, Sein ist die Huld und Ihm gebührt das schönste Lob. Es gibt keine Gottheit außer Allah – aufrichtig Ihm in der Religion ergeben, auch wenn es den Ungläubigen zuwider ist.",
    meaningEn:
      "There is no deity except Allah alone without partner. His is the dominion and His the praise, and He is able to do all things. There is no might nor power except with Allah. There is no deity except Allah, and we worship none but Him. To Him belongs grace, favor, and beautiful praise. There is no deity except Allah, sincere in devotion to Him even if the disbelievers dislike it.",
    benefitDe:
      "Abdullah ibn az-Zubayr berichtete, dass der Gesandte Allahs ﷺ diese Worte nach jedem Gebet zu sprechen pflegte. (Sahih Muslim 594)",
    benefitEn:
      "Abdullah ibn az-Zubayr reported that the Messenger of Allah ﷺ used to recite these words after every prayer. (Sahih Muslim 594)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_ainni",
    category: "post_prayer",
    titleDe: "Allahumma a'inni 'ala dhikrika (1x)",
    titleEn: "Allahumma a'inni 'ala dhikrika (1x)",
    arabic: "ٱللَّٰهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ",
    transliteration:
      "Allahumma a'inni 'ala dhikrika, wa shukrika, wa husni 'ibadatika",
    meaningDe:
      "O Allah, hilf mir dabei, Deiner zu gedenken, Dir dankbar zu sein und Dir auf die beste Weise zu dienen.",
    meaningEn:
      "O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.",
    benefitDe:
      "Der Prophet ﷺ legte Mu'adh ibn Jabal ans Herz, dieses Bittgebet nach keinem Gebet auszulassen. (Sunan Abi Dawud 1522, an-Nasa'i 1303, Sahih)",
    benefitEn:
      "The Prophet ﷺ specifically advised Mu'adh ibn Jabal never to omit this supplication after any prayer. (Sunan Abi Dawud 1522, an-Nasa'i 1303, Sahih)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_subhanallah",
    category: "post_prayer",
    titleDe: "SubhanAllah (33x)",
    titleEn: "SubhanAllah (33x)",
    arabic: "سُبْحَانَ ٱللَّٰهِ",
    transliteration: "SubhanAllah",
    meaningDe: "Gepriesen sei Allah.",
    meaningEn: "Glory be to Allah.",
    benefitDe:
      "Nach jedem Pflichtgebet 33-mal gesprochen, tilgt es Sünden und mehrt den Lohn gewaltig. (Sahih Muslim 597)",
    benefitEn:
      "Recited 33 times after obligatory prayers, it erases sins and multiplies reward. (Sahih Muslim 597)",
    target: 33,
    prayerNoteDe: "Nach jedem Gebet · 33x",
    prayerNoteEn: "After every prayer · 33x",
  },
  {
    id: "post_prayer_alhamdulillah",
    category: "post_prayer",
    titleDe: "Alhamdulillah (33x)",
    titleEn: "Alhamdulillah (33x)",
    arabic: "ٱلْحَمْدُ لِلَّٰهِ",
    transliteration: "Alhamdulillah",
    meaningDe: "Alles Lob und aller Dank gebührt Allah.",
    meaningEn: "All praise and gratitude is due to Allah.",
    benefitDe:
      "Füllt die Waagschale der guten Taten am Tage des Gerichts. (Sahih Muslim 597)",
    benefitEn:
      "Fills the scale of good deeds heavily on the Day of Judgment. (Sahih Muslim 597)",
    target: 33,
    prayerNoteDe: "Nach jedem Gebet · 33x",
    prayerNoteEn: "After every prayer · 33x",
  },
  {
    id: "post_prayer_allahuakbar",
    category: "post_prayer",
    titleDe: "Allahu Akbar (33x)",
    titleEn: "Allahu Akbar (33x)",
    arabic: "ٱللَّٰهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaningDe: "Allah ist der Allergrößte.",
    meaningEn: "Allah is the Greatest.",
    benefitDe:
      "Zusammen mit 33x SubhanAllah und 33x Alhamdulillah ergibt dies 99 Lobpreisungen, die mit dem Tahlil auf 100 vollendet werden (alternativ 34x Allahu Akbar ohne Tahlil). (Sahih Muslim 596, 597)",
    benefitEn:
      "With 33x SubhanAllah and 33x Alhamdulillah this reaches 99 praises, completed to 100 with Tahlil (or 34x Allahu Akbar without Tahlil). (Sahih Muslim 596, 597)",
    target: 33,
    prayerNoteDe: "Nach jedem Gebet · 33x",
    prayerNoteEn: "After every prayer · 33x",
  },
  {
    id: "post_prayer_tahlil",
    category: "post_prayer",
    titleDe: "Tahlil zur Vollendung der 100 (1x)",
    titleEn: "Tahlil Completing the 100 (1x)",
    arabic:
      "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa Huwa 'ala kulli shay'in Qadir",
    meaningDe:
      "Es gibt keine Gottheit außer Allah allein ohne Partner. Sein ist die Herrschaft und Sein das Lob, und Er ist über alle Dinge mächtig.",
    meaningEn:
      "There is no deity except Allah alone without partner. His is the dominion and His the praise, and He has power over all things.",
    benefitDe:
      "Wer diesen Tahlil nach dem 99-fachen Tasbih spricht, dem werden alle Verfehlungen vergeben, selbst wenn sie wie der Meerschaum wären. (Sahih Muslim 597)",
    benefitEn:
      "Whoever recites this following the 99 praises has all their minor sins forgiven, even if like sea foam. (Sahih Muslim 597)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_ayat_al_kursi",
    category: "post_prayer",
    titleDe: "Ayat al-Kursi – Thronvers (1x)",
    titleEn: "Ayat al-Kursi – Throne Verse (1x)",
    arabic:
      "ٱللَّٰهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
    transliteration:
      "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard, man dhal-ladhi yashfa'u 'indahu illa bi-idhnih, ya'lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi-shay'in min 'ilmihi illa bima sha', wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifdhuhuma, wa Huwal-'Aliyyul-'Adhim",
    meaningDe:
      "Allah – es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Ihn überkommt weder Schlummer noch Schlaf. Ihm gehört, was in den Himmeln und was auf der Erde ist. Wer ist es, der bei Ihm Fürsprache einlegen könnte außer mit Seiner Erlaubnis? Er weiß, was vor ihnen und was hinter ihnen liegt, und sie umfassen nichts von Seinem Wissen, außer was Er will. Sein Thronschemel umfasst die Himmel und die Erde, und ihre Behütung beschwert Ihn nicht. Und Er ist der Erhabene, der Allgewaltige. (Sure 2:255)",
    meaningEn:
      "Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great. (Surah 2:255)",
    benefitDe:
      "Der Prophet ﷺ sagte: 'Wer Ayat al-Kursi nach jedem Pflichtgebet rezitiert, den hindert nichts am Eintritt ins Paradies außer dem Tod.' (an-Nasa'i in al-Kubra 9928, Sahih)",
    benefitEn:
      "The Prophet ﷺ said: 'Whoever recites Ayat al-Kursi after every obligatory prayer, nothing prevents them from entering Paradise except death.' (an-Nasa'i al-Kubra 9928, Sahih)",
    target: 1,
    prayerNoteDe: "Nach jedem Gebet · 1x",
    prayerNoteEn: "After every prayer · 1x",
  },
  {
    id: "post_prayer_muawwidhat",
    category: "post_prayer",
    titleDe: "Al-Ikhlas, Al-Falaq & An-Nas (1x · 3x nach Fajr & Maghrib)",
    titleEn: "Al-Ikhlas, Al-Falaq & An-Nas (1x · 3x after Fajr & Maghrib)",
    arabic:
      "قُلْ هُوَ ٱللَّٰهُ أَحَدٌ ۝ ٱللَّٰهُ ٱلصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ\n\nقُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ\n\nقُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝ مَلِكِ ٱلنَّاسِ ۝ إِلَٰهِ ٱلنَّاسِ ۝ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ۝ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ۝ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ",
    transliteration:
      "Sure Al-Ikhlas (112) · Sure Al-Falaq (113) · Sure An-Nas (114)",
    meaningDe:
      "Die drei Schutzsuren (Al-Mu'awwidhat): Nach Dhuhr, Asr und Isha jeweils 1-mal rezitieren. Ausnahme: Nach dem Fajr- und Maghrib-Gebet jeweils 3-mal rezitieren.",
    meaningEn:
      "The three protective Surahs (Al-Mu'awwidhat): Recite once each after Dhuhr, Asr, and Isha. Exception: Recite 3 times each after Fajr and Maghrib.",
    benefitDe:
      "Ausnahme 1 nach Fajr & Maghrib: Uqbah ibn 'Amir berichtete, dass der Gesandte Allahs ﷺ ihm auftrug, die Schutzsuren nach jedem Gebet zu rezitieren – nach Fajr und Maghrib jeweils dreimal, nach den übrigen Gebeten je einmal. (Abu Dawud 1523, at-Tirmidhi 2903, an-Nasa'i 1336)",
    benefitEn:
      "Exception 1 after Fajr & Maghrib: Uqbah ibn 'Amir reported that the Messenger of Allah ﷺ instructed him to recite the protective Surahs after every prayer — three times each after Fajr and Maghrib, and once after the other prayers. (Abu Dawud 1523, at-Tirmidhi 2903, an-Nasa'i 1336)",
    target: 3,
    isFajrMaghribException: true,
    prayerNoteDe: "Ausnahme 1 · 1x normal · 3x nach Fajr & Maghrib",
    prayerNoteEn: "Exception 1 · 1x standard · 3x after Fajr & Maghrib",
  },
  {
    id: "post_prayer_fajr_maghrib_tahlil",
    category: "post_prayer",
    titleDe: "Tahlil „Yuhyi wa Yumit“ (10x · Fajr & Maghrib)",
    titleEn: "Tahlil 'Yuhyi wa Yumit' (10x · Fajr & Maghrib)",
    arabic:
      "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, yuhyi wa yumitu, wa Huwa 'ala kulli shay'in Qadir",
    meaningDe:
      "Es gibt keine Gottheit außer Allah allein ohne Partner. Sein ist die Herrschaft und Sein das Lob. Er macht lebendig und lässt sterben, und Er hat Macht über alle Dinge.",
    meaningEn:
      "There is no deity except Allah alone without partner. His is the dominion and His the praise. He gives life and causes death, and He has power over all things.",
    benefitDe:
      "Ausnahme 2 nach Fajr & Maghrib: Wer dies 10-mal direkt nach dem Fajr- und Maghrib-Gebet spricht (bevor er seine Sitzposition verändert), dem werden 10 gute Taten aufgeschrieben, 10 Sünden getilgt, er wird um 10 Stufen erhöht und ist vor allem Unheil und dem Schaytan geschützt. (at-Tirmidhi 3474, Ahmad)",
    benefitEn:
      "Exception 2 after Fajr & Maghrib: Whoever recites this 10 times right after Fajr and Maghrib (before moving from their seated position) has 10 good deeds written, 10 sins erased, is raised 10 ranks, and is protected from harm and Shaytan. (at-Tirmidhi 3474, Ahmad)",
    target: 10,
    isFajrMaghribException: true,
    prayerNoteDe: "Ausnahme 2 · 10x nur nach Fajr & Maghrib",
    prayerNoteEn: "Exception 2 · 10x after Fajr & Maghrib only",
  },
  {
    id: "post_prayer_fajr_dua",
    category: "post_prayer",
    titleDe: "Bittgebet nach dem Fajr-Gebet (1x · nur Fajr)",
    titleEn: "Supplication After Fajr Prayer (1x · Fajr only)",
    arabic:
      "ٱللَّٰهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    transliteration:
      "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan",
    meaningDe:
      "O Allah, ich bitte Dich um nützliches Wissen, gute (erlaubte) Versorgung und angenommene Taten.",
    meaningEn:
      "O Allah, I ask You for beneficial knowledge, pure (halal) provision, and deeds that are accepted.",
    benefitDe:
      "Zusätzlich nach dem Fajr-Gebet: Umm Salamah berichtete, dass der Gesandte Allahs ﷺ dieses Bittgebet jeden Tag nach dem Salam des Fajr-Gebets sprach. (Sunan Ibn Majah 925, Ahmad, Sahih)",
    benefitEn:
      "Additional after Fajr: Umm Salamah reported that the Messenger of Allah ﷺ recited this supplication daily right after the Salam of the Fajr prayer. (Sunan Ibn Majah 925, Ahmad, Sahih)",
    target: 1,
    isFajrMaghribException: true,
    prayerNoteDe: "Zusätzlich nach Fajr · 1x",
    prayerNoteEn: "Additional after Fajr · 1x",
  },

  // --- MORNING ADHKAR (Morgen-Adhkar) ---
  {
    id: "morning_ayat_al_kursi",
    category: "morning",
    titleDe: "Ayat al-Kursi (Thronvers)",
    titleEn: "Ayat al-Kursi (Throne Verse)",
    arabic:
      "ٱللَّٰهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
    transliteration:
      "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm...",
    meaningDe:
      "Allah – es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Ihn überkommt weder Schlummer noch Schlaf...",
    meaningEn:
      "Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep...",
    benefitDe:
      "Wer diesen erhabenen Vers morgens rezitiert, bleibt vor den Einflüsterungen der Teufel bis zum Abend geschützt. (al-Hakim, Sahih)",
    benefitEn:
      "Whoever recites this verse in the morning is granted divine protection from devils until evening. (al-Hakim, Sahih)",
    target: 1,
  },
  {
    id: "morning_subhanallahi_wa_bihamdihi",
    category: "morning",
    titleDe: "SubhanAllahi wa bihamdihi (100x)",
    titleEn: "SubhanAllahi wa bihamdihi (100x)",
    arabic: "سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    meaningDe: "Gepriesen sei Allah und Sein ist das Lob.",
    meaningEn: "Glory and praise be to Allah.",
    benefitDe:
      "Niemand wird am Tag des Gerichts mit etwas Besserem hervortreten, außer jemand, der das Gleiche oder mehr gesagt hat. (Sahih Muslim)",
    benefitEn:
      "None will bring anything superior on the Day of Resurrection, except one who said the same or more. (Sahih Muslim)",
    target: 100,
  },
  {
    id: "morning_radheetu_billah",
    category: "morning",
    titleDe: "Radheetu billahi Rabba (3x)",
    titleEn: "Radheetu billahi Rabba (3x)",
    arabic:
      "رَضِيتُ بِٱللَّٰهِ رَبًّا وَبِٱلْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ صَلَّى ٱللَّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    transliteration:
      "Radheetu billahi Rabba, wa bil-Islami deena, wa bi-Muhammadin sallallahu 'alayhi wa sallama Nabiyya",
    meaningDe:
      "Ich bin zufrieden mit Allah als meinem Herrn, mit dem Islam als meiner Religion und mit Muhammad ﷺ als meinem Propheten.",
    meaningEn:
      "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.",
    benefitDe:
      "Wer dies morgens 3-mal spricht, dem gebührt das Recht, dass Allah ihn am Auferstehungstag zufriedenstellt. (Abu Dawud, Tirmidhi)",
    benefitEn:
      "Whoever recites this 3 times in the morning, Allah takes it upon Himself to please them on Judgment Day. (Abu Dawud, Tirmidhi)",
    target: 3,
  },

  // --- EVENING ADHKAR (Abend-Adhkar) ---
  {
    id: "evening_audhu_bi_kalimatillah",
    category: "evening",
    titleDe: "A'udhu bi kalimatillah (3x)",
    titleEn: "A'udhu bi kalimatillah (3x)",
    arabic: "أَعُوذُ بِكَلِمَاتِ ٱللَّٰهِ ٱلتَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration:
      "A'udhu bi kalimatillahit-tammati min sharri ma khalaq",
    meaningDe:
      "Ich nehme Zuflucht bei den vollkommenen Worten Allahs vor dem Übel dessen, was Er erschaffen hat.",
    meaningEn:
      "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    benefitDe:
      "Schützt den Gläubigen am Abend vor jedem schädlichen Stich, Insekt oder verborgenem Unheil der Nacht. (Sahih Muslim)",
    benefitEn:
      "Protects the believer from stings, bites, and hidden perils throughout the night. (Sahih Muslim)",
    target: 3,
  },
  {
    id: "evening_bismillahil_ladhi",
    category: "evening",
    titleDe: "Bismillahil-ladhi la yadurru (3x)",
    titleEn: "Bismillahil-ladhi la yadurru (3x)",
    arabic:
      "بِسْمِ ٱللَّٰهِ ٱلَّذِى لَا يَضُرُّ مَعَ ٱسْمِهِۦ شَىْءٌ فِى ٱلْأَرْضِ وَلَا فِى ٱلسَّمَاءِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
    transliteration:
      "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Aleem",
    meaningDe:
      "Im Namen Allahs, mit Dessen Namen nichts Schaden anrichten kann, weder auf der Erde noch im Himmel, und Er ist der Allhörende, der Allwissende.",
    meaningEn:
      "In the Name of Allah, with Whose Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
    benefitDe:
      "Wer dieses Bittgebet abends dreimal spricht, dem schadet bis zum Morgen absolut nichts. (Abu Dawud, at-Tirmidhi)",
    benefitEn:
      "Whoever recites this thrice at evening, nothing can bring them harm until morning. (Abu Dawud, at-Tirmidhi)",
    target: 3,
  },

  // --- DAILY PRAISES (Tägliche Lobpreisungen) ---
  {
    id: "daily_salawat",
    category: "daily_praises",
    titleDe: "Salawat auf den Propheten ﷺ (10x)",
    titleEn: "Salawat on the Prophet ﷺ (10x)",
    arabic: "ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ",
    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad",
    meaningDe:
      "O Allah, schenke Muhammad und der Familie Muhammads Deine Segnungen und Barmherzigkeit.",
    meaningEn:
      "O Allah, bestow blessings upon Muhammad and upon the family of Muhammad.",
    benefitDe:
      "Wer zehnmal am Tag Segenswünsche ausspricht, erlangt die Fürsprache des Propheten ﷺ am Jüngsten Tag. (at-Tabarani)",
    benefitEn:
      "Whoever invokes blessings 10 times gains the intercession of the Prophet ﷺ on Judgment Day. (at-Tabarani)",
    target: 10,
  },
  {
    id: "daily_astaghfirullah",
    category: "daily_praises",
    titleDe: "Astaghfirullah (100x)",
    titleEn: "Astaghfirullah (100x)",
    arabic: "أَسْتَغْفِرُ ٱللَّٰهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullah wa atoobu ilayh",
    meaningDe: "Ich bitte Allah um Vergebung und kehre reuevoll zu Ihm um.",
    meaningEn: "I seek forgiveness from Allah and repent unto Him.",
    benefitDe:
      "Befreit von Trauer, öffnet Türen der Versorgung und tilgt Sünden. Der Gesandte ﷺ sprach dies über 70- bis 100-mal täglich. (Sahih al-Bukhari)",
    benefitEn:
      "Relieves sorrow, opens doors of sustenance, and pardons misdeeds. The Prophet ﷺ sought it over 70–100 times daily. (Sahih al-Bukhari)",
    target: 100,
  },
  {
    id: "daily_hawqala",
    category: "daily_praises",
    titleDe: "Hawqala (Schatz des Paradieses)",
    titleEn: "Hawqala (Treasure of Paradise)",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ ٱلْعَلِىِّ ٱلْعَظِيمِ",
    transliteration: "La hawla wa la quwwata illa billahil-'Aliyyil-'Adheem",
    meaningDe:
      "Es gibt weder Macht noch Kraft außer durch Allah, den Erhabenen, den Gewaltigen.",
    meaningEn:
      "There is no power nor might except through Allah, the Most High, the Supreme.",
    benefitDe:
      "Ein Schatz unter den Schätzen des Paradieses und ein Heilmittel für Kummer und Ohnmacht. (Sahih al-Bukhari)",
    benefitEn:
      "One of the subterranean treasures of Paradise, granting peace in times of helplessness. (Sahih al-Bukhari)",
    target: 33,
  },
  {
    id: "daily_yunus",
    category: "daily_praises",
    titleDe: "Gebet des Yunus (Dhun-Nun)",
    titleEn: "Supplication of Yunus",
    arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ",
    transliteration:
      "La ilaha illa Anta subhanaka inni kuntu minaz-zalimeen",
    meaningDe:
      "Es gibt keine Gottheit außer Dir! Gepriesen seist Du! Gewiss, ich gehörte zu den Ungerechten.",
    meaningEn:
      "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
    benefitDe:
      "Kein Muslim bittet in Bedrängnis mit diesen Worten, ohne dass Allah seine Not lindert. (at-Tirmidhi)",
    benefitEn:
      "No Muslim supplicates with these words in distress without Allah removing their affliction. (at-Tirmidhi)",
    target: 40,
  },
];

const CUSTOM_STORAGE_KEY = "nejat_custom_adhkar_v2";
const STREAK_STORAGE_KEY = "nejat_dhikr_streak_v1";
const SETTINGS_AUDIO_KEY = "nejat_dhikr_audio_enabled";
const SETTINGS_HAPTIC_KEY = "nejat_dhikr_haptic_enabled";

export function getStoredCustomAdhkarList(): DhikrDefinition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCustomAdhkarList(list: DhikrDefinition[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage quota
  }
}

export function getAllDhikrDefinitions(): DhikrDefinition[] {
  const custom = getStoredCustomAdhkarList();
  return [...PRESCRIBED_ADHKAR, ...custom];
}

export function getDhikrAudioEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(SETTINGS_AUDIO_KEY);
    return raw !== null ? raw === "true" : true;
  } catch {
    return true;
  }
}

export function setDhikrAudioEnabled(val: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_AUDIO_KEY, String(val));
  } catch {
    // ignore
  }
}

export function getDhikrHapticEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(SETTINGS_HAPTIC_KEY);
    return raw !== null ? raw === "true" : true;
  } catch {
    return true;
  }
}

export function setDhikrHapticEnabled(val: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_HAPTIC_KEY, String(val));
  } catch {
    // ignore
  }
}

// Shared AudioContext so rapid Dhikr taps never hit browser AudioContext limits
let sharedDhikrAudioCtx: AudioContext | null = null;

function getSharedDhikrAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedDhikrAudioCtx || sharedDhikrAudioCtx.state === "closed") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      sharedDhikrAudioCtx = new AudioCtx();
    }
    if (sharedDhikrAudioCtx.state === "suspended") {
      sharedDhikrAudioCtx.resume().catch(() => {});
    }
    return sharedDhikrAudioCtx;
  } catch {
    return null;
  }
}

// Synthesize pleasant tactile audio chimes without external assets
export function playTactileClick() {
  if (typeof window === "undefined" || !getDhikrAudioEnabled()) return;
  try {
    const ctx = getSharedDhikrAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    // Soft high-frequency wooden bead / tap frequency
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Ignore audio permission/context errors
  }
}

export function playCompletionChime() {
  if (typeof window === "undefined" || !getDhikrAudioEnabled()) return;
  try {
    const ctx = getSharedDhikrAudioContext();
    if (!ctx) return;

    // Two warm celebratory bell tones: F5 and C6
    const freqs = [698.46, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.12;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.65);
    });
  } catch {
    // Ignore audio context errors
  }
}

export function triggerTactileHaptic(type: "click" | "complete" | "reset" = "click") {
  if (typeof window === "undefined" || !getDhikrHapticEnabled()) return;
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
      return;
    }
    if (type === "complete") {
      navigator.vibrate([40, 60, 80]);
    } else if (type === "reset") {
      navigator.vibrate([50, 30]);
    } else {
      navigator.vibrate(25);
    }
  } catch {
    // Ignore haptic restrictions
  }
}

// Consecutive Day Streak computation
export function getStoredStreakStats(): {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  activeDates: string[];
  totalAllTimeRepetitions: number;
} {
  if (typeof window === "undefined") {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: "",
      activeDates: [],
      totalAllTimeRepetitions: 0,
    };
  }

  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
        activeDates: [],
        totalAllTimeRepetitions: 0,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      currentStreak: Math.max(0, Number(parsed.currentStreak) || 0),
      longestStreak: Math.max(0, Number(parsed.longestStreak) || 0),
      lastActiveDate: String(parsed.lastActiveDate || ""),
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      totalAllTimeRepetitions: Math.max(
        0,
        Number(parsed.totalAllTimeRepetitions) || 0
      ),
    };
  } catch {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: "",
      activeDates: [],
      totalAllTimeRepetitions: 0,
    };
  }
}

export function updateStreakOnRepetition(delta: number = 1) {
  if (typeof window === "undefined") return;
  const today = getTodayDateKey();
  const prev = getStoredStreakStats();

  const isTodayActive = prev.activeDates.includes(today);
  const nextActiveDates = isTodayActive
    ? prev.activeDates
    : [...prev.activeDates.slice(-60), today];

  let nextStreak = prev.currentStreak;

  if (prev.lastActiveDate !== today) {
    if (!prev.lastActiveDate) {
      nextStreak = 1;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = getTodayDateKey(yesterday);

      if (prev.lastActiveDate === yesterdayKey) {
        nextStreak = prev.currentStreak + 1;
      } else {
        nextStreak = 1;
      }
    }
  }

  const nextLongest = Math.max(prev.longestStreak, nextStreak);
  const nextTotalRepetitions = Math.max(
    0,
    prev.totalAllTimeRepetitions + delta
  );

  const updated = {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: today,
    activeDates: nextActiveDates,
    totalAllTimeRepetitions: nextTotalRepetitions,
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  return updated;
}

export interface FallbackDailyVerse {
  arabic: string;
  text_de: string;
  text_en: string;
  surah_de: string;
  surah_en: string;
  reference: string;
}

export interface FallbackDailyHadith {
  arabic: string;
  text_de: string;
  text_en: string;
  author_de: string;
  author_en: string;
  reference: string;
}

export interface FallbackProphetPost {
  title_de: string;
  title_en: string;
  content_de: string;
  content_en: string;
  source_de: string;
  source_en: string;
}

export interface FallbackKhutbah {
  title_de: string;
  title_en: string;
  speaker: string;
  date: string;
  summary_de: string;
  summary_en: string;
  points_de: string[];
  points_en: string[];
}

export function getDayOfYearIndex(length: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const day = Math.floor(diff / oneDay);
  return day % length;
}

export const FALLBACK_DAILY_VERSES: FallbackDailyVerse[] = [
  {
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    text_de: 'Wahrlich, mit der Erschwernis kommt die Erleichterung. Wahrlich, mit der Erschwernis kommt die Erleichterung.',
    text_en: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.',
    surah_de: 'Asch-Scharh',
    surah_en: 'Ash-Sharh',
    reference: '94:5-6',
  },
  {
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    text_de: 'So gedenkt Meiner, dann gedenke Ich euer, und seid Mir dankbar und seid nicht undankbar gegen Mich.',
    text_en: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    surah_de: 'Al-Baqara',
    surah_en: 'Al-Baqarah',
    reference: '2:152',
  },
  {
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    text_de: 'Und wer auf Allah vertraut, für den ist Er sein Genüge.',
    text_en: 'And whoever relies upon Allah — then He is sufficient for him.',
    surah_de: 'At-Talaq',
    surah_en: 'At-Talaq',
    reference: '65:3',
  },
  {
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    text_de: 'Wahrlich, im Gedenken Allahs finden die Herzen Ruhe.',
    text_en: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    surah_de: 'Ar-Ra‘d',
    surah_en: 'Ar-Ra‘d',
    reference: '13:28',
  },
  {
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    text_de: 'Unser Herr, gib uns im Diesseits Gutes und im Jenseits Gutes und bewahre uns vor der Strafe des Feuers.',
    text_en: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.',
    surah_de: 'Al-Baqara',
    surah_en: 'Al-Baqarah',
    reference: '2:201',
  },
];

export const FALLBACK_DAILY_HADITHS: FallbackDailyHadith[] = [
  {
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    text_de: 'Wahrlich, die Taten sind entsprechend den Absichten, und jedem Menschen steht nur das zu, was er beabsichtigt hat.',
    text_en: 'Verily, actions are by intentions, and for every person is what he intended.',
    author_de: 'Prophet Muhammad (ﷺ)',
    author_en: 'Prophet Muhammad (ﷺ)',
    reference: 'Sahih al-Bukhari 1',
  },
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    text_de: 'Die Besten unter euch sind jene, die den Koran lernen und ihn lehren.',
    text_en: 'The best among you are those who learn the Quran and teach it.',
    author_de: 'Prophet Muhammad (ﷺ)',
    author_en: 'Prophet Muhammad (ﷺ)',
    reference: 'Sahih al-Bukhari 5027',
  },
  {
    arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
    text_de: 'Keiner von euch glaubt wahrhaftig, bis er für seinen Bruder wünscht, was er für sich selbst wünscht.',
    text_en: 'None of you truly believes until he loves for his brother what he loves for himself.',
    author_de: 'Prophet Muhammad (ﷺ)',
    author_en: 'Prophet Muhammad (ﷺ)',
    reference: 'Sahih al-Bukhari 13',
  },
  {
    arabic: 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
    text_de: 'Ein gutes, freundliches Wort ist eine Wohltat (Sadaqa).',
    text_en: 'A good word is charity.',
    author_de: 'Prophet Muhammad (ﷺ)',
    author_en: 'Prophet Muhammad (ﷺ)',
    reference: 'Sahih al-Bukhari 2989',
  },
];

export const FALLBACK_PROPHET_POSTS: FallbackProphetPost[] = [
  {
    title_de: 'Barmherzigkeit gegenüber allen Geschöpfen',
    title_en: 'Mercy Toward All Creation',
    content_de:
      'Der Prophet Muhammad (ﷺ) wurde als Barmherzigkeit für alle Welten gesandt. Selbst in schwierigen Momenten begegnete er Menschen mit Nachsicht, hörte aufmerksam zu und achtete stets auf die Würde der Schwächeren, Kinder und Tiere. Sein Vorbild erinnert uns daran, dass wahre Frömmigkeit sich in Güte und Hilfsbereitschaft zeigt.',
    content_en:
      'The Prophet Muhammad (ﷺ) was sent as a mercy to all worlds. Even in challenging times, he met people with patience, listened attentively, and safeguarded the dignity of the vulnerable, children, and animals. His example reminds us that genuine faith shines through kindness and service.',
    source_de: 'Überlieferungen in Sahih Muslim & Sirah',
    source_en: 'Narrations in Sahih Muslim & Sirah',
  },
  {
    title_de: 'Die Bescheidenheit und Verlässlichkeit von Al-Amin',
    title_en: 'Humility and Trustworthiness of Al-Amin',
    content_de:
      'Schon lange vor seiner Berufung zum Propheten war Muhammad (ﷺ) in Mekka als „As-Sadiq Al-Amin“ bekannt – der Wahrhaftige und Vertrauenswürdige. Im häuslichen Alltag nähte er seine eigene Kleidung, half bei alltäglichen Aufgaben und begegnete jedem Menschen auf Augenhöhe.',
    content_en:
      'Long before prophethood, Muhammad (ﷺ) was known across Makkah as "As-Sadiq Al-Amin"—the Truthful and Trustworthy. At home, he mended his own garments, shared household responsibilities, and treated every individual with dignity and warmth.',
    source_de: 'Sahih al-Bukhari & Shamail al-Tirmidhi',
    source_en: 'Sahih al-Bukhari & Shamail al-Tirmidhi',
  },
];

export const FALLBACK_KHUTBAH: FallbackKhutbah = {
  title_de: 'Standhaftigkeit, Dankbarkeit und Gemeinschaft im Alltag',
  title_en: 'Steadfastness, Gratitude, and Community in Daily Life',
  speaker: 'Nejat Pro Redaktion',
  date: 'Freitagsimpuls',
  summary_de:
    'Das Freitagsgebet (Jumu‘ah) erinnert uns jede Woche daran, inmitten beruflicher und familiärer Pflichten innezuhalten. Drei Tugenden bilden dabei einen verlässlichen Kompass: innere Dankbarkeit (Schukr) für erhaltene Gaben, Geduld (Sabr) in herausfordernden Phasen und konkrete Verantwortung für unsere Mitmenschen.',
  summary_en:
    'Every week, the Friday gathering (Jumu‘ah) invites us to pause amidst work and family commitments. Three virtues serve as a steady compass: sincere gratitude (Shukr) for countless blessings, patience (Sabr) during trials, and active care for those around us.',
  points_de: [
    'Dankbarkeit beginnt mit dem bewussten Blick auf alltägliche Segnungen wie Gesundheit, Familie und inneren Frieden.',
    'Regelmäßige Gebetszeiten schaffen heilsame Pausen gegen Hektik und Zerstreuung.',
    'Ein freundliches Wort, Verlässlichkeit und Versöhnungsbereitschaft stärken den Zusammenhalt in der Gemeinschaft.',
    'Der Freitag ist eine besondere Gelegenheit für Salawat auf den Propheten (ﷺ), Sure Al-Kahf und aufrichtige Bittgebete.',
  ],
  points_en: [
    'Gratitude begins with noticing everyday blessings such as health, family, and clarity of heart.',
    'Keeping regular prayer times creates restorative anchors against rush and distraction.',
    'A kind word, keeping promises, and choosing reconciliation strengthen communal trust.',
    'Friday is a blessed time for sending Salawat upon the Prophet (ﷺ), reflecting on Surah Al-Kahf, and making sincere Dua.',
  ],
};

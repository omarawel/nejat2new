

"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const content = {
    de: {
        title: "Das Gebet (Salah/Namaz)",
        description: "Eine detaillierte Schritt-für-Schritt-Anleitung zur Verrichtung des islamischen Gebets.",
        backToFeatures: "Zurück zu den Funktionen",
        duringPrayer: "Während des Gebets",
        afterPrayer: "Nach dem Gebet",
        steps: [
            {
                step: 1,
                title: "1. Absicht (Niyyah) & Vorbereitung",
                description: "Stelle sicher, dass du rituell rein bist (Wudu hast), saubere Kleidung trägst und dein Gebetsplatz sauber ist. Wende dich in Richtung Qibla. Fasse im Herzen die feste Absicht, das jeweilige Gebet zu verrichten (z.B. das Fajr-Gebet). Die Absicht muss nicht ausgesprochen werden.",
                phrases: []
            },
            {
                step: 2,
                title: "2. Takbir al-Ihram (Der eröffnende Takbir)",
                description: "Hebe deine Hände auf die Höhe deiner Schultern oder Ohren und sprich den eröffnenden Takbir. Dies markiert den Beginn deines Gebets. Danach legst du deine rechte Hand über die linke auf deiner Brust.",
                phrases: [
                     {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    }
                ]
            },
            {
                step: 3,
                title: "3. Qiyam (Stehen) - Erste Rak'ah",
                description: "Im Stehen rezitierst du zunächst das Eröffnungsbittgebet (optional). Danach suchst du Zuflucht bei Allah vor dem Satan ('A'udhu billahi...'), sagst 'Bismillah...' und rezitierst dann die Sure Al-Fatiha. Nach Al-Fatiha rezitierst du eine weitere Sure oder einige Verse aus dem Koran.",
                phrases: [
                    {
                        title: "Eröffnungsbittgebet (Dua al-Istiftah)",
                        arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",
                        transliteration: "Subḥānakallāhumma wa biḥamdika, wa tabārakasmuka, wa ta'ālā jadduka, wa lā ilāha ghayruk.",
                        translation_de: "Gepriesen seist Du, o Allah, und mit Deinem Lob. Gesegnet ist Dein Name und erhaben ist Deine Majestät. Und es gibt keine Gottheit außer Dir.",
                        translation_en: "Glory is to You, O Allah, and with Your praise. Blessed is Your name and exalted is Your majesty. And there is no deity other than You."
                    }
                ]
            },
            {
                step: 4,
                title: "4. Ruku (Verbeugung)",
                description: "Sage 'Allahu Akbar' und verbeuge dich, sodass dein Rücken gerade ist und deine Hände auf deinen Knien liegen. In dieser Position sagst du dreimal das Folgende:",
                 phrases: [
                     {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr im Ruku",
                        arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
                        transliteration: "Subḥāna Rabbīyal-ʿAẓīm.",
                        translation_de: "Gepriesen sei mein Herr, der Allmächtige.",
                        translation_en: "Glory to my Lord, the Almighty."
                    }
                ]
            },
            {
                step: 5,
                title: "5. I'tidal (Aufstehen aus der Verbeugung)",
                description: "Richte dich wieder auf und sage: 'Sami'allahu liman hamidah'. Sobald du vollständig aufrecht stehst, sagst du: 'Rabbana wa lakal-hamd'.",
                 phrases: [
                    {
                        title: "Beim Aufrichten",
                        arabic: "سَمِعَ اللهُ لِمَنْ حَمِدَهُ",
                        transliteration: "Sami'allāhu liman ḥamidah.",
                        translation_de: "Allah hört den, der Ihn preist.",
                        translation_en: "Allah hears the one who praises Him."
                    },
                    {
                        title: "Im Stehen",
                        arabic: "رَبَّنَا وَلَكَ الْحَمْدُ",
                        transliteration: "Rabbanā wa lakal-ḥamd.",
                        translation_de: "Unser Herr, Dir gebührt alles Lob.",
                        translation_en: "Our Lord, to You belongs all praise."
                    }
                ]
            },
            {
                step: 6,
                title: "6. Erster Sujud (Niederwerfung)",
                description: "Sage 'Allahu Akbar' und gehe in die Niederwerfung. Deine Stirn, Nase, beide Handflächen, beide Knie und die Zehen beider Füße sollten den Boden berühren. In dieser Position sagst du dreimal das Folgende:",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr im Sujud",
                        arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                        transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                        translation_de: "Gepriesen sei mein Herr, der Höchste.",
                        translation_en: "Glory to my Lord, the Most High."
                    }
                ]
            },
            {
                step: 7,
                title: "7. Jalsa (Sitzen zwischen den Niederwerfungen)",
                description: "Hebe deinen Kopf und Oberkörper mit den Worten 'Allahu Akbar', um in eine sitzende Position zu kommen. Sitze auf deinem linken Fuß, während dein rechter Fuß aufgestellt ist. Sage in dieser Position:",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dua in der Jalsa",
                        arabic: "رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي",
                        transliteration: "Rabbighfir lī, Rabbighfir lī.",
                        translation_de: "Mein Herr, vergib mir. Mein Herr, vergib mir.",
                        translation_en: "My Lord, forgive me. My Lord, forgive me."
                    }
                ]
            },
            {
                step: 8,
                title: "8. Zweiter Sujud",
                description: "Sage 'Allahu Akbar' und vollziehe eine zweite Niederwerfung, genau wie die erste, und wiederhole 'Subhana Rabbiyal-A'la' dreimal.",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr im Sujud",
                        arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                        transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                        translation_de: "Gepriesen sei mein Herr, der Höchste.",
                        translation_en: "Glory to my Lord, the Most High."
                    }
                ]
            },
            {
                step: 9,
                title: "9. Aufstehen zur zweiten Rak'ah",
                description: "Sage 'Allahu Akbar' und stehe aus der Niederwerfung auf, um die zweite Gebetseinheit (Rak'ah) zu beginnen. Wiederhole die Schritte 3 bis 8 (Al-Fatiha und eine weitere Sure rezitieren, Ruku, Sujud usw.).",
                phrases: [
                     {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    }
                ]
            },
            {
                step: 10,
                title: "10. Tashahhud",
                description: "Nach dem zweiten Sujud der zweiten Rak'ah bleibst du in der sitzenden Position (Jalsa). Rezitiere den Tashahhud. Wenn das Gebet nur zwei Rak'at hat, fährst du mit Schritt 11 fort. Wenn es drei oder vier hat, stehst du nach dem Tashahhud für die nächste Rak'ah auf.",
                 phrases: [
                    {
                        title: "Tashahhud",
                        arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
                        transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat, as-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh, as-salamu 'alayna wa 'ala 'ibadillahis-salihin, ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
                        translation_de: "Alle Grüße, Gebete und guten Dinge sind für Allah. Friede sei mit dir, o Prophet, und die Barmherzigkeit Allahs und Seine Segnungen. Friede sei mit uns und den rechtschaffenen Dienern Allahs. Ich bezeuge, dass es keine Gottheit gibt außer Allah, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist.",
                        translation_en: "All greetings, prayers, and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity but Allah, and I bear witness that Muhammad is His servant and His Messenger."
                    }
                ]
            },
            {
                step: 11,
                title: "11. Salawat & Abschluss-Dua",
                description: "In der letzten Rak'ah, nach dem Tashahhud, rezitierst du die Salawat (Segenswünsche für den Propheten Ibrahim und Muhammad). Anschließend sprichst du Bittgebete (Dua), wie z.B. das Gebet um Schutz vor der Strafe des Grabes.",
                 phrases: [
                    {
                        title: "Salawat (Abrahamitische Segenswünsche)",
                        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
                        transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad, kama sallayta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala aali Muhammad, kama barakta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid.",
                        translation_de: "O Allah, sende Deine Gnade auf Muhammad und die Familie von Muhammad, wie Du Deine Gnade auf Ibrahim und die Familie von Ibrahim gesandt hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche. O Allah, segne Muhammad und die Familie von Muhammad, wie Du Ibrahim und die Familie von Ibrahim gesegnet hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche.",
                        translation_en: "O Allah, send Your grace on Muhammad and the family of Muhammad, as You sent Your grace on Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious."
                    }
                ]
            },
            {
                step: 12,
                title: "12. Taslim (Friedensgruß)",
                description: "Beende das Gebet, indem du deinen Kopf zuerst nach rechts drehst und 'As-salamu 'alaykum wa rahmatullah' sagst, und dann deinen Kopf nach links drehst und dasselbe wiederholst.",
                phrases: [
                    {
                        title: "Taslim",
                        arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ",
                        transliteration: "As-salāmu 'alaykum wa raḥmatullāh.",
                        translation_de: "Friede sei mit euch und die Barmherzigkeit Allahs.",
                        translation_en: "Peace be upon you and the mercy of Allah."
                    }
                ]
            },
            {
                step: 13,
                title: "Dhikr & Dua nach dem Gebet",
                description: "Nach dem Pflichtgebet ist es eine starke Sunnah, sitzen zu bleiben und Allah zu gedenken. Dies ist eine Zeit, in der Duas besonders angenommen werden.",
                phrases: [
                    {
                        title: "Um Vergebung bitten (3x)",
                        arabic: "أَسْتَغْفِرُ اللهَ",
                        transliteration: "Astaghfirullāh.",
                        translation_de: "Ich bitte Allah um Vergebung.",
                        translation_en: "I seek forgiveness from Allah."
                    },
                     {
                        title: "Bittgebet für Frieden",
                        arabic: "اللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ",
                        transliteration: "Allāhumma Antas-Salām, wa minkas-salām, tabārakta yā Dhal-Jalāli wal-Ikrām.",
                        translation_de: "O Allah, Du bist der Frieden und von Dir kommt der Frieden. Gesegnet seist Du, o Besitzer von Majestät und Ehre.",
                        translation_en: "O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of Majesty and Honor."
                    },
                    {
                        title: "Weiteres Bittgebet",
                        arabic: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ، وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لاَ إِلَهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ",
                        transliteration: "Lā ilāha illallāh, waḥdahu lā sharīka lahu, lahul-mulku wa lahul-ḥamdu, wa huwa 'alā kulli shay'in qadīr. Lā ḥawla wa lā quwwata illā billāh, lā ilāha illallāh, wa lā na'budu illā iyyāh, lahun-ni'matu wa lahul-faḍlu wa lahuth-thanā'ul-ḥasan, lā ilāha illallāh, mukhliṣīna lahud-dīna wa law karihal-kāfirūn.",
                        translation_de: "Es gibt keinen Gott außer Allah, dem Einzigen, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gehört der Lobpreis, und Er hat Macht über alle Dinge. Es gibt keine Macht und keine Stärke außer bei Allah. Es gibt keinen Gott außer Allah, und wir beten niemanden außer Ihn an. Ihm gehört die Gnade, Ihm gehört die Huld und Ihm gehört der schöne Lobpreis. Es gibt keinen Gott außer Allah, wir sind Ihm gegenüber aufrichtig im Glauben, auch wenn es den Ungläubigen zuwider ist.",
                        translation_en: "There is no god but Allah, the One, He has no partner. His is the dominion and His is the praise, and He has power over all things. There is no power and no strength except with Allah. There is no god but Allah, and we worship none but Him. To Him belongs the grace, to Him belongs the bounty, and to Him belongs the beautiful praise. There is no god but Allah, we are sincere to Him in faith, even if the disbelievers dislike it."
                    },
                    {
                        title: "Weiteres Bittgebet",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli shay'in qadīr. Allāhumma lā māni'a limā a'tayt, wa lā mu'ṭiya limā mana't, wa lā yanfa'u dhal-jaddi minkal-jadd.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob, und Er hat Macht über alle Dinge. O Allah, niemand kann zurückhalten, was Du gibst, und niemand kann geben, was Du zurückhältst. Und der Reichtum nützt dem Reichen nichts gegen Dich.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise, and He is over all things competent. O Allah, none can withhold what You give, and none can give what You withhold. And the might of the mighty person cannot benefit him against You."
                    },
                     {
                        title: "Tasbih von Fatima (33x / 33x / 34x)",
                        arabic: "سُبْحَانَ اللهِ\nالْحَمْدُ لِلَّهِ\nاللهُ أَكْبَرُ",
                        transliteration: "Subḥānallāh (33x)\nAlḥamdulillāh (33x)\nAllāhu Akbar (33x oder 34x)",
                        translation_de: "Gepriesen sei Allah.\nAlles Lob gebührt Allah.\nAllah ist der Größte.",
                        translation_en: "Glory be to Allah.\nAll praise is due to Allah.\nAllah is the Greatest."
                    },
                     {
                        title: "Vervollständigung auf 100",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli shay'in qadīr.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob, und Er hat Macht über alle Dinge.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise, and He is over all things competent."
                    },
                    {
                        title: "Ayat al-Kursi (Thronvers)",
                        arabic: "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
                        transliteration: "Allahu la ilaha illa Huwa, Al-Hayyul-Qayyum. La ta’khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ardh. Man dhal-ladhi yashfa’u ‘indahu illa bi-idhnihi. Ya’lamu ma bayna aydihim wa ma khalfahum. Wa la yuhituna bi shay’im min ‘ilmihi illa bima sha’a. Wasi’a kursiyyuhus-samawati wal-ardha. Wa la ya’uduhu hifdhuhuma. Wa Huwal-‘Aliyyul-‘Adhim.",
                        translation_de: "Allah, es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Ihn überkommt weder Schlummer noch Schlaf. Ihm gehört, was in den Himmeln und was auf der Erde ist. Wer ist es, der bei Ihm Fürsprache einlegen könnte außer mit Seiner Erlaubnis? Er weiß, was vor ihnen und was hinter ihnen liegt, und sie umfassen nichts von Seinem Wissen, außer was Er will. Sein Thron umfasst die Himmel und die Erde, und ihre Bewahrung beschwert Ihn nicht. Und Er ist der Höchste, der Allgewaltige.",
                        translation_en: "Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great."
                    },
                    {
                        title: "Die Schutz-Suren",
                        arabic: "Sure 112 (Al-Ikhlas)\nSure 113 (Al-Falaq)\nSure 114 (An-Nas)",
                        transliteration: "Recite Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas, each once.",
                        translation_de: "Es wird empfohlen, nach jedem Gebet die Suren Al-Ikhlas, Al-Falaq und An-Nas jeweils einmal zu rezitieren.",
                        translation_en: "It is recommended to recite Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas once each after every prayer."
                    },
                    {
                        title: "Spezielles Bittgebet nach Fajr & Maghrib (10x)",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu, yuḥyī wa yumīt, wa huwa 'alā kulli shay'in qadīr.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob. Er gibt Leben und lässt sterben, und Er hat Macht über alle Dinge.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise. He gives life and causes death, and He is over all things competent."
                    }
                ]
            }
        ]
    },
    en: {
        title: "The Prayer (Salah/Namaz)",
        description: "A detailed step-by-step guide to performing the Islamic prayer.",
        backToFeatures: "Back to Features",
        duringPrayer: "During Prayer",
        afterPrayer: "After Prayer",
        steps: [
            {
                step: 1,
                title: "1. Intention (Niyyah) & Preparation",
                description: "Ensure you are in a state of ritual purity (have Wudu), are wearing clean clothes, and your place of prayer is clean. Face the direction of the Qibla. Form the firm intention in your heart to perform the specific prayer (e.g., the Fajr prayer). The intention does not need to be spoken.",
                phrases: []
            },
            {
                step: 2,
                title: "2. Takbir al-Ihram (The Opening Takbir)",
                description: "Raise your hands to the level of your shoulders or ears and say the opening Takbir. This marks the beginning of your prayer. Afterward, place your right hand over your left on your chest.",
                phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    }
                ]
            },
            {
                step: 3,
                title: "3. Qiyam (Standing) - First Rak'ah",
                description: "While standing, you first recite the opening supplication (optional). Afterwards, you seek refuge with Allah from Satan ('A'udhu billahi...'), say 'Bismillah...', and then recite Surah Al-Fatiha. After Al-Fatiha, you recite another Surah or some verses from the Quran.",
                phrases: [
                    {
                        title: "Opening Supplication (Dua al-Istiftah)",
                        arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",
                        transliteration: "Subḥānakallāhumma wa biḥamdika, wa tabārakasmuka, wa ta'ālā jadduka, wa lā ilāha ghayruk.",
                        translation_de: "Gepriesen seist Du, o Allah, und mit Deinem Lob. Gesegnet ist Dein Name und erhaben ist Deine Majestät. Und es gibt keine Gottheit außer Dir.",
                        translation_en: "Glory is to You, O Allah, and with Your praise. Blessed is Your name and exalted is Your majesty. And there is no deity other than You."
                    }
                ]
            },
            {
                step: 4,
                title: "4. Ruku (Bowing)",
                description: "Say 'Allahu Akbar' and bow, so that your back is straight and your hands are on your knees. In this position, you say the following three times:",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr in Ruku",
                        arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
                        transliteration: "Subḥāna Rabbīyal-ʿAẓīm.",
                        translation_de: "Gepriesen sei mein Herr, der Allmächtige.",
                        translation_en: "Glory to my Lord, the Almighty."
                    }
                ]
            },
            {
                step: 5,
                title: "5. I'tidal (Standing up from Bowing)",
                description: "Straighten up again and say: 'Sami'allahu liman hamidah'. Once you are fully upright, you say: 'Rabbana wa lakal-hamd'.",
                 phrases: [
                    {
                        title: "Upon Rising",
                        arabic: "سَمِعَ اللهُ لِمَنْ حَمِدَهُ",
                        transliteration: "Sami'allāhu liman ḥamidah.",
                        translation_de: "Allah hört den, der Ihn preist.",
                        translation_en: "Allah hears the one who praises Him."
                    },
                    {
                        title: "While Standing",
                        arabic: "رَبَّنَا وَلَكَ الْحَمْدُ",
                        transliteration: "Rabbanā wa lakal-ḥamd.",
                        translation_de: "Unser Herr, Dir gebührt alles Lob.",
                        translation_en: "Our Lord, to You belongs all praise."
                    }
                ]
            },
            {
                step: 6,
                title: "6. First Sujud (Prostration)",
                description: "Say 'Allahu Akbar' and go into prostration. Your forehead, nose, both palms, both knees, and the toes of both feet should touch the ground. In this position, you say the following three times:",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr in Sujud",
                        arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                        transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                        translation_de: "Gepriesen sei mein Herr, der Höchste.",
                        translation_en: "Glory to my Lord, the Most High."
                    }
                ]
            },
            {
                step: 7,
                title: "7. Jalsa (Sitting between Prostrations)",
                description: "Raise your head and upper body, saying 'Allahu Akbar', to come to a sitting position. Sit on your left foot while your right foot is upright. In this position, say:",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dua in Jalsa",
                        arabic: "رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي",
                        transliteration: "Rabbighfir lī, Rabbighfir lī.",
                        translation_de: "Mein Herr, vergib mir. Mein Herr, vergib mir.",
                        translation_en: "My Lord, forgive me. My Lord, forgive me."
                    }
                ]
            },
            {
                step: 8,
                title: "8. Second Sujud",
                description: "Say 'Allahu Akbar' and perform a second prostration, just like the first, and repeat 'Subhana Rabbiyal-A'la' three times.",
                 phrases: [
                    {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    },
                    {
                        title: "Dhikr in Sujud",
                        arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                        transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                        translation_de: "Gepriesen sei mein Herr, der Höchste.",
                        translation_en: "Glory to my Lord, the Most High."
                    }
                ]
            },
            {
                step: 9,
                title: "9. Standing for the Second Rak'ah",
                description: "Say 'Allahu Akbar' and stand up from the prostration to begin the second unit of prayer (Rak'ah). Repeat steps 3 to 8 (reciting Al-Fatiha and another Surah, Ruku, Sujud, etc.).",
                phrases: [
                     {
                        title: "Takbir",
                        arabic: "اللهُ أَكْبَرُ",
                        transliteration: "Allāhu Akbar",
                        translation_de: "Allah ist der Größte.",
                        translation_en: "Allah is the Greatest."
                    }
                ]
            },
            {
                step: 10,
                title: "10. Tashahhud",
                description: "After the second prostration of the second Rak'ah, you remain in the sitting position (Jalsa). Recite the Tashahhud. If the prayer is only two Rak'at, you proceed to step 11. If it is three or four, you stand up for the next Rak'ah after the Tashahhud.",
                 phrases: [
                    {
                        title: "Tashahhud",
                        arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
                        transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat, as-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh, as-salamu 'alayna wa 'ala 'ibadillahis-salihin, ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
                        translation_de: "Alle Grüße, Gebete und guten Dinge sind für Allah. Friede sei mit dir, o Prophet, und die Barmherzigkeit Allahs und Seine Segnungen. Friede sei mit uns und den rechtschaffenen Dienern Allahs. Ich bezeuge, dass es keine Gottheit gibt außer Allah, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist.",
                        translation_en: "All greetings, prayers, and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity but Allah, and I bear witness that Muhammad is His servant and His Messenger."
                    }
                ]
            },
            {
                step: 11,
                title: "11. Salawat & Final Dua",
                description: "In the final Rak'ah, after the Tashahhud, you recite the Salawat (blessings on Prophet Ibrahim and Muhammad). Afterwards, you make supplications (Dua), such as the prayer for protection from the punishment of the grave.",
                 phrases: [
                    {
                        title: "Salawat (Abrahamic Blessings)",
                        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
                        transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad, kama sallayta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala aali Muhammad, kama barakta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid.",
                        translation_de: "O Allah, sende Deine Gnade auf Muhammad und die Familie von Muhammad, wie Du Deine Gnade auf Ibrahim und die Familie von Ibrahim gesandt hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche. O Allah, segne Muhammad und die Familie von Muhammad, wie Du Ibrahim und die Familie von Ibrahim gesegnet hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche.",
                        translation_en: "O Allah, send Your grace on Muhammad and the family of Muhammad, as You sent Your grace on Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious."
                    }
                ]
            },
            {
                step: 12,
                title: "12. Taslim (Greeting of Peace)",
                description: "End the prayer by first turning your head to the right and saying 'As-salamu 'alaykum wa rahmatullah', and then turning your head to the left and repeating the same.",
                phrases: [
                    {
                        title: "Taslim",
                        arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ",
                        transliteration: "As-salāmu 'alaykum wa raḥmatullāh.",
                        translation_de: "Friede sei mit euch und die Barmherzigkeit Allahs.",
                        translation_en: "Peace be upon you and the mercy of Allah."
                    }
                ]
            },
            {
                step: 13,
                title: "Dhikr & Dua After Prayer",
                description: "After the obligatory prayer, it is a strong Sunnah to remain seated and remember Allah. This is a time when duas are especially accepted.",
                phrases: [
                    {
                        title: "Seeking Forgiveness (3x)",
                        arabic: "أَسْتَغْفِرُ اللهَ",
                        transliteration: "Astaghfirullāh.",
                        translation_de: "Ich bitte Allah um Vergebung.",
                        translation_en: "I seek forgiveness from Allah."
                    },
                     {
                        title: "Supplication for Peace",
                        arabic: "اللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ",
                        transliteration: "Allāhumma Antas-Salām, wa minkas-salām, tabārakta yā Dhal-Jalāli wal-Ikrām.",
                        translation_de: "O Allah, Du bist der Frieden und von Dir kommt der Frieden. Gesegnet seist Du, o Besitzer von Majestät und Ehre.",
                        translation_en: "O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of Majesty and Honor."
                    },
                    {
                        title: "Another Supplication",
                        arabic: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ، وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لاَ إِلَهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ",
                        transliteration: "Lā ilāha illallāh, waḥdahu lā sharīka lahu, lahul-mulku wa lahul-ḥamdu, wa huwa 'alā kulli shay'in qadīr. Lā ḥawla wa lā quwwata illā billāh, lā ilāha illallāh, wa lā na'budu illā iyyāh, lahun-ni'matu wa lahul-faḍlu wa lahuth-thanā'ul-ḥasan, lā ilāha illallāh, mukhliṣīna lahud-dīna wa law karihal-kāfirūn.",
                        translation_de: "Es gibt keinen Gott außer Allah, dem Einzigen, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gehört der Lobpreis, und Er hat Macht über alle Dinge. Es gibt keine Macht und keine Stärke außer bei Allah. Es gibt keinen Gott außer Allah, und wir beten niemanden außer Ihn an. Ihm gehört die Gnade, Ihm gehört die Huld und Ihm gehört der schöne Lobpreis. Es gibt keinen Gott außer Allah, wir sind Ihm gegenüber aufrichtig im Glauben, auch wenn es den Ungläubigen zuwider ist.",
                        translation_en: "There is no god but Allah, the One, He has no partner. His is the dominion and His is the praise, and He has power over all things. There is no power and no strength except with Allah. There is no god but Allah, and we worship none but Him. To Him belongs the grace, to Him belongs the bounty, and to Him belongs the beautiful praise. There is no god but Allah, we are sincere to Him in faith, even if the disbelievers dislike it."
                    },
                    {
                        title: "Another Supplication",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli shay'in qadīr. Allāhumma lā māni'a limā a'tayt, wa lā mu'ṭiya limā mana't, wa lā yanfa'u dhal-jaddi minkal-jadd.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob, und Er hat Macht über alle Dinge. O Allah, niemand kann zurückhalten, was Du gibst, und niemand kann geben, was Du zurückhältst. Und der Reichtum nützt dem Reichen nichts gegen Dich.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise, and He is over all things competent. O Allah, none can withhold what You give, and none can give what You withhold. And the might of the mighty person cannot benefit him against You."
                    },
                    {
                        title: "Tasbih of Fatima (33x / 33x / 34x)",
                        arabic: "سُبْحَانَ اللهِ\nالْحَمْدُ لِلَّهِ\nاللهُ أَكْبَرُ",
                        transliteration: "Subḥānallāh (33x)\nAlḥamdulillāh (33x)\nAllāhu Akbar (33x oder 34x)",
                        translation_de: "Gepriesen sei Allah.\nAlles Lob gebührt Allah.\nAllah ist der Größte.",
                        translation_en: "Glory be to Allah.\nAll praise is due to Allah.\nAllah is the Greatest."
                    },
                     {
                        title: "Completion to 100",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli shay'in qadīr.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob, und Er hat Macht über alle Dinge.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise, and He is over all things competent."
                    },
                    {
                        title: "Ayat al-Kursi (Throne Verse)",
                        arabic: "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
                        transliteration: "Allahu la ilaha illa Huwa, Al-Hayyul-Qayyum. La ta’khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ardh. Man dhal-ladhi yashfa’u ‘indahu illa bi-idhnihi. Ya’lamu ma bayna aydihim wa ma khalfahum. Wa la yuhituna bi shay’im min ‘ilmihi illa bima sha’a. Wasi’a kursiyyuhus-samawati wal-ardha. Wa la ya’uduhu hifdhuhuma. Wa Huwal-‘Aliyyul-‘Adhim.",
                        translation_de: "Allah, es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Ihn überkommt weder Schlummer noch Schlaf. Ihm gehört, was in den Himmeln und was auf der Erde ist. Wer ist es, der bei Ihm Fürsprache einlegen könnte außer mit Seiner Erlaubnis? Er weiß, was vor ihnen und was hinter ihnen liegt, und sie umfassen nichts von Seinem Wissen, außer was Er will. Sein Thron umfasst die Himmel und die Erde, und ihre Bewahrung beschwert Ihn nicht. Und Er ist der Höchste, der Allgewaltige.",
                        translation_en: "Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great."
                    },
                    {
                        title: "The Protective Surahs",
                        arabic: "Sure 112 (Al-Ikhlas)\nSure 113 (Al-Falaq)\nSure 114 (An-Nas)",
                        transliteration: "Recite Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas, each once.",
                        translation_de: "Es wird empfohlen, nach jedem Gebet die Suren Al-Ikhlas, Al-Falaq und An-Nas jeweils einmal zu rezitieren.",
                        translation_en: "It is recommended to recite Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas once each after every prayer."
                    },
                    {
                        title: "Special Supplication after Fajr & Maghrib (10x)",
                        arabic: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
                        transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu, yuḥyī wa yumīt, wa huwa 'alā kulli shay'in qadīr.",
                        translation_de: "Es gibt keine Gottheit außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft und Ihm gebührt alles Lob. Er gibt Leben und lässt sterben, und Er hat Macht über alle Dinge.",
                        translation_en: "There is no deity but Allah alone, He has no partner. His is the dominion and His is all praise. He gives life and causes death, and He is over all things competent."
                    }
                ]
            }
        ]
    }
}

export default function NamazPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const router = useRouter();

  const duringPrayerSteps = c.steps.slice(0, 12);
  const afterPrayerStep = c.steps[12];

  const PhraseCard = ({ phrase }: { phrase: typeof c.steps[1]['phrases'][0] }) => (
      <div className="mt-4 bg-muted/50 p-4 rounded-md">
          <h4 className="font-semibold mb-2">{phrase.title}</h4>
          <p className="text-xl font-quranic text-right whitespace-pre-wrap">{phrase.arabic}</p>
          <p className="text-sm italic text-muted-foreground mt-2">{phrase.transliteration}</p>
          <p className="text-sm mt-1">&quot;{language === 'de' ? phrase.translation_de : phrase.translation_en}&quot;</p>
      </div>
  );

  const StepCard = ({ step }: { step: typeof c.steps[0] }) => (
    <Card>
        <CardHeader>
            <CardTitle className="text-xl">{step.title}</CardTitle>
        </CardHeader>
        <CardContent>
            <CardDescription className="text-base">{step.description}</CardDescription>
            {step.phrases && step.phrases.map((phrase, index) => (
                <PhraseCard 
                    key={index}
                    phrase={phrase}
                />
            ))}
        </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8">
       <Button asChild variant="ghost" className="mb-8">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Link>
        </Button>
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
      </header>
      
      <Tabs defaultValue="during" className="w-full max-w-2xl mx-auto">
        <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="during">{c.duringPrayer}</TabsTrigger>
            <TabsTrigger value="after">{c.afterPrayer}</TabsTrigger>
        </TabsList>
        <TabsContent value="during">
            <div className="space-y-6">
                {duringPrayerSteps.map((step, index) => (
                    <StepCard 
                        key={index}
                        step={step}
                    />
                ))}
            </div>
        </TabsContent>
        <TabsContent value="after">
             <div className="space-y-6">
                <StepCard 
                    step={afterPrayerStep}
                />
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

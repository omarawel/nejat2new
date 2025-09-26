
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

const content = {
    de: {
        title: "Das Gebet (Salah/Namaz)",
        description: "Eine detaillierte Schritt-für-Schritt-Anleitung zur Verrichtung des islamischen Gebets.",
        backToFeatures: "Zurück zu den Funktionen",
        steps: [
            {
                title: "1. Absicht (Niyyah) & Vorbereitung",
                description: "Stelle sicher, dass du rituell rein bist (Wudu hast), saubere Kleidung trägst und dein Gebetsplatz sauber ist. Wende dich in Richtung Qibla. Fasse im Herzen die feste Absicht, das jeweilige Gebet zu verrichten (z.B. das Fajr-Gebet). Die Absicht muss nicht ausgesprochen werden."
            },
            {
                title: "2. Takbir al-Ihram (Der eröffnende Takbir)",
                description: "Hebe deine Hände auf die Höhe deiner Schultern oder Ohren und sage 'Allahu Akbar' (Allah ist der Größte). Dies markiert den Beginn deines Gebets. Danach legst du deine rechte Hand über die linke auf deiner Brust."
            },
            {
                title: "3. Qiyam (Stehen) - Erste Rak'ah",
                description: "Im Stehen rezitierst du zunächst das Eröffnungsbittgebet (optional). Danach suchst du Zuflucht bei Allah vor dem Satan ('A'udhu billahi...'), sagst 'Bismillah...' und rezitierst dann die Sure Al-Fatiha. Nach Al-Fatiha rezitierst du eine weitere Sure oder einige Verse aus dem Koran.",
                dua: {
                    title: "Eröffnungsbittgebet (Dua al-Istiftah)",
                    arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",
                    transliteration: "Subḥānakallāhumma wa biḥamdika, wa tabārakasmuka, wa ta'ālā jadduka, wa lā ilāha ghayruk.",
                    translation_de: "Gepriesen seist Du, o Allah, und mit Deinem Lob. Gesegnet ist Dein Name und erhaben ist Deine Majestät. Und es gibt keine Gottheit außer Dir.",
                    translation_en: "Glory is to You, O Allah, and with Your praise. Blessed is Your name and exalted is Your majesty. And there is no deity other than You."
                }
            },
            {
                title: "4. Ruku (Verbeugung)",
                description: "Sage 'Allahu Akbar' und verbeuge dich, sodass dein Rücken gerade ist und deine Hände auf deinen Knien liegen. In dieser Position sagst du dreimal das folgende:",
                 dua: {
                    title: "Dua im Ruku",
                    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
                    transliteration: "Subḥāna Rabbīyal-ʿAẓīm.",
                    translation_de: "Gepriesen sei mein Herr, der Allmächtige.",
                    translation_en: "Glory to my Lord, the Almighty."
                }
            },
            {
                title: "5. I'tidal (Aufstehen aus der Verbeugung)",
                description: "Richte dich wieder auf und sage: 'Sami'allahu liman hamidah' (Allah hört den, der Ihn preist). Sobald du vollständig aufrecht stehst, sagst du: 'Rabbana wa lakal-hamd' (Unser Herr, Dir gebührt alles Lob)."
            },
            {
                title: "6. Erster Sujud (Niederwerfung)",
                description: "Sage 'Allahu Akbar' und gehe in die Niederwerfung. Deine Stirn, Nase, beide Handflächen, beide Knie und die Zehen beider Füße sollten den Boden berühren. In dieser Position sagst du dreimal das folgende:",
                 dua: {
                    title: "Dua im Sujud",
                    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                    transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                    translation_de: "Gepriesen sei mein Herr, der Höchste.",
                    translation_en: "Glory to my Lord, the Most High."
                }
            },
            {
                title: "7. Jalsa (Sitzen zwischen den Niederwerfungen)",
                description: "Hebe deinen Kopf und Oberkörper und sage 'Allahu Akbar', um in eine sitzende Position zu kommen. Sitze auf deinem linken Fuß, während dein rechter Fuß aufgestellt ist. Sage in dieser Position: 'Rabbighfir li, Rabbighfir li' (Mein Herr, vergib mir, mein Herr, vergib mir)."
            },
            {
                title: "8. Zweiter Sujud",
                description: "Sage 'Allahu Akbar' und vollziehe eine zweite Niederwerfung, genau wie die erste, und wiederhole 'Subhana Rabbiyal-A'la' dreimal."
            },
            {
                title: "9. Aufstehen zur zweiten Rak'ah",
                description: "Sage 'Allahu Akbar' und stehe aus der Niederwerfung auf, um die zweite Gebetseinheit (Rak'ah) zu beginnen. Wiederhole die Schritte 3 bis 8 (Al-Fatiha und eine weitere Sure rezitieren, Ruku, Sujud usw.)."
            },
            {
                title: "10. Tashahhud",
                description: "Nach dem zweiten Sujud der zweiten Rak'ah bleibst du in der sitzenden Position (Jalsa). Rezitiere den Tashahhud. Wenn das Gebet nur zwei Rak'at hat, fährst du mit Schritt 11 fort. Wenn es drei oder vier hat, stehst du nach dem Tashahhud für die nächste Rak'ah auf.",
                dua: {
                    title: "Tashahhud",
                    arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
                    transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat, as-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh, as-salamu 'alayna wa 'ala 'ibadillahis-salihin, ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
                    translation_de: "Alle Grüße, Gebete und guten Dinge sind für Allah. Friede sei mit dir, o Prophet, und die Barmherzigkeit Allahs und Seine Segnungen. Friede sei mit uns und den rechtschaffenen Dienern Allahs. Ich bezeuge, dass es keine Gottheit gibt außer Allah, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist.",
                    translation_en: "All greetings, prayers, and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity but Allah, and I bear witness that Muhammad is His servant and His Messenger."
                }
            },
            {
                title: "11. Salawat & Abschluss-Dua",
                description: "In der letzten Rak'ah, nach dem Tashahhud, rezitierst du die Salawat (Segenswünsche für den Propheten Ibrahim und Muhammad). Anschließend sprichst du Bittgebete (Dua), wie z.B. das Gebet um Schutz vor der Strafe des Grabes.",
                 dua: {
                    title: "Salawat (Abrahamitische Segenswünsche)",
                    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
                    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad, kama sallayta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala aali Muhammad, kama barakta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid.",
                    translation_de: "O Allah, sende Deine Gnade auf Muhammad und die Familie von Muhammad, wie Du Deine Gnade auf Ibrahim und die Familie von Ibrahim gesandt hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche. O Allah, segne Muhammad und die Familie von Muhammad, wie Du Ibrahim und die Familie von Ibrahim gesegnet hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche.",
                    translation_en: "O Allah, send Your grace on Muhammad and the family of Muhammad, as You sent Your grace on Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious."
                }
            },
            {
                title: "12. Taslim (Friedensgruß)",
                description: "Beende das Gebet, indem du deinen Kopf zuerst nach rechts drehst und 'As-salamu 'alaykum wa rahmatullah' (Friede sei mit euch und die Barmherzigkeit Allahs) sagst, und dann deinen Kopf nach links drehst und dasselbe wiederholst."
            }
        ]
    },
    en: {
        title: "The Prayer (Salah/Namaz)",
        description: "A detailed step-by-step guide to performing the Islamic prayer.",
        backToFeatures: "Back to Features",
        steps: [
            {
                title: "1. Intention (Niyyah) & Preparation",
                description: "Ensure you are in a state of ritual purity (have Wudu), are wearing clean clothes, and your place of prayer is clean. Face the direction of the Qibla. Form the firm intention in your heart to perform the specific prayer (e.g., the Fajr prayer). The intention does not need to be spoken."
            },
            {
                title: "2. Takbir al-Ihram (The Opening Takbir)",
                description: "Raise your hands to the level of your shoulders or ears and say 'Allahu Akbar' (Allah is the Greatest). This marks the beginning of your prayer. Afterward, place your right hand over your left on your chest."
            },
            {
                title: "3. Qiyam (Standing) - First Rak'ah",
                description: "While standing, you first recite the opening supplication (optional). Afterwards, you seek refuge with Allah from Satan ('A'udhu billahi...'), say 'Bismillah...', and then recite Surah Al-Fatiha. After Al-Fatiha, you recite another Surah or some verses from the Quran.",
                dua: {
                    title: "Opening Supplication (Dua al-Istiftah)",
                    arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",
                    transliteration: "Subḥānakallāhumma wa biḥamdika, wa tabārakasmuka, wa ta'ālā jadduka, wa lā ilāha ghayruk.",
                    translation_de: "Gepriesen seist Du, o Allah, und mit Deinem Lob. Gesegnet ist Dein Name und erhaben ist Deine Majestät. Und es gibt keine Gottheit außer Dir.",
                    translation_en: "Glory is to You, O Allah, and with Your praise. Blessed is Your name and exalted is Your majesty. And there is no deity other than You."
                }
            },
            {
                title: "4. Ruku (Bowing)",
                description: "Say 'Allahu Akbar' and bow, so that your back is straight and your hands are on your knees. In this position, you say the following three times:",
                 dua: {
                    title: "Dua in Ruku",
                    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
                    transliteration: "Subḥāna Rabbīyal-ʿAẓīm.",
                    translation_de: "Gepriesen sei mein Herr, der Allmächtige.",
                    translation_en: "Glory to my Lord, the Almighty."
                }
            },
            {
                title: "5. I'tidal (Standing up from Bowing)",
                description: "Straighten up again and say: 'Sami'allahu liman hamidah' (Allah hears the one who praises Him). Once you are fully upright, you say: 'Rabbana wa lakal-hamd' (Our Lord, to You be all praise)."
            },
            {
                title: "6. First Sujud (Prostration)",
                description: "Say 'Allahu Akbar' and go into prostration. Your forehead, nose, both palms, both knees, and the toes of both feet should touch the ground. In this position, you say the following three times:",
                 dua: {
                    title: "Dua in Sujud",
                    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
                    transliteration: "Subḥāna Rabbīyal-Aʿlā.",
                    translation_de: "Gepriesen sei mein Herr, der Höchste.",
                    translation_en: "Glory to my Lord, the Most High."
                }
            },
            {
                title: "7. Jalsa (Sitting between Prostrations)",
                description: "Raise your head and upper body, saying 'Allahu Akbar', to come to a sitting position. Sit on your left foot while your right foot is upright. In this position, say: 'Rabbighfir li, Rabbighfir li' (My Lord, forgive me, my Lord, forgive me)."
            },
            {
                title: "8. Second Sujud",
                description: "Say 'Allahu Akbar' and perform a second prostration, just like the first, and repeat 'Subhana Rabbiyal-A'la' three times."
            },
            {
                title: "9. Standing for the Second Rak'ah",
                description: "Say 'Allahu Akbar' and stand up from the prostration to begin the second unit of prayer (Rak'ah). Repeat steps 3 to 8 (reciting Al-Fatiha and another Surah, Ruku, Sujud, etc.)."
            },
            {
                title: "10. Tashahhud",
                description: "After the second prostration of the second Rak'ah, you remain in the sitting position (Jalsa). Recite the Tashahhud. If the prayer is only two Rak'at, you proceed to step 11. If it is three or four, you stand up for the next Rak'ah after the Tashahhud.",
                 dua: {
                    title: "Tashahhud",
                    arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
                    transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat, as-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh, as-salamu 'alayna wa 'ala 'ibadillahis-salihin, ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
                    translation_de: "Alle Grüße, Gebete und guten Dinge sind für Allah. Friede sei mit dir, o Prophet, und die Barmherzigkeit Allahs und Seine Segnungen. Friede sei mit uns und den rechtschaffenen Dienern Allahs. Ich bezeuge, dass es keine Gottheit gibt außer Allah, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist.",
                    translation_en: "All greetings, prayers, and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity but Allah, and I bear witness that Muhammad is His servant and His Messenger."
                }
            },
            {
                title: "11. Salawat & Final Dua",
                description: "In the final Rak'ah, after the Tashahhud, you recite the Salawat (blessings on Prophet Ibrahim and Muhammad). Afterwards, you make supplications (Dua), such as the prayer for protection from the punishment of the grave.",
                 dua: {
                    title: "Salawat (Abrahamic Blessings)",
                    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
                    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad, kama sallayta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala aali Muhammad, kama barakta 'ala Ibrahima wa 'ala aali Ibrahim, innaka Hamidun Majid.",
                    translation_de: "O Allah, sende Deine Gnade auf Muhammad und die Familie von Muhammad, wie Du Deine Gnade auf Ibrahim und die Familie von Ibrahim gesandt hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche. O Allah, segne Muhammad und die Familie von Muhammad, wie Du Ibrahim und die Familie von Ibrahim gesegnet hast. Wahrlich, Du bist der Preiswürdige, der Glorreiche.",
                    translation_en: "O Allah, send Your grace on Muhammad and the family of Muhammad, as You sent Your grace on Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Verily, You are the Praiseworthy, the Glorious."
                }
            },
            {
                title: "12. Taslim (Greeting of Peace)",
                description: "End the prayer by first turning your head to the right and saying 'As-salamu 'alaykum wa rahmatullah' (Peace be upon you and the mercy of Allah), and then turning your head to the left and repeating the same."
            }
        ]
    }
}

export default function NamazPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const router = useRouter();

  const DuaCard = ({ title, arabic, transliteration, translation_de, translation_en }: { title: string, arabic: string, transliteration: string, translation_de: string, translation_en: string }) => (
      <div className="mt-4 bg-muted/50 p-4 rounded-md">
          <h4 className="font-semibold mb-2">{title}</h4>
          <p className="text-xl font-quranic text-right">{arabic}</p>
          <p className="text-sm italic text-muted-foreground mt-2">{transliteration}</p>
          <p className="text-sm mt-1">&quot;{language === 'de' ? translation_de : translation_en}&quot;</p>
      </div>
  );

  const StepCard = ({ step }: { step: typeof c.steps[0] }) => (
    <Card>
        <CardHeader>
            <CardTitle className="text-xl">{step.title}</CardTitle>
        </CardHeader>
        <CardContent>
            <CardDescription className="text-base">{step.description}</CardDescription>
            {step.dua && (
                <DuaCard 
                    title={step.dua.title}
                    arabic={step.dua.arabic}
                    transliteration={step.dua.transliteration}
                    translation_de={step.dua.translation_de}
                    translation_en={step.dua.translation_en}
                />
            )}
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
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
      </header>
      
      <div className="space-y-6 max-w-2xl mx-auto">
        {c.steps.map((step, index) => (
            <StepCard 
                key={index}
                step={step}
            />
        ))}
      </div>
    </div>
  );
}

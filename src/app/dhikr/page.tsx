"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Bell } from "lucide-react";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";
import { PRESCRIBED_ADHKAR } from "@/lib/dhikr-tracker-service";

const content = {
  de: {
    title: "Dhikr & Bittgebete",
    description:
      "Verfolge deine täglichen Adhkar und entdecke authentische Gedenkformeln mit haptischem Zähler.",
    backToFeatures: "Zurück zu den Funktionen",
    openTasbih: "Zum Tasbih-Zähler",
    libraryTitle: "Weitere Adhkar & Bedeutungen",
    postPrayerTitle: "Dhikr nach dem Gebet (Adhkar ba'da as-Salah)",
    postPrayerSubtitle:
      "Alle authentischen Gedenkformeln in ihrer Sunnah-Reihenfolge direkt nach dem Friedensgruß (Taslim) eines jeden Pflichtgebets.",
    exceptionsTitle: "Die 2 Ausnahmen nach Fajr & Maghrib",
    exceptionsSubtitle:
      "Nach dem Fajr- und Maghrib-Gebet gelten zwei besondere Ergänzungen bzw. erhöhte Wiederholungen aus der Sunnah (sowie das kurze Bittgebet direkt nach Fajr).",
    benefitLabel: "Nutzen:",
    dhikrList: [
      {
        title: "SubhanAllah",
        arabic: "سُبْحَانَ ٱللَّٰهِ",
        transliteration: "SubhanAllah",
        meaning: "Gepriesen sei Allah.",
        benefit:
          "Wer dies 100 Mal am Tag sagt, dem werden 1000 gute Taten aufgeschrieben oder 1000 Sünden vergeben. (Muslim)",
      },
      {
        title: "Alhamdulillah",
        arabic: "ٱلْحَمْدُ لِلَّٰهِ",
        transliteration: "Alhamdulillah",
        meaning: "Alles Lob gebührt Allah.",
        benefit:
          "Füllt die Waagschale der guten Taten am Tag des Jüngsten Gerichts. (Muslim)",
      },
      {
        title: "Allahu Akbar",
        arabic: "ٱللَّٰهُ أَكْبَرُ",
        transliteration: "Allahu Akbar",
        meaning: "Allah ist der Größte.",
        benefit:
          "Das Sagen von 'SubhanAllah', 'Alhamdulillah' und 'Allahu Akbar' ist dem Propheten (ﷺ) lieber als alles, worüber die Sonne aufgeht. (Muslim)",
      },
      {
        title: "La ilaha illallah",
        arabic: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ",
        transliteration: "La ilaha illallah",
        meaning: "Es gibt keine Gottheit außer Allah.",
        benefit: "Die beste Form des Dhikr. (Tirmidhi)",
      },
      {
        title: "Astaghfirullah",
        arabic: "أَسْتَغْفِرُ ٱللَّٰهَ",
        transliteration: "Astaghfirullah",
        meaning: "Ich bitte Allah um Vergebung.",
        benefit:
          "Wer regelmäßig um Vergebung bittet, dem wird Allah aus jeder Bedrängnis einen Ausweg und aus jeder Sorge eine Erleichterung schaffen. (Abu Dawud)",
      },
      {
        title: "Das Gebet des Yunus (عليه السلام)",
        arabic: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ ٱلظَّالِمِينَ",
        transliteration: "La ilaha illa anta, subhanaka, inni kuntu minaz-zalimin",
        meaning:
          "Es gibt keine Gottheit außer Dir! Gepriesen seist Du, ich war wahrlich einer der Ungerechten.",
        benefit:
          "Kein Muslim bittet mit diesen Worten um etwas, ohne dass Allah sein Gebet erhört. (Tirmidhi)",
      },
      {
        title: "Salawat für den Propheten (ﷺ)",
        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
        transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad",
        meaning:
          "O Allah, sende Deine Gnade, Ehre und Barmherzigkeit auf Muhammad und die Familie von Muhammad.",
        benefit:
          "Der Prophet (ﷺ) sagte: 'Wer einmal Segenswünsche über mich ausspricht, über den wird Allah zehnmal Segenswünsche aussprechen.' (an-Nasa'i)",
      },
      {
        title: "Hawqala (Schatz aus dem Paradies)",
        arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
        transliteration: "La hawla wa la quwwata illa billah",
        meaning: "Es gibt keine Macht noch Kraft außer bei Allah.",
        benefit: "Dies ist einer der Schätze des Paradieses. (Bukhari, Muslim)",
      },
      {
        title: "Sayyid al-Istighfar",
        arabic:
          "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
        transliteration:
          "Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika ma-stata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li, fa-innahu la yaghfirudh-dhunuba illa anta.",
        meaning:
          "O Allah, Du bist mein Herr, es gibt keine Gottheit außer Dir. Du hast mich erschaffen und ich bin Dein Diener. Ich halte mich an Deinen Bund und Dein Versprechen, so gut ich kann. Ich suche Zuflucht bei Dir vor dem Übel dessen, was ich getan habe. Ich anerkenne Deine Gnade mir gegenüber und ich bekenne meine Sünde; so vergib mir, denn wahrlich niemand vergibt die Sünden außer Dir.",
        benefit:
          "Wer dies tagsüber mit festem Glauben spricht und vor dem Abend stirbt, gehört zu den Leuten des Paradieses. (Bukhari)",
      },
      {
        title: "Schutz vor dem Übel der Schöpfung",
        arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
        transliteration: "A'udhu bikalimatillahit-tammati min sharri ma khalaq.",
        meaning:
          "Ich suche Zuflucht bei den vollkommenen Worten Allahs vor dem Übel dessen, was Er erschaffen hat.",
        benefit:
          "Wer dies dreimal am Abend sagt, dem wird in dieser Nacht kein Unheil widerfahren. (Tirmidhi)",
      },
    ],
  },
  en: {
    title: "Dhikr & Supplications",
    description:
      "Track your daily Adhkar progress and explore authentic remembrances with tactile counting.",
    backToFeatures: "Back to Features",
    openTasbih: "Open Tasbih Counter",
    libraryTitle: "More Adhkar & Virtues",
    postPrayerTitle: "Dhikr After Prayer (Adhkar ba'da as-Salah)",
    postPrayerSubtitle:
      "All authentic remembrances in their Sunnah order right after concluding any obligatory prayer with Taslim.",
    exceptionsTitle: "The 2 Exceptions After Fajr & Maghrib",
    exceptionsSubtitle:
      "After the Fajr and Maghrib prayers, two special Sunnah additions/repetitions apply (along with the brief supplication right after Fajr).",
    benefitLabel: "Benefit:",
    dhikrList: [
      {
        title: "SubhanAllah",
        arabic: "سُبْحَانَ ٱللَّٰهِ",
        transliteration: "SubhanAllah",
        meaning: "Glory be to Allah.",
        benefit:
          "Whoever says this 100 times a day, 1000 good deeds will be written for him, or 1000 sins will be forgiven. (Muslim)",
      },
      {
        title: "Alhamdulillah",
        arabic: "ٱلْحَمْدُ لِلَّٰهِ",
        transliteration: "Alhamdulillah",
        meaning: "All praise is due to Allah.",
        benefit:
          "Fills the scale on the Day of Judgement with good deeds. (Muslim)",
      },
      {
        title: "Allahu Akbar",
        arabic: "ٱللَّٰهُ أَكْبَرُ",
        transliteration: "Allahu Akbar",
        meaning: "Allah is the Greatest.",
        benefit:
          "Saying 'SubhanAllah', 'Alhamdulillah', and 'Allahu Akbar' is dearer to the Prophet (ﷺ) than everything over which the sun rises. (Muslim)",
      },
      {
        title: "La ilaha illallah",
        arabic: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ",
        transliteration: "La ilaha illallah",
        meaning: "There is no deity but Allah.",
        benefit: "The best form of Dhikr. (Tirmidhi)",
      },
      {
        title: "Astaghfirullah",
        arabic: "أَسْتَغْفِرُ ٱللَّٰهَ",
        transliteration: "Astaghfirullah",
        meaning: "I seek forgiveness from Allah.",
        benefit:
          "Whoever regularly seeks forgiveness, Allah will make for him a way out of every distress. (Abu Dawud)",
      },
      {
        title: "The Prayer of Yunus (عليه السلام)",
        arabic: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ ٱلظَّالِمِينَ",
        transliteration: "La ilaha illa anta, subhanaka, inni kuntu minaz-zalimin",
        meaning:
          "There is no deity except You! Exalted are You, I have truly been of the wrongdoers.",
        benefit:
          "No Muslim supplicates with these words for anything, but that Allah will answer his prayer. (Tirmidhi)",
      },
      {
        title: "Salawat for the Prophet (ﷺ)",
        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
        transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad",
        meaning:
          "O Allah, send Your grace, honor, and mercy upon Muhammad and the family of Muhammad.",
        benefit:
          "The Prophet (ﷺ) said, 'Whoever sends blessings upon me once, Allah will send blessings upon him ten times.' (an-Nasa'i)",
      },
      {
        title: "Hawqala (A Treasure from Paradise)",
        arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
        transliteration: "La hawla wa la quwwata illa billah",
        meaning: "There is no power nor strength except with Allah.",
        benefit:
          "This is one of the treasures of Paradise. (Bukhari, Muslim)",
      },
      {
        title: "Sayyid al-Istighfar",
        arabic:
          "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
        transliteration:
          "Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika ma-stata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li, fa-innahu la yaghfirudh-dhunuba illa anta.",
        meaning:
          "O Allah, You are my Lord, there is no deity except You. You created me and I am Your servant. I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I confess my sin, so forgive me, for none forgives sins except You.",
        benefit:
          "Whoever recites it with firm faith and passes away that day will be from the people of Paradise. (Bukhari)",
      },
      {
        title: "Protection from the Evil of Creation",
        arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
        transliteration: "A'udhu bikalimatillahit-tammati min sharri ma khalaq.",
        meaning:
          "I seek refuge in the perfect words of Allah from the evil of what He has created.",
        benefit:
          "Whoever says this three times in the evening, no harm will befall him that night. (Tirmidhi)",
      },
    ],
  },
};

const DhikrCard = ({
  title,
  arabic,
  transliteration,
  meaning,
  benefit,
  benefitLabel,
  badgeText,
  highlight = false,
}: {
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  benefit: string;
  benefitLabel: string;
  badgeText?: string;
  highlight?: boolean;
}) => {
  return (
    <Card
      className={
        highlight
          ? "border-amber-500/40 bg-amber-500/5 shadow-xs hover:border-amber-500/70 transition-colors"
          : "border-border shadow-xs hover:border-primary/40 transition-colors"
      }
    >
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="text-xl">{title}</CardTitle>
          {badgeText && (
            <Badge
              variant={highlight ? "default" : "secondary"}
              className={
                highlight
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 text-xs"
                  : "text-xs"
              }
            >
              {badgeText}
            </Badge>
          )}
        </div>
        <CardDescription
          dir="rtl"
          className="text-2xl font-quranic text-right mt-2 text-primary whitespace-pre-line leading-relaxed"
        >
          {arabic}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="font-semibold text-sm">{transliteration}</p>
        <p className="text-muted-foreground text-sm">&quot;{meaning}&quot;</p>
        <p className="text-xs mt-3 pt-3 border-t border-border/50 text-foreground/80">
          <span className="font-semibold text-primary">{benefitLabel}</span>{" "}
          {benefit}
        </p>
      </CardContent>
    </Card>
  );
};

export default function DhikrPage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const c = content[isEn ? "en" : "de"];

  const allPostPrayer = PRESCRIBED_ADHKAR.filter(
    (item) => item.category === "post_prayer"
  );
  const standardPostPrayer = allPostPrayer.filter(
    (item) => !item.isFajrMaghribException
  );
  const fajrMaghribExceptions = allPostPrayer.filter(
    (item) => item.isFajrMaghribException
  );

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-6xl space-y-5 sm:space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
            {c.title}
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base max-w-2xl">
            {c.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button asChild variant="outline" size="sm" className="min-h-[40px] gap-1.5">
            <Link
              href={`/reminders?category=dhikr&path=/dhikr&title=${encodeURIComponent(
                isEn ? "Morning & Evening Dhikr" : "Morgen- & Abend-Dhikr"
              )}`}
            >
              <Bell className="h-4 w-4 text-primary" />
              <span>{isEn ? "Set Reminder" : "Erinnerung planen"}</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="min-h-[40px] gap-1.5">
            <Link href="/tasbih-counter">
              <span>{c.openTasbih}</span>
            </Link>
          </Button>
        </div>
      </header>

      <DhikrTracker />

      {/* Complete Post-Prayer Adhkar Section */}
      <section className="space-y-6 pt-6 border-t border-border">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            {c.postPrayerTitle}
          </h2>
          <p className="text-sm text-muted-foreground max-w-3xl">
            {c.postPrayerSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {standardPostPrayer.map((item, idx) => (
            <DhikrCard
              key={item.id}
              title={`${idx + 1}. ${isEn ? item.titleEn : item.titleDe}`}
              arabic={item.arabic}
              transliteration={item.transliteration}
              meaning={isEn ? item.meaningEn : item.meaningDe}
              benefit={isEn ? item.benefitEn : item.benefitDe}
              benefitLabel={c.benefitLabel}
              badgeText={isEn ? item.prayerNoteEn : item.prayerNoteDe}
            />
          ))}
        </div>

        {/* Highlighted Fajr & Maghrib Exceptions */}
        <div className="space-y-4 pt-4">
          <div className="space-y-1">
            <h3 className="text-xl font-bold tracking-tight text-amber-800 dark:text-amber-300">
              {c.exceptionsTitle}
            </h3>
            <p className="text-sm text-muted-foreground max-w-3xl">
              {c.exceptionsSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fajrMaghribExceptions.map((item) => (
              <DhikrCard
                key={item.id}
                title={isEn ? item.titleEn : item.titleDe}
                arabic={item.arabic}
                transliteration={item.transliteration}
                meaning={isEn ? item.meaningEn : item.meaningDe}
                benefit={isEn ? item.benefitEn : item.benefitDe}
                benefitLabel={c.benefitLabel}
                badgeText={isEn ? item.prayerNoteEn : item.prayerNoteDe}
                highlight
              />
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-6 pt-6 border-t border-border">
        <h2 className="text-2xl font-bold tracking-tight">{c.libraryTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {c.dhikrList.map((dhikr, index) => (
            <DhikrCard
              key={index}
              title={dhikr.title}
              arabic={dhikr.arabic}
              transliteration={dhikr.transliteration}
              meaning={dhikr.meaning}
              benefit={dhikr.benefit}
              benefitLabel={c.benefitLabel}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

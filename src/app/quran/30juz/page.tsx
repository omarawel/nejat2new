"use client"

import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';

const juzList = [
  { juz: 1, arabic: 'آلم', name: 'Alif Lam Mim', range_de: 'Al-Fatiha 1:1 – Al-Baqara 2:141', range_en: 'Al-Fatihah 1:1 – Al-Baqarah 2:141' },
  { juz: 2, arabic: 'سَيَقُولُ', name: 'Sayaqul', range_de: 'Al-Baqara 2:142 – 2:252', range_en: 'Al-Baqarah 2:142 – 2:252' },
  { juz: 3, arabic: 'تِلْكَ الرُّسُلُ', name: 'Tilka r-Rusul', range_de: 'Al-Baqara 2:253 – Ali Imran 3:92', range_en: 'Al-Baqarah 2:253 – Ali Imran 3:92' },
  { juz: 4, arabic: 'لَنْ تَنَالُوا', name: 'Lan Tanalu', range_de: 'Ali Imran 3:93 – An-Nisa 4:23', range_en: 'Ali Imran 3:93 – An-Nisa 4:23' },
  { juz: 5, arabic: 'وَالْمُحْصَنَاتُ', name: 'Wal-Muhsanat', range_de: 'An-Nisa 4:24 – 4:147', range_en: 'An-Nisa 4:24 – 4:147' },
  { juz: 6, arabic: 'لَا يُحِبُّ اللَّهُ', name: 'La Yuhibbu Allah', range_de: 'An-Nisa 4:148 – Al-Maida 5:81', range_en: 'An-Nisa 4:148 – Al-Maidah 5:81' },
  { juz: 7, arabic: 'وَإِذَا سَمِعُوا', name: 'Wa Idha Samiu', range_de: 'Al-Maida 5:82 – Al-Anam 6:110', range_en: 'Al-Maidah 5:82 – Al-Anam 6:110' },
  { juz: 8, arabic: 'وَلَوْ أَنَّنَا', name: 'Wa Law Annana', range_de: 'Al-Anam 6:111 – Al-Araf 7:87', range_en: 'Al-Anam 6:111 – Al-Araf 7:87' },
  { juz: 9, arabic: 'قَالَ الْمَلَأُ', name: 'Qala l-Mala', range_de: 'Al-Araf 7:88 – Al-Anfal 8:40', range_en: 'Al-Araf 7:88 – Al-Anfal 8:40' },
  { juz: 10, arabic: 'وَاعْلَمُوا', name: 'Wa-lamu', range_de: 'Al-Anfal 8:41 – At-Tauba 9:92', range_en: 'Al-Anfal 8:41 – At-Tawbah 9:92' },
  { juz: 11, arabic: 'يَعْتَذِرُونَ', name: 'Yatadhirun', range_de: 'At-Tauba 9:93 – Hud 11:5', range_en: 'At-Tawbah 9:93 – Hud 11:5' },
  { juz: 12, arabic: 'وَمَا مِنْ دَابَّةٍ', name: 'Wa Ma Min Dabbah', range_de: 'Hud 11:6 – Yusuf 12:52', range_en: 'Hud 11:6 – Yusuf 12:52' },
  { juz: 13, arabic: 'وَمَا أُبَرِّئُ', name: 'Wa Ma Ubarriu', range_de: 'Yusuf 12:53 – Ibrahim 14:52', range_en: 'Yusuf 12:53 – Ibrahim 14:52' },
  { juz: 14, arabic: 'رُبَمَا', name: 'Rubama', range_de: 'Al-Hijr 15:1 – An-Nahl 16:128', range_en: 'Al-Hijr 15:1 – An-Nahl 16:128' },
  { juz: 15, arabic: 'سُبْحَانَ الَّذِي', name: 'Subhana lladhi', range_de: 'Al-Isra 17:1 – Al-Kahf 18:74', range_en: 'Al-Isra 17:1 – Al-Kahf 18:74' },
  { juz: 16, arabic: 'قَالَ أَلَمْ', name: 'Qala Alam', range_de: 'Al-Kahf 18:75 – Ta-Ha 20:135', range_en: 'Al-Kahf 18:75 – Ta-Ha 20:135' },
  { juz: 17, arabic: 'اقْتَرَبَ', name: 'Iqtaraba', range_de: 'Al-Anbiya 21:1 – Al-Hajj 22:78', range_en: 'Al-Anbiya 21:1 – Al-Hajj 22:78' },
  { juz: 18, arabic: 'قَدْ أَفْلَحَ', name: 'Qad Aflaha', range_de: 'Al-Muminun 23:1 – Al-Furqan 25:20', range_en: 'Al-Muminun 23:1 – Al-Furqan 25:20' },
  { juz: 19, arabic: 'وَقَالَ الَّذِينَ', name: 'Wa Qala lladhina', range_de: 'Al-Furqan 25:21 – An-Naml 27:55', range_en: 'Al-Furqan 25:21 – An-Naml 27:55' },
  { juz: 20, arabic: 'أَمَّنْ خَلَقَ', name: 'Amman Khalaqa', range_de: 'An-Naml 27:56 – Al-Ankabut 29:45', range_en: 'An-Naml 27:56 – Al-Ankabut 29:45' },
  { juz: 21, arabic: 'اتْلُ مَا أُوحِيَ', name: 'Utlu Ma Uhiya', range_de: 'Al-Ankabut 29:46 – Al-Ahzab 33:30', range_en: 'Al-Ankabut 29:46 – Al-Ahzab 33:30' },
  { juz: 22, arabic: 'وَمَنْ يَقْنُتْ', name: 'Wa Man Yaqnut', range_de: 'Al-Ahzab 33:31 – Ya-Sin 36:27', range_en: 'Al-Ahzab 33:31 – Ya-Sin 36:27' },
  { juz: 23, arabic: 'وَمَا لِيَ', name: 'Wa Mali', range_de: 'Ya-Sin 36:28 – Az-Zumar 39:31', range_en: 'Ya-Sin 36:28 – Az-Zumar 39:31' },
  { juz: 24, arabic: 'فَمَنْ أَظْلَمُ', name: 'Faman Azlamu', range_de: 'Az-Zumar 39:32 – Fussilat 41:46', range_en: 'Az-Zumar 39:32 – Fussilat 41:46' },
  { juz: 25, arabic: 'إِلَيْهِ يُرَدُّ', name: 'Ilayhi Yuraddu', range_de: 'Fussilat 41:47 – Al-Jathiya 45:37', range_en: 'Fussilat 41:47 – Al-Jathiyah 45:37' },
  { juz: 26, arabic: 'حم', name: 'Ha Mim', range_de: 'Al-Ahqaf 46:1 – Adh-Dhariyat 51:30', range_en: 'Al-Ahqaf 46:1 – Adh-Dhariyat 51:30' },
  { juz: 27, arabic: 'قَالَ فَمَا خَطْبُكُمْ', name: 'Qala Fama Khatbukum', range_de: 'Adh-Dhariyat 51:31 – Al-Hadid 57:29', range_en: 'Adh-Dhariyat 51:31 – Al-Hadid 57:29' },
  { juz: 28, arabic: 'قَدْ سَمِعَ اللَّهُ', name: 'Qad Samia Allah', range_de: 'Al-Mujadila 58:1 – At-Tahrim 66:12', range_en: 'Al-Mujadilah 58:1 – At-Tahrim 66:12' },
  { juz: 29, arabic: 'تَبَارَكَ الَّذِي', name: 'Tabaraka lladhi', range_de: 'Al-Mulk 67:1 – Al-Mursalat 77:50', range_en: 'Al-Mulk 67:1 – Al-Mursalat 77:50' },
  { juz: 30, arabic: 'عَمَّ', name: 'Amma (Juz Amma)', range_de: 'An-Naba 78:1 – An-Nas 114:6', range_en: 'An-Naba 78:1 – An-Nas 114:6' },
];

const content = {
  de: {
    title: 'Die 30 Juz (Teile) des Heiligen Korans',
    subtitle: 'Übersichtliche Gliederung des Korans in dreißig gleichmäßige Leseabschnitte für das monatliche Studium oder den Ramadan.',
    back: 'Zurück zum Koran',
    openQuran: 'Im Koran-Leser öffnen',
    hatimLink: 'Gemeinsamer Hatim',
    juzLabel: 'Juz',
  },
  en: {
    title: 'The 30 Juz (Parts) of the Holy Quran',
    subtitle: 'A structured overview of all thirty equal Quranic reading sections for monthly study, daily reflection, or Ramadan.',
    back: 'Back to Quran',
    openQuran: 'Open in Quran Reader',
    hatimLink: 'Join Collective Hatim',
    juzLabel: 'Juz',
  },
};

export default function ThirtyJuzPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Button asChild variant="ghost">
          <Link href="/quran">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.back}
          </Link>
        </Button>
        <div className="flex gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/hatim">{c.hatimLink}</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/quran">
              <BookOpen className="mr-2 h-4 w-4" />
              {c.openQuran}
            </Link>
          </Button>
        </div>
      </div>

      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg max-w-2xl mx-auto">{c.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {juzList.map((item) => (
          <Card key={item.juz} className="hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {c.juzLabel} {item.juz}
                </span>
                <span className="text-xl font-quranic text-foreground">{item.arabic}</span>
              </div>
              <CardTitle className="text-lg">{item.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {language === 'de' ? item.range_de : item.range_en}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

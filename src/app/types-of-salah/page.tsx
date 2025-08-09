"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { ArrowLeft, CheckCircle, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const content = {
  de: {
    pageTitle: 'Arten des Gebets (Salah)',
    pageDescription: 'Ein Überblick über die verschiedenen Kategorien von Gebeten im Islam.',
    backToFeatures: "Zurück zu den Funktionen",
    sections: [
      {
        icon: CheckCircle,
        title: 'Fard (Pflichtgebete)',
        content: 'Dies sind die obligatorischen Gebete, deren Verrichtung für jeden Muslim eine individuelle Pflicht (Fard al-Ayn) ist. Das Unterlassen dieser Gebete ist eine große Sünde.',
        prayers: [
          {
            name: 'Die fünf täglichen Gebete (Salawat al-Khams)',
            description: 'Fajr (2 Rak‘at), Dhuhr (4 Rak‘at), Asr (4 Rak‘at), Maghrib (3 Rak‘at) und Isha (4 Rak‘at). Sie sind das Fundament der Anbetung im Islam.'
          },
          {
            name: 'Freitagsgebet (Salat al-Jumu\'ah)',
            description: 'Ein gemeinschaftliches Gebet von 2 Rak‘at, das jeden Freitag anstelle des Dhuhr-Gebets in der Moschee verrichtet wird. Es ist für Männer obligatorisch.'
          },
        ]
      },
      {
        icon: Star,
        title: 'Wajib (Notwendige Gebete)',
        content: 'Diese Gebete sind nach der hanafitischen Rechtsschule stark betont und grenzen an eine Pflicht. Ihr Unterlassen wird als sündhaft angesehen, aber der Grad der Sünde ist geringer als bei Fard-Gebeten.',
        prayers: [
          {
            name: 'Witr-Gebet',
            description: 'Ein Gebet mit einer ungeraden Anzahl von Rak‘at (üblicherweise 3), das nach dem Isha-Gebet und vor dem Fajr-Gebet verrichtet wird. Nach anderen Rechtsschulen ist es eine stark empfohlene Sunnah (Sunnah Mu\'akkadah).'
          },
          {
            name: 'Die beiden Eid-Gebete (Salat al-Eid)',
            description: 'Die Gebete für Eid al-Fitr (Fest des Fastenbrechens) und Eid al-Adha (Opferfest).'
          }
        ]
      },
      {
        icon: Star,
        title: 'Sunnah (Freiwillige Gebete des Propheten)',
        content: 'Dies sind Gebete, die der Prophet Muhammad (ﷺ) regelmäßig verrichtet hat. Sie sind eine Möglichkeit, zusätzliche Belohnung zu erlangen und die eigenen Fard-Gebete zu vervollständigen. Man unterscheidet zwischen bestätigter (Mu\'akkadah) und nicht-bestätigter (Ghayr Mu\'akkadah) Sunnah.',
        prayers: [
            {
                name: 'Sunnah Mu\'akkadah (Bestätigte Sunnah)',
                description: 'Gebete, die der Prophet (ﷺ) fast nie ausgelassen hat. Dazu gehören: 2 Rak‘at vor Fajr, 4 vor und 2 nach Dhuhr, 2 nach Maghrib und 2 nach Isha.'
            },
            {
                name: 'Sunnah Ghayr Mu\'akkadah (Nicht-bestätigte Sunnah)',
                description: 'Gebete, die der Prophet (ﷺ) gelegentlich verrichtet hat, wie z.B. 4 Rak‘at vor Asr und 4 (oder 2) Rak‘at vor Isha.'
            }
        ]
      },
      {
        icon: Star,
        title: 'Nafl (Allgemeine freiwillige Gebete)',
        content: 'Dies sind zusätzliche freiwillige Gebete, die ein Muslim jederzeit verrichten kann, außer zu den verbotenen Zeiten (direkt bei Sonnenaufgang, Mittagshöchststand und Sonnenuntergang). Sie sind eine ausgezeichnete Möglichkeit, Allah näher zu kommen.',
        prayers: [
             {
                name: 'Tahajjud (Nachtgebet)',
                description: 'Das Gebet im letzten Drittel der Nacht. Es gilt als eines der verdienstvollsten freiwilligen Gebete.'
            },
            {
                name: 'Duha-Gebet (Vormittagsgebet)',
                description: 'Wird nach Sonnenaufgang bis kurz vor Dhuhr verrichtet. Es ist ein Ausdruck der Dankbarkeit.'
            },
            {
                name: 'Istikhara-Gebet (Gebet um Führung)',
                description: 'Ein Gebet von 2 Rak‘at, gefolgt von einem Dua, um Allah bei wichtigen Entscheidungen um die beste Wahl zu bitten.'
            },
            {
                name: 'Tahiyyat al-Masjid (Gebet zur Begrüßung der Moschee)',
                description: '2 Rak‘at, die beim Betreten einer Moschee und vor dem Hinsetzen verrichtet werden.'
            }
        ]
      }
    ]
  },
  en: {
    pageTitle: 'Types of Prayer (Salah)',
    pageDescription: 'An overview of the different categories of prayers in Islam.',
    backToFeatures: "Back to Features",
    sections: [
       {
        icon: CheckCircle,
        title: 'Fard (Obligatory Prayers)',
        content: 'These are the mandatory prayers whose performance is an individual duty (Fard al-Ayn) for every Muslim. Neglecting these prayers is a major sin.',
        prayers: [
          {
            name: 'The Five Daily Prayers (Salawat al-Khams)',
            description: 'Fajr (2 Rak\'at), Dhuhr (4 Rak\'at), Asr (4 Rak\'at), Maghrib (3 Rak\'at), and Isha (4 Rak\'at). They are the foundation of worship in Islam.'
          },
          {
            name: 'Friday Prayer (Salat al-Jumu\'ah)',
            description: 'A congregational prayer of 2 Rak\'at performed every Friday instead of the Dhuhr prayer in the mosque. It is obligatory for men.'
          },
        ]
      },
      {
        icon: Star,
        title: 'Wajib (Necessary Prayers)',
        content: 'According to the Hanafi school of thought, these prayers are strongly emphasized and border on obligatory. Their omission is considered sinful, but the degree of sin is less than for Fard prayers.',
        prayers: [
          {
            name: 'Witr Prayer',
            description: 'A prayer with an odd number of Rak\'at (usually 3), performed after the Isha prayer and before the Fajr prayer. According to other schools of thought, it is a highly recommended Sunnah (Sunnah Mu\'akkadah).'
          },
          {
            name: 'The Two Eid Prayers (Salat al-Eid)',
            description: 'The prayers for Eid al-Fitr (Festival of Breaking the Fast) and Eid al-Adha (Festival of Sacrifice).'
          }
        ]
      },
      {
        icon: Star,
        title: 'Sunnah (Voluntary Prayers of the Prophet)',
        content: 'These are prayers that the Prophet Muhammad (ﷺ) regularly performed. They are a way to earn extra rewards and to complete one\'s Fard prayers. A distinction is made between confirmed (Mu\'akkadah) and non-confirmed (Ghayr Mu\'akkadah) Sunnah.',
        prayers: [
            {
                name: 'Sunnah Mu\'akkadah (Confirmed Sunnah)',
                description: 'Prayers that the Prophet (ﷺ) almost never omitted. These include: 2 Rak\'at before Fajr, 4 before and 2 after Dhuhr, 2 after Maghrib, and 2 after Isha.'
            },
            {
                name: 'Sunnah Ghayr Mu\'akkadah (Non-confirmed Sunnah)',
                description: 'Prayers that the Prophet (ﷺ) performed occasionally, such as 4 Rak\'at before Asr and 4 (or 2) Rak\'at before Isha.'
            }
        ]
      },
      {
        icon: Star,
        title: 'Nafl (General Voluntary Prayers)',
        content: 'These are additional voluntary prayers that a Muslim can perform at any time, except during the forbidden times (at the exact moment of sunrise, solar noon, and sunset). They are an excellent way to draw closer to Allah.',
        prayers: [
             {
                name: 'Tahajjud (Night Prayer)',
                description: 'The prayer in the last third of the night. It is considered one of the most meritorious voluntary prayers.'
            },
            {
                name: 'Duha Prayer (Forenoon Prayer)',
                description: 'Performed after sunrise until just before Dhuhr. It is an expression of gratitude.'
            },
            {
                name: 'Istikhara Prayer (Prayer for Guidance)',
                description: 'A prayer of 2 Rak\'at followed by a Dua to ask Allah for the best choice in important decisions.'
            },
            {
                name: 'Tahiyyat al-Masjid (Prayer for Greeting the Mosque)',
                description: '2 Rak\'at performed upon entering a mosque and before sitting down.'
            }
        ]
      }
    ]
  }
};


export default function TypesOfSalahPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const router = useRouter();

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" className="mb-8" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        {c.backToFeatures}
      </Button>
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
            {c.pageTitle}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.pageDescription}</p>
      </header>
      <div className="max-w-3xl mx-auto">
        <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
            {c.sections.map((item, index) => {
                const Icon = item.icon;
                return (
                    <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger className="text-xl text-left hover:no-underline">
                           <div className="flex items-center gap-3">
                               <Icon className="h-6 w-6 text-primary" />
                               <span>{item.title}</span>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent className="text-base text-foreground/80 px-4 space-y-4">
                        {item.content && <p>{item.content}</p>}
                        {item.prayers && (
                            <div className="space-y-4">
                                {item.prayers.map((sub, subIndex) => (
                                    <div key={subIndex} className="pl-4 border-l-2 border-primary/20">
                                        <h4 className="font-semibold text-lg">{sub.name}</h4>
                                        <p className="text-muted-foreground">{sub.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                        </AccordionContent>
                    </AccordionItem>
                )
            })}
        </Accordion>
      </div>
    </div>
  );
}

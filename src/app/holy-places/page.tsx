
"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLanguage } from '@/components/language-provider';
import { ArrowLeft, BookHeart, Landmark, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const content = {
  de: {
    title: 'Heilige Stätten im Islam',
    description: 'Eine Reise zu den heiligsten Orten des Islam: Mekka, Medina und Jerusalem.',
    backToFeatures: "Zurück zu den Funktionen",
    sites: [
      {
        icon: Landmark,
        name: 'Mekka (Al-Makkah al-Mukarramah)',
        points: [
          {
            title: 'Die Kaaba',
            text: 'Das heiligste Bauwerk im Islam, ein würfelförmiges Gebäude im Zentrum der Großen Moschee (Masjid al-Haram). Sie ist die Qibla, die Richtung, in die Muslime weltweit beten. Die Kaaba wurde ursprünglich von den Propheten Ibrahim (Abraham) und seinem Sohn Ismail (Ismael) als erstes Haus zur Anbetung des einen Gottes errichtet.'
          },
          {
            title: 'Masjid al-Haram',
            text: 'Die heiligste Moschee im Islam, die die Kaaba umgibt. Ein Gebet in dieser Moschee wird um das Hunderttausendfache mehr belohnt als anderswo. Sie ist das Ziel der jährlichen Pilgerfahrt (Haddsch).'
          },
          {
            title: 'Safa und Marwa',
            text: 'Zwei kleine Hügel in der Nähe der Kaaba. Das Ritual des Sa\'i, das siebenmalige Gehen zwischen ihnen, erinnert an Hajars verzweifelte Suche nach Wasser für ihren Sohn Ismail. Es ist ein wesentlicher Bestandteil von Haddsch und Umrah.'
          },
        ]
      },
      {
        icon: Landmark,
        name: 'Medina (Al-Madinah al-Munawwarah)',
        points: [
          {
            title: 'Die Moschee des Propheten (Masjid an-Nabawi)',
            text: 'Die zweitheiligste Stätte im Islam. Sie wurde vom Propheten Muhammad (ﷺ) selbst nach seiner Auswanderung (Hidschra) nach Medina erbaut. In ihr befindet sich sein Grab sowie die Gräber der ersten beiden Kalifen, Abu Bakr und Umar. Ein Gebet in dieser Moschee wird um das Tausendfache belohnt.'
          },
           {
            title: 'Rawdah ash-Sharifah',
            text: 'Ein kleiner, besonders gesegneter Bereich innerhalb der Prophetenmoschee, der sich zwischen dem ursprünglichen Haus des Propheten (ﷺ) und seiner Kanzel (Minbar) befindet. Der Prophet beschrieb diesen Ort als "einen Garten aus den Gärten des Paradieses".'
          },
          {
            title: 'Quba-Moschee',
            text: 'Die erste Moschee, die im Islam gebaut wurde, errichtet vom Propheten Muhammad (ﷺ) bei seiner Ankunft am Rande von Medina. Der Prophet (ﷺ) pflegte sie jeden Samstag zu besuchen. Ein Gebet von zwei Rak\'at in der Quba-Moschee hat die Belohnung einer Umrah.'
          },
        ]
      },
      {
        icon: Landmark,
        name: 'Jerusalem (Al-Quds)',
        points: [
          {
            title: 'Al-Aqsa-Moschee & Haram al-Scharif',
            text: 'Die drittheiligste Stätte im Islam. Der gesamte gesegnete Bereich wird als Haram al-Scharif (das edle Heiligtum) bezeichnet. Sie war die erste Gebetsrichtung (Qibla) der Muslime, bevor Allah befahl, sich zur Kaaba in Mekka zu wenden. Nach der friedlichen Eroberung Jerusalems im Jahr 637 n. Chr. ritt der Kalif Umar ibn al-Khattab (ra) demütig in die Stadt ein, wobei er sich mit seinem Diener auf einem einzigen Reittier abwechselte. Es wird überliefert, dass bei ihrer Ankunft der Diener ritt, während Umar (ra) zu Fuß ging. Er reinigte persönlich den vernachlässigten Tempelberg und errichtete eine einfache Gebetsstätte. Die heutige Al-Aqsa-Moschee wurde später von den Umayyaden-Kalifen erbaut.'
          },
          {
            title: 'Die Nachtreise (Isra und Mi\'raj)',
            text: 'Al-Aqsa war das Ziel der wundersamen Nachtreise des Propheten Muhammad (ﷺ) von Mekka aus. Von diesem Ort stieg er in die Himmel auf (Mi\'raj), wo ihm die fünf täglichen Gebete zur Pflicht gemacht wurden. Während dieser Reise führte er alle vorherigen Propheten im Gebet, was seine Rolle als Siegel der Propheten symbolisiert.'
          },
          {
            title: 'Der Felsendom (Qubbat as-Sachra)',
            text: 'Oft fälschlicherweise mit der Al-Aqsa-Moschee verwechselt, ist der Felsendom ein prächtiges achteckiges Heiligtum mit einer goldenen Kuppel, das ebenfalls auf dem Haram al-Scharif steht. Er wurde vom Umayyaden-Kalifen Abd al-Malik über dem Felsen erbaut, von dem aus der Prophet (ﷺ) seine Himmelfahrt antrat, um die Heiligkeit dieses Ortes zu markieren und zu schützen.'
          },
          {
            title: 'Die Befreiung durch Salahuddin al-Ayyubi',
            text: 'Nachdem Jerusalem fast 90 Jahre lang von den Kreuzfahrern besetzt war, wurde die Stadt 1187 n. Chr. von dem großen kurdischen Sultan Salahuddin al-Ayyubi befreit. Er reinigte die Al-Aqsa-Moschee von den Symbolen der Kreuzfahrer und stellte ihre heilige Funktion wieder her. Er installierte auch eine kunstvolle Kanzel (Minbar), die zu einem Symbol der islamischen Rückeroberung und Einheit wurde.'
          }
        ]
      },
      {
        icon: Star,
        name: 'Geschichten rund um Haddsch und Umrah',
        points: [
            {
                title: 'Die Abschiedspilgerfahrt des Propheten Muhammad (ﷺ)',
                text: 'Im letzten Jahr seines Lebens vollzog der Prophet (ﷺ) seinen einzigen Haddsch, der als Abschiedspilgerfahrt bekannt ist. Auf dem Berg Arafat hielt er seine berühmte Abschiedspredigt vor Zehntausenden von Muslimen. Er vervollkommnete die Rituale und hinterließ seiner Ummah ein zeitloses Vermächtnis der Einheit, Gerechtigkeit und der Vollendung der Religion.'
            },
            {
                title: 'Hajars Suche nach Wasser',
                text: 'Die Grundlage des Sa\'i-Rituals ist die Geschichte von Hajar, der Frau von Ibrahim (عليه السلام). Als sie mit ihrem kleinen Sohn Ismail allein in der Wüste von Mekka war und ihre Wasservorräte zur Neige gingen, rannte sie in ihrer Verzweiflung siebenmal zwischen den Hügeln Safa und Marwa hin und her. Ihre Anstrengung und ihr unerschütterliches Vertrauen in Allah wurden belohnt, als der Engel Dschibril die Quelle Zamzam unter den Füßen des kleinen Ismail entspringen ließ.'
            },
            {
                title: 'Das Opfer von Ibrahim (عليه السلام)',
                text: 'Das Opferfest (Eid al-Adha) gedenkt der ultimativen Prüfung von Prophet Ibrahim (عليه السلام). Allah befahl ihm im Traum, seinen geliebten Sohn Ismail zu opfern. Beide, Vater und Sohn, unterwarfen sich willig dem Befehl Allahs. Als Ibrahim im Begriff war, die Tat auszuführen, rief Allah ihn an und ersetzte Ismail durch einen Widder. Diese Geschichte ist das größte Beispiel für Hingabe und Vertrauen und bildet die Grundlage für das Opferritual während des Haddsch.'
            }
        ]
      }
    ]
  },
  en: {
    title: 'Holy Places in Islam',
    description: 'A journey to the most sacred sites in Islam: Mecca, Medina, and Jerusalem.',
    backToFeatures: "Back to Features",
    sites: [
      {
        icon: Landmark,
        name: 'Mecca (Al-Makkah al-Mukarramah)',
        points: [
          {
            title: 'The Kaaba',
            text: 'The most sacred structure in Islam, a cube-shaped building in the center of the Grand Mosque (Masjid al-Haram). It is the Qibla, the direction Muslims worldwide face during prayer. The Kaaba was originally built by the prophets Ibrahim (Abraham) and his son Ismail (Ishmael) as the first house for the worship of the one God.'
          },
          {
            title: 'Masjid al-Haram',
            text: 'The most sacred mosque in Islam, surrounding the Kaaba. A prayer in this mosque is rewarded one hundred thousand times more than elsewhere. It is the destination of the annual pilgrimage (Hajj).'
          },
          {
            title: 'Safa and Marwa',
            text: 'Two small hills near the Kaaba. The ritual of Sa\'i, walking between them seven times, commemorates Hajar\'s desperate search for water for her son Ismail. It is an essential part of Hajj and Umrah.'
          },
        ]
      },
      {
        icon: Landmark,
        name: 'Medina (Al-Madinah al-Munawwarah)',
        points: [
          {
            title: 'The Prophet\'s Mosque (Masjid an-Nabawi)',
            text: 'The second holiest site in Islam. It was built by the Prophet Muhammad (ﷺ) himself after his migration (Hijra) to Medina. It contains his grave as well as the graves of the first two Caliphs, Abu Bakr and Umar. A prayer in this mosque is rewarded a thousand times more.'
          },
           {
            title: 'Rawdah ash-Sharifah',
            text: 'A small, particularly blessed area within the Prophet\'s Mosque, located between the Prophet\'s original house and his pulpit (Minbar). The Prophet described this place as "a garden from the gardens of Paradise."'
          },
          {
            title: 'Quba Mosque',
            text: 'The first mosque built in Islam, erected by the Prophet Muhammad (ﷺ) upon his arrival on the outskirts of Medina. The Prophet (ﷺ) used to visit it every Saturday. A prayer of two Rak\'at in the Quba Mosque has the reward of an Umrah.'
          },
        ]
      },
      {
        icon: Landmark,
        name: 'Jerusalem (Al-Quds)',
        points: [
          {
            title: 'Al-Aqsa Mosque & Haram al-Sharif',
            text: "The third holiest site in Islam. The entire blessed compound is known as Haram al-Sharif (the Noble Sanctuary). It was the first direction of prayer (Qibla) for Muslims before Allah commanded them to turn towards the Kaaba in Mecca. After the peaceful conquest of Jerusalem in 637 CE, Caliph Umar ibn al-Khattab (ra) humbly entered the city, famously taking turns with his servant to ride their single mount. It is narrated that upon their arrival, it was the servant who was riding while Umar (ra) walked. He personally cleansed the neglected Temple Mount and established a simple place of prayer, reaffirming its sanctity. The current Al-Aqsa Mosque structure was later built by the Umayyad caliphs."
          },
          {
            title: 'The Night Journey (Isra and Mi\'raj)',
            text: 'Al-Aqsa was the destination of the Prophet Muhammad\'s miraculous Night Journey from Mecca. From this place, he ascended to the heavens (Mi\'raj), where the five daily prayers were made obligatory. During this journey, he led all the previous prophets in prayer, symbolizing his role as the Seal of the Prophets.'
          },
          {
            title: 'The Dome of the Rock (Qubbat as-Sakhra)',
            text: "Often mistaken for Al-Aqsa Mosque, the Dome of the Rock is a magnificent octagonal shrine with a golden dome, also located on the Haram al-Sharif. It was built by the Umayyad Caliph Abd al-Malik over the rock from which the Prophet (ﷺ) is believed to have ascended to heaven, to mark and protect the sacred spot."
          },
          {
            title: 'The Liberation by Salahuddin al-Ayyubi',
            text: "After being occupied by the Crusaders for nearly 90 years, Jerusalem was liberated in 1187 CE by the great Kurdish Sultan, Salahuddin al-Ayyubi. He purified the Al-Aqsa Mosque from the symbols of the Crusaders and restored its sacred function. He also installed an ornate pulpit (Minbar), which became a symbol of the Islamic reconquest and unity."
          }
        ]
      },
       {
        icon: Star,
        name: 'Stories of Hajj & Umrah',
        points: [
            {
                title: 'The Farewell Pilgrimage of the Prophet Muhammad (ﷺ)',
                text: 'In the final year of his life, the Prophet (ﷺ) performed his only Hajj, which became known as the Farewell Pilgrimage. On Mount Arafat, he delivered his famous Farewell Sermon to tens of thousands of Muslims. He perfected the rituals and left his Ummah a timeless legacy of unity, justice, and the completion of the religion.'
            },
            {
                title: 'Hajar\'s Search for Water',
                text: 'The basis of the Sa\'i ritual is the story of Hajar, the wife of Ibrahim (peace be upon him). When she was alone in the desert of Mecca with her infant son Ismail and their water supplies ran out, she ran in desperation between the hills of Safa and Marwa seven times. Her effort and unwavering trust in Allah were rewarded when the angel Jibril caused the spring of Zamzam to gush forth from beneath the feet of little Ismail.'
            },
            {
                title: 'The Sacrifice of Ibrahim (peace be upon him)',
                text: 'The Festival of Sacrifice (Eid al-Adha) commemorates the ultimate test of Prophet Ibrahim (peace be upon him). Allah commanded him in a dream to sacrifice his beloved son, Ismail. Both father and son willingly submitted to Allah\'s command. As Ibrahim was about to perform the act, Allah called out to him and replaced Ismail with a ram. This story is the greatest example of devotion and trust, and forms the basis for the sacrifice ritual during Hajj.'
            }
        ]
      }
    ]
  }
};


export default function HolyPlacesPage() {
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
            {c.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.description}</p>
      </header>
      <div className="max-w-3xl mx-auto">
        <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
            {c.sites.map((site, index) => {
                const Icon = site.icon;
                return (
                    <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger className="text-2xl text-left hover:no-underline">
                           <div className="flex items-center gap-3">
                               <Icon className="h-7 w-7 text-primary" />
                               <span>{site.name}</span>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent className="text-base px-4 space-y-4">
                            {site.points.map((point, pIndex) => (
                                <div key={pIndex} className="pl-4 border-l-2 border-primary/20">
                                    <h4 className="font-semibold text-lg">{point.title}</h4>
                                    <p className="text-muted-foreground">{point.text}</p>
                                </div>
                            ))}
                        </AccordionContent>
                    </AccordionItem>
                )
            })}
        </Accordion>
      </div>
    </div>
  );
}

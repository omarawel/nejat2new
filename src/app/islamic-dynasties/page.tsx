
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users, Castle, BookCopy, Shield } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Islamic Dynasties & The Ummah",
    description: "Learn about the concept of the Ummah and the history of major Islamic dynasties like the Umayyads, Abbasids, Ayyubids, and Ottomans.",
    openGraph: {
        title: "History of Islamic Dynasties | Nejat Pro",
        description: "A journey through the great empires of Islamic history and the global Muslim community (Ummah).",
    }
};

const content = {
    de: {
        pageTitle: "Die Ummah & Große Dynastien",
        pageDescription: "Eine Reise durch die Geschichte der islamischen Gemeinschaft und ihrer einflussreichsten Reiche.",
        backToFeatures: "Zurück zu den Funktionen",
        sections: [
            {
                icon: Users,
                title: "Die Ummah: Eine globale Nation",
                content: "Der Begriff 'Ummah' bezeichnet die weltweite Gemeinschaft der Muslime, die durch den gemeinsamen Glauben (Aqidah) an den einen Gott, Allah, und Seinen letzten Gesandten, Muhammad (ﷺ), verbunden ist. Sie überschreitet nationale, ethnische und kulturelle Grenzen und basiert auf dem Prinzip der Brüderlichkeit. Allah sagt im Koran: 'Die Gläubigen sind nur Brüder' (49:10). Diese Einheit wird vom Propheten Muhammad (ﷺ) in einem berühmten Hadith verdeutlicht: 'Das Gleichnis der Gläubigen in ihrer gegenseitigen Zuneigung, Barmherzigkeit und ihrem Mitgefühl ist das eines Körpers: Wenn ein Teil davon leidet, reagiert der ganze Körper mit Schlaflosigkeit und Fieber.' (Bukhari, Muslim). Deshalb ist das Leiden der Muslime an Orten wie Palästina ein Schmerz, der von der gesamten Ummah gefühlt wird, und ihre Freude ist eine Freude für alle."
            },
            {
                icon: Castle,
                title: "Das Kalifat der Umayyaden (661-750 n. Chr.)",
                content: "Nach den Rechtschaffenen Kalifen gründeten die Umayyaden unter Muawiyah I. das erste erbliche Kalifat mit ihrer Hauptstadt in Damaskus. Unter ihrer Herrschaft erlebte die islamische Welt eine massive Expansion von Spanien im Westen bis nach Indien im Osten. Sie etablierten Arabisch als offizielle Verwaltungssprache, prägten die ersten islamischen Münzen und errichteten berühmte Bauten wie den Felsendom in Jerusalem und die Umayyaden-Moschee in Damaskus. Ihr Niedergang wurde durch interne Konflikte und den Groll nicht-arabischer Muslime (Mawali) beschleunigt, was schließlich zu ihrer Absetzung durch die Abbasiden führte."
            },
            {
                icon: BookCopy,
                title: "Das Kalifat der Abbasiden (750-1258 n. Chr.)",
                content: "Die Abbasiden stürzten die Umayyaden und verlegten die Hauptstadt nach Bagdad, die schnell zum globalen Zentrum von Wissenschaft, Kultur und Kunst wurde. Das 'Goldene Zeitalter des Islam' erreichte unter den Abbasiden seinen Höhepunkt. Das 'Haus der Weisheit' (Bayt al-Hikmah) in Bagdad zog Gelehrte aus der ganzen Welt an, die Werke aus dem Griechischen, Persischen und Indischen ins Arabische übersetzten und enorme Fortschritte in Mathematik (Al-Khwarizmi), Medizin (Ibn Sina), Astronomie und Philosophie machten. Das Reich zerfiel später durch innere Machtkämpfe und die Invasion der Mongolen, die Bagdad 1258 zerstörten."
            },
            {
                icon: Shield,
                title: "Das Ayyubiden-Sultanat (1171-1260 n. Chr.)",
                content: "Gegründet von dem legendären kurdischen Sultan Salahuddin al-Ayyubi (Saladin), vereinte das Ayyubiden-Reich Ägypten, Syrien und Teile des Jemen und des Hedschas. Salahuddins größter Triumph war die Rückeroberung Jerusalems von den Kreuzfahrern im Jahr 1187 nach der Schlacht von Hattin. Er war nicht nur ein brillanter Militärstratege, sondern auch bekannt für seine Gerechtigkeit, seinen edlen Charakter und seine ritterliche Behandlung seiner Feinde. Die Ayyubiden waren starke Förderer der sunnitischen Lehre und errichteten zahlreiche Madrasas und Krankenhäuser."
            },
            {
                icon: Castle,
                title: "Das Osmanische Reich (1299-1922 n. Chr.)",
                content: "Als eines der längsten und mächtigsten Reiche der Geschichte erstreckte sich das Osmanische Reich über drei Kontinente (Südosteuropa, Westasien und Nordafrika). Nach der Eroberung Konstantinopels im Jahr 1453 durch Sultan Mehmed II, wurde Istanbul zur prächtigen Hauptstadt. Die Osmanen waren große Förderer von Kunst und Architektur, was sich in Meisterwerken wie der Blauen Moschee und dem Topkapi-Palast zeigt. An der Spitze des Reiches stand der Sultan, der später auch den Titel des Kalifen trug und als Führer der sunnitischen Muslime galt, bis das Reich nach dem Ersten Weltkrieg zerfiel."
            }
        ]
    },
    en: {
        pageTitle: "The Ummah & Great Dynasties",
        pageDescription: "A journey through the history of the Islamic community and its most influential empires.",
        backToFeatures: "Back to Features",
        sections: [
            {
                icon: Users,
                title: "The Ummah: A Global Nation",
                content: "The term 'Ummah' refers to the worldwide community of Muslims, bound together by a shared creed (Aqidah) in the One God, Allah, and His final Messenger, Muhammad (ﷺ). It transcends national, ethnic, and cultural borders, based on the principle of brotherhood. Allah says in the Quran: 'The believers are but brothers' (49:10). This unity is beautifully illustrated by the Prophet Muhammad (ﷺ) in a famous hadith: 'The parable of the believers in their affection, mercy, and compassion for each other is that of a body: when one part of it is in pain, the whole body responds with sleeplessness and fever.' (Bukhari, Muslim). Therefore, the suffering of Muslims in places like Palestine is a pain felt by the entire Ummah, and their joy is a joy for all."
            },
            {
                icon: Castle,
                title: "The Umayyad Caliphate (661-750 AD)",
                content: "Following the Rightly-Guided Caliphs, the Umayyads, under Muawiyah I, established the first hereditary caliphate with its capital in Damascus. Under their rule, the Islamic world saw massive expansion from Spain in the west to India in the east. They established Arabic as the official administrative language, minted the first Islamic coins, and built famous structures like the Dome of the Rock in Jerusalem and the Umayyad Mosque in Damascus. Their decline was accelerated by internal conflicts and resentment from non-Arab Muslims (Mawali), eventually leading to their overthrow by the Abbasids."
            },
            {
                icon: BookCopy,
                title: "The Abbasid Caliphate (750-1258 AD)",
                content: "The Abbasids overthrew the Umayyads and moved the capital to Baghdad, which quickly became a global center of science, culture, and art. The 'Golden Age of Islam' reached its zenith under the Abbasids. The 'House of Wisdom' (Bayt al-Hikmah) in Baghdad attracted scholars from all over the world who translated works from Greek, Persian, and Indian into Arabic, making enormous advances in mathematics (Al-Khwarizmi), medicine (Ibn Sina), astronomy, and philosophy. The empire later fragmented due to internal power struggles and was ultimately destroyed by the Mongol invasion that sacked Baghdad in 1258."
            },
            {
                icon: Shield,
                title: "The Ayyubid Sultanate (1171-1260 AD)",
                content: "Founded by the legendary Kurdish Sultan Salahuddin al-Ayyubi (Saladin), the Ayyubid Empire united Egypt, Syria, and parts of Yemen and the Hejaz. Salahuddin's greatest triumph was the reconquest of Jerusalem from the Crusaders in 1187 after the Battle of Hattin. He was not only a brilliant military strategist but also known for his justice, noble character, and chivalrous treatment of his enemies. The Ayyubids were strong patrons of Sunni learning and built numerous madrasas and hospitals."
            },
            {
                icon: Castle,
                title: "The Ottoman Empire (1299-1922 AD)",
                content: "As one of the longest-lasting and most powerful empires in history, the Ottoman Empire spanned three continents (Southeastern Europe, Western Asia, and North Africa). After the conquest of Constantinople in 1453 by Sultan Mehmed II, Istanbul became the magnificent capital. The Ottomans were great patrons of art and architecture, evident in masterpieces like the Blue Mosque and the Topkapi Palace. At the head of the empire was the Sultan, who later also held the title of Caliph and was considered the leader of Sunni Muslims until the empire dissolved after World War I."
            }
        ]
    }
}

export default function IslamicDynastiesPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const router = useRouter();

  return (
    <div className="container mx-auto px-4 py-8">
      <Button asChild variant="ghost" className="mb-8">
        <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.backToFeatures}
        </Link>
      </Button>
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
            {c.pageTitle}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.pageDescription}</p>
      </header>
      
      <div className="max-w-3xl mx-auto space-y-6">
        {c.sections.map((section, index) => (
            <Card key={index}>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <section.icon className="h-7 w-7 text-primary" />
                        {section.title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{section.content}</p>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}

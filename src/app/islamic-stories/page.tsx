
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import StoryCard from '@/components/StoryCard';
import { AdBanner } from '@/components/ad-banner';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Inspiring Islamic Stories",
    description: "Read inspiring stories from the Quran and Sunnah, including tales of the prophets, the companions, and valuable moral lessons for everyday life.",
    openGraph: {
        title: "A Collection of Islamic Stories | Nejat Pro",
        description: "Discover timeless wisdom and moral guidance from the rich narrative tradition of Islam.",
    }
};

const storiesContent = {
    de: {
        pageTitle: "Islamische Geschichten",
        pageDescription: "Lerne aus den inspirierenden Erzählungen aus dem Koran und der Sunnah.",
        backToFeatures: "Zurück zu den Funktionen",
        stories: [
            {
                title: "Die Gefährten der Höhle (Ashab al-Kahf)",
                story: "Eine Gruppe junger Männer, die vor der Verfolgung eines tyrranischen Königs flohen, suchten Zuflucht in einer Höhle. Allah ließ sie über 300 Jahre schlafen, um sie zu schützen. Ihre Geschichte ist ein starkes Symbol für Standhaftigkeit im Glauben und Allahs unbegrenzte Macht.",
                href: "/prophets"
            },
            {
                title: "Der Mann, der 99 Menschen tötete",
                story: "Ein Mann, der 99 Menschen getötet hatte, suchte verzweifelt nach Reue. Ein Gelehrter riet ihm, in ein Land zu ziehen, in dem die Menschen Allah anbeten. Auf dem Weg dorthin starb der Mann. Die Engel der Barmherzigkeit und der Strafe stritten um seine Seele. Allah befahl ihnen, die Entfernung zu messen: Da er dem Land der Reue näher war, wurde ihm vergeben. Eine Geschichte über die unendliche Barmherzigkeit Allahs.",
            },
            {
                title: "Musa und Al-Khidr (عليهما السلام)",
                story: "Im Koran (Sure Al-Kahf) wird die Reise von Prophet Musa mit einem weisen Diener Allahs, Al-Khidr, beschrieben. Al-Khidr vollbrachte drei scheinbar seltsame Taten, die Musa in Frage stellte. Jede Tat enthielt eine verborgene Weisheit von Allah, die Musa lehrte, dass menschliches Wissen begrenzt ist und man auf Allahs Plan vertrauen muss, auch wenn man ihn nicht versteht.",
                href: "/prophets"
            },
            {
                title: "Die Besitzer des Gartens (Ashab al-Jannah)",
                story: "In Sure Al-Qalam wird die Geschichte von Brüdern erzählt, die einen fruchtbaren Garten erbten. Sie beschlossen, die Armen und Bedürftigen am Ertrag nicht teilhaben zu lassen. In der Nacht, als sie schliefen, sandte Allah eine Katastrophe, die ihren Garten vollständig zerstörte. Die Geschichte ist eine eindringliche Warnung vor Geiz und eine Lektion über die Wichtigkeit von Dankbarkeit und Nächstenliebe.",
            },
            {
                title: "Sulayman und die Ameise (عليه السلام)",
                story: "Als Prophet Sulayman mit seiner gewaltigen Armee marschierte, hörte er eine Ameise die anderen warnen, sich in ihre Behausungen zurückzuziehen, um nicht zertrampelt zu werden. Sulayman lächelte über ihre Worte, dankte Allah für die Gabe, die Sprache der Tiere zu verstehen, und zeigte Barmherzigkeit. Dies lehrt die Bedeutung von Demut und Respekt gegenüber allen Geschöpfen, egal wie klein sie sind.",
                href: "/prophets"
            },
            {
                title: "Die Geschichte von Qarun",
                story: "Qarun war ein Mann aus dem Volk von Musa, dem Allah unermesslichen Reichtum schenkte. Sein Reichtum machte ihn arrogant und er schrieb seinen Erfolg seinen eigenen Fähigkeiten zu, anstatt Allah dankbar zu sein. Er weigerte sich, den Armen zu helfen. Als Strafe für seinen Hochmut ließ Allah die Erde ihn und seine Schätze verschlingen. Seine Geschichte ist eine Warnung vor dem Stolz und der Anhaftung an weltliche Güter.",
            },
            {
                title: "Die drei Männer in der Höhle",
                story: "Drei Männer suchten Schutz in einer Höhle, als ein Felsbrocken den Eingang verschloss. Sie waren gefangen. Jeder von ihnen beschloss, Allah mit einer aufrichtigen, guten Tat anzuflehen, die sie nur für Sein Wohlgefallen getan hatten. Der erste flehte mit seiner Güte zu seinen Eltern, der zweite mit seiner Ehrlichkeit gegenüber einem Arbeiter, und der dritte mit seiner Gottesfurcht. Nach jedem Gebet bewegte sich der Fels ein Stück, bis sie schließlich befreit waren. Dies zeigt die Kraft der aufrichtigen Taten.",
            },
            {
                title: "Die Frau, die einer Katze den Tod brachte",
                story: "Der Prophet Muhammad (ﷺ) erzählte von einer Frau, die bestraft wurde, weil sie eine Katze einsperrte, ihr weder zu essen noch zu trinken gab und sie auch nicht freiließ, damit sie sich selbst versorgen konnte. Die Katze starb, und die Frau wurde dafür ins Höllenfeuer geschickt. Diese Geschichte unterstreicht die immense Verantwortung, die Muslime gegenüber Tieren haben, und die schwere Sünde der Grausamkeit.",
            }
        ]
    },
    en: {
        pageTitle: "Islamic Stories",
        pageDescription: "Learn from the inspiring narratives from the Quran and Sunnah.",
        backToFeatures: "Back to Features",
        stories: [
            {
                title: "The Companions of the Cave (Ashab al-Kahf)",
                story: "A group of young men, fleeing persecution from a tyrannical king, sought refuge in a cave. Allah caused them to sleep for over 300 years to protect them. Their story is a powerful symbol of steadfastness in faith and Allah's limitless power.",
                href: "/prophets"
            },
            {
                title: "The Man Who Killed 99 People",
                story: "A man who had killed 99 people desperately sought repentance. A scholar advised him to move to a land where people worshipped Allah. On his way, the man died. The angels of mercy and punishment disputed over his soul. Allah commanded them to measure the distance: as he was closer to the land of repentance, he was forgiven. A story about the infinite mercy of Allah.",
            },
            {
                title: "Musa and Al-Khidr (peace be upon them)",
                story: "In the Quran (Surah Al-Kahf), the journey of Prophet Musa with a wise servant of Allah, Al-Khidr, is described. Al-Khidr performed three seemingly strange acts that Musa questioned. Each act contained a hidden wisdom from Allah, teaching Musa that human knowledge is limited and one must trust in Allah's plan, even when it's not understood.",
                href: "/prophets"
            },
            {
                title: "The Owners of the Garden (Ashab al-Jannah)",
                story: "Surah Al-Qalam tells the story of brothers who inherited a fertile garden. They decided not to share its produce with the poor and needy. During the night, while they slept, Allah sent a disaster that completely destroyed their garden. The story is a powerful warning against stinginess and a lesson on the importance of gratitude and charity.",
            },
            {
                title: "Sulayman and the Ant (peace be upon him)",
                story: "As Prophet Sulayman marched with his mighty army, he overheard an ant warning the others to retreat to their dwellings to avoid being crushed. Sulayman smiled at its words, thanked Allah for the gift of understanding the speech of animals, and showed mercy. This teaches the importance of humility and respect for all creatures, no matter how small.",
                href: "/prophets"
            },
            {
                title: "The Story of Qarun (Korah)",
                story: "Qarun was a man from the people of Musa to whom Allah had given immense wealth. His riches made him arrogant, and he attributed his success to his own skills rather than being grateful to Allah. He refused to help the poor. As a punishment for his pride, Allah caused the earth to swallow him and his treasures. His story is a warning against pride and attachment to worldly possessions.",
            },
            {
                title: "The Three Men in the Cave",
                story: "Three men sought shelter in a cave when a boulder blocked the entrance, trapping them. Each decided to beseech Allah by mentioning a sincere, good deed they had done purely for His sake. The first pleaded with his kindness to his parents, the second with his honesty towards a worker, and the third with his fear of God. After each prayer, the rock moved a little, until they were finally freed. This shows the power of sincere deeds.",
            },
            {
                title: "The Woman Who Caused a Cat's Death",
                story: "The Prophet Muhammad (ﷺ) told of a woman who was punished because she imprisoned a cat, neither feeding it nor giving it water, nor letting it free to fend for itself. The cat died, and for this, the woman was sent to Hellfire. This story highlights the immense responsibility Muslims have towards animals and the grave sin of cruelty.",
            }
        ]
    }
}


export default function IslamicStoriesPage() {
  const { language } = useLanguage();
  const c = storiesContent[language as keyof typeof storiesContent] || storiesContent.de;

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
            <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.pageDescription}</p>
        </header>

         <div className="max-w-4xl mx-auto my-8">
            <AdBanner slotId="stories-page-inline" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {c.stories.map((story, index) => (
                <StoryCard 
                    key={index}
                    title={story.title}
                    story={story.story}
                    href={story.href}
                />
            ))}
        </div>
    </div>
  );
}

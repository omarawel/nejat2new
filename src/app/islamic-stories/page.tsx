"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import StoryCard from '@/components/StoryCard';
import { AdBanner } from '@/components/ad-banner';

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
            }
        ]
    }
}


export default function IslamicStoriesPage() {
  const { language } = useLanguage();
  const c = storiesContent[language] || storiesContent.de;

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

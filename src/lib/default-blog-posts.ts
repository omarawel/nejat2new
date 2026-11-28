export interface CuratedBlogPost {
  id: string;
  slug: string;
  author: string;
  publishedAt: string; // ISO string
  readingTimeMinutes: number;
  category: {
    de: string;
    en: string;
  };
  title: {
    de: string;
    en: string;
  };
  excerpt: {
    de: string;
    en: string;
  };
  sections: {
    de: { heading?: string; paragraphs: string[] }[];
    en: { heading?: string; paragraphs: string[] }[];
  };
}

export const CURATED_BLOG_POSTS: CuratedBlogPost[] = [
  {
    id: 'curated-sabr-patience',
    slug: 'die-kraft-von-sabr-geduld-im-alltag',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-08-14T09:00:00.000Z',
    readingTimeMinutes: 5,
    category: {
      de: 'Spiritualität & Charakter',
      en: 'Spirituality & Character',
    },
    title: {
      de: 'Die Kraft von Sabr: Was echte Geduld im Islam wirklich bedeutet',
      en: 'The Power of Sabr: What True Patience Means in Islam',
    },
    excerpt: {
      de: 'Sabr ist weit mehr als passives Abwarten. Entdecke die drei Dimensionen der islamischen Standhaftigkeit und wie sie innere Ruhe schenkt.',
      en: 'Sabr is far more than passive waiting. Discover the three dimensions of Islamic steadfastness and how they cultivate inner peace.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Im modernen Alltag wird Geduld oft als bloßes Ertragen oder Schweigen missverstanden. Im Islam hingegen trägt der Begriff „Sabr“ eine weitaus aktivere, tiefere Bedeutung: Er beschreibt die bewusste Standhaftigkeit der Seele, die Kontrolle über die eigenen Reaktionen und das unerschütterliche Vertrauen auf die Weisheit Allahs (Tawakkul), selbst inmitten von Prüfungen.',
            'Im Heiligen Koran wird Geduld an über neunzig Stellen erwähnt. Allah sagt in Sure Al-Baqara (2:153): „O die ihr glaubt, sucht Hilfe in der Standhaftigkeit (Sabr) und im Gebet. Wahrlich, Allah ist mit den Standhaften.“ Diese direkte Verknüpfung zeigt, dass Sabr kein einsamer Kampf ist, sondern ein Zustand, der von göttlicher Nähe begleitet wird.',
          ],
        },
        {
          heading: 'Die drei Säulen des Sabr nach klassischer Gelehrsamkeit',
          paragraphs: [
            'Gelehrte der islamischen Spiritualität unterteilen Sabr traditionell in drei ergänzende Bereiche:',
            '1. Standhaftigkeit im Gehorsam gegenüber Allah: Es erfordert Disziplin und Beständigkeit, das Morgengebet pünktlich zu verrichten, aufrichtig zu fasten oder täglich Zeit für das Koran-Studium zu reservieren – besonders dann, wenn der Alltag hektisch ist.',
            '2. Standhaftigkeit gegenüber Verbotenem: Die Fähigkeit, Versuchungen, übler Nachrede, Zorn oder unethischem Verhalten aus Ehrfurcht vor Allah zu widerstehen, stärkt den Charakter nachhaltig.',
            '3. Standhaftigkeit bei Schicksalsschlägen und Prüfungen: Verlust, Krankheit oder finanzielle Sorgen gehören zum menschlichen Leben. Sabr bedeutet hier nicht, keinen Schmerz zu empfinden – selbst der Prophet Muhammad (ﷺ) weinte beim Verlust geliebter Menschen –, sondern das Herz vor Verzweiflung und Bitterkeit zu bewahren.',
          ],
        },
        {
          heading: 'Praktische Schritte für mehr innere Ruhe im Alltag',
          paragraphs: [
            'Geduld lässt sich wie ein Muskel trainieren. Beginne im Kleinen: Halte im Straßenverkehr oder in hitzigen Gesprächen für drei Sekunden inne, bevor du antwortest. Der Prophet (ﷺ) lehrte uns, dass wahre Stärke nicht im physischen Sieg liegt, sondern in der Selbstbeherrschung im Moment des Zorns (Sahih al-Bukhari 6114).',
            'Verbinde schwierige Momente mit Dhikr (dem Gedenken an Allah) und dem Bittgebet um Standhaftigkeit. Wer lernt, Herausforderungen als Gelegenheiten zum spirituellen Wachstum zu betrachten, verwandelt Unruhe in tiefes Vertrauen.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'In modern daily life, patience is often misunderstood as passive endurance or reluctant silence. In Islam, however, the concept of "Sabr" carries a far more active and profound meaning: it describes conscious steadfastness of the soul, mastery over one’s reactions, and unwavering trust in Allah’s wisdom (Tawakkul), even amidst life’s trials.',
            'The Holy Quran mentions patience in more than ninety verses. In Surah Al-Baqarah (2:153), Allah says: "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient." This direct connection shows that Sabr is never an isolated struggle, but a state accompanied by divine closeness.',
          ],
        },
        {
          heading: 'The Three Pillars of Sabr in Classical Scholarship',
          paragraphs: [
            'Scholars of Islamic spirituality traditionally divide Sabr into three complementary dimensions:',
            '1. Steadfastness in obedience to Allah: It takes discipline and consistency to perform Fajr prayer on time, observe fasting sincerely, or dedicate daily moments to Quran study—especially when schedules feel overwhelming.',
            '2. Steadfastness in avoiding what is harmful or forbidden: Choosing integrity over shortcuts, restraining the tongue from gossip, and resisting anger out of mindfulness of Allah builds lasting moral strength.',
            '3. Steadfastness during hardship and trials: Loss, illness, or uncertainty are inherent to the human journey. Sabr here does not mean suppressing emotion—even the Prophet Muhammad (ﷺ) wept at the loss of loved ones—but protecting the heart from despair and resentment.',
          ],
        },
        {
          heading: 'Practical Steps Toward Inner Calm',
          paragraphs: [
            'Patience can be cultivated daily through small, intentional habits. Pause for three seconds in traffic or tense conversations before responding. The Prophet (ﷺ) taught that true strength does not lie in physical dominance, but in controlling oneself when angry (Sahih al-Bukhari 6114).',
            'Pair challenging moments with Dhikr (remembrance of Allah) and sincere supplication for strength. When we learn to view difficulties as opportunities for spiritual growth, restlessness gives way to lasting serenity.',
          ],
        },
      ],
    },
  },
  {
    id: 'curated-ikhlas-intention',
    slug: 'ikhlas-die-reinheit-der-absicht',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-08-28T09:00:00.000Z',
    readingTimeMinutes: 5,
    category: {
      de: 'Glaubenspraxis & Herz',
      en: 'Faith & Heart',
    },
    title: {
      de: 'Ikhlas: Warum die reine Absicht den Wert jeder Tat bestimmt',
      en: 'Ikhlas: Why Purity of Intention Defines Every Deed',
    },
    excerpt: {
      de: 'Der berühmteste Hadith über die Absicht (Niyyah) verändert unseren Blick auf Arbeit, Familie und Gottesdienst. Eine praxisnahe Reflexion.',
      en: 'The foundational Hadith on intention (Niyyah) transforms how we approach work, family, and worship. A practical reflection.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Fast jede große Hadith-Sammlung – allen voran Sahih al-Bukhari – beginnt mit den Worten des Propheten Muhammad (ﷺ): „Wahrlich, die Taten sind entsprechend den Absichten, und jedem Menschen steht nur das zu, was er beabsichtigt hat.“ Dieser eine Satz bildet das Fundament islamischer Ethik.',
            'Ikhlas bedeutet Aufrichtigkeit und innere Reinheit: Eine Handlung primär um Allahs Wohlgefallen willen zu tun, frei von dem Wunsch nach äußerer Anerkennung, Applaus oder Angeberei (Riya).',
          ],
        },
        {
          heading: 'Wie aus Alltagshandlungen Gottesdienst (Ibadah) wird',
          paragraphs: [
            'Eine der befreiendsten Lehren des Islam ist, dass Spiritualität nicht auf Gebetsteppich und Moschee beschränkt bleibt. Wenn ein Mensch morgens zur Arbeit geht, um seine Familie redlich zu versorgen, und dabei die Absicht fasst, einer Verantwortung vor Allah nachzukommen, wird seine berufliche Tätigkeit zu einer belohnten Tat.',
            'Ebenso verhält es sich mit einem freundlichen Lächeln, dem geduldigen Zuhören bei Freunden oder dem Erlernen nützlichen Wissens. Die äußere Form mag alltäglich wirken, doch die innere Absicht verleiht ihr ewiges Gewicht.',
          ],
        },
        {
          heading: 'Warnsignale für geteilte Absichten erkennen',
          paragraphs: [
            'In einer Ära sozialer Medien ist die Versuchung groß, gute Taten sichtbar zu machen. Es hilft, sich regelmäßig drei ehrliche Fragen zu stellen: Würde ich diese gute Tat genauso sorgfältig tun, wenn niemand davon erfährt? Fühle ich Groll, wenn mein Einsatz unbemerkt bleibt? Und erneuere ich meine Absicht nicht nur vor, sondern auch während der Tat?',
            'Wer diese innere Prüfung pflegt, gewinnt eine tiefe Unabhängigkeit von der Meinung anderer und findet echten Frieden in der Aufrichtigkeit.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'Almost every major Hadith compilation—beginning with Sahih al-Bukhari—opens with the statement of the Prophet Muhammad (ﷺ): "Verily, actions are judged by intentions, and every person shall have only that which they intended." This single principle forms the cornerstone of Islamic ethics.',
            'Ikhlas means sincerity and purity of heart: performing an action primarily seeking Allah’s pleasure, free from the desire for praise, status, or showing off (Riya).',
          ],
        },
        {
          heading: 'Turning Everyday Tasks into Worship (Ibadah)',
          paragraphs: [
            'One of the most empowering teachings of Islam is that spirituality is not confined to the prayer mat or the mosque. When a person heads to work intending to provide honestly for their family and fulfill a trust from Allah, ordinary labor becomes an act of worship.',
            'The same holds true for offering a warm smile, listening patiently to a friend, or studying beneficial knowledge. The outward form may seem routine, yet a sincere intention gives it enduring spiritual weight.',
          ],
        },
        {
          heading: 'Recognizing Subtle Distractions of the Ego',
          paragraphs: [
            'In an age of constant visibility and social media, the temptation to seek validation is ever-present. Three simple reflections help keep the heart anchored: Would I perform this good deed with the same care if nobody ever knew? Do I feel resentful when my efforts go unnoticed? And do I renew my intention before and during what I do?',
            'Practicing this quiet self-check frees us from the pressure of human applause and roots our actions in authentic serenity.',
          ],
        },
      ],
    },
  },
  {
    id: 'curated-tadabbur-quran',
    slug: 'tadabbur-den-koran-bewusst-lesen-und-verstehen',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-09-10T09:00:00.000Z',
    readingTimeMinutes: 6,
    category: {
      de: 'Koran-Studium',
      en: 'Quran Studies',
    },
    title: {
      de: 'Tadabbur: Wie wir den Koran nicht nur lesen, sondern im Herzen verankern',
      en: 'Tadabbur: Moving Beyond Reading to Deep Reflection on the Quran',
    },
    excerpt: {
      de: 'Warum langsames, nachdenkliches Lesen weniger Verse oft nachhaltiger wirkt als bloße Schnelligkeit – mit einer konkreten 15-Minuten-Methode.',
      en: 'Why slowly reflecting on a few verses often transforms the heart more than rushing through pages—plus a practical 15-minute routine.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Viele Gläubige wünschen sich eine tiefere Beziehung zum Heiligen Koran, fühlen sich im Alltag jedoch zwischen Zeitmangel und sprachlichen Hürden gefangen. Der Koran selbst lädt uns wiederholt zum „Tadabbur“ ein – zum tiefgründigen Nachdenken über seine Bedeutung und Botschaft (Sure Sad, 38:29).',
            'Tadabbur bedeutet, beim Lesen innezuhalten und sich zu fragen: Was möchte Allah mir mit diesem Vers sagen? Welche Eigenschaft Allahs wird hier sichtbar? Und welche konkrete Veränderung erwartet diese Botschaft heute von mir?',
          ],
        },
        {
          heading: 'Eine einfache 15-Minuten-Methode für jeden Tag',
          paragraphs: [
            '1. Wähle eine feste Zeit, idealerweise nach dem Fajr-Gebet oder vor dem Schlafen, wenn Ruhe einkehrt.',
            '2. Beschränke dich bewusst auf fünf bis zehn Verse – Qualität geht vor Quantität.',
            '3. Lies die arabische Rezitation, höre sie dir mit konzentrierter Aufmerksamkeit an und vergleiche anschließend die Übersetzung in deiner Muttersprache.',
            '4. Notiere dir einen einzigen Gedanken in einem spirituellen Tagebuch: Welcher Vers hat dich berührt und wie kannst du ihn heute umsetzen?',
          ],
        },
        {
          heading: 'Vom Wissen zur lebendigen Praxis',
          paragraphs: [
            'Die Gefährten des Propheten (Sahaba) pflegten jeweils nur zehn Verse zu lernen und gingen erst dann weiter, wenn sie deren Bedeutung verstanden und in die Tat umgesetzt hatten. Wenn der Koran auf diese Weise gelesen wird, wird er zu einem lebendigen Kompass für Entscheidungen, Beziehungen und innere Stabilität.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'Many believers long for a deeper connection with the Holy Quran, yet feel caught between busy schedules and language barriers. The Quran itself repeatedly invites us to practice "Tadabbur"—deep, deliberate reflection upon its verses and wisdom (Surah Sad, 38:29).',
            'Tadabbur means pausing as you read to ask: What is Allah teaching me through this passage? Which divine attribute shines through these words? And what concrete shift does this verse invite in my character today?',
          ],
        },
        {
          heading: 'A Simple 15-Minute Daily Method',
          paragraphs: [
            '1. Choose a consistent anchor time—ideally after Fajr or before sleep when distractions fade.',
            '2. Limit yourself intentionally to five to ten verses so depth takes priority over speed.',
            '3. Read or listen attentively to the Arabic recitation, then study a reliable translation in your own language.',
            '4. Write down one takeaway in a reflection journal: which verse resonated with your heart and how you will apply it before the day ends.',
          ],
        },
        {
          heading: 'Turning Knowledge into Living Practice',
          paragraphs: [
            'The companions of the Prophet (Sahaba) used to learn ten verses at a time and would not move forward until they understood and acted upon them. Approached this way, the Quran ceases to be distant text and becomes a living compass for clarity, compassion, and resilience.',
          ],
        },
      ],
    },
  },
  {
    id: 'curated-salah-mindfulness',
    slug: 'khushu-im-gebet-achtsamkeit-und-gegenwart',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-09-24T09:00:00.000Z',
    readingTimeMinutes: 5,
    category: {
      de: 'Gebet & Achtsamkeit',
      en: 'Prayer & Mindfulness',
    },
    title: {
      de: 'Khushu im Gebet: Wie die fünf täglichen Gebete zum Anker der Seele werden',
      en: 'Khushu in Salah: Making the Five Daily Prayers an Anchor for the Soul',
    },
    excerpt: {
      de: 'Abschweifende Gedanken im Gebet kennt fast jeder. Hier sind bewährte islamische Impulse für mehr Präsenz und Ruhe im Salah.',
      en: 'Wandering thoughts during prayer are a universal challenge. Discover proven prophetic principles for deeper presence in Salah.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Das fünfmalige tägliche Gebet (Salah) strukturiert den Tag eines Muslims nicht zufällig von der Morgendämmerung bis in die Nacht. Es unterbricht die Hektik der Arbeit, den Strom digitaler Nachrichten und die Sorgen des Alltags, um das Herz immer wieder neu auszurichten.',
            'Doch viele Gläubige kennen das Gefühl, im Gebet äußerlich zu stehen, während die Gedanken noch bei E-Mails, Terminen oder Sorgen verweilen. Genau hier setzt der Begriff „Khushu“ an: eine Mischung aus Ehrfurcht, Demut und ruhiger Geistesgegenwart.',
          ],
        },
        {
          heading: 'Vorbereitung beginnt vor dem „Allahu Akbar“',
          paragraphs: [
            'Präsenz im Gebet entsteht schon Minuten vorher. Eine bewusste Gebetswaschung (Wudu), bei der man innerlich auch die Unruhe des Tages ablegt, schafft einen klaren Übergang. Ebenso hilft es, Smartphone-Benachrichtigungen stummzuschalten und einen ruhigen Gebetsplatz zu wählen.',
            'Während der Rezitation von Sure Al-Fatiha lohnt es sich, nach jedem einzelnen Vers einen kurzen Moment zu verweilen. Ein authentischer Hadith erinnert daran, dass Allah auf jeden Vers dieser Sure im Dialog mit dem Betenden antwortet.',
          ],
        },
        {
          heading: 'Langsamkeit als Schlüssel',
          paragraphs: [
            'Wer das Gebet langsam verrichtet, in Verbeugung (Ruku) und Niederwerfung (Sujud) jeweils einen Atemzug zur Ruhe kommt und kurze Suren variiert, durchbricht die bloße Routine. Das Gebet wird wieder zu dem, als was der Prophet (ﷺ) es bezeichnete: zur wahren Erfrischung und Ruhe des Herzens.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'The five daily prayers (Salah) intentionally structure a believer’s day from dawn to night. They pause the rush of work, endless notifications, and worldly anxieties, recalibrating the heart five times every twenty-four hours.',
            'Yet almost everyone experiences moments where the body stands in prayer while the mind drifts toward emails, errands, or worries. That is where "Khushu" enters: a blend of humility, reverence, and calm presence before Allah.',
          ],
        },
        {
          heading: 'Presence Begins Before Saying "Allahu Akbar"',
          paragraphs: [
            'Focus in prayer is shaped minutes before you step onto the prayer mat. Performing ablution (Wudu) mindfully—letting go of mental clutter alongside physical dust—creates a spiritual transition. Silencing notifications and selecting a quiet spot removes avoidable friction.',
            'When reciting Surah Al-Fatiha, pausing briefly at the end of each verse transforms recitation into dialogue. Authentic tradition teaches us that Allah responds to the servant verse by verse.',
          ],
        },
        {
          heading: 'Calm Pace Over Mechanical Routine',
          paragraphs: [
            'Slowing down movements, settling calmly in bowing (Ruku) and prostration (Sujud), and rotating the short surahs you recite breaks autopilot habits. Gradually, prayer becomes what the Prophet (ﷺ) described as "the coolness of my eyes" and genuine relief for the heart.',
          ],
        },
      ],
    },
  },
  {
    id: 'curated-zakat-social-justice',
    slug: 'zakat-und-sadaqa-gerechtigkeit-und-segen',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-10-08T09:00:00.000Z',
    readingTimeMinutes: 5,
    category: {
      de: 'Ethik & Gemeinschaft',
      en: 'Ethics & Society',
    },
    title: {
      de: 'Zakat und Sadaqa: Wie Geben das Vermögen reinigt und Gemeinschaft trägt',
      en: 'Zakat and Sadaqah: How Giving Purifies Wealth and Uplifts Society',
    },
    excerpt: {
      de: 'Zakat ist im Islam kein freiwilliges Almosen, sondern ein soziales Grundrecht. Ein Überblick über Sinn, Berechnung und ethische Wirkung.',
      en: 'In Islam, Zakat is not optional charity—it is a pillar of social responsibility. An overview of its meaning, calculation, and impact.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Sprachlich bedeutet das arabische Wort „Zakat“ sowohl „Reinigung“ als auch „Wachstum“. Auf den ersten Blick mag es widersprüchlich erscheinen, dass das Abgeben eines Teils des eigenen Besitzes zu Wachstum führt. Doch genau darin liegt die spirituelle und ökonomische Weisheit des Islam.',
            'Wer jährlich 2,5 % seines über dem Nisab-Schwellenwert liegenden Ersparten weitergibt, reinigt seinen Besitz von Gier, schützt den gesellschaftlichen Zusammenhalt und erkennt an, dass aller Wohlstand letztlich ein anvertrautes Gut (Amanah) von Allah ist.',
          ],
        },
        {
          heading: 'Der Unterschied zwischen Zakat und freiwilliger Sadaqa',
          paragraphs: [
            'Während Zakat eine klar definierte Pflichtabgabe mit festgelegten Empfängergruppen darstellt (Sure At-Tauba, 9:60), kennt Sadaqa – freiwillige Wohltätigkeit – weder ein Minimum noch eine Grenze. Sie kann finanziell sein, aber ebenso im Teilen von Wissen, im Einsatz für Nachbarn oder in einem aufrichtigen Wort bestehen.',
            'Eine transparente Berechnung – etwa mithilfe eines digitalen Zakat-Rechners unter Berücksichtigung von Ersparnissen, Gold, Silber und Verbindlichkeiten – sorgt dafür, dass diese Pflicht zuverlässig und gerecht erfüllt wird.',
          ],
        },
        {
          heading: 'Nachhaltige Hilfe statt bloßer Symbolik',
          paragraphs: [
            'Historisch ermöglichte Zakat nicht nur akute Nothilfe, sondern auch Bildung, Verschuldungsabbau und wirtschaftliche Eigenständigkeit bedürftiger Familien. So wird Wohltätigkeit im Islam zu einem Instrument echter Würde.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'Linguistically, the Arabic word "Zakat" carries two core meanings: purification and growth. At first glance, giving away a portion of one’s savings seems to reduce wealth rather than expand it—yet therein lies a central spiritual and social truth of Islam.',
            'By annually contributing 2.5% of qualifying wealth held above the Nisab threshold, believers purify their hearts from greed, strengthen social solidarity, and acknowledge that material resources are ultimately a trust (Amanah) from Allah.',
          ],
        },
        {
          heading: 'Distinguishing Obligatory Zakat from Voluntary Sadaqah',
          paragraphs: [
            'While Zakat is a structured pillar with specific eligibility criteria and eight Quranic categories of recipients (Surah At-Tawbah, 9:60), voluntary Sadaqah knows no minimum limit. It encompasses financial generosity as well as sharing knowledge, supporting neighbors, or speaking a kind word.',
            'Calculating savings, gold, silver, investments, and deductible liabilities accurately—for instance with a dedicated Zakat calculator—ensures this duty is fulfilled with clarity and confidence.',
          ],
        },
        {
          heading: 'Empowering Dignity Through Purposeful Giving',
          paragraphs: [
            'Throughout Islamic history, organized Zakat funded emergency relief, education, debt relief, and pathways to self-reliance. Charity in Islam is therefore not merely sympathy—it is structured justice designed to preserve human dignity.',
          ],
        },
      ],
    },
  },
  {
    id: 'curated-akhlaq-prophetic-character',
    slug: 'akhlaq-der-edle-charakter-des-propheten',
    author: 'Nejat Pro Redaktion',
    publishedAt: '2026-10-22T09:00:00.000Z',
    readingTimeMinutes: 5,
    category: {
      de: 'Prophetisches Vorbild',
      en: 'Prophetic Character',
    },
    title: {
      de: 'Akhlaq: Warum guter Charakter der schwerste Maßstab auf der Waage ist',
      en: 'Akhlaq: Why Good Character Weighs Heaviest on the Scale',
    },
    excerpt: {
      de: 'Ehrlichkeit, Respekt und Mitgefühl bilden den Kern des prophetischen Vorbilds. Wie wir Akhlaq heute im Berufs- und Familienleben leben können.',
      en: 'Honesty, respect, and compassion lie at the heart of the Prophetic example. How to embody Akhlaq in work and family life today.',
    },
    sections: {
      de: [
        {
          paragraphs: [
            'Als Aisha (ra) nach dem Charakter des Propheten Muhammad (ﷺ) gefragt wurde, antwortete sie schlicht: „Sein Charakter war der Koran.“ Der Prophet selbst betonte, dass er gesandt wurde, um edlen Charakter (Makarim al-Akhlaq) zu vervollkommnen.',
            'In einem weiteren authentischen Hadith heißt es: „Nichts wiegt am Tag der Auferstehung schwerer auf der Waage des Gläubigen als ein guter Charakter.“ Damit rückt der Islam unser Verhalten gegenüber Mitmenschen unmittelbar neben unsere rituellen Pflichten.',
          ],
        },
        {
          heading: 'Drei Prüfsteine für unseren Charakter im Alltag',
          paragraphs: [
            '1. Verlässlichkeit im Kleinen: Versprechen einhalten, Pünktlichkeit respektieren und im Geschäftsleben fair bleiben, auch wenn niemand kontrolliert.',
            '2. Sanftmut in der Familie: Der Prophet (ﷺ) maß Güte daran, wie ein Mensch seine eigene Familie behandelt – geduldig, aufmerksam und hilfsbereit im Haushalt.',
            '3. Respekt in Meinungsverschiedenheiten: Auch bei sachlichem Widerspruch bleiben Würde, Zuhören und Fairness gewahrt, statt verletzende Worte zu wählen.',
          ],
        },
        {
          heading: 'Glaube zeigt sich im Umgang mit anderen',
          paragraphs: [
            'Echte Spiritualität macht uns nicht härter oder überheblicher, sondern zugänglicher, barmherziger und verlässlicher. Wer täglich an seinem Akhlaq arbeitet, trägt die Schönheit des Glaubens auf die überzeugendste Weise in die Welt.',
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            'When Aisha (ra) was asked to describe the character of the Prophet Muhammad (ﷺ), she answered succinctly: "His character was the Quran." The Prophet himself declared that he was sent to perfect noble moral character (Makarim al-Akhlaq).',
            'In another authentic Hadith, he taught: "Nothing is heavier on the believer’s scale on the Day of Resurrection than good character." Islam therefore places interpersonal ethics side by side with acts of worship.',
          ],
        },
        {
          heading: 'Three Everyday Tests of Noble Character',
          paragraphs: [
            '1. Integrity in small commitments: Keeping promises, honoring punctuality, and dealing fairly in business even when nobody is watching.',
            '2. Gentleness at home: The Prophet (ﷺ) measured true excellence by how a person treats their own family—with warmth, patience, and shared responsibility.',
            '3. Respect during disagreement: Disagreements are natural, yet dignity, attentive listening, and fairness should never be abandoned for harsh speech.',
          ],
        },
        {
          heading: 'Faith Reflected in Human Kindness',
          paragraphs: [
            'Authentic spirituality never makes a person harsh or arrogant; it makes them gentler, more trustworthy, and more compassionate. Cultivating Akhlaq every day is the clearest expression of living faith.',
          ],
        },
      ],
    },
  },
];

export function getCuratedPostBySlug(slug: string): CuratedBlogPost | null {
  return CURATED_BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}

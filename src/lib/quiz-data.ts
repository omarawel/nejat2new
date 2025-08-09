import type { QuizQuestion } from '@/ai/flows/generate-quiz';

type StaticQuizData = {
    de: {
        prophets: QuizQuestion[];
        quran: QuizQuestion[];
        sahaba: QuizQuestion[];
        pillars: QuizQuestion[];
        history: QuizQuestion[];
    },
    en: {
        prophets: QuizQuestion[];
        quran: QuizQuestion[];
        sahaba: QuizQuestion[];
        pillars: QuizQuestion[];
        history: QuizQuestion[];
    }
}

export const staticQuizData: StaticQuizData = {
    de: {
        prophets: [
            {
                question: "Welcher Prophet ist als 'Khalilullah' (Freund Allahs) bekannt?",
                options: ["Musa (as)", "Isa (as)", "Ibrahim (as)", "Muhammad (saws)"],
                correctAnswer: "Ibrahim (as)"
            },
            {
                question: "Welcher Prophet konnte mit Tieren sprechen?",
                options: ["Dawud (as)", "Sulayman (as)", "Yusuf (as)", "Nuh (as)"],
                correctAnswer: "Sulayman (as)"
            },
            {
                question: "Welchem Propheten wurde das Wunder der Spaltung des Meeres gegeben?",
                options: ["Isa (as)", "Musa (as)", "Yunus (as)", "Hud (as)"],
                correctAnswer: "Musa (as)"
            }
        ],
        quran: [
            {
                question: "Wie viele Suren hat der Koran?",
                options: ["114", "100", "124", "99"],
                correctAnswer: "114"
            },
            {
                question: "Welche Sure ist als 'Herz des Korans' bekannt?",
                options: ["Al-Fatiha", "Al-Baqarah", "Yasin", "Al-Ikhlas"],
                correctAnswer: "Yasin"
            },
            {
                question: "In welchem Monat begann die Offenbarung des Korans?",
                options: ["Rajab", "Shawwal", "Dhul-Hijjah", "Ramadan"],
                correctAnswer: "Ramadan"
            }
        ],
        sahaba: [
            {
                question: "Wer war der erste Kalif nach dem Tod des Propheten Muhammad (saws)?",
                options: ["Umar ibn al-Khattab (ra)", "Ali ibn Abi Talib (ra)", "Abu Bakr as-Siddiq (ra)", "Uthman ibn Affan (ra)"],
                correctAnswer: "Abu Bakr as-Siddiq (ra)"
            },
            {
                question: "Welcher Gefährte war als 'Schwert Allahs' bekannt?",
                options: ["Hamza ibn Abd al-Muttalib (ra)", "Khalid ibn al-Walid (ra)", "Zubayr ibn al-Awwam (ra)", "Sa'd ibn Abi Waqqas (ra)"],
                correctAnswer: "Khalid ibn al-Walid (ra)"
            },
            {
                question: "Welche Gefährtin war die erste Ehefrau des Propheten (saws)?",
                options: ["Aisha (ra)", "Hafsa (ra)", "Sawda (ra)", "Khadijah (ra)"],
                correctAnswer: "Khadijah (ra)"
            }
        ],
        pillars: [
            {
                question: "Was ist die erste Säule des Islam?",
                options: ["Gebet (Salah)", "Glaubensbekenntnis (Schahada)", "Fasten (Sawm)", "Pilgerfahrt (Haddsch)"],
                correctAnswer: "Glaubensbekenntnis (Schahada)"
            },
            {
                question: "Wie oft am Tag beten Muslime (Pflichtgebete)?",
                options: ["3", "4", "5", "6"],
                correctAnswer: "5"
            },
            {
                question: "In welchem Monat fasten die Muslime?",
                options: ["Shawwal", "Ramadan", "Muharram", "Rajab"],
                correctAnswer: "Ramadan"
            }
        ],
        history: [
            {
                question: "In welchem Jahr fand die Hidschra (Auswanderung) von Mekka nach Medina statt?",
                options: ["610 n. Chr.", "622 n. Chr.", "630 n. Chr.", "632 n. Chr."],
                correctAnswer: "622 n. Chr."
            },
            {
                question: "Welche berühmte Schlacht fand im Jahr 624 n. Chr. (2 n.H.) statt?",
                options: ["Schlacht von Uhud", "Grabenschlacht", "Schlacht von Badr", "Eroberung von Mekka"],
                correctAnswer: "Schlacht von Badr"
            },
            {
                question: "Wer war der Anführer der Muslime bei der Eroberung von Jerusalem im Jahr 637 n. Chr.?",
                options: ["Abu Bakr as-Siddiq (ra)", "Uthman ibn Affan (ra)", "Ali ibn Abi Talib (ra)", "Umar ibn al-Khattab (ra)"],
                correctAnswer: "Umar ibn al-Khattab (ra)"
            }
        ]
    },
    en: {
         prophets: [
            {
                question: "Which prophet is known as 'Khalilullah' (Friend of Allah)?",
                options: ["Musa (as)", "Isa (as)", "Ibrahim (as)", "Muhammad (saws)"],
                correctAnswer: "Ibrahim (as)"
            },
            {
                question: "Which prophet could speak to animals?",
                options: ["Dawud (as)", "Sulayman (as)", "Yusuf (as)", "Nuh (as)"],
                correctAnswer: "Sulayman (as)"
            },
            {
                question: "To which prophet was the miracle of splitting the sea given?",
                options: ["Isa (as)", "Musa (as)", "Yunus (as)", "Hud (as)"],
                correctAnswer: "Musa (as)"
            }
        ],
        quran: [
            {
                question: "How many Surahs are there in the Quran?",
                options: ["114", "100", "124", "99"],
                correctAnswer: "114"
            },
            {
                question: "Which Surah is known as the 'Heart of the Quran'?",
                options: ["Al-Fatiha", "Al-Baqarah", "Yasin", "Al-Ikhlas"],
                correctAnswer: "Yasin"
            },
            {
                question: "In which month did the revelation of the Quran begin?",
                options: ["Rajab", "Shawwal", "Dhul-Hijjah", "Ramadan"],
                correctAnswer: "Ramadan"
            }
        ],
        sahaba: [
            {
                question: "Who was the first Caliph after the death of Prophet Muhammad (saws)?",
                options: ["Umar ibn al-Khattab (ra)", "Ali ibn Abi Talib (ra)", "Abu Bakr as-Siddiq (ra)", "Uthman ibn Affan (ra)"],
                correctAnswer: "Abu Bakr as-Siddiq (ra)"
            },
            {
                question: "Which companion was known as the 'Sword of Allah'?",
                options: ["Hamza ibn Abd al-Muttalib (ra)", "Khalid ibn al-Walid (ra)", "Zubayr ibn al-Awwam (ra)", "Sa'd ibn Abi Waqqas (ra)"],
                correctAnswer: "Khalid ibn al-Walid (ra)"
            },
            {
                question: "Which female companion was the first wife of the Prophet (saws)?",
                options: ["Aisha (ra)", "Hafsa (ra)", "Sawda (ra)", "Khadijah (ra)"],
                correctAnswer: "Khadijah (ra)"
            }
        ],
        pillars: [
            {
                question: "What is the first pillar of Islam?",
                options: ["Prayer (Salah)", "Declaration of Faith (Shahada)", "Fasting (Sawm)", "Pilgrimage (Hajj)"],
                correctAnswer: "Declaration of Faith (Shahada)"
            },
            {
                question: "How many times a day do Muslims perform obligatory prayers?",
                options: ["3", "4", "5", "6"],
                correctAnswer: "5"
            },
            {
                question: "In which month do Muslims fast?",
                options: ["Shawwal", "Ramadan", "Muharram", "Rajab"],
                correctAnswer: "Ramadan"
            }
        ],
        history: [
            {
                question: "In which year did the Hijra (migration) from Mecca to Medina take place?",
                options: ["610 AD", "622 AD", "630 AD", "632 AD"],
                correctAnswer: "622 AD"
            },
            {
                question: "Which famous battle took place in 624 AD (2 AH)?",
                options: ["Battle of Uhud", "Battle of the Trench", "Battle of Badr", "Conquest of Mecca"],
                correctAnswer: "Battle of Badr"
            },
            {
                question: "Who was the leader of the Muslims during the conquest of Jerusalem in 637 AD?",
                options: ["Abu Bakr as-Siddiq (ra)", "Uthman ibn Affan (ra)", "Ali ibn Abi Talib (ra)", "Umar ibn al-Khattab (ra)"],
                correctAnswer: "Umar ibn al-Khattab (ra)"
            }
        ]
    }
}

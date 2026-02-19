
export interface RamadanContent {
  verse: {
    arabic: string;
    text_de: string;
    text_en: string;
    surah_de: string;
    surah_en: string;
    reference: string;
  };
  hadith: {
    arabic?: string;
    text_de: string;
    text_en: string;
    author_de: string;
    author_en: string;
    reference?: string;
  };
}

export const ramadan30Days: RamadanContent[] = [
  {
    verse: {
      arabic: "يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ كُتِبَ عَلَيْكُمُ ٱلصِّيَامُ كَمَا كُتِبَ عَلَى ٱلَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ",
      text_de: "O die ihr glaubt, das Fasten ist euch vorgeschrieben, so wie es denen vor euch vorgeschrieben war, auf dass ihr gottesfürchtig werdet.",
      text_en: "O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:183"
    },
    hadith: {
      arabic: "إِذَا دَخَلَ رَمَضَانُ فُتِحَتْ أَبْوَابُ الْجَنَّةِ وَغُلِّقَتْ أَبْوَابُ جَهَنَّمَ وَسُلْسِلَتِ الشَّيَاطِينُ",
      text_de: "Wenn der Ramadan beginnt, werden die Tore des Paradieses geöffnet, die Tore der Hölle geschlossen und die Teufel angekettet.",
      text_en: "When Ramadan begins, the gates of Paradise are opened, the gates of Hell are closed, and the devils are chained.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "أَيَّامًا مَّعْدُودَٰتٍ ۚ فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ",
      text_de: "(Es sind) gezählte Tage. Wer von euch aber krank ist oder sich auf einer Reise befindet, der soll eine (entsprechende) Anzahl anderer Tage (fasten).",
      text_en: "[Fasting for] a limited number of days. So whoever among you is ill or on a journey [during them] - then an equal number of other days [are to be made up].",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:184"
    },
    hadith: {
      arabic: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ",
      text_de: "Wer den Ramadan aus Glauben und in der Hoffnung auf Allahs Lohn fastet, dem werden seine vergangenen Sünden vergeben.",
      text_en: "Whoever fasts Ramadan out of faith and in the hope of reward, his previous sins will be forgiven.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ هُدًۭى لِّلنَّاسِ وَبَيِّنَٰتٍۢ مِّنَ ٱلْهُدَىٰ وَٱلْفُرْقَانِ",
      text_de: "Der Monat Ramadan ist es, in dem der Koran als Rechtleitung für die Menschen herabgesandt worden ist und als klare Beweise der Rechtleitung und der Unterscheidung.",
      text_en: "The month of Ramadan [is that] in which was revealed the Qur'an, a guidance for the people and clear proofs of guidance and criterion.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:185"
    },
    hadith: {
      arabic: "مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ",
      text_de: "Wer im Ramadan (nachts im Gebet) steht, aus Glauben und in der Hoffnung auf Allahs Lohn, dem werden seine vergangenen Sünden vergeben.",
      text_en: "Whoever stands (in prayer) during Ramadan out of faith and in the hope of reward, his previous sins will be forgiven.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ",
      text_de: "Und wenn Meine Diener dich nach Mir fragen, so bin Ich nahe; Ich erhöre den Ruf des Betenden, wenn er Mich anruft.",
      text_en: "And when My servants ask you, [O Muhammad], concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:186"
    },
    hadith: {
      arabic: "الصِّيَامُ جُنَّةٌ",
      text_de: "Das Fasten ist ein Schutzschild.",
      text_en: "Fasting is a shield.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "أُحِلَّ لَكُمْ لَيْلَةَ ٱلصِّيَامِ ٱلرَّفَثُ إِلَىٰ نِسَآئِكُمْ",
      text_de: "Es ist euch erlaubt, in der Nacht des Fastens mit euren Frauen Beischlaf auszuüben.",
      text_en: "It has been made permissible for you the night before fasting to go to your wives [for sexual relations].",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:187"
    },
    hadith: {
      arabic: "لَخُلُوفُ فَمِ الصَّائِمِ أَطْيَبُ عِنْدَ اللَّهِ مِنْ رِيحِ الْمِسْكِ",
      text_de: "Der Geruch aus dem Mund eines Fastenden ist bei Allah angenehmer als der Duft von Moschus.",
      text_en: "The smell coming from the mouth of a fasting person is more pleasant to Allah than the fragrance of musk.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةِ ٱلْقَدْرِ",
      text_de: "Gewiss, Wir haben ihn in der Nacht der Bestimmung hinabgesandt.",
      text_en: "Indeed, We sent the Qur'an down during the Night of Decree.",
      surah_de: "Al-Qadr",
      surah_en: "Al-Qadr",
      reference: "97:1"
    },
    hadith: {
      arabic: "إِنَّ فِي الْجَنَّةِ بَابًا يُقَالُ لَهُ الرَّيَّانُ يَدْخُلُ مِنْهُ الصَّائِمُونَ يَوْمَ الْقِيَامَةِ",
      text_de: "Im Paradies gibt es ein Tor namens Ar-Rayyan, durch das am Tag der Auferstehung nur die Fastenden eintreten werden.",
      text_en: "There is a gate in Paradise called Ar-Raiyan, and those who observe fasts will enter through it on the Day of Resurrection.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ",
      text_de: "Und was lässt dich wissen, was die Nacht der Bestimmung ist?",
      text_en: "And what can make you know what is the Night of Decree?",
      surah_de: "Al-Qadr",
      surah_en: "Al-Qadr",
      reference: "97:2"
    },
    hadith: {
      arabic: "مَنْ فَطَّرَ صَائِمًا كَانَ لَهُ مِثْلُ أَجْرِهِ غَيْرَ أَنَّهُ لاَ يَنْقُصُ مِنْ أَجْرِ الصَّائِمِ شَيْئًا",
      text_de: "Wer einem Fastenden die Mahlzeit zum Fastenbrechen gibt, erhält den gleichen Lohn wie er, ohne dass der Lohn des Fastenden geschmälert wird.",
      text_en: "Whoever provides food for a fasting person to break his fast, he will have a reward like his without that detracting from the reward of the fasting person in the slightest.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  },
  {
    verse: {
      arabic: "لَيْلَةُ ٱلْقَدْرِ خَيْرٌۭ مِّنْ أَلْفِ شَهْرٍۢ",
      text_de: "Die Nacht der Bestimmung ist besser als tausend Monate.",
      text_en: "The Night of Decree is better than a thousand months.",
      surah_de: "Al-Qadr",
      surah_en: "Al-Qadr",
      reference: "97:3"
    },
    hadith: {
      arabic: "تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً",
      text_de: "Nehmt das Suhur (Mahlzeit vor der Morgendämmerung) ein, denn im Suhur liegt Segen.",
      text_en: "Take Suhur, for in Suhur there is blessing.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "تَنَزَّلُ ٱلْمَلَٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍۢ",
      text_de: "Die Engel und der Geist (Dschibril) kommen in ihr mit der Erlaubnis ihres Herrn herab wegen jeder Angelegenheit.",
      text_en: "The angels and the Spirit descend therein by permission of their Lord for every matter.",
      surah_de: "Al-Qadr",
      surah_en: "Al-Qadr",
      reference: "97:4"
    },
    hadith: {
      arabic: "لاَ يَزَالُ النَّاسُ بِخَيْرٍ مَا عَجَّلُوا الْفِطْرَ",
      text_de: "Den Menschen wird es gut gehen, solange sie das Fastenbrechen beschleunigen.",
      text_en: "The people will continue to be in good condition as long as they hasten the breaking of the fast.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "سَلَٰمٌ هِىَ حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ",
      text_de: "Friede ist sie bis zum Anbruch der Morgendämmerung.",
      text_en: "Peace it is until the emergence of dawn.",
      surah_de: "Al-Qadr",
      surah_en: "Al-Qadr",
      reference: "97:5"
    },
    hadith: {
      arabic: "إِذَا كَانَ يَوْمُ صَوْمِ أَحَدِكُمْ فَلاَ يَرْفُثْ وَلاَ يَصْخَبْ",
      text_de: "Wenn jemand von euch fastet, soll er weder unanständige Worte benutzen noch seine Stimme erheben.",
      text_en: "When any one of you is fasting on a day, he should neither indulge in obscene language nor raise his voice.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "حمٓ وَٱلْكِتَٰبِ ٱلْمُبِينِ إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةٍۢ مُّبَٰرَكَةٍ ۚ إِنَّا كُنَّا مُنذِرِينَ",
      text_de: "Ha-Mim. Beim deutlichen Buch! Wir haben es in einer gesegneten Nacht herabgesandt.",
      text_en: "Ha, Meem. By the clear Book. Indeed, We sent it down during a blessed night.",
      surah_de: "Ad-Dukhan",
      surah_en: "Ad-Dukhan",
      reference: "44:1-3"
    },
    hadith: {
      arabic: "لِلصَّائِمِ فَرْحَتَانِ فَرْحَةٌ عِنْدَ فِطْرِهِ وَفَرْحَةٌ عِنْدَ لِقَاءِ رَبِّهِ",
      text_de: "Der Fastende hat zwei Freuden: Eine beim Fastenbrechen und eine, wenn er seinem Herrn begegnet.",
      text_en: "A fasting person has two joys: one when he breaks his fast and the other when he meets his Lord.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "إِنَّ ٱلْمُسْلِمِينَ وَٱلْمُسْلِمَٰتِ وَٱلْمُؤْمِنِينَ وَٱلْمُؤْمِنَٰتِ ... وَٱلصَّٰٓئِمِينَ وَٱلصَّٰٓئِمَٰتِ ... أَعَدَّ ٱللَّهُ لَهُم مَّغْفِرَةًۭ وَأَجْرًا عَظِيمًۭا",
      text_de: "Gewiss, für die ... fastenden Männer und fastenden Frauen ... hat Allah Vergebung und großartigen Lohn bereitet.",
      text_en: "Indeed, the ... fasting men and fasting women ... Allah has prepared for them forgiveness and a great reward.",
      surah_de: "Al-Ahzab",
      surah_en: "Al-Ahzab",
      reference: "33:35"
    },
    hadith: {
      arabic: "كُلُّ عَمَلِ ابْنِ آدَمَ لَهُ إِلاَّ الصِّيَامَ فَإِنَّهُ لِي وَأَنَا أَجْزِي بِهِ",
      text_de: "Jede Tat des Sohnes Adams ist für ihn selbst, außer dem Fasten. Es ist für Mich und Ich werde es belohnen.",
      text_en: "Every deed of the son of Adam is for him, except for fasting. It is for Me and I shall reward for it.",
      author_de: "Hadith Qudsi",
      author_en: "Hadith Qudsi"
    }
  },
  {
    verse: {
      arabic: "وَتَزَوَّدُوا۟ فَإِنَّ خَيْرَ ٱلزَّادِ ٱلتَّقْوَىٰ ۚ وَٱتَّقُونِ يَٰٓأُو۟لِى ٱلْأَلْبَٰبِ",
      text_de: "Und versorgt euch mit Reisevorrat, doch der beste Vorrat ist die Gottesfurcht.",
      text_en: "And take a provision, but indeed, the best provision is fear of Allah. And fear Me, O you of understanding.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:197"
    },
    hadith: {
      arabic: "كَانَ رَسُولُ اللَّهِ صلى الله عليه وسلم أَجْوَدَ النَّاسِ وَكَانَ أَجْوَدُ مَا يَكُونُ فِي رَمَضَانَ",
      text_de: "Der Gesandte Allahs (ﷺ) war der großzügigste aller Menschen, und er war am großzügigsten im Monat Ramadan.",
      text_en: "The Messenger of Allah (ﷺ) was the most generous of all the people, and he used to reach the peak of generosity in the month of Ramadan.",
      author_de: "Bukhari",
      author_en: "Bukhari"
    }
  },
  {
    verse: {
      arabic: "يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ",
      text_de: "O die ihr glaubt, sucht Hilfe in der Geduld und im Gebet. Gewiss, Allah ist mit den Geduldigen.",
      text_en: "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:153"
    },
    hadith: {
      arabic: "الصِّيَامُ وَالْقُرْآنُ يَشْفَعَانِ لِلْعَبْدِ يَوْمَ الْقِيَامَةِ",
      text_de: "Das Fasten und der Koran werden am Tag der Auferstehung für den Diener Fürsprache einlegen.",
      text_en: "Fasting and the Quran will intercede for the slave on the Day of Resurrection.",
      author_de: "Ahmad",
      author_en: "Ahmad"
    }
  },
  {
    verse: {
      arabic: "وَسَارِعُوٓا۟ إِلَىٰ مَغْفِرَةٍۢ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا ٱلسَّمَٰوَٰتُ وَٱلْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ",
      text_de: "Und beeilt euch um Vergebung von eurem Herrn und um einen Garten, dessen Breite (wie) die Himmel und die Erde ist, der für die Gottesfürchtigen bereitet ist.",
      text_en: "And hasten to forgiveness from your Lord and a garden as wide as the heavens and earth, prepared for the righteous.",
      surah_de: "Aal-i-Imran",
      surah_en: "Aal-i-Imran",
      reference: "3:133"
    },
    hadith: {
      arabic: "ثَلاَثُ دَعَوَاتٍ لاَ تُرَدُّ دَعْوَةُ الْوَالِدِ وَدَعْوَةُ الصَّائِمِ وَدَعْوَةُ الْمُسَافِرِ",
      text_de: "Drei Bittgebete werden nicht abgelehnt: das Gebet des Vaters, das Gebet des Fastenden und das Gebet des Reisenden.",
      text_en: "There are three whose supplication is not rejected: the supplication of a father, of a fasting person, and of a traveler.",
      author_de: "Al-Bayhaqi",
      author_en: "Al-Bayhaqi"
    }
  },
  {
    verse: {
      arabic: "إِنَّمَا يُوَفَّى ٱلصَّٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍۢ",
      text_de: "Den Geduldigen wird wahrlich ihr Lohn ohne Berechnung in vollem Maß zukommen.",
      text_en: "Only those who are patient shall receive their reward in full, without measure.",
      surah_de: "Az-Zumar",
      surah_en: "Az-Zumar",
      reference: "39:10"
    },
    hadith: {
      arabic: "أَفْضَلُ الصَّدَقَةِ صَدَقَةٌ فِي رَمَضَانَ",
      text_de: "Die beste Spende ist eine Spende im Ramadan.",
      text_en: "The best charity is that given in Ramadan.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  },
  {
    verse: {
      arabic: "وَمَا تُقَدِّمُوا۟ لِأَنفُسِكُم مِّنْ خَيْرٍۢ تَجِدُوهُ عِندَ ٱللَّهِ هُوَ خَيْرًۭا وَأَعْظَمَ أَجْرًۭا",
      text_de: "Was ihr für euch selbst an Gutem vorausschickt, das werdet ihr bei Allah finden als besser und großartiger an Lohn.",
      text_en: "And whatever good you put forward for yourselves - you will find it with Allah. It is better and greater in reward.",
      surah_de: "Al-Muzzammil",
      surah_en: "Al-Muzzammil",
      reference: "73:20"
    },
    hadith: {
      arabic: "بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ ... وَصَوْمِ رَمَضَانَ",
      text_de: "Der Islam ist auf fünf (Säulen) gebaut: ... und das Fasten im Ramadan.",
      text_en: "Islam is built on five... and fasting during the month of Ramadan.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "وَبِٱلْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ",
      text_de: "Und in den Stunden vor der Morgendämmerung baten sie um Vergebung.",
      text_en: "And in the hours before dawn they would ask forgiveness.",
      surah_de: "Adh-Dhaariyat",
      surah_en: "Adh-Dhaariyat",
      reference: "51:18"
    },
    hadith: {
      arabic: "عُمْرَةٌ فِي رَمَضَانَ تَعْدِلُ حَجَّةً مَعِي",
      text_de: "Eine Umrah im Ramadan entspricht einer Hajj mit mir.",
      text_en: "Perform Umrah in the month of Ramadan, as it is equivalent to Hajj with me.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "وَٱلَّذِينَ يَبِيتُونَ لِرَبِّهِمْ سُجَّدًۭا وَقِيَٰمًۭا",
      text_de: "Und diejenigen, die die Nacht verbringen, indem sie sich vor ihrem Herrn niederwerfen und (im Gebet) stehen.",
      text_en: "And those who spend [part of] the night to their Lord prostrating and standing [in prayer].",
      surah_de: "Al-Furqan",
      surah_en: "Al-Furqan",
      reference: "25:64"
    },
    hadith: {
      arabic: "مَنْ لَمْ يَدَعْ قَوْلَ الزُّورِ وَالْعَمَلَ بِهِ فَلَيْسَ لِلَّهِ حَاجَةٌ فِي أَنْ يَدَعَ طَعَامَهُ وَشَرَابَهُ",
      text_de: "Wer das Lügen und das danach Handeln nicht unterlässt, von dem verlangt Allah nicht, dass er auf sein Essen und Trinken verzichtet.",
      text_en: "Whoever does not give up false speech and acting upon it, Allah has no need of his giving up his food and drink.",
      author_de: "Bukhari",
      author_en: "Bukhari"
    }
  },
  {
    verse: {
      arabic: "إِنَّ ٱللَّهَ مَعَ ٱلَّذِينَ ٱتَّقَوا۟ وَّٱلَّذِينَ هُم مُّحْسِنُونَ",
      text_de: "Gewiss, Allah ist mit denjenigen, die gottesfürchtig sind und denjenigen, die Gutes tun.",
      text_en: "Indeed, Allah is with those who fear Him and those who are doers of good.",
      surah_de: "An-Nahl",
      surah_en: "An-Nahl",
      reference: "16:128"
    },
    hadith: {
      arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
      text_de: "O Allah, gewiss, Du bist verzeihend und liebst das Verzeihen, so verzeih mir.",
      text_en: "O Allah, You are Pardoning and You love to pardon, so pardon me.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  },
  {
    verse: {
      arabic: "فَٱسْتَبِقُوا۟ ٱلْخَيْرَٰتِ",
      text_de: "So wetteifert nach den guten Dingen.",
      text_en: "So race to [all that is] good.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:148"
    },
    hadith: {
      arabic: "تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الأَوَاخِرِ مِنْ رَمَضَانَ",
      text_de: "Sucht die Nacht der Bestimmung in den ungeraden Nächten der letzten zehn Tage des Ramadan.",
      text_en: "Search for the Night of Qadr in the odd nights of the last ten days of Ramadan.",
      author_de: "Bukhari",
      author_en: "Bukhari"
    }
  },
  {
    verse: {
      arabic: "إِنَّ ٱلَّذِينَ يَتْلُونَ كِتَٰبَ ٱللَّهِ وَأَقَمُوا۟ ٱلصَّلَوٰةَ وَأَنفَقُوا۟ مِمَّا رَزَقْنَٰهُمْ سِرًّۭا وَعَلَانِيَةًۭ يَرْجُونَ تِجَٰرَةًۭ لَّن تَبُورَ",
      text_de: "Gewiss, diejenigen, die Allahs Buch verlesen, das Gebet verrichten und von dem, womit Wir sie versorgt haben, heimlich und öffentlich ausgeben, hoffen auf einen Handel, der niemals verlorengeht.",
      text_en: "Indeed, those who recite the Book of Allah and establish prayer and spend [in His cause] out of what We have provided them, secretly and publicly, can expect a profit that will never perish.",
      surah_de: "Fatir",
      surah_en: "Fatir",
      reference: "35:29"
    },
    hadith: {
      arabic: "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ",
      text_de: "Die beliebtesten Taten bei Allah sind die beständigsten, auch wenn sie gering sind.",
      text_en: "The most beloved of deeds to Allah are those that are most consistent, even if they are small.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "إِنَّمَا ٱلْمُؤْمِنُونَ ٱلَّذِينَ إِذَا ذُكِرَ ٱللَّهُ وَجِلَتْ قُلُوبُهُمْ وَإِذَا تُلِيَتْ عَلَيْهِمْ ءَايَٰتُهُۥ زَادَتْهُمْ إِيمَٰنًۭا وَعَلَىٰ رَبِّهِمْ يَتَوَكَّلُونَ",
      text_de: "Die Gläubigen sind ja diejenigen, deren Herzen bebend erschrecken, wenn Allahs gedacht wird, und die, wenn ihnen Seine Zeichen verlesen werden, ihren Glauben vermehren.",
      text_en: "The believers are only those who, when Allah is mentioned, their hearts become fearful, and when His verses are recited to them, it increases them in faith.",
      surah_de: "Al-Anfal",
      surah_en: "Al-Anfal",
      reference: "8:2"
    },
    hadith: {
      arabic: "الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى",
      text_de: "Die obere Hand ist besser als die untere Hand (die Gebende ist besser als die Nehmende).",
      text_en: "The upper hand is better than the lower hand (the one that gives is better than the one that takes).",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "إِنَّ ٱلْمُصَّدِّقِينَ وَٱلْمُصَّدِّقَٰتِ وَأَقْرَضُوا۟ ٱللَّهَ قَرْضًا حَسَنًۭا يُضَٰعَفُ لَهُمْ وَلَهُمْ أَجْرٌۭ كَرِيمٌۭ",
      text_de: "Gewiss, den Männern, die Almosen geben, und den Frauen, die Almosen geben und Allah ein schönes Darlehen geben, wird es vervielfacht werden; und für sie gibt es edlen Lohn.",
      text_en: "Indeed, the men who practice charity and the women who practice charity and [they who] have lent Allah a goodly loan - it will be multiplied for them, and they will have a noble reward.",
      surah_de: "Al-Hadid",
      surah_en: "Al-Hadid",
      reference: "57:18"
    },
    hadith: {
      arabic: "كُلُّ مَعْرُوفٍ صَدَقَةٌ",
      text_de: "Jede gute Tat ist ein Almosen (Sadaqa).",
      text_en: "Every good deed is a charity.",
      author_de: "Bukhari",
      author_en: "Bukhari"
    }
  },
  {
    verse: {
      arabic: "لَّا خَيْرَ فِى كَثِيرٍۢ مِّن نَّجْوَىٰهُمْ إِلَّا مَنْ أَمَرَ بِصَدَقَةٍ أَوْ مَعْرُوفٍ أَوْ إِصْلَٰحٍۭ بَيْنَ ٱلنَّاسِ",
      text_de: "Es ist nichts Gutes in vielen ihrer vertraulichen Gespräche, außer bei einem, der Almosen, Rechtliches oder Aussöhnung unter den Menschen anordnet.",
      text_en: "No good is there in much of their private conversation, except for those who enjoin charity or that which is right or conciliation between people.",
      surah_de: "An-Nisa",
      surah_en: "An-Nisa",
      reference: "4:114"
    },
    hadith: {
      arabic: "لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
      text_de: "Keiner von euch ist gläubig, bis er für seinen Bruder das liebt, was er für sich selbst liebt.",
      text_en: "None of you truly believes until he loves for his brother what he loves for himself.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "لَن تَنَالُوا۟ ٱلْبِرَّ حَتَّىٰ تُنفِقُوا۟ مِمَّا تُحِبُّونَ ۚ وَمَا تُنفِقُوا۟ مِن شَىْءٍۢ فَإِنَّ ٱللَّهَ بِهِۦ عَلِيمٌۭ",
      text_de: "Ihr werdet die Frömmigkeit nicht erreichen, bevor ihr nicht von dem ausgetreten habt, was euch lieb ist. Und was immer ihr ausgebt, so weiß Allah wahrlich darüber Bescheid.",
      text_en: "Never will you attain the good [reward] until you spend [in the way of Allah] from that which you love. And whatever you spend - indeed, Allah is Knowing of it.",
      surah_de: "Aal-i-Imran",
      surah_en: "Aal-i-Imran",
      reference: "3:92"
    },
    hadith: {
      arabic: "الدِّينُ يُسْرٌ",
      text_de: "Die Religion ist Leichtigkeit.",
      text_en: "Religion is ease.",
      author_de: "Bukhari",
      author_en: "Bukhari"
    }
  },
  {
    verse: {
      arabic: "يَسْـَٔلُونَكَ مَاذَا يُنفِقُونَ ۖ قُلْ مَآ أَنفَقْتُم مِّنْ خَيْرٍۢ فَلِلْوَٰلِدَيْنِ وَٱلْأَقْرَبِينَ وَٱلْيَتَٰمَىٰ وَٱلْمَسَٰكِينِ وَٱبْنِ ٱلسَّبِيلِ",
      text_de: "Sie fragen dich, was sie ausgeben sollen. Sag: Was immer ihr an Gutem ausgibt, soll für die Eltern, die nächsten Verwandten, die Waisen, die Armen und den Sohn des Weges sein.",
      text_en: "They ask you, [O Muhammad], what they should spend. Say, 'Whatever you spend of good is [to be] for parents and relatives and orphans and the needy and the traveler.'",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:215"
    },
    hadith: {
      arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
      text_de: "Wer an Allah und den Jüngsten Tag glaubt, soll Gutes sprechen oder schweigen.",
      text_en: "Whoever believes in Allah and the Last Day should speak good or remain silent.",
      author_de: "Bukhari & Muslim",
      author_en: "Bukhari & Muslim"
    }
  },
  {
    verse: {
      arabic: "وَأَقِيمُوا۟ ٱلصَّلَوٰةَ وَءَاتُوا۟ ٱلزَّكَوٰةَ ۚ وَمَا تُقَدِّمُوا۟ لِأَنفُسِكُم مِّنْ خَيْرٍۢ تَجِدُوهُ عِندَ ٱللَّهِ",
      text_de: "Und verrichtet das Gebet und entrichtet die Abgabe. Und was ihr für euch selbst an Gutem vorausschickt, werdet ihr bei Allah finden.",
      text_en: "And establish prayer and give zakah, and whatever good you put forward for yourselves - you will find it with Allah.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:110"
    },
    hadith: {
      arabic: "اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا",
      text_de: "Fürchte Allah, wo immer du bist, und lass der schlechten Tat eine gute folgen, damit diese jene löscht.",
      text_en: "Fear Allah wherever you are, and follow up a bad deed with a good one and it will wipe it out.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  },
  {
    verse: {
      arabic: "إِنَّ ٱللَّهَ يَأْمُرُ بِٱلْعَدْلِ وَٱلْإِحْسَٰنِ وَإِيتَآئِ ذِى ٱلْقُرْبَىٰ",
      text_de: "Allah gebietet Gerechtigkeit, gütiges Handeln und das Geben an die Verwandten.",
      text_en: "Indeed, Allah orders justice and good conduct and giving to relatives.",
      surah_de: "An-Nahl",
      surah_en: "An-Nahl",
      reference: "16:90"
    },
    hadith: {
      arabic: "أَكْمَلُ الْمُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا",
      text_de: "Die vollkommensten an Glauben unter den Gläubigen sind diejenigen mit dem besten Charakter.",
      text_en: "The most complete of believers in faith are those with the best character.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  },
  {
    verse: {
      arabic: "رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ",
      text_de: "Unser Herr, gib uns im Diesseits Gutes und im Jenseits Gutes, und bewahre uns vor der Strafe des Feuers.",
      text_en: "Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.",
      surah_de: "Al-Baqarah",
      surah_en: "Al-Baqarah",
      reference: "2:201"
    },
    hadith: {
      arabic: "الدُّعَاءُ هُوَ الْعِبَادَةُ",
      text_de: "Das Bittgebet (Dua) ist die Anbetung selbst.",
      text_en: "Supplication (Dua) is worship itself.",
      author_de: "Tirmidhi",
      author_en: "Tirmidhi"
    }
  }
];

const BISMILLAH_TEXT = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const DEFAULT_FATIHAH = [
  { surah: 1, ayah: 1, juz: 1, page: 1, ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', en: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.' },
  { surah: 1, ayah: 2, juz: 1, page: 1, ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', en: 'All praise is due to Allah, Lord of the worlds.' },
  { surah: 1, ayah: 3, juz: 1, page: 1, ar: 'الرَّحْمَٰنِ الرَّحِيمِ', en: 'The Entirely Merciful, the Especially Merciful.' },
  { surah: 1, ayah: 4, juz: 1, page: 1, ar: 'مَالِكِ يَوْمِ الدِّينِ', en: 'Sovereign of the Day of Recompense.' },
  { surah: 1, ayah: 5, juz: 1, page: 1, ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', en: 'It is You we worship and You we ask for help.' },
  { surah: 1, ayah: 6, juz: 1, page: 1, ar: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', en: 'Guide us to the straight path.' },
  { surah: 1, ayah: 7, juz: 1, page: 1, ar: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', en: 'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.' }
];

let VERSES = [...DEFAULT_FATIHAH];
const surahCache = { 1: [...DEFAULT_FATIHAH] };
const surahNamesCache = { 1: 'Al-Fatihah' };
const mushafPageCache = {};
const gemSearchCache = {};
let ALL_SURAHS_LIST = null;

const QULS = [[112, 1, 4], [113, 1, 5], [114, 1, 6]];
const RECITATIONS = {
  kursi:   { title: 'Ayat al-Kursi', parts: [[2, 255, 255]], name: 'Al-Baqarah', source: 'Bukhari 5010' },
  baqarah: { title: 'Last 2 verses of Al-Baqarah', parts: [[2, 285, 286]], name: 'Al-Baqarah', source: 'Bukhari 5009, Muslim 807' },
  quls:    { title: 'The 3 Quls, 3 times', parts: QULS, name: 'Al-Ikhlas', times: 3, source: 'Bukhari 5017' },
  qulsDay: { title: 'The 3 Quls, 3 times', parts: QULS, name: 'Al-Ikhlas', times: 3, source: 'Abu Dawud 5082 (hasan)' },
  kafirun: { title: 'Al-Kafirun', parts: [[109, 1, 6]], name: 'Al-Kafirun', source: 'Abu Dawud 5055' },
  sajdah:  { title: 'As-Sajdah', parts: [[32, 1, 30]], name: 'As-Sajdah', source: 'Tirmidhi 2892 (grading discussed)' },
  mulk:    { title: 'Al-Mulk', parts: [[67, 1, 30]], name: 'Al-Mulk', source: 'Tirmidhi 2892 (grading discussed)' },
  kahf:    { title: 'Al-Kahf', parts: [[18, 1, 110]], name: 'Al-Kahf', source: 'al-Hakim, al-Bayhaqi (hasan per Ibn Hajar)' },
  fajrSajdah: { title: 'As-Sajdah (Fajr prayer)', parts: [[32, 1, 30]], name: 'As-Sajdah', source: 'Bukhari 891, Muslim 880' },
  fajrInsan:  { title: 'Al-Insan (Fajr prayer)', parts: [[76, 1, 31]], name: 'Al-Insan', source: 'Bukhari 891, Muslim 880' }
};

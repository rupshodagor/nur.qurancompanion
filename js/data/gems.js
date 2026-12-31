const GEM_KEYWORDS = {
  'Dhikr': 'remember',
  'Justice': 'justice',
  'Love': 'love',
  'Parents': 'parents',
  'Charity': 'spend',
  'Forgiveness': 'forgive',
  'Kindness': 'kindness',
  'Patience': 'patient',
  'Gratitude': 'grateful',
  'Hope': 'despair',
  'Tawakkul': 'rely',
  'Mercy': 'mercy',
  'Guidance': 'guidance',
  'Fear & Taqwa': 'fear Allah',
  'Peace & Heart': 'heart',
  'Signs of Allah': 'signs',
  'Time': 'time',
  'Sadness & Relief': 'ease',
  'Du\'a & Supplication': 'call upon',
  'Tawbah (Repentance)': 'repent',
  'Jannah & Akhirah': 'Paradise',
  'Knowledge & Wisdom': 'wisdom',
  'Honesty & Truthfulness': 'truthful',
  'Friendship & Brotherhood': 'brothers',
  'Provision & Rizq': 'provision',
  'Humility': 'humble',
  'Death & Shortness of Life': 'death',
  'Anger & Self-Control': 'anger'
};

const GEMS = [
  { title: 'Dhikr', icon: '📿', color: '#dc2626', verses: [
    { s: 13, n: 'Ar-Ra\'d', a: 28, en: 'Unquestionably, by the remembrance of Allah hearts are assured.' },
    { s: 2, n: 'Al-Baqarah', a: 152, en: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.' },
    { s: 33, n: 'Al-Ahzab', a: 41, en: 'O you who have believed, remember Allah with much remembrance.' }
  ] },
  { title: 'Justice', icon: '⚖️', color: '#2563eb', verses: [
    { s: 4, n: 'An-Nisa', a: 135, en: 'O you who have believed, be persistently standing firm in justice, witnesses for Allah.' },
    { s: 5, n: 'Al-Ma\'idah', a: 8, en: 'Be just; that is nearer to righteousness. And fear Allah.' },
    { s: 16, n: 'An-Nahl', a: 90, en: 'Indeed, Allah orders justice and good conduct and giving to relatives.' }
  ] },
  { title: 'Love', icon: '💖', color: '#ca8a04', verses: [
    { s: 3, n: 'Ali \'Imran', a: 31, en: 'Say, if you should love Allah, then follow me, so Allah will love you.' },
    { s: 19, n: 'Maryam', a: 96, en: 'Indeed, those who have believed and done righteous deeds - the Most Merciful will appoint for them affection.' },
    { s: 30, n: 'Ar-Rum', a: 21, en: 'And He placed between you affection and mercy. Indeed in that are signs for a people who give thought.' }
  ] },
  { title: 'Parents', icon: '🤲', color: '#16a34a', verses: [
    { s: 17, n: 'Al-Isra', a: 23, en: 'And your Lord has decreed that you not worship except Him, and to parents, good treatment.' },
    { s: 17, n: 'Al-Isra', a: 24, en: 'And lower to them the wing of humility out of mercy and say, "My Lord, have mercy upon them as they brought me up when I was small."' },
    { s: 31, n: 'Luqman', a: 14, en: 'Be grateful to Me and to your parents; to Me is the final destination.' }
  ] },
  { title: 'Charity', icon: '🌱', color: '#0284c7', verses: [
    { s: 2, n: 'Al-Baqarah', a: 261, en: 'The example of those who spend their wealth in the way of Allah is like a seed of grain.' },
    { s: 2, n: 'Al-Baqarah', a: 274, en: 'Those who spend their wealth by night and by day, secretly and publicly - they will have their reward with their Lord.' },
    { s: 3, n: 'Ali \'Imran', a: 92, en: 'Never will you attain the good reward until you spend from that which you love.' }
  ] },
  { title: 'Forgiveness', icon: '🕊️', color: '#059669', verses: [
    { s: 39, n: 'Az-Zumar', a: 53, en: 'Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.' },
    { s: 71, n: 'Nuh', a: 10, en: 'Ask forgiveness of your Lord. Indeed, He is ever a Perpetual Forgiver.' },
    { s: 24, n: 'An-Nur', a: 22, en: 'And let them pardon and overlook. Would you not like that Allah should forgive you?' }
  ] },
  { title: 'Kindness', icon: '🤝', color: '#7c3aed', verses: [
    { s: 28, n: 'Al-Qasas', a: 77, en: 'And do good as Allah has done good to you.' },
    { s: 55, n: 'Ar-Rahman', a: 60, en: 'Is the reward for good anything but good?' },
    { s: 41, n: 'Fussilat', a: 34, en: 'Repel evil by that deed which is better; and thereupon the one between whom and you is enmity will become as though he was a devoted friend.' }
  ] },
  { title: 'Patience', icon: '⛰️', color: '#0d9488', verses: [
    { s: 2, n: 'Al-Baqarah', a: 153, en: 'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.' },
    { s: 94, n: 'Ash-Sharh', a: 6, en: 'Indeed, with hardship will be ease.' },
    { s: 39, n: 'Az-Zumar', a: 10, en: 'Indeed, the patient will be given their reward without account.' }
  ] },
  { title: 'Gratitude', icon: '✨', color: '#ea580c', verses: [
    { s: 14, n: 'Ibrahim', a: 7, en: 'If you are grateful, I will surely increase you in favor.' },
    { s: 16, n: 'An-Nahl', a: 18, en: 'And if you should count the favors of Allah, you could not enumerate them.' },
    { s: 55, n: 'Ar-Rahman', a: 13, en: 'So which of the favors of your Lord would you deny?' }
  ] },
  { title: 'Hope', icon: '🌅', color: '#9333ea', verses: [
    { s: 12, n: 'Yusuf', a: 87, en: 'And despair not of relief from Allah. Indeed, no one despairs of relief from Allah except the disbelieving people.' },
    { s: 2, n: 'Al-Baqarah', a: 286, en: 'Allah does not charge a soul except with that within its capacity.' },
    { s: 65, n: 'At-Talaq', a: 7, en: 'Allah will bring about, after hardship, ease.' }
  ] },
  { title: 'Tawakkul', icon: '🛡️', color: '#0891b2', verses: [
    { s: 65, n: 'At-Talaq', a: 3, en: 'And whoever relies upon Allah - then He is sufficient for him.' },
    { s: 3, n: 'Ali \'Imran', a: 159, en: 'And when you have decided, then rely upon Allah. Indeed, Allah loves those who rely upon Him.' },
    { s: 9, n: 'At-Tawbah', a: 51, en: 'Upon Allah let the believers rely.' }
  ] },
  { title: 'Mercy', icon: '🌧️', color: '#e11d48', verses: [
    { s: 7, n: 'Al-A\'raf', a: 156, en: 'My mercy encompasses all things.' },
    { s: 21, n: 'Al-Anbya', a: 107, en: 'And We have not sent you, [O Muhammad], except as a mercy to the worlds.' },
    { s: 6, n: 'Al-An\'am', a: 12, en: 'He has decreed upon Himself mercy.' }
  ] },
  { title: 'Guidance', icon: '🧭', color: '#4f46e5', verses: [
    { s: 2, n: 'Al-Baqarah', a: 2, en: 'This is the Book about which there is no doubt, a guidance for those conscious of Allah.' },
    { s: 1, n: 'Al-Fatihah', a: 6, en: 'Guide us to the straight path.' },
    { s: 29, n: 'Al-\'Ankabut', a: 69, en: 'And those who strive for Us - We will surely guide them to Our ways.' }
  ] },
  { title: 'Fear & Taqwa', icon: '🌿', color: '#15803d', verses: [
    { s: 65, n: 'At-Talaq', a: 2, en: 'And whoever fears Allah - He will make for him a way out.' },
    { s: 49, n: 'Al-Hujurat', a: 13, en: 'Indeed, the most noble of you in the sight of Allah is the most righteous of you.' },
    { s: 2, n: 'Al-Baqarah', a: 197, en: 'And take provisions, but indeed, the best provision is fear of Allah.' }
  ] },
  { title: 'Peace & Heart', icon: '🌙', color: '#6366f1', verses: [
    { s: 48, n: 'Al-Fath', a: 4, en: 'It is He who sent down tranquility into the hearts of the believers.' },
    { s: 89, n: 'Al-Fajr', a: 27, en: 'O reassured soul, return to your Lord, well-pleased and pleasing.' },
    { s: 10, n: 'Yunus', a: 57, en: 'There has come to you instruction from your Lord and healing for what is in the breasts.' }
  ] },
  { title: 'Signs of Allah', icon: '🌌', color: '#7e22ce', verses: [
    { s: 3, n: 'Ali \'Imran', a: 190, en: 'Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.' },
    { s: 41, n: 'Fussilat', a: 53, en: 'We will show them Our signs in the horizons and within themselves until it becomes clear to them that it is the truth.' },
    { s: 24, n: 'An-Nur', a: 35, en: 'Allah is the Light of the heavens and the earth.' }
  ] },
  { title: 'Time', icon: '⏳', color: '#be123c', verses: [
    { s: 103, n: 'Al-\'Asr', a: 1, en: 'By time, indeed mankind is in loss.' },
    { s: 103, n: 'Al-\'Asr', a: 3, en: 'Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.' },
    { s: 94, n: 'Ash-Sharh', a: 7, en: 'So when you have finished your duties, then stand up for worship.' }
  ] },
  { title: 'Sadness & Relief', icon: '☀️', color: '#0369a1', verses: [
    { s: 93, n: 'Ad-Duha', a: 3, en: 'Your Lord has not taken leave of you, nor has He detested you.' },
    { s: 94, n: 'Ash-Sharh', a: 5, en: 'For indeed, with hardship will be ease.' },
    { s: 20, n: 'Ta-Ha', a: 25, en: 'My Lord, expand for me my breast with assurance.' }
  ] },
  { title: 'Du\'a & Supplication', icon: '🙏', color: '#8b5cf6', verses: [
    { s: 2, n: 'Al-Baqarah', a: 186, en: 'And when My servants ask you concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.' },
    { s: 40, n: 'Ghafir', a: 60, en: 'And your Lord says, "Call upon Me; I will respond to you."' },
    { s: 2, n: 'Al-Baqarah', a: 201, en: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.' },
    { s: 3, n: 'Ali \'Imran', a: 8, en: 'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy.' },
    { s: 25, n: 'Al-Furqan', a: 74, en: 'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.' }
  ] },
  { title: 'Tawbah (Repentance)', icon: '🔁', color: '#10b981', verses: [
    { s: 66, n: 'At-Tahrim', a: 8, en: 'O you who have believed, repent to Allah with sincere repentance.' },
    { s: 25, n: 'Al-Furqan', a: 70, en: 'Except for those who repent, believe and do righteous work. For them Allah will replace their evil deeds with good.' },
    { s: 2, n: 'Al-Baqarah', a: 222, en: 'Indeed, Allah loves those who are constantly repentant and loves those who purify themselves.' },
    { s: 4, n: 'An-Nisa', a: 110, en: 'And whoever does a wrong or wrongs himself but then seeks forgiveness of Allah will find Allah Forgiving and Merciful.' },
    { s: 11, n: 'Hud', a: 3, en: 'Seek forgiveness of your Lord and repent to Him; He will let you enjoy a good provision for a specified term.' }
  ] },
  { title: 'Jannah & Akhirah', icon: '🏝️', color: '#06b6d4', verses: [
    { s: 3, n: 'Ali \'Imran', a: 133, en: 'And hasten to forgiveness from your Lord and a garden as wide as the heavens and earth, prepared for the righteous.' },
    { s: 32, n: 'As-Sajdah', a: 17, en: 'And no soul knows what has been hidden for them of comfort for eyes as reward for what they used to do.' },
    { s: 41, n: 'Fussilat', a: 31, en: 'And you will have therein whatever your souls desire, and you will have therein whatever you request.' },
    { s: 56, n: 'Al-Waqi\'ah', a: 25, en: 'They will not hear therein ill speech or commission of sin.' },
    { s: 89, n: 'Al-Fajr', a: 30, en: 'And enter My Paradise.' }
  ] },
  { title: 'Knowledge & Wisdom', icon: '📚', color: '#3b82f6', verses: [
    { s: 20, n: 'Ta-Ha', a: 114, en: 'And say, "My Lord, increase me in knowledge."' },
    { s: 2, n: 'Al-Baqarah', a: 269, en: 'He gives wisdom to whom He wills, and whoever has been given wisdom has certainly been given much good.' },
    { s: 39, n: 'Az-Zumar', a: 9, en: 'Are those who know equal to those who do not know?' },
    { s: 58, n: 'Al-Mujadila', a: 11, en: 'Allah will raise those who have believed among you and those who were given knowledge, by degrees.' },
    { s: 96, n: 'Al-\'Alaq', a: 1, en: 'Recite in the name of your Lord who created.' }
  ] },
  { title: 'Honesty & Truthfulness', icon: '🧭', color: '#f59e0b', verses: [
    { s: 9, n: 'At-Tawbah', a: 119, en: 'O you who have believed, fear Allah and be with those who are true.' },
    { s: 33, n: 'Al-Ahzab', a: 70, en: 'O you who have believed, fear Allah and speak words of appropriate justice.' },
    { s: 5, n: 'Al-Ma\'idah', a: 119, en: 'This is the Day when the truthful will benefit from their truthfulness.' },
    { s: 17, n: 'Al-Isra', a: 34, en: 'And fulfill every commitment. Indeed, the commitment is ever that about which one will be questioned.' },
    { s: 83, n: 'Al-Mutaffifin', a: 1, en: 'Woe to those who give less than due.' }
  ] },
  { title: 'Friendship & Brotherhood', icon: '🫂', color: '#ec4899', verses: [
    { s: 49, n: 'Al-Hujurat', a: 10, en: 'The believers are but brothers, so make settlement between your brothers.' },
    { s: 43, n: 'Az-Zukhruf', a: 67, en: 'Close friends, that Day, will be enemies to each other, except for the righteous.' },
    { s: 25, n: 'Al-Furqan', a: 28, en: 'Oh, woe to me! I wish I had not taken that one as a friend.' },
    { s: 3, n: 'Ali \'Imran', a: 103, en: 'And hold firmly to the rope of Allah all together and do not become divided.' },
    { s: 18, n: 'Al-Kahf', a: 28, en: 'And keep yourself patient by being with those who call upon their Lord in the morning and the evening.' }
  ] },
  { title: 'Provision & Rizq', icon: '🌾', color: '#84cc16', verses: [
    { s: 11, n: 'Hud', a: 6, en: 'And there is no creature on earth but that upon Allah is its provision.' },
    { s: 65, n: 'At-Talaq', a: 3, en: 'And will provide for him from where he does not expect.' },
    { s: 51, n: 'Adh-Dhariyat', a: 58, en: 'Indeed, it is Allah who is the continual Provider, the firm possessor of strength.' },
    { s: 17, n: 'Al-Isra', a: 30, en: 'Indeed, your Lord extends provision for whom He wills and restricts it.' },
    { s: 42, n: 'Ash-Shuraa', a: 19, en: 'Allah is Subtle with His servants; He gives provisions to whom He wills.' }
  ] },
  { title: 'Humility', icon: '🍃', color: '#14b8a6', verses: [
    { s: 25, n: 'Al-Furqan', a: 63, en: 'And the servants of the Most Merciful are those who walk upon the earth easily.' },
    { s: 31, n: 'Luqman', a: 18, en: 'And do not turn your cheek in contempt toward people and do not walk through the earth exultantly.' },
    { s: 17, n: 'Al-Isra', a: 37, en: 'And do not walk upon the earth exultantly. Indeed, you will never tear the earth apart.' },
    { s: 28, n: 'Al-Qasas', a: 83, en: 'That home of the Hereafter We assign to those who do not desire exaltedness upon the earth or corruption.' },
    { s: 31, n: 'Luqman', a: 19, en: 'And be moderate in your pace and lower your voice.' }
  ] },
  { title: 'Death & Shortness of Life', icon: '🕯️', color: '#64748b', verses: [
    { s: 3, n: 'Ali \'Imran', a: 185, en: 'Every soul will taste death, and you will only be given your full compensation on the Day of Resurrection.' },
    { s: 67, n: 'Al-Mulk', a: 2, en: 'He who created death and life to test you as to which of you is best in deed.' },
    { s: 29, n: 'Al-\'Ankabut', a: 64, en: 'And this worldly life is not but diversion and amusement. And indeed, the home of the Hereafter - that is the eternal life.' },
    { s: 57, n: 'Al-Hadid', a: 20, en: 'Know that the life of this world is but amusement and diversion and adornment.' },
    { s: 2, n: 'Al-Baqarah', a: 156, en: 'Indeed we belong to Allah, and indeed to Him we will return.' }
  ] },
  { title: 'Anger & Self-Control', icon: '🧊', color: '#f43f5e', verses: [
    { s: 3, n: 'Ali \'Imran', a: 134, en: 'Who spend during ease and hardship and who restrain anger and who pardon the people - and Allah loves the doers of good.' },
    { s: 42, n: 'Ash-Shuraa', a: 37, en: 'And when they are angry, they forgive.' },
    { s: 41, n: 'Fussilat', a: 34, en: 'Repel evil by that deed which is better; and thereupon the one between whom and you is enmity will become as though he was a devoted friend.' },
    { s: 7, n: 'Al-A\'raf', a: 199, en: 'Take what is given freely, enjoin what is good, and turn away from the ignorant.' },
    { s: 49, n: 'Al-Hujurat', a: 12, en: 'Avoid much negative assumption. Indeed, some assumption is sin.' }
  ] }
];

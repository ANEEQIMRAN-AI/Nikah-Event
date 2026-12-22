/* CENTRAL EVENT CONFIGURATION — edit only this file to update the invitation.
   `null` = not yet confirmed (nothing is invented). */
window.EVENT = {
  groom: 'Zubair Hussain',
  signature: 'Zubair Hussain and Family',
  title: 'Nikah Ceremony',

  date: { day: 22, month: 12, year: 2026, display: '22 December' },
  time: null,                       // exact clock time "HH:mm" (24h) — only if/when announced
  timeText: 'After Namaz-e-Esha',   // shown to guests instead of a clock time
  timeZone: 'Asia/Karachi',
  utcOffset: '+05:00',              // Pakistan has no DST

  venue: 'Ameen Town',
  area: 'Faisalabad',
  address: 'Ameen Town, Faisalabad, Pakistan',
  mapUrl: 'https://maps.app.goo.gl/sRQspKMxgD5WCGP6A',

  contact: { rsvpPhone: "+923026880264", whatsapp: "+923026880264" }, // optional, e.g. "+92xxxxxxxxxx"

  verse: {
    ar: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
    en: 'And of His signs is that He created for you from yourselves mates that you may find tranquillity in them, and He placed between you affection and mercy.',
    ref: 'Quran 30:21 · Surah Ar-Rum'
  }
};

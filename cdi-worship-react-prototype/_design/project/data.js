// Sample CDI Worship setlist data — Sunday service
window.CDI_DATA = {
  setlistName: "Sunday Service — November 9, 2025",
  ccli: "CCLI #2114532",
  projectorStatus: "connected",
  version: "v0.4.2",

  setlist: [
    {
      id: "s1",
      type: "song",
      title: "Way Maker",
      author: "Sinach",
      sections: [
        { id: "intro", label: "Intro", lines: ["You are here\nMoving in our midst"] },
        { id: "v1", label: "Verse 1", lines: ["You are here, moving in our midst", "I worship You, I worship You", "You are here, working in this place", "I worship You, I worship You"] },
        { id: "c1", label: "Chorus", lines: ["Way Maker, Miracle Worker", "Promise Keeper, Light in the darkness", "My God, that is who You are"] },
        { id: "v2", label: "Verse 2", lines: ["You are here, touching every heart", "I worship You, I worship You", "You are here, healing every heart", "I worship You, I worship You"] },
        { id: "c2", label: "Chorus", lines: ["Way Maker, Miracle Worker", "Promise Keeper, Light in the darkness", "My God, that is who You are"] },
        { id: "br", label: "Bridge", lines: ["Even when I don't see it, You're working", "Even when I don't feel it, You're working", "You never stop, You never stop working"] },
      ],
      activeSection: "c1",
    },
    {
      id: "s2",
      type: "song",
      title: "Goodness of God",
      author: "Bethel Music",
      sections: [
        { id: "v1", label: "Verse 1", lines: ["I love You, Lord", "Oh, Your mercy never fails me"] },
        { id: "c1", label: "Chorus", lines: ["All my life You have been faithful"] },
        { id: "v2", label: "Verse 2", lines: ["I love Your voice", "You have led me through the fire"] },
        { id: "br", label: "Bridge", lines: ["Your goodness is running after me"] },
      ],
    },
    {
      id: "s3",
      type: "scripture",
      title: "Romans 8:28–30",
      reference: "Romans 8:28–30 — NIV",
      notes: "Read before sermon",
    },
    {
      id: "s4",
      type: "sermon",
      title: "Sermon — Called According to His Purpose",
      slideCount: 12,
      notes: "Pastor Daniel · ~28 min",
    },
    {
      id: "s5",
      type: "song",
      title: "Great Are You Lord",
      author: "All Sons & Daughters",
      sections: [
        { id: "v1", label: "Verse 1", lines: ["You give life, You are love"] },
        { id: "c1", label: "Chorus", lines: ["It's Your breath in our lungs"] },
        { id: "br", label: "Bridge", lines: ["All the earth will shout Your praise"] },
      ],
    },
    {
      id: "s6",
      type: "announcement",
      title: "Announcements",
      slideCount: 4,
      notes: "Youth retreat · Baptism · Volunteer Sunday · Closing",
    },
  ],

  songLibrary: [
    { id: "l1", title: "Way Maker", author: "Sinach", key: "E", tempo: 70, sections: 6, lastUsed: "Nov 2" },
    { id: "l2", title: "Goodness of God", author: "Bethel Music", key: "G", tempo: 63, sections: 5, lastUsed: "Oct 26" },
    { id: "l3", title: "Great Are You Lord", author: "All Sons & Daughters", key: "G", tempo: 72, sections: 4, lastUsed: "Oct 19" },
    { id: "l4", title: "What a Beautiful Name", author: "Hillsong Worship", key: "D", tempo: 68, sections: 7, lastUsed: "Oct 12" },
    { id: "l5", title: "Reckless Love", author: "Cory Asbury", key: "F", tempo: 70, sections: 5, lastUsed: "Sep 28" },
    { id: "l6", title: "Build My Life", author: "Pat Barrett", key: "E", tempo: 72, sections: 5, lastUsed: "Sep 21" },
    { id: "l7", title: "Holy Spirit", author: "Bryan & Katie Torwalt", key: "A", tempo: 68, sections: 4, lastUsed: "Sep 14" },
    { id: "l8", title: "King of Kings", author: "Hillsong Worship", key: "D", tempo: 73, sections: 6, lastUsed: "Aug 31" },
    { id: "l9", title: "Living Hope", author: "Phil Wickham", key: "C", tempo: 64, sections: 5, lastUsed: "Aug 24" },
    { id: "l10", title: "Graves Into Gardens", author: "Elevation Worship", key: "E", tempo: 72, sections: 5, lastUsed: "Aug 17" },
    { id: "l11", title: "Yes I Will", author: "Vertical Worship", key: "A", tempo: 76, sections: 4, lastUsed: "Aug 10" },
    { id: "l12", title: "How Great Is Our God", author: "Chris Tomlin", key: "C", tempo: 76, sections: 5, lastUsed: "Aug 3" },
  ],

  scripture: {
    book: "Romans",
    chapter: 8,
    verseStart: 28,
    verseEnd: 30,
    translation: "NIV",
    text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose. For those God foreknew he also predestined to be conformed to the image of his Son, that he might be the firstborn among many brothers and sisters. And those he predestined, he also called; those he called, he also justified; those he justified, he also glorified.",
  },

  sermonSlides: [
    { id: "sm1", layout: "title", title: "Called According to His Purpose", subtitle: "Romans 8:28–30" },
    { id: "sm2", layout: "scripture", reference: "Romans 8:28", body: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose." },
    { id: "sm3", layout: "title-body", title: "Three Movements", body: "1. He foreknew us\n2. He predestined us\n3. He called us" },
    { id: "sm4", layout: "bullets", title: "What does \u201ccalled\u201d mean?", bullets: ["A summons, not a suggestion", "Personal — by name", "Purposeful — toward something"] },
    { id: "sm5", layout: "blank" },
    { id: "sm6", layout: "title-body", title: "His Purpose", body: "Conformed to the image of His Son." },
    { id: "sm7", layout: "scripture", reference: "Romans 8:30", body: "Those he predestined, he also called; those he called, he also justified; those he justified, he also glorified." },
    { id: "sm8", layout: "bullets", title: "Three responses this week", bullets: ["Listen for the call", "Walk in the call", "Trust the One who called"] },
  ],

  announcements: [
    { id: "a1", layout: "title", title: "Welcome to CDI", subtitle: "Sunday, November 9", duration: 8 },
    { id: "a2", layout: "title-body", title: "Youth Retreat", body: "Nov 21\u201323 · Sign up at the lobby desk", duration: 10 },
    { id: "a3", layout: "title-body", title: "Baptism Sunday", body: "December 7 · Speak with Pastor Ada", duration: 10 },
    { id: "a4", layout: "title-body", title: "Volunteer Sunday", body: "Find your place. Tables in the foyer after service.", duration: 10 },
  ],

  media: [
    { id: "m1", kind: "image", label: "Mountain Sunrise", tone: "warm" },
    { id: "m2", kind: "video", label: "Slow Particles", tone: "cool", loop: true },
    { id: "m3", kind: "image", label: "Wood Texture", tone: "warm" },
    { id: "m4", kind: "image", label: "Watercolor Blue", tone: "cool" },
    { id: "m5", kind: "video", label: "Light Rays", tone: "warm", loop: true },
    { id: "m6", kind: "image", label: "Soft Clouds", tone: "neutral" },
    { id: "m7", kind: "image", label: "Concrete", tone: "neutral" },
    { id: "m8", kind: "video", label: "Smoke Drift", tone: "cool", loop: true },
    { id: "m9", kind: "image", label: "Gold Foil", tone: "warm" },
    { id: "m10", kind: "image", label: "Linen", tone: "neutral" },
    { id: "m11", kind: "image", label: "Forest Path", tone: "cool" },
    { id: "m12", kind: "video", label: "Ocean Loop", tone: "cool", loop: true },
  ],

  bible: {
    OT: ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Songs","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi"],
    NT: ["Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"],
  },
};

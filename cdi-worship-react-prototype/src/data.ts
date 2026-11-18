import type { CDIData, ServiceItem, Slide, AudState } from './types'

export const CDI_DATA: CDIData = {
  setlistName: "Sunday Service — November 9, 2025",
  ccli: "CCLI #2114532",
  projectorStatus: "connected",
  version: "v0.4.2",

  // ─── Setlist ──────────────────────────────────────────────────────────────
  setlist: [
    {
      id: "s1",
      type: "song",
      title: "Way Maker",
      author: "Sinach",
      authors: [{ name: "Osinachi Kalu Okoro Egbu", role: "words+music" }],
      ccliNumber: "7115744",
      copyright: "© 2016 Integrity Music",
      // verseOrder drives playback — chorus repeats without duplicating section data
      verseOrder: ["intro", "v1", "c1", "v2", "c1", "br", "c1"],
      sections: [
        { id: "intro", label: "Intro",   sectionType: "intro",   sectionNumber: 1, lines: ["You are here\nMoving in our midst"] },
        { id: "v1",    label: "Verse 1", sectionType: "verse",   sectionNumber: 1, lines: ["You are here, moving in our midst\nI worship You, I worship You\nYou are here, working in this place\nI worship You, I worship You"] },
        { id: "c1",    label: "Chorus",  sectionType: "chorus",  sectionNumber: 1, lines: ["Way Maker, Miracle Worker\nPromise Keeper, Light in the darkness\nMy God, that is who You are"] },
        { id: "v2",    label: "Verse 2", sectionType: "verse",   sectionNumber: 2, lines: ["You are here, touching every heart\nI worship You, I worship You\nYou are here, healing every heart\nI worship You, I worship You"] },
        { id: "br",    label: "Bridge",  sectionType: "bridge",  sectionNumber: 1, lines: ["Even when I don't see it, You're working\nEven when I don't feel it, You're working\nYou never stop, You never stop working"] },
      ],
      activeSection: "c1",
    },
    {
      id: "s2",
      type: "song",
      title: "Goodness of God",
      author: "Bethel Music",
      authors: [
        { name: "Jenn Johnson", role: "words" },
        { name: "Ed Cash", role: "music" },
        { name: "Jason Ingram", role: "words+music" },
      ],
      ccliNumber: "7117726",
      copyright: "© 2018 Bethel Music Publishing / SHOUT! Music Publishing",
      verseOrder: ["v1", "c1", "v2", "c1", "br", "c1"],
      sections: [
        { id: "v1", label: "Verse 1", sectionType: "verse",  sectionNumber: 1, lines: ["I love You, Lord\nOh, Your mercy never fails me\nAll my days, I've been held in Your hands\nFrom the moment that I wake up\nUntil I lay my head\nOh, I will sing of the goodness of God"] },
        { id: "c1", label: "Chorus",  sectionType: "chorus", sectionNumber: 1, lines: ["All my life You have been faithful\nAll my life You have been so, so good\nWith every breath that I am able\nOh, I will sing of the goodness of God"] },
        { id: "v2", label: "Verse 2", sectionType: "verse",  sectionNumber: 2, lines: ["I love Your voice\nYou have led me through the fire\nIn the darkest night, You are close like no other\nI've known You as a Father\nI've known You as a Friend\nAnd I have lived in the goodness of God"] },
        { id: "br", label: "Bridge",  sectionType: "bridge", sectionNumber: 1, lines: ["Your goodness is running after\nIt's running after me\nYour goodness is running after\nIt's running after me\nWith my life laid down, I'm surrendered now\nI give You everything\nYour goodness is running after\nIt's running after me"] },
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
      slideCount: 8,
      notes: "Pastor Daniel · ~28 min",
    },
    {
      id: "s5",
      type: "song",
      title: "Great Are You Lord",
      author: "All Sons & Daughters",
      authors: [
        { name: "David Leonard", role: "words+music" },
        { name: "Leslie Jordan", role: "words+music" },
      ],
      ccliNumber: "6460220",
      copyright: "© 2012 Integrity's Alleluia! Music / Soul Survivor Music",
      verseOrder: ["v1", "c1", "v2", "c1", "br", "c1"],
      sections: [
        { id: "v1", label: "Verse 1", sectionType: "verse",  sectionNumber: 1, lines: ["You give life, You are love\nYou bring light to the darkness\nYou give hope, You restore every heart that is broken\nAnd great are You, Lord"] },
        { id: "c1", label: "Chorus",  sectionType: "chorus", sectionNumber: 1, lines: ["It's Your breath in our lungs\nSo we pour out our praise\nWe pour out our praise\nIt's Your breath in our lungs\nSo we pour out our praise to You only"] },
        { id: "v2", label: "Verse 2", sectionType: "verse",  sectionNumber: 2, lines: ["You give life, You are love\nYou bring light to the darkness\nYou give hope, You restore every heart that is broken\nAnd great are You, Lord"] },
        { id: "br", label: "Bridge",  sectionType: "bridge", sectionNumber: 1, lines: ["All the earth will shout Your praise\nOur hearts will cry, these bones will sing\nGreat are You, Lord"] },
      ],
    },
    {
      id: "s6",
      type: "announcement",
      title: "Announcements",
      slideCount: 4,
      notes: "Youth retreat · Baptism · Volunteer Sunday · Closing",
      autoPlay: "once",
      slideInterval: 10,
    },
  ],

  // ─── Song Library ─────────────────────────────────────────────────────────
  songLibrary: [
    {
      id: "l1", title: "Way Maker", author: "Sinach",
      authors: [{ name: "Osinachi Kalu Okoro Egbu", role: "words+music" }],
      alternateTitle: "You Are Here",
      key: "E", tempo: 70, sections: 6, lastUsed: "Nov 2",
      ccliNumber: "7115744",
      copyright: "© 2016 Integrity Music",
      topics: ["Worship", "Praise", "Faith"],
      searchTitle: "way maker sinach you are here",
      importSource: "manual",
    },
    {
      id: "l2", title: "Goodness of God", author: "Bethel Music",
      authors: [{ name: "Jenn Johnson", role: "words" }, { name: "Ed Cash", role: "music" }],
      key: "G", tempo: 63, sections: 5, lastUsed: "Oct 26",
      ccliNumber: "7117726",
      copyright: "© 2018 Bethel Music Publishing",
      topics: ["Gratitude", "Faithfulness"],
      searchTitle: "goodness of god bethel music jenn johnson",
      importSource: "manual",
    },
    {
      id: "l3", title: "Great Are You Lord", author: "All Sons & Daughters",
      authors: [{ name: "David Leonard", role: "words+music" }, { name: "Leslie Jordan", role: "words+music" }],
      key: "G", tempo: 72, sections: 4, lastUsed: "Oct 19",
      ccliNumber: "6460220",
      copyright: "© 2012 Integrity's Alleluia! Music",
      topics: ["Worship", "Praise"],
      searchTitle: "great are you lord all sons daughters david leonard leslie jordan",
      importSource: "manual",
    },
    {
      id: "l4", title: "What a Beautiful Name", author: "Hillsong Worship",
      authors: [{ name: "Ben Fielding", role: "words+music" }, { name: "Brooke Ligertwood", role: "words+music" }],
      key: "D", tempo: 68, sections: 7, lastUsed: "Oct 12",
      ccliNumber: "7068424",
      copyright: "© 2016 Hillsong Music Publishing",
      topics: ["Jesus", "Exaltation"],
      searchTitle: "what a beautiful name hillsong ben fielding brooke ligertwood",
      importSource: "manual",
    },
    {
      id: "l5", title: "Reckless Love", author: "Cory Asbury",
      authors: [{ name: "Cory Asbury", role: "words+music" }, { name: "Caleb Culver", role: "music" }, { name: "Ran Jackson", role: "music" }],
      key: "F", tempo: 70, sections: 5, lastUsed: "Sep 28",
      ccliNumber: "7089648",
      copyright: "© 2017 Bethel Music Publishing",
      topics: ["Love", "Grace"],
      searchTitle: "reckless love cory asbury",
      importSource: "manual",
    },
    {
      id: "l6", title: "Build My Life", author: "Pat Barrett",
      authors: [{ name: "Pat Barrett", role: "words+music" }],
      key: "E", tempo: 72, sections: 5, lastUsed: "Sep 21",
      ccliNumber: "7070345",
      copyright: "© 2016 Housefires Music",
      topics: ["Surrender", "Worship"],
      searchTitle: "build my life pat barrett housefires worthy of every song",
      importSource: "manual",
    },
    {
      id: "l7", title: "Holy Spirit", author: "Bryan & Katie Torwalt",
      authors: [{ name: "Bryan Torwalt", role: "words+music" }, { name: "Katie Torwalt", role: "words+music" }],
      key: "A", tempo: 68, sections: 4, lastUsed: "Sep 14",
      ccliNumber: "6087919",
      copyright: "© 2011 Jesus Culture Music",
      topics: ["Holy Spirit", "Surrender"],
      searchTitle: "holy spirit bryan katie torwalt jesus culture",
      importSource: "manual",
    },
    {
      id: "l8", title: "King of Kings", author: "Hillsong Worship",
      authors: [{ name: "Brooke Ligertwood", role: "words+music" }, { name: "Scott Ligertwood", role: "words+music" }, { name: "Jason Ingram", role: "words+music" }],
      key: "D", tempo: 73, sections: 6, lastUsed: "Aug 31",
      ccliNumber: "7127647",
      copyright: "© 2019 Hillsong Music Publishing",
      topics: ["Jesus", "Resurrection", "Praise"],
      searchTitle: "king of kings hillsong brooke scott ligertwood",
      importSource: "manual",
    },
    {
      id: "l9", title: "Living Hope", author: "Phil Wickham",
      authors: [{ name: "Phil Wickham", role: "words+music" }, { name: "Brian Johnson", role: "words+music" }],
      key: "C", tempo: 64, sections: 5, lastUsed: "Aug 24",
      ccliNumber: "7106807",
      copyright: "© 2017 Phil Wickham Music",
      topics: ["Resurrection", "Hope"],
      searchTitle: "living hope phil wickham brian johnson",
      importSource: "manual",
    },
    {
      id: "l10", title: "Graves Into Gardens", author: "Elevation Worship",
      authors: [{ name: "Brandon Lake", role: "words+music" }, { name: "Chris Brown", role: "words+music" }],
      key: "E", tempo: 72, sections: 5, lastUsed: "Aug 17",
      ccliNumber: "7138219",
      copyright: "© 2019 Elevation Worship Publishing",
      topics: ["Restoration", "Praise"],
      searchTitle: "graves into gardens elevation worship brandon lake chris brown",
      importSource: "manual",
    },
    {
      id: "l11", title: "Yes I Will", author: "Vertical Worship",
      authors: [{ name: "Jonathan Smith", role: "words+music" }, { name: "Vertical Church Band", role: "words+music" }],
      key: "A", tempo: 76, sections: 4, lastUsed: "Aug 10",
      ccliNumber: "7044661",
      copyright: "© 2015 Inpop Records",
      topics: ["Surrender", "Trust"],
      searchTitle: "yes i will vertical worship jonathan smith",
      importSource: "manual",
    },
    {
      id: "l12", title: "How Great Is Our God", author: "Chris Tomlin",
      authors: [{ name: "Chris Tomlin", role: "words+music" }, { name: "Jesse Reeves", role: "words+music" }, { name: "Ed Cash", role: "music" }],
      key: "C", tempo: 76, sections: 5, lastUsed: "Aug 3",
      ccliNumber: "4348399",
      copyright: "© 2004 worshiptogether.com songs",
      topics: ["Praise", "Majesty"],
      searchTitle: "how great is our god chris tomlin jesse reeves ed cash",
      importSource: "manual",
    },
  ],

  scripture: {
    book: "Romans", chapter: 8, verseStart: 28, verseEnd: 30, translation: "NIV",
    text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
  },

  sermonSlides: [
    { id: "sm1", layout: "title", title: "Called According to His Purpose", subtitle: "Romans 8:28–30" },
    { id: "sm2", layout: "scripture", reference: "Romans 8:28", body: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose." },
    { id: "sm3", layout: "title-body", title: "Three Movements", body: "1. He foreknew us\n2. He predestined us\n3. He called us" },
    { id: "sm4", layout: "bullets", title: 'What does "called" mean?', bullets: ["A summons, not a suggestion", "Personal — by name", "Purposeful — toward something"] },
    { id: "sm5", layout: "blank" },
    { id: "sm6", layout: "title-body", title: "His Purpose", body: "Conformed to the image of His Son." },
    { id: "sm7", layout: "scripture", reference: "Romans 8:30", body: "Those he predestined, he also called; those he called, he also justified; those he justified, he also glorified." },
    { id: "sm8", layout: "bullets", title: "Three responses this week", bullets: ["Listen for the call", "Walk in the call", "Trust the One who called"] },
  ],

  announcements: [
    { id: "a1", layout: "title", title: "Welcome to CDI", subtitle: "Sunday, November 9", duration: 8 },
    { id: "a2", layout: "title-body", title: "Youth Retreat", body: "Nov 21–23 · Sign up at the lobby desk", duration: 10 },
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
}

// ─── Slide Generation ─────────────────────────────────────────────────────────

/**
 * Build the ordered slide list for a setlist item.
 *
 * For songs: respects verseOrder (enables chorus repeats without data duplication).
 * For scripture: adds per-slide footerText so each verse shows its own reference.
 */
export function slidesForItem(item: ServiceItem, data: CDIData): Slide[] {
  if (!item) return []

  if (item.type === "song") {
    const sectionMap = new Map((item.sections || []).map(s => [s.id, s]))
    // Use verseOrder if present; fall back to the sections array order
    const order = item.verseOrder?.length
      ? item.verseOrder
      : (item.sections || []).map(s => s.id)

    return order.map((sectionId, idx) => {
      const sec = sectionMap.get(sectionId)
      if (!sec) return null
      return {
        // Use idx suffix so repeated sections get unique slide IDs
        id: `${item.id}_${sectionId}_${idx}`,
        kind: "lyric" as AudState,
        label: sec.label,
        text: sec.lines?.[0] || sec.label,
        footerText: item.copyright
          ? `${item.title} · CCLI #${item.ccliNumber || ''} · ${item.copyright}`
          : undefined,
      }
    }).filter(Boolean) as Slide[]
  }

  if (item.type === "scripture") {
    // Per-slide footerText: each verse shows its individual verse reference
    return [
      {
        id: `${item.id}_v1`, kind: "scripture" as AudState, label: "v.28",
        text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
        ref: "ROMANS 8:28",
        footerText: "Romans 8:28 — NIV",
      },
      {
        id: `${item.id}_v2`, kind: "scripture" as AudState, label: "v.29",
        text: "For those God foreknew he also predestined to be conformed to the image of his Son, that he might be the firstborn among many brothers and sisters.",
        ref: "ROMANS 8:29",
        footerText: "Romans 8:29 — NIV",
      },
      {
        id: `${item.id}_v3`, kind: "scripture" as AudState, label: "v.30",
        text: "And those he predestined, he also called; those he called, he also justified; those he justified, he also glorified.",
        ref: "ROMANS 8:30",
        footerText: "Romans 8:30 — NIV",
      },
    ]
  }

  if (item.type === "sermon") {
    return data.sermonSlides.map(s => ({
      id: `${item.id}_${s.id}`,
      kind: (
        s.layout === "title" ? "title" :
        s.layout === "title-body" ? "body" :
        s.layout === "scripture" ? "scripture" :
        s.layout === "bullets" ? "bullets" : "blank"
      ) as AudState,
      label: s.title || s.layout,
      title: s.title,
      body: s.body,
      bullets: s.bullets,
      text: s.body,
      ref: s.reference,
      subtitle: s.subtitle,
    }))
  }

  if (item.type === "announcement") {
    return data.announcements.map(s => ({
      id: `${item.id}_${s.id}`,
      kind: (s.layout === "title" ? "title" : "body") as AudState,
      label: `${s.title} · ${s.duration}s`,
      title: s.title,
      body: s.body,
      subtitle: s.subtitle,
      footerText: item.autoPlay ? `Auto-advancing every ${item.slideInterval}s` : undefined,
    }))
  }

  return []
}

// ─── Slide → Audience Output ──────────────────────────────────────────────────

export function slideToAud(slide: Slide | null): { state: AudState; payload: Record<string, string | string[] | undefined> } {
  if (!slide) return { state: "blank", payload: {} }
  if (slide.kind === "lyric")     return { state: "lyric",    payload: { text: slide.text, footerText: slide.footerText } }
  if (slide.kind === "scripture") return { state: "scripture", payload: { text: slide.text, ref: slide.ref, footerText: slide.footerText } }
  if (slide.kind === "title")     return { state: "title",    payload: { title: slide.title, subtitle: slide.subtitle } }
  if (slide.kind === "body")      return { state: "body",     payload: { title: slide.title, body: slide.body } }
  if (slide.kind === "bullets")   return { state: "bullets",  payload: { title: slide.title, items: slide.bullets || [] } }
  return { state: "blank", payload: {} }
}

// ─── CCLI Footer Helper ───────────────────────────────────────────────────────

/** Generate the copyright footer string for a song item */
export function ccliFooter(item: ServiceItem): string {
  const parts: string[] = []
  if (item.copyright) parts.push(item.copyright)
  if (item.ccliNumber) parts.push(`CCLI Song #${item.ccliNumber}`)
  return parts.join(' · ')
}

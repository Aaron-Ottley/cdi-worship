// CDI Worship — 3-column operator app (left rail · workspace · live preview)
const { useState, useMemo } = React;

// ============ HELPERS ============
const TypeIcon = ({ kind, size = 14 }) => {
  const map = { song: Ic.music, scripture: Ic.book, sermon: Ic.presentation, announcement: Ic.megaphone, image: Ic.image, video: Ic.video };
  const Comp = map[kind] || Ic.list;
  return <span className={`cdi-typeicon ${kind || ""}`}>{Comp({ size })}</span>;
};

const slidesForItem = (item, data) => {
  if (!item) return [];
  if (item.type === "song") {
    return (item.sections || []).map(sec => ({
      id: `${item.id}_${sec.id}`, kind: "lyric", label: sec.label,
      text: sec.lines?.[0] || sec.label,
    }));
  }
  if (item.type === "scripture") {
    return [
      { id: `${item.id}_v1`, kind: "scripture", label: "v.28", text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.", ref: "ROMANS 8:28 — NIV" },
      { id: `${item.id}_v2`, kind: "scripture", label: "v.29", text: "For those God foreknew he also predestined to be conformed to the image of his Son, that he might be the firstborn among many brothers and sisters.", ref: "ROMANS 8:29 — NIV" },
      { id: `${item.id}_v3`, kind: "scripture", label: "v.30", text: "And those he predestined, he also called; those he called, he also justified; those he justified, he also glorified.", ref: "ROMANS 8:30 — NIV" },
    ];
  }
  if (item.type === "sermon") {
    return data.sermonSlides.map(s => ({
      id: `${item.id}_${s.id}`,
      kind: s.layout === "title" ? "title" : s.layout === "title-body" ? "body" : s.layout === "scripture" ? "scripture" : s.layout === "bullets" ? "bullets" : "blank",
      label: s.layout, title: s.title, body: s.body, bullets: s.bullets, text: s.body, ref: s.reference, subtitle: s.subtitle,
    }));
  }
  if (item.type === "announcement") {
    return data.announcements.map(s => ({
      id: `${item.id}_${s.id}`, kind: s.layout === "title" ? "title" : "body",
      label: `${s.duration}s`, title: s.title, body: s.body, subtitle: s.subtitle,
    }));
  }
  return [];
};

const slideToAud = (slide) => {
  if (!slide) return { state: "blank", payload: {} };
  if (slide.kind === "lyric") return { state: "lyric", payload: { text: slide.text } };
  if (slide.kind === "scripture") return { state: "scripture", payload: { text: slide.text, ref: slide.ref } };
  if (slide.kind === "title") return { state: "title", payload: { title: slide.title, subtitle: slide.subtitle } };
  if (slide.kind === "body") return { state: "body", payload: { title: slide.title, body: slide.body } };
  if (slide.kind === "bullets") return { state: "bullets", payload: { title: slide.title, items: slide.bullets || [] } };
  return { state: "blank", payload: {} };
};

const SlideThumbBody = ({ slide }) => {
  if (!slide) return null;
  if (slide.kind === "lyric") return <div className="tile-thumb-text">{(slide.text || "").split("\n").slice(0,3).join("\n")}</div>;
  if (slide.kind === "scripture") return <div className="tile-thumb-text" style={{textTransform:"none", fontWeight:300, letterSpacing:0}}>{(slide.text || "").slice(0, 60)}…</div>;
  if (slide.kind === "title") return <div className="tile-thumb-text">{slide.title}</div>;
  if (slide.kind === "body") return <div className="tile-thumb-text">{slide.title}</div>;
  if (slide.kind === "bullets") return <div className="tile-thumb-text">{slide.title}</div>;
  return null;
};

// ============ HEADER + STATUS ============
const Header = ({ data, mode, setMode }) => (
  <header className="cdi-header">
    <div className="brand">
      <BrandFlame size={22}/>
      <div>CHAMPION DYNAMICS<span className="sub">CDI WORSHIP</span></div>
    </div>
    <div className="title">
      {data.setlistName}
      <span className="meta">7 items · 38 slides · auto-saved 2m ago</span>
    </div>
    <div className="right">
      <div className="tb-mode">
        <button className={mode === "build" ? "active" : ""} onClick={() => setMode("build")}>Build</button>
        <button className={`live ${mode === "live" ? "active" : ""}`} onClick={() => setMode("live")}>Live</button>
      </div>
      <button className="btn btn-icon" title="Settings">{Ic.settings({size:15})}</button>
    </div>
  </header>
);

const StatusBar = ({ live, ccli, version }) => (
  <footer className="cdi-status">
    <span><span className="cdi-status-dot warn"/>{ccli}</span>
    <span><span className="cdi-status-dot"/>Projector: connected · Display 2</span>
    <span><span className="cdi-status-dot"/>Library: 184 songs synced</span>
    <span className="cdi-status-spacer"/>
    <span>{live ? <><span className="cdi-status-dot" style={{background:"#F97316"}}/>Live: {live}</> : "Standby"}</span>
    <span style={{opacity:0.55}}>{version}</span>
  </footer>
);

// ============ LEFT RAIL ============
const RAIL = [
  { id: "setlist", label: "Setlist", icon: Ic.list },
  { id: "songs", label: "Songs", icon: Ic.music },
  { id: "scripture", label: "Scripture", icon: Ic.book },
  { id: "sermon", label: "Sermon", icon: Ic.presentation },
  { id: "announce", label: "Announce", icon: Ic.megaphone },
  { id: "media", label: "Media", icon: Ic.image },
];
const Rail = ({ active, setActive }) => (
  <nav className="rail">
    {RAIL.map(r => {
      const I = r.icon;
      return (
        <button key={r.id} className={`rail-btn ${active === r.id ? "active" : ""}`} onClick={() => setActive(r.id)}>
          <I size={20}/>
          <span className="label">{r.label}</span>
        </button>
      );
    })}
    <div className="rail-spacer"/>
    <button className={`rail-btn ${active === "settings" ? "active" : ""}`} onClick={() => setActive("settings")}>
      {Ic.settings({size:20})}
      <span className="label">Settings</span>
    </button>
  </nav>
);

// ============ LIVE PREVIEW (right column, always-on) ============
const LivePreview = ({ liveSlide, liveLabel, isLive, blank, logo }) => {
  const ap = blank ? { state:"blank", payload:{} } : logo ? { state:"logo", payload:{} } : slideToAud(liveSlide);
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  return (
    <aside className="live-col">
      <div className="live-head">
        <span className="timestamp">{time} · CT</span>
        <span className={`indicator ${isLive ? "on" : ""}`}>
          <span className="dot"/>{isLive ? "ON AIR" : "STANDBY"}
        </span>
      </div>
      <div className="live-body">
        <div className="live-screen">
          <AudienceOutput state={ap.state} payload={ap.payload} bg="none"/>
        </div>
        <div className="live-now">
          <span className="label">Now Live</span>
          <span className="value">{liveLabel || "Nothing on screen"}</span>
        </div>
        <div className="live-actions">
          <button className="btn">← Previous <span className="kbd">←</span></button>
          <button className="btn">Next → <span className="kbd">Space</span></button>
        </div>
        <div className="live-controls-row">
          <button className="btn">Black <span className="kbd">B</span></button>
          <button className="btn">Logo <span className="kbd">L</span></button>
          <button className="btn">Clear <span className="kbd">Esc</span></button>
        </div>
      </div>
    </aside>
  );
};

// ============ SCREEN: SETLIST BUILDER ============
const SetlistScreen = ({ data, service, selectedItemId, setSelectedItemId, liveItemId, liveSlideId, onSendToLive }) => {
  const selected = service.find(s => s.id === selectedItemId);
  const slides = useMemo(() => slidesForItem(selected, data), [selected, data]);
  return (
    <>
      <div className="work-head">
        <div>
          <h1>Setlist Builder</h1>
          <div className="subtitle">{service.length} items · drag to reorder · double-click a section to send live</div>
        </div>
        <div className="head-actions">
          <button className="btn"><span style={{display:"inline-flex"}}>{Ic.plus({size:13})}</span> Add item</button>
          <button className="btn">Notes</button>
          <button className="btn btn-primary">Send to projector</button>
        </div>
      </div>
      <div className="work-body">
        <div className="setlist-grid">
          <div className="panel">
            <div className="panel-head">
              <span>Service items · {service.length}</span>
              <div className="actions">
                <button className="btn btn-ghost" style={{height:24, fontSize:11}}>Reorder</button>
              </div>
            </div>
            <div className="panel-body">
              {service.map((item, i) => {
                const isSel = item.id === selectedItemId;
                const isLive = item.id === liveItemId;
                return (
                  <div key={item.id}
                    className={`svc-row ${isSel ? "selected" : ""} ${isLive ? "live" : ""}`}
                    onClick={() => setSelectedItemId(item.id)}>
                    <span className="grip">{Ic.grip({size:11})}</span>
                    <span className="num">{i+1}</span>
                    <TypeIcon kind={item.type} size={13}/>
                    <div>
                      <div style={{fontWeight: isSel ? 600 : 500}}>{item.title}</div>
                      {(item.author || item.notes || item.reference) && (
                        <div className="meta">{[item.author, item.reference, item.notes].filter(Boolean).join(" · ")}</div>
                      )}
                    </div>
                    <div style={{display:"flex", gap:6, alignItems:"center"}}>
                      {isLive && <span className="tag" style={{background:"var(--flame-soft)", color:"var(--flame)"}}>● LIVE</span>}
                      <span className="tag">{slidesForItem(item, data).length}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <span>Sections · {selected?.title || "—"}</span>
              <div style={{display:"flex", gap:6, alignItems:"center"}}>
                <span className="kbd">↵</span><span style={{fontSize:10, color:"var(--text-muted)"}}>Live</span>
              </div>
            </div>
            <div className="panel-body">
              <div className="tile-grid">
                {slides.length === 0 && <div style={{gridColumn:"1/-1", textAlign:"center", padding:"24px", color:"var(--text-muted)", fontSize:12}}>No sections</div>}
                {slides.map(sl => {
                  const isLv = liveItemId === selectedItemId && liveSlideId === sl.id;
                  return (
                    <button key={sl.id} className={`tile ${isLv ? "live" : ""}`} onClick={() => onSendToLive(selectedItemId, sl.id)}>
                      <div className="tile-thumb"><SlideThumbBody slide={sl}/></div>
                      <div className="tile-foot">
                        <span>{sl.label}</span>
                        {isLv ? <span style={{color:"var(--flame)"}}>● LIVE</span> : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ============ SCREEN: SONG LIBRARY ============
const SongsScreen = ({ data }) => {
  const [sel, setSel] = useState("l1");
  const [q, setQ] = useState("");
  const filtered = data.songLibrary.filter(s => !q || s.title.toLowerCase().includes(q.toLowerCase()) || s.author.toLowerCase().includes(q.toLowerCase()));
  const song = data.songLibrary.find(s => s.id === sel);
  const sections = song ? data.setlist.find(it => it.title === song.title)?.sections : null;
  const fakeSections = sections || [
    { id: "v1", label: "Verse 1" },{ id: "c1", label: "Chorus" },{ id: "v2", label: "Verse 2" },{ id: "c2", label: "Chorus" },{ id: "br", label: "Bridge" },{ id: "out", label: "Outro" },
  ];
  return (
    <>
      <div className="work-head">
        <div>
          <h1>Song Library</h1>
          <div className="subtitle">{data.songLibrary.length} songs · CCLI logged automatically when sent live</div>
        </div>
        <div className="head-actions">
          <button className="btn">Import…</button>
          <button className="btn btn-primary">Add song</button>
        </div>
      </div>
      <div className="work-body">
        <div className="split-2">
          <div className="panel">
            <div className="panel-head" style={{padding:"6px var(--s-3)"}}>
              <div className="search" style={{flex:1}}>
                <span className="ico">{Ic.search({size:13})}</span>
                <input className="input" style={{height:26, fontSize:12}} placeholder="Search title or author" value={q} onChange={e=>setQ(e.target.value)}/>
              </div>
            </div>
            <div className="panel-body">
              {filtered.map(s => (
                <div key={s.id} className={`song-list-row ${sel === s.id ? "selected" : ""}`} onClick={()=>setSel(s.id)}>
                  <div>
                    <div style={{fontWeight: sel === s.id ? 600 : 500}}>{s.title}</div>
                    <div className="meta">{s.author}</div>
                  </div>
                  <span className="key">{s.key} · {s.tempo}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="detail-head">
              <h2>{song?.title}</h2>
              <div className="meta">{song?.author}</div>
              <div className="detail-meta-row">
                <span>Key<strong>{song?.key}</strong></span>
                <span>Tempo<strong>{song?.tempo} bpm</strong></span>
                <span>Sections<strong>{song?.sections}</strong></span>
                <span>Last used<strong>{song?.lastUsed}</strong></span>
              </div>
            </div>
            <div className="panel-body" style={{padding:"var(--s-5)"}}>
              <div style={{font: "600 10px/1 var(--font-ui)", letterSpacing:"0.14em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:12}}>Sections preview</div>
              <div className="tile-grid" style={{padding:0}}>
                {fakeSections.map((sec) => (
                  <div key={sec.id} className="tile">
                    <div className="tile-thumb">
                      <div className="tile-thumb-text">{sec.label}</div>
                    </div>
                    <div className="tile-foot"><span>{sec.label}</span><span>16:9</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ============ SCREEN: SCRIPTURE ============
const ScriptureScreen = ({ data }) => {
  const [testament, setTestament] = useState("NT");
  const [book, setBook] = useState("Romans");
  const [chapter, setChapter] = useState(8);
  const [vStart, setVStart] = useState(28);
  const [vEnd, setVEnd] = useState(30);
  const [translation, setTranslation] = useState("NIV");
  const books = data.bible[testament];
  return (
    <>
      <div className="work-head">
        <div>
          <h1>Scripture</h1>
          <div className="subtitle">Pick a passage and add to setlist</div>
        </div>
        <div className="head-actions">
          <div className="seg">
            {["NIV","NKJV","ESV","KJV","NLT"].map(t => (
              <button key={t} className={translation === t ? "active" : ""} onClick={()=>setTranslation(t)}>{t}</button>
            ))}
          </div>
          <button className="btn btn-primary">Add to setlist</button>
        </div>
      </div>
      <div className="work-body">
        <div className="scripture-step">
          <div className="seg" style={{marginBottom:14}}>
            <button className={testament === "OT" ? "active" : ""} onClick={()=>setTestament("OT")}>Old Testament</button>
            <button className={testament === "NT" ? "active" : ""} onClick={()=>setTestament("NT")}>New Testament</button>
          </div>
          <span className="label">Book</span>
          <div className="book-grid">
            {books.map(b => (
              <button key={b} className={`book-btn ${b === book ? "selected" : ""}`} onClick={()=>setBook(b)}>{b}</button>
            ))}
          </div>
        </div>

        <div className="scripture-step">
          <span className="label">{book} · Chapter</span>
          <div className="chapter-grid">
            {Array.from({length: 16}).map((_, i) => {
              const n = i+1;
              return <button key={n} className={`chapter-btn ${chapter === n ? "selected" : ""}`} onClick={()=>setChapter(n)}>{n}</button>;
            })}
          </div>
        </div>

        <div className="scripture-step">
          <span className="label">{book} {chapter} · Verses</span>
          <div className="verse-grid">
            {Array.from({length: 39}).map((_, i) => {
              const n = i+1;
              const inRange = n >= vStart && n <= vEnd;
              const isStart = n === vStart, isEnd = n === vEnd;
              return (
                <button key={n}
                  className={`chapter-btn ${inRange ? "range" : ""} ${isStart || isEnd ? "selected" : ""}`}
                  onClick={()=> { if (n < vStart) setVStart(n); else setVEnd(n); }}>{n}</button>
              );
            })}
          </div>
        </div>

        <div style={{marginTop:24, padding:"16px 20px", border:"1px solid var(--border)", borderRadius:6, background:"var(--surface)", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <div style={{font:"600 10px/1 var(--font-ui)", letterSpacing:"0.14em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:6}}>Selection</div>
            <div style={{fontSize:15, fontWeight:500}}>{book} {chapter}:{vStart}{vEnd !== vStart ? `–${vEnd}` : ""} · {translation}</div>
          </div>
          <button className="btn btn-flame">Send first verse live</button>
        </div>
      </div>
    </>
  );
};

// ============ SCREEN: SERMON / ANNOUNCEMENT EDITOR ============
const SlideEditor = ({ data, kind = "sermon" }) => {
  const slides = kind === "sermon" ? data.sermonSlides : data.announcements;
  const [sel, setSel] = useState(slides[0].id);
  const slide = slides.find(s => s.id === sel);
  const ap = slideToAud({
    kind: slide.layout === "title" ? "title" : slide.layout === "title-body" ? "body" : slide.layout === "scripture" ? "scripture" : slide.layout === "bullets" ? "bullets" : "blank",
    title: slide.title, body: slide.body, bullets: slide.bullets, ref: slide.reference, subtitle: slide.subtitle, text: slide.body,
  });
  return (
    <>
      <div className="work-head">
        <div>
          <h1>{kind === "sermon" ? "Sermon Slides" : "Announcements"}</h1>
          <div className="subtitle">{slides.length} slides{kind === "announce" ? " · auto-advance enabled" : ""}</div>
        </div>
        <div className="head-actions">
          <div className="seg">
            <button className="active">Title</button><button>Title + Body</button><button>Scripture</button><button>Bullets</button><button>Blank</button>
          </div>
          <button className="btn">Duplicate</button>
          <button className="btn btn-primary">Add slide</button>
        </div>
      </div>
      <div className="work-body" style={{padding:0}}>
        <div className="editor-grid" style={{padding:"var(--s-5)"}}>
          <div className="panel">
            <div className="panel-head">
              <span>Slides</span>
              <div className="actions">
                <button className="btn btn-ghost" style={{height:22, fontSize:10}}>Reorder</button>
              </div>
            </div>
            <div className="panel-body slides-list">
              {slides.map((s, i) => (
                <div key={s.id} className={`slide-row ${sel === s.id ? "selected" : ""}`} onClick={()=>setSel(s.id)}>
                  <span className="num">{i+1}</span>
                  <div className="mini">{s.title || s.layout.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="editor-canvas">
            <div className="editor-toolbar">
              <button className="btn btn-ghost">B</button>
              <button className="btn btn-ghost"><i>I</i></button>
              <span style={{width:1, height:18, background:"var(--border-strong)", margin:"0 6px"}}/>
              <button className="btn btn-ghost">Align ←</button>
              <button className="btn btn-ghost">Align ↔</button>
              <button className="btn btn-ghost">Align →</button>
              <span style={{flex:1}}/>
              <span className="tag">{slide.layout}</span>
            </div>
            <div className="editor-canvas-body">
              <div className="editor-stage">
                <AudienceOutput state={ap.state} payload={ap.payload} bg="none"/>
              </div>
            </div>
            <div className="editor-meta">
              <div>
                <div className="form-row" style={{margin:0}}>
                  <label>Title</label>
                  <input className="input" defaultValue={slide.title || ""}/>
                </div>
                {slide.body && (
                  <div className="form-row" style={{marginTop:12}}>
                    <label>Body</label>
                    <textarea className="input" defaultValue={slide.body}/>
                  </div>
                )}
              </div>
              <div>
                <div className="form-row" style={{margin:0}}>
                  <label>Theme</label>
                  <select className="input"><option>Default Dark</option><option>Warm Sunrise</option><option>Cool Linen</option></select>
                </div>
                {kind === "announce" && (
                  <div className="form-row" style={{marginTop:12}}>
                    <label>Duration <span className="help">— seconds</span></label>
                    <input className="input" defaultValue={slide.duration}/>
                  </div>
                )}
                <div className="form-row" style={{marginTop:12}}>
                  <label>Notes</label>
                  <textarea className="input" placeholder="Operator notes…" style={{minHeight:60}}/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ============ SCREEN: MEDIA ============
const MediaScreen = ({ data }) => (
  <>
    <div className="work-head">
      <div>
        <h1>Media Library</h1>
        <div className="subtitle">Drag a tile onto a setlist item to use as its background</div>
      </div>
      <div className="head-actions">
        <div className="seg">
          <button className="active">All</button><button>Images</button><button>Videos</button>
        </div>
        <button className="btn btn-primary">Import media</button>
      </div>
    </div>
    <div className="work-body">
      <div className="media-grid">
        {data.media.map(m => (
          <div key={m.id} className="media-card">
            <div className={`thumb stripe-placeholder ${m.tone}`}>
              {m.kind === "video" && <span className="vidbadge">{m.loop ? "Loop" : "Video"}</span>}
            </div>
            <div className="label">
              <span>{m.label}</span>
              <span className="tag">{m.kind}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </>
);

// ============ SCREEN: SETTINGS ============
const SETTINGS_CATS = ["Display","CCLI","Bibles","Appearance","Shortcuts","About"];
const SettingsScreen = () => {
  const [cat, setCat] = useState("Display");
  return (
    <>
      <div className="work-head">
        <div>
          <h1>Settings</h1>
          <div className="subtitle">Configure outputs, license, and defaults</div>
        </div>
      </div>
      <div className="work-body" style={{padding:0}}>
        <div className="settings-screen">
          <nav className="settings-nav">
            {SETTINGS_CATS.map(c => (
              <button key={c} className={cat === c ? "active" : ""} onClick={()=>setCat(c)}>{c}</button>
            ))}
          </nav>
          <div className="settings-pane">
            <h2>{cat}</h2>
            {cat === "Display" && (
              <>
                <div className="form-row"><label>Audience output</label>
                  <select className="input" style={{maxWidth:360}}><option>Display 2 — 1920×1080 · 60 Hz</option><option>Display 1</option><option>Disabled</option></select>
                </div>
                <div className="form-row"><label>Stage display</label>
                  <select className="input" style={{maxWidth:360}}><option>None</option><option>Display 3</option></select>
                </div>
                <div className="form-row"><label>Output resolution</label>
                  <div className="seg"><button className="active">1920 × 1080</button><button>2560 × 1440</button><button>Custom</button></div>
                </div>
                <div className="form-row"><label>Safe area<span className="help">— margin from edges</span></label>
                  <input className="input" defaultValue="6%" style={{maxWidth:120}}/>
                </div>
                <div className="form-row"><label><input type="checkbox" defaultChecked style={{marginRight:8}}/>Mirror live preview to operator screen</label></div>
              </>
            )}
            {cat === "CCLI" && (
              <>
                <div className="form-row"><label>License number</label><input className="input" defaultValue="2114532" style={{maxWidth:240}}/></div>
                <div className="form-row"><label>Reporting period</label><div className="seg"><button className="active">Active</button><button>Closed</button></div></div>
                <div className="form-row"><label><input type="checkbox" defaultChecked style={{marginRight:8}}/>Auto-log songs sent live</label></div>
                <div className="form-row"><label>Songs reported this period<span className="help">— since Jul 1</span></label><div style={{fontSize:18, fontWeight:600}}>34</div></div>
              </>
            )}
            {cat === "Bibles" && (
              <>
                <div className="form-row"><label>Default translation</label><div className="seg"><button>NIV</button><button className="active">NKJV</button><button>ESV</button><button>KJV</button><button>NLT</button></div></div>
                <div className="form-row"><label>Verses per slide</label><input className="input" type="number" defaultValue={1} style={{maxWidth:120}}/></div>
                <div className="form-row"><label>Show reference</label><div className="seg"><button className="active">On every slide</button><button>First slide only</button><button>Off</button></div></div>
              </>
            )}
            {cat === "Appearance" && (
              <>
                <div className="form-row"><label>UI theme</label><div className="seg"><button className="active">Light</button><button>Dark</button><button>System</button></div></div>
                <div className="form-row"><label>Default slide theme</label>
                  <select className="input" style={{maxWidth:240}}><option>Default Dark</option><option>Warm Sunrise</option><option>Cool Linen</option><option>Concrete</option></select>
                </div>
              </>
            )}
            {cat === "Shortcuts" && (
              <div style={{display:"grid", gridTemplateColumns:"1fr auto", maxWidth:520, rowGap:10, columnGap:24}}>
                {[["Send to live","↵"],["Next slide","Space"],["Previous slide","←"],["Black screen","B"],["Logo hold","L"],["Show desktop","D"],["Clear live","Esc"],["Toggle Build / Live","⌘ L"],["Save service","⌘ S"]].map(([k,v])=>(
                  <React.Fragment key={k}>
                    <div style={{paddingTop:4}}>{k}</div>
                    <div><span className="kbd">{v}</span></div>
                  </React.Fragment>
                ))}
              </div>
            )}
            {cat === "About" && (
              <div style={{maxWidth:520}}>
                <div style={{display:"flex", alignItems:"center", gap:14, marginBottom:18}}>
                  <BrandFlame size={36}/>
                  <div>
                    <div style={{fontSize:18, fontWeight:600}}>CDI Worship</div>
                    <div style={{color:"var(--text-muted)", fontSize:12}}>Version 0.4.2 · Build 219</div>
                  </div>
                </div>
                <div style={{color:"var(--text-muted)", lineHeight:1.6}}>Built for Champion Dynamics International Ministries. Replaces Song Show Plus — runs your Sunday service from one screen.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

// ============ APP ============
const CDIApp = ({ initialScreen = "setlist", initialMode = "build", initialBlank = false, initialLogo = false, emptyState = null, overlay = null }) => {
  const data = window.CDI_DATA;
  const [screen, setScreen] = useState(initialScreen);
  const [mode, setMode] = useState(initialMode);
  const [service] = useState(data.setlist);
  const [selectedItemId, setSelectedItemId] = useState("s1");
  const [liveItemId, setLiveItemId] = useState("s1");
  const [liveSlideId, setLiveSlideId] = useState("s1_c1");

  const liveItem = service.find(s => s.id === liveItemId);
  const liveSlides = useMemo(() => slidesForItem(liveItem, data), [liveItem, data]);
  const liveSlide = liveSlides.find(s => s.id === liveSlideId);
  const liveLabel = liveItem ? `${liveItem.title}${liveSlide?.label ? " · " + liveSlide.label : ""}` : "";
  const isLive = !initialBlank && !initialLogo && !!liveSlide;

  const onSendToLive = (itemId, slideId) => {
    setLiveItemId(itemId); setLiveSlideId(slideId);
  };

  const renderScreen = () => {
    if (emptyState === "setlist") return <window.EmptySetlist/>;
    if (emptyState === "songs") return <window.EmptyLibrary/>;
    if (emptyState === "media") return <window.EmptyMedia/>;
    if (screen === "setlist") return <SetlistScreen data={data} service={service} selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId} liveItemId={liveItemId} liveSlideId={liveSlideId} onSendToLive={onSendToLive}/>;
    if (screen === "songs") return <SongsScreen data={data}/>;
    if (screen === "scripture") return <ScriptureScreen data={data}/>;
    if (screen === "sermon") return <SlideEditor data={data} kind="sermon"/>;
    if (screen === "announce") return <SlideEditor data={data} kind="announce"/>;
    if (screen === "media") return <MediaScreen data={data}/>;
    if (screen === "settings") return <SettingsScreen/>;
    return null;
  };

  return (
    <div className="cdi-app" style={{position:"relative"}}>
      <Header data={data} mode={mode} setMode={setMode}/>
      <div className={`cdi-body ${mode === "live" ? "live" : ""}`}>
        <Rail active={screen} setActive={setScreen}/>
        <main className="work">{renderScreen()}</main>
        <LivePreview liveSlide={liveSlide} liveLabel={liveLabel} isLive={isLive} blank={initialBlank} logo={initialLogo}/>
      </div>
      <StatusBar live={initialBlank ? "BLACK" : initialLogo ? "LOGO HOLD" : liveLabel} ccli={data.ccli} version={data.version}/>
      {overlay}
    </div>
  );
};

window.CDIApp = CDIApp;

// Audience window (full-bleed, used in canvas section 2)
const AudienceWindow = ({ state = "lyric", payload, bg = "none", title = "AUDIENCE OUTPUT" }) => {
  const defaultPayloads = {
    lyric: { text: "WAY MAKER\nMIRACLE WORKER\nPROMISE KEEPER\nLIGHT IN THE DARKNESS" },
    scripture: { text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.", ref: "ROMANS 8:28 — NIV" },
  };
  const p = payload || defaultPayloads[state] || {};
  return (
    <div style={{width:"100%", height:"100%", display:"flex", flexDirection:"column", background:"var(--bg)"}}>
      <div style={{height:32, background:"#1A1A2E", color:"rgba(255,255,255,0.55)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", fontWeight:500}}>
        {title} · DISPLAY 2 · 1920 × 1080
      </div>
      <div style={{flex:1, position:"relative", background:"var(--void)"}}>
        <AudienceOutput state={state} payload={p} bg={bg}/>
      </div>
    </div>
  );
};
window.AudienceWindow = AudienceWindow;

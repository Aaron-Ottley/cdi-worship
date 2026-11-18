// Stage Display, Command Palette overlay, and Empty State inner views.
// These are inserted into CDIApp via the emptyState/overlay props,
// so they reuse the real Header/Rail/StatusBar/LivePreview chrome.

const { useState: useStateExtras } = React;

// ============ STAGE DISPLAY ============
// Confidence monitor for the worship leader on stage. Full-bleed, dark.
const StageDisplay = ({
  songTitle = "Way Maker",
  currentLine = "WAY MAKER, MIRACLE WORKER",
  nextLine = "PROMISE KEEPER, LIGHT IN THE DARKNESS",
  sectionLabel = "Chorus 1",
  slidePos = "3 / 12",
  upNext = "Build My Life",
  countdown = "08:42",
  clock = "10:23 AM",
  message = null,
}) => (
  <div className="stage-display">
    <div className="sd-top">
      <div className="sd-meta">
        <span className="sd-tag-live">● LIVE</span>
        <span className="sd-section">{sectionLabel}</span>
        <span className="sd-pos">{slidePos}</span>
      </div>
      <div className="sd-clock">
        <div className="sd-time">{clock}</div>
        <div className="sd-countdown">{countdown}</div>
      </div>
    </div>

    <div className="sd-body">
      <div className="sd-songtitle">{songTitle}</div>
      <div className="sd-current">{currentLine}</div>
      <div className="sd-next-label">UP NEXT</div>
      <div className="sd-next">{nextLine}</div>
    </div>

    <div className="sd-bottom">
      {message ? (
        <div className="sd-message">
          <span className="sd-msg-from">{message.from}</span>
          <span className="sd-msg-text">{message.text}</span>
        </div>
      ) : <div/>}
      <div className="sd-upnext">
        <span className="sd-upnext-label">After this</span>
        <span className="sd-upnext-title">{upNext}</span>
      </div>
    </div>
  </div>
);


// ============ COMMAND PALETTE (overlay) ============
const CMD_RESULTS = [
  { group: "Songs",     icon: "♪", title: "Way Maker",            sub: "Sinach · 4 min · D",       kbd: "↵" },
  { group: "Songs",     icon: "♪", title: "Goodness of God",      sub: "Bethel Music · 5 min · A", kbd: "" },
  { group: "Songs",     icon: "♪", title: "Build My Life",        sub: "Pat Barrett · 6 min · E",  kbd: "" },
  { group: "Scripture", icon: "✝", title: "Romans 8:28",          sub: "And we know that in all things…",   kbd: "" },
  { group: "Scripture", icon: "✝", title: "Psalm 23",             sub: "The Lord is my shepherd…",           kbd: "" },
  { group: "Actions",   icon: "▶", title: "Go to Live mode",      sub: "Switch operator window",   kbd: "⌘L" },
  { group: "Actions",   icon: "■", title: "Black audience output", sub: "Hide audience screen",     kbd: "B" },
  { group: "Actions",   icon: "◉", title: "Show logo hold",       sub: "CDI brand on audience",    kbd: "L" },
  { group: "Navigate",  icon: "→", title: "Open Setlist",         sub: "Sunday Service — Nov 9",   kbd: "G S" },
  { group: "Navigate",  icon: "→", title: "Open Song Library",    sub: "All songs",                kbd: "G L" },
];

const CommandPalette = ({ query = "way" }) => {
  const filtered = query
    ? CMD_RESULTS.filter(r => (r.title + " " + r.sub).toLowerCase().includes(query.toLowerCase()))
    : CMD_RESULTS;
  const groups = {};
  filtered.forEach(r => { (groups[r.group] = groups[r.group] || []).push(r); });
  const firstGroupKey = Object.keys(groups)[0];

  return (
    <div className="cmd-overlay">
      <div className="cmd-panel">
        <div className="cmd-input-row">
          <span className="cmd-prompt">⌘K</span>
          <input className="cmd-input" defaultValue={query} placeholder="Search songs, scripture, actions…"/>
          <span className="kbd">esc</span>
        </div>
        <div className="cmd-results">
          {Object.entries(groups).map(([group, items]) => (
            <div key={group} className="cmd-group">
              <div className="cmd-group-label">{group}</div>
              {items.map((r, i) => (
                <div key={i} className={`cmd-row ${group === firstGroupKey && i === 0 ? "active" : ""}`}>
                  <span className="cmd-icon">{r.icon}</span>
                  <div className="cmd-text">
                    <div className="cmd-title">{r.title}</div>
                    <div className="cmd-sub">{r.sub}</div>
                  </div>
                  {r.kbd && <span className="kbd">{r.kbd}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="cmd-footer">
          <span><span className="kbd">↑</span><span className="kbd">↓</span> navigate</span>
          <span><span className="kbd">↵</span> open</span>
          <span><span className="kbd">⌘↵</span> send to live</span>
          <span style={{marginLeft:"auto"}}><span className="kbd">esc</span> close</span>
        </div>
      </div>
    </div>
  );
};


// ============ EMPTY STATE INNER VIEWS ============
// These render inside the existing .work container (between work-head and the rest).

const EmptySetlist = () => (
  <>
    <div className="work-head">
      <div>
        <h1>Setlist Builder</h1>
        <div className="subtitle">No service planned yet — start by adding songs, scripture, or slides</div>
      </div>
      <div className="head-actions">
        <button className="btn">Notes</button>
        <button className="btn btn-primary">Plan a service</button>
      </div>
    </div>
    <div className="work-body">
      <div className="empty-state">
        <div className="empty-illust">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <rect x="20" y="28" width="80" height="10" rx="2" stroke="#D6D6E0" strokeWidth="1.5" strokeDasharray="3 3"/>
            <rect x="20" y="46" width="80" height="10" rx="2" stroke="#D6D6E0" strokeWidth="1.5" strokeDasharray="3 3"/>
            <rect x="20" y="64" width="80" height="10" rx="2" stroke="#D6D6E0" strokeWidth="1.5" strokeDasharray="3 3"/>
            <rect x="20" y="82" width="80" height="10" rx="2" stroke="#D6D6E0" strokeWidth="1.5" strokeDasharray="3 3"/>
          </svg>
        </div>
        <div className="empty-title">Build Sunday's service</div>
        <div className="empty-sub">Drag songs, scripture, sermon slides, or announcements from the library into your setlist.</div>
        <div className="empty-actions">
          <button className="btn btn-primary">Add from Library</button>
          <button className="btn">Import last week's setlist</button>
        </div>
        <div className="empty-tips">
          <div className="empty-tip"><span className="kbd">⌘K</span><span>Open command palette</span></div>
          <div className="empty-tip"><span className="kbd">N</span><span>New blank slide</span></div>
          <div className="empty-tip"><span className="kbd">?</span><span>All shortcuts</span></div>
        </div>
      </div>
    </div>
  </>
);

const EmptyLibrary = () => (
  <>
    <div className="work-head">
      <div>
        <h1>Song Library</h1>
        <div className="subtitle">No songs yet — import your library to get started</div>
      </div>
      <div className="head-actions">
        <button className="btn">Paste lyrics</button>
        <button className="btn btn-primary">Import from CCLI</button>
      </div>
    </div>
    <div className="work-body">
      <div className="empty-state">
        <div className="empty-illust">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="42" cy="78" r="10" stroke="#D6D6E0" strokeWidth="1.5"/>
            <path d="M52 78V32l36-8v50" stroke="#D6D6E0" strokeWidth="1.5" strokeLinejoin="round"/>
            <circle cx="78" cy="74" r="10" stroke="#D6D6E0" strokeWidth="1.5"/>
          </svg>
        </div>
        <div className="empty-title">Your song library is empty</div>
        <div className="empty-sub">Import from CCLI SongSelect, paste lyrics, or open a SongShow Plus library to get started.</div>
        <div className="empty-actions">
          <button className="btn btn-primary">Import from CCLI</button>
          <button className="btn">Paste lyrics</button>
          <button className="btn">Open SongShow file…</button>
        </div>
      </div>
    </div>
  </>
);

const EmptyMedia = () => (
  <>
    <div className="work-head">
      <div>
        <h1>Media Library</h1>
        <div className="subtitle">No backgrounds yet — add images or videos to use as slide backgrounds</div>
      </div>
      <div className="head-actions">
        <button className="btn btn-primary">Choose files…</button>
      </div>
    </div>
    <div className="work-body">
      <div className="empty-state">
        <div className="empty-illust">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <rect x="22" y="28" width="76" height="58" rx="3" stroke="#D6D6E0" strokeWidth="1.5"/>
            <circle cx="42" cy="48" r="6" stroke="#D6D6E0" strokeWidth="1.5"/>
            <path d="M22 78l22-22 18 18 14-14 22 22" stroke="#D6D6E0" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="empty-title">No media yet</div>
        <div className="empty-sub">Drop images, videos, or backgrounds here to use them as slide backgrounds.</div>
        <div className="empty-actions">
          <button className="btn btn-primary">Choose files…</button>
          <button className="btn">Browse stock backgrounds</button>
        </div>
      </div>
    </div>
  </>
);


Object.assign(window, {
  StageDisplay,
  CommandPalette,
  EmptySetlist,
  EmptyLibrary,
  EmptyMedia,
});

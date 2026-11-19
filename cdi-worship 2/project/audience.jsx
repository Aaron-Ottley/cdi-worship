// Audience output renderer — used by both the right-column mirror AND a separate "window"
// state values: "blank" | "logo" | "lyric" | "scripture" | "title" | "body" | "bullets"
const AudienceOutput = ({ state = "lyric", payload = {}, bg = "none" }) => {
  const bgClass = bg === "none" ? "" : `has-bg ${bg}`;
  const stripeClass = bg !== "none" ? `stripe-placeholder ${bg}` : "";

  let inner = null;

  if (state === "blank") {
    inner = null;
  } else if (state === "logo") {
    inner = (
      <div className="aud-brand">
        <BrandFlame size={56} />
        <div className="word">CHAMPION DYNAMICS<span className="sub">INTERNATIONAL MINISTRIES</span></div>
      </div>
    );
  } else if (state === "lyric") {
    inner = <div className="aud-lyric">{payload.text || "WAY MAKER\nMIRACLE WORKER\nPROMISE KEEPER\nLIGHT IN THE DARKNESS"}</div>;
  } else if (state === "scripture") {
    inner = <>
      <div className="aud-scripture">{payload.text || "And we know that in all things God works for the good of those who love him, who have been called according to his purpose."}</div>
      <div className="aud-ref">{payload.ref || "ROMANS 8:28 — NIV"}</div>
    </>;
  } else if (state === "title") {
    inner = (
      <div>
        <div className="t">{payload.title || "CALLED ACCORDING TO HIS PURPOSE"}</div>
        <div className="s">{payload.subtitle || "ROMANS 8:28–30"}</div>
      </div>
    );
  } else if (state === "body") {
    inner = (
      <div>
        <div className="t">{payload.title}</div>
        <div className="b">{payload.body}</div>
      </div>
    );
  } else if (state === "bullets") {
    inner = (
      <div>
        <div className="t">{payload.title}</div>
        <ul>{(payload.items || []).map((it, i) => <li key={i}>{it}</li>)}</ul>
      </div>
    );
  }

  const stateClass = ["title","body","bullets"].includes(state)
    ? `${state}-slide` : "";

  return (
    <div className={`aud ${bgClass} ${stripeClass} ${stateClass}`}>
      {inner}
    </div>
  );
};

window.AudienceOutput = AudienceOutput;

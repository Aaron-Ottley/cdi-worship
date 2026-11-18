interface ComingSoonProps {
  title: string
  subtitle?: string
}

export default function ComingSoon({ title, subtitle }: ComingSoonProps) {
  return (
    <>
      <div className="work-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <div className="subtitle">{subtitle}</div>}
        </div>
      </div>
      <div className="work-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◦</div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Coming soon</div>
          <div style={{ fontSize: 11, marginTop: 6, letterSpacing: '0.04em' }}>
            This screen is not yet implemented
          </div>
        </div>
      </div>
    </>
  )
}

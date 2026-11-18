interface Props {
  ccli: string
  version: string
  liveLabel: string
}

export default function StatusBar({ ccli, version, liveLabel }: Props) {
  return (
    <footer className="cdi-status">
      <span><span className="cdi-status-dot warn" />{ccli}</span>
      <span><span className="cdi-status-dot" />Projector: connected · Display 2</span>
      <span><span className="cdi-status-dot" />Library: 184 songs synced</span>
      <span className="cdi-status-spacer" />
      <span>
        {liveLabel
          ? <><span className="cdi-status-dot" style={{ background: '#F97316' }} />Live: {liveLabel}</>
          : 'Standby'}
      </span>
      <span style={{ opacity: 0.55 }}>{version}</span>
    </footer>
  )
}

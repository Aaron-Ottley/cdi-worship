import OperatorApp from './operator/OperatorApp'
import AudienceApp from './audience/AudienceApp'
import type { WindowKind } from '../../shared/ipc'

/**
 * Window router — main process loads the same index.html with a hash
 * (#operator / #audience / #confidence) so this component knows which app to render.
 */
function App(): React.JSX.Element {
  const kind = resolveWindowKind()

  if (kind === 'audience') return <AudienceApp />
  if (kind === 'confidence') return <AudienceApp /> // Phase 7: dedicated ConfidenceApp
  return <OperatorApp />
}

function resolveWindowKind(): WindowKind {
  const hash = window.location.hash.replace('#', '')
  if (hash === 'audience' || hash === 'confidence' || hash === 'operator') return hash
  return 'operator'
}

export default App

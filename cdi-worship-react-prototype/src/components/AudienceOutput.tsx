import { BrandFlame } from '../icons'
import type { AudState } from '../types'

interface Props {
  state?: AudState
  payload?: Record<string, string | string[] | undefined>
  bg?: 'none' | 'warm' | 'cool' | 'neutral'
}

export default function AudienceOutput({ state = 'lyric', payload = {}, bg = 'none' }: Props) {
  const bgClass = bg === 'none' ? '' : `has-bg ${bg}`
  const stripeClass = bg !== 'none' ? `stripe-placeholder ${bg}` : ''
  const stateClass = ['title', 'body', 'bullets'].includes(state) ? `${state}-slide` : ''

  let inner = null

  if (state === 'blank') {
    inner = null
  } else if (state === 'logo') {
    inner = (
      <div className="aud-brand">
        <BrandFlame size={56} />
        <div className="word">CHAMPION DYNAMICS<span className="sub">INTERNATIONAL MINISTRIES</span></div>
      </div>
    )
  } else if (state === 'lyric') {
    const text = payload.text as string || 'WAY MAKER\nMIRACLE WORKER\nPROMISE KEEPER\nLIGHT IN THE DARKNESS'
    inner = <div className="aud-lyric">{text}</div>
  } else if (state === 'scripture') {
    const text = payload.text as string || 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.'
    const ref = payload.ref as string || 'ROMANS 8:28 — NIV'
    inner = <>
      <div className="aud-scripture">{text}</div>
      <div className="aud-ref">{ref}</div>
    </>
  } else if (state === 'title') {
    inner = (
      <div>
        <div className="t">{payload.title as string || 'CALLED ACCORDING TO HIS PURPOSE'}</div>
        <div className="s">{payload.subtitle as string || 'ROMANS 8:28–30'}</div>
      </div>
    )
  } else if (state === 'body') {
    inner = (
      <div>
        <div className="t">{payload.title as string}</div>
        <div className="b">{payload.body as string}</div>
      </div>
    )
  } else if (state === 'bullets') {
    const items = (payload.items as string[]) || []
    inner = (
      <div>
        <div className="t">{payload.title as string}</div>
        <ul>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
      </div>
    )
  }

  return (
    <div className={`aud ${bgClass} ${stripeClass} ${stateClass}`.trim()}>
      {inner}
    </div>
  )
}

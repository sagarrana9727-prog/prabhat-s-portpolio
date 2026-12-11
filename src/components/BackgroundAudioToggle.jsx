import { Music2 } from 'lucide-react'

export function BackgroundAudioToggle({ status, onToggle }) {
  const isPlaying = status === 'playing'
  const isOff = status === 'off' || status === 'blocked'
  const label = status === 'blocked'
    ? 'Start background audio'
    : status === 'error'
      ? 'Retry background audio'
      : isPlaying
        ? 'Turn background audio off'
        : 'Turn background audio on'

  return (
    <button
      className={`background-audio-toggle${isOff ? ' is-off' : ''}`}
      type="button"
      aria-label={label}
      aria-pressed={isPlaying}
      title={label}
      onClick={onToggle}
    >
      <Music2 size={12} aria-hidden="true" />
    </button>
  )
}

import { Music2 } from 'lucide-react'

export function BackgroundAudioToggle({ status, onToggle }) {
  const isPlaying = status === 'playing'
  const label = status === 'blocked'
    ? 'Start background audio'
    : status === 'error'
      ? 'Retry background audio'
      : isPlaying
        ? 'Turn background audio off'
        : 'Turn background audio on'

  return (
    <button
      className="background-audio-toggle"
      type="button"
      aria-label={label}
      aria-pressed={isPlaying}
      title={label}
      onClick={onToggle}
    >
      <Music2 size={15} aria-hidden="true" />
    </button>
  )
}

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Crown, Heart, Music2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import './App.css'
import raju1 from './assets/IMG-20261205-WA0027.jpg'
import raju2 from './assets/IMG-20261205-WA0030_1797245983347.jpg'
import raju3 from './assets/IMG-20261205-WA0034.jpg'
import raju4 from './assets/IMG-20261205-WA0037.jpg'
import raju5 from './assets/IMG-20261205-WA0038.jpg'
import raju6 from './assets/IMG-20261208-WA0029_1797245982919.jpg'
import raju7 from './assets/IMG_20261205_185634.jpg'
import desertBack from './assets/imag2.jpeg'
import desertSmile from './assets/image.png'
import desertPortrait from './assets/image3.png'
import songOneAudio from './assets/music/song1.mp3'
import songTwoAudio from './assets/music/song2.mp3'
import ammaCheppindhiAudio from './assets/music/amma_cheppindhi.mp3'
import malareAudio from './assets/music/malare.mp3'

const memories: { src: string; alt: string; label: string; portrait?: boolean }[] = [
  { src: raju3, alt: 'Raju at a green mountain viewpoint', label: 'The view' },
  { src: raju2, alt: 'Raju smiling beside the lake', label: 'The smile' },
  { src: raju5, alt: 'Raju holding a baby', label: 'The kind heart' },
  { src: raju1, alt: 'Raju at the waterfall viewpoint', label: 'The journey' },
  { src: raju4, alt: 'Raju by a beautiful waterfall', label: 'The adventure' },
  { src: raju6, alt: 'Raju in a dark shirt near a building', label: 'The calm moments' },
  { src: raju7, alt: 'Raju enjoying the beach', label: 'The carefree days' },
  { src: desertBack, alt: 'Raju looking out across the desert', label: 'Desert days' },
  { src: desertSmile, alt: 'Raju smiling in the desert', label: 'A sunny memory', portrait: true },
  { src: desertPortrait, alt: 'Raju holding a bird in the desert', label: 'A desert encounter', portrait: true },
]

const starField = Array.from({ length: 90 }, (_, index) => ({
  id: index,
  left: (index * 37) % 100,
  top: (index * 61) % 100,
  size: index % 11 === 0 ? 3 : index % 4 === 0 ? 2 : 1,
  delay: (index % 9) * 0.45,
  duration: 2.5 + (index % 6),
}))

const shootingStars = [18, 43, 68].map((left, index) => ({
  id: index,
  left,
  top: 8 + index * 18,
  delay: index * 3.2,
}))

const cakeAmbientParticles = Array.from({ length: 18 }, (_, index) => ({
  left: (index * 59) % 100,
  delay: -((index * 7) % 13) / 2,
  duration: 7 + (index % 5),
}))

const cakeLyrics = [
  'కోరికే పడుకుంటున్నా,',
  'నూరేళ్లు జరపాలని',
  'నువ్వు పుట్టిన రోజుని.',
  'హ్యాపీ బర్త్‌డే టు యు,',
  'హ్యాపీ బర్త్‌డే టు యు,',
  'హ్యాపీ బర్త్‌డే చిన్ని కన్నా...',
  'హ్యాపీ బర్త్‌డే టు యు.',
]

const cakeTimeline = {
  candleStart: 2000,
  glowDim: 3000,
  celebration: 4000,
  reveal: 5000,
  complete: 6000,
  musicFade: 2000,
}

type CakeStage = 'idle' | 'cutting' | 'candles' | 'dark' | 'celebration' | 'revealed'

const songs = {
  song1: { src: songOneAudio, title: 'Song 1' },
  song2: { src: songTwoAudio, title: 'Song 2' },
  amma: { src: ammaCheppindhiAudio, title: 'Amma Cheppindhi' },
  malare: { src: malareAudio, title: 'Malare' },
} as const

type SongId = keyof typeof songs

function App() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeSong, setActiveSong] = useState<SongId>('song2')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [isCakeCut, setIsCakeCut] = useState(false)
  const [cakeStage, setCakeStage] = useState<CakeStage>('idle')
  const [cakeSequenceId, setCakeSequenceId] = useState(0)
  const [isCakeSequenceRunning, setIsCakeSequenceRunning] = useState(false)
  const [hasCakeRevealed, setHasCakeRevealed] = useState(false)
  const [cakeHint, setCakeHint] = useState('The candles are all yours.')
  const [isCakeMusicActive, setIsCakeMusicActive] = useState(false)
  const [cakeLyricIndex, setCakeLyricIndex] = useState(0)
  const [isMusicMuted, setIsMusicMuted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const trackRequestRef = useRef(0)
  const cakeTimelineTimeoutsRef = useRef<number[]>([])
  const cakeSequenceActiveRef = useRef(false)
  const volumeFadeFrameRef = useRef<number | null>(null)

  const playTrack = useCallback(async (trackId: SongId, options: { volume?: number; restart?: boolean } = {}) => {
    const audio = audioRef.current
    if (!audio) return

    if (volumeFadeFrameRef.current !== null) {
      window.cancelAnimationFrame(volumeFadeFrameRef.current)
      volumeFadeFrameRef.current = null
    }

    const requestId = ++trackRequestRef.current
    const track = songs[trackId]
    const source = new URL(track.src, window.location.href).href
    const isSameSource = audio.src === source
    if (!isSameSource) {
      audio.pause()
      audio.src = track.src
      audio.load()
    } else if (options.restart) {
      audio.currentTime = 0
    }
    audio.volume = options.volume ?? (isSameSource ? audio.volume : 1)
    setActiveSong(trackId)

    try {
      await audio.play()
      if (requestId === trackRequestRef.current) setAudioError('')
    } catch (error) {
      if (requestId !== trackRequestRef.current) return
      setIsPlaying(false)
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setAudioError('Autoplay was blocked. Tap Play music to start.')
        return
      }
      console.error('Could not play music', { track: track.title, error })
      setAudioError('Could not play music. Please try again.')
    }
  }, [])

  const fadeMusicTo = useCallback((targetVolume: number, duration: number) => {
    const audio = audioRef.current
    if (!audio) return

    const startingVolume = audio.volume
    const startedAt = performance.now()
    const updateVolume = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const easedProgress = progress * progress * (3 - 2 * progress)
      audio.volume = startingVolume + (targetVolume - startingVolume) * easedProgress
      if (progress < 1) {
        volumeFadeFrameRef.current = window.requestAnimationFrame(updateVolume)
      } else {
        volumeFadeFrameRef.current = null
      }
    }

    volumeFadeFrameRef.current = window.requestAnimationFrame(updateVolume)
  }, [])

  const pauseMusic = useCallback(() => {
    trackRequestRef.current += 1
    if (volumeFadeFrameRef.current !== null) {
      window.cancelAnimationFrame(volumeFadeFrameRef.current)
      volumeFadeFrameRef.current = null
    }
    audioRef.current?.pause()
  }, [])

  const openCelebration = useCallback((trackId: SongId = 'song1') => {
    setIsCelebrationOpen(true)
    void playTrack(trackId)
  }, [playTrack])

  const closeCelebration = useCallback(() => {
    setIsCelebrationOpen(false)
    void playTrack('song2')
  }, [playTrack])

  useEffect(() => {
    const audio = audioRef.current
    const frameId = window.requestAnimationFrame(() => {
      void playTrack('song2')
    })
    return () => {
      trackRequestRef.current += 1
      window.cancelAnimationFrame(frameId)
      cakeTimelineTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
      if (volumeFadeFrameRef.current !== null) window.cancelAnimationFrame(volumeFadeFrameRef.current)
      audio?.pause()
    }
  }, [playTrack])

  useEffect(() => {
    if (
      !isCakeMusicActive
      || !isPlaying
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    const lyricIntervalId = window.setInterval(() => {
      setCakeLyricIndex((index) => (index + 1) % cakeLyrics.length)
    }, 3600)

    return () => window.clearInterval(lyricIntervalId)
  }, [cakeSequenceId, isCakeMusicActive, isPlaying])

  useEffect(() => {
    const handleHash = () => {
      const sectionId = window.location.hash === '#memories' ? 'gallery' : 'top'
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    }
    window.addEventListener('hashchange', handleHash)
    if (window.location.hash) window.requestAnimationFrame(handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isCelebrationOpen) {
        closeCelebration()
        return
      }
      if (lightboxIndex === null) return
      if (event.key === 'Escape') setLightboxIndex(null)
      if (event.key === 'ArrowRight') setLightboxIndex((lightboxIndex + 1) % memories.length)
      if (event.key === 'ArrowLeft') setLightboxIndex((lightboxIndex - 1 + memories.length) % memories.length)
    }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = lightboxIndex !== null || isCelebrationOpen ? 'hidden' : ''
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [closeCelebration, isCelebrationOpen, lightboxIndex])

  const openPage = (nextPage: 'celebrate' | 'memories') => {
    const sectionId = nextPage === 'celebrate' ? 'top' : 'gallery'
    if (window.location.hash === `#${nextPage}`) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.location.hash = nextPage
    }
  }

  const runCakeSequence = () => {
    if (cakeSequenceActiveRef.current) return
    cakeSequenceActiveRef.current = true
    setCakeLyricIndex(0)
    cakeTimelineTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
    cakeTimelineTimeoutsRef.current = []
    setCakeSequenceId((sequenceId) => sequenceId + 1)
    setIsCakeCut(true)
    setIsCakeSequenceRunning(true)
    setCakeHint('Make a wish...')
    setIsCakeMusicActive(true)

    // 0s: start Amma Cheppindhi quietly and fade it to half volume over two seconds.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setCakeStage(prefersReducedMotion ? 'revealed' : 'cutting')
    void playTrack('amma', { volume: prefersReducedMotion ? 0.5 : 0, restart: true })

    if (prefersReducedMotion) {
      setHasCakeRevealed(true)
      setIsCakeSequenceRunning(false)
      cakeSequenceActiveRef.current = false
      return
    }

    fadeMusicTo(0.5, cakeTimeline.musicFade)

    // 2s: the flames flicker, then go out one by one.
    cakeTimelineTimeoutsRef.current.push(window.setTimeout(() => setCakeStage('candles'), cakeTimeline.candleStart))
    // 3s: hold the scene in darkness before the celebration.
    cakeTimelineTimeoutsRef.current.push(window.setTimeout(() => setCakeStage('dark'), cakeTimeline.glowDim))
    // 4s: release the gold-and-rose burst.
    cakeTimelineTimeoutsRef.current.push(window.setTimeout(() => setCakeStage('celebration'), cakeTimeline.celebration))
    // 5s: move the cake aside and reveal the message card.
    cakeTimelineTimeoutsRef.current.push(window.setTimeout(() => {
      setCakeStage('revealed')
      setHasCakeRevealed(true)
    }, cakeTimeline.reveal))
    cakeTimelineTimeoutsRef.current.push(window.setTimeout(() => {
      setIsCakeSequenceRunning(false)
      cakeSequenceActiveRef.current = false
      cakeTimelineTimeoutsRef.current = []
    }, cakeTimeline.complete))
  }

  return (
    <main className="cinematic-app celebrate-view">
      <div className="sky-base" aria-hidden="true" />
      <div className="nebula nebula-one" aria-hidden="true" />
      <div className="nebula nebula-two" aria-hidden="true" />
      {starField.map((star) => (
        <span
          className="sky-star"
          aria-hidden="true"
          key={star.id}
          style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s`, animationDuration: `${star.duration}s` }}
        />
      ))}
      {shootingStars.map((star) => (
        <span className="shooting-star" aria-hidden="true" key={star.id} style={{ left: `${star.left}%`, top: `${star.top}%`, animationDelay: `${star.delay}s` }} />
      ))}
      <nav className="nav" aria-label="Main navigation">
        <button className="brand" type="button" onClick={() => openPage('celebrate')} aria-label="Raju's birthday home">
          <Crown aria-hidden="true" size={30} strokeWidth={1.8} />
          <span className="brand-age" aria-hidden="true">30</span>
        </button>
        <div className="birthday-ticker" role="region" aria-label="Birthday breaking news">
          <div className="ticker-badge" aria-hidden="true">
            <span className="ticker-live-dot" />
            <span>LIVE</span>
          </div>
          <div className="ticker-viewport" tabIndex={0} aria-label="Birthday announcement">
            <div className="ticker-track" aria-hidden="true">
              {[0, 1].map((group) => (
                <div className="ticker-group" key={group}>
                  {[0, 1].map((item) => (
                    <div className="ticker-item" key={item}>
                      <p className="ticker-headline">
                        <span>🚨 BREAKING NEWS: Raju has officially upgraded to </span>
                        <strong>Version 30.0!</strong>
                        <span> 🎂</span>
                      </p>
                      <span className="ticker-separator">✦</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="ticker-sr-only">🚨 BREAKING NEWS: Raju has officially upgraded to Version 30.0! 🎂</p>
        </div>
        <button
          className="music-pill"
          type="button"
          onClick={() => {
            if (isPlaying) pauseMusic()
            else void playTrack(activeSong)
          }}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}<span>{isPlaying ? 'Pause music' : 'Play music'}</span>
        </button>
        {audioError && <span className="music-error" role="status" aria-live="polite">{audioError}</span>}
      </nav>
      <audio
        ref={audioRef}
        loop
        muted={isMusicMuted}
        preload="auto"
        onPlay={() => {
          setIsPlaying(true)
          setAudioError('')
        }}
        onPause={() => setIsPlaying(false)}
        onError={(event) => {
          console.error('Could not load soundtrack', event.currentTarget.error)
          setIsPlaying(false)
          setAudioError('The music file could not be loaded.')
        }}
      />

      <section
        className="hero"
        id="top"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(12, 22, 36, .76) 0%, rgba(12, 22, 36, .56) 36%, rgba(12, 22, 36, .1) 72%), linear-gradient(0deg, rgba(8, 15, 25, .22), transparent 38%), url(${raju3})`,
        }}
      >
        <div className="hero-copy">
          <p className="eyebrow">Best wishes to you on your special day! </p>
          <h1>Happy<br />Birthday,<br /><em>Raju!</em></h1>
          <p className="hero-note">Here's to many more beautiful years filled with happiness, endless joy, and countless reasons to celebrate.</p>
          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={() => openCelebration()}><Heart size={16} fill="currentColor" />It's your day</button>
            <button
              className="secondary-action"
              type="button"
              onClick={() => {
                openPage('memories')
                void playTrack('malare')
              }}
            >
              <Play size={15} fill="currentColor" />Party more
            </button>
          </div>
        </div>
      </section>

      {isCelebrationOpen && (
        <section
          className="celebration-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          aria-describedby="celebration-message"
        >
          <div className="celebration-fireworks" aria-hidden="true">
            <span className="celebration-firework celebration-firework-one" />
            <span className="celebration-firework celebration-firework-two" />
          </div>
          <div className="celebration-confetti" aria-hidden="true">
            {Array.from({ length: 28 }, (_, index) => (
              <span
                key={index}
                style={{
                  left: `${(index * 47) % 100}%`,
                  animationDelay: `${(index % 8) * -0.7}s`,
                  animationDuration: `${5 + (index % 5)}s`,
                }}
              />
            ))}
          </div>
          <div className="celebration-card">
            <button className="celebration-close" type="button" onClick={closeCelebration} aria-label="Close celebration" autoFocus>
              <X size={22} />
            </button>
            <div className="celebration-portrait" aria-hidden="true">
              <span className="celebration-balloon celebration-balloon-gold" />
              <span className="celebration-balloon celebration-balloon-purple" />
              <img src={desertSmile} alt="" />
              <div className="celebration-gifts">
                <span className="celebration-gift-small" />
                <span className="celebration-gift-large" />
              </div>
              <Sparkles className="celebration-portrait-sparkle" size={30} />
            </div>
            <div className="celebration-content">
              <Sparkles className="celebration-sparkle" size={34} aria-hidden="true" />
              <p className="celebration-kicker">Today is all about you</p>
              <h2 id="celebration-title"><span>Happy</span><span>Birthday,</span><em>Raju!</em></h2>
              <p className="celebration-message" id="celebration-message">
                May this new chapter bring you beautiful surprises, unforgettable adventures, and all the
                happiness you so freely give to others. Happy 30th birthday — this celebration is all yours.
              </p>
              <button
                className="celebration-music"
                type="button"
                onClick={() => {
                  if (isPlaying) pauseMusic()
                  else void playTrack(activeSong)
                }}
                aria-pressed={isPlaying}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
                {isPlaying ? 'Pause music' : 'Play music'}
                <Music2 size={17} />
              </button>
              <p className="celebration-audio-status" aria-live="polite">
                {audioError || (
                  isPlaying
                    ? activeSong === 'song1'
                      ? 'A little birthday tune, just for you'
                      : activeSong === 'amma'
                        ? 'Amma Cheppindhi is playing for you'
                        : 'Background music is playing'
                    : 'Music is paused'
                )}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="gallery-showcase" id="gallery">
        <div className="gallery-copy">
          <h2>Not just photographs,<br /><em>little pieces of life.</em></h2>
          <p className="gallery-description">Each frame holds a smile, a story, and a memory worth keeping.</p>
        </div>
        <div className="gallery-film">
          <div
            className="reel-word-strip reel-word-strip-top"
            role="img"
            aria-label="Happy birthday Raju. Keep smiling. Enjoy every moment."
          >
            <div className="reel-word-track reel-word-track-top" aria-hidden="true">
              {[0, 1].map((copy) => (
                <span className="reel-word-group" key={copy}>
                  <span>Happy birthday Raju</span><i>·</i>
                  <span>Keep smiling</span><i>·</i>
                  <span>Enjoy every moment</span><i>·</i>
                </span>
              ))}
            </div>
          </div>
          <div
            className="filmstrip-viewport"
            role="region"
            aria-label="Continuously moving photo reel"
            tabIndex={0}
          >
            <div className="filmstrip-track">
              {[false, true].map((isCopy) => (
                <div className={`filmstrip-set${isCopy ? ' filmstrip-set-copy' : ''}`} key={isCopy ? 'copy' : 'original'} aria-hidden={isCopy || undefined}>
                  <span className="filmstrip-holes filmstrip-holes-top" />
                  <span className="filmstrip-holes filmstrip-holes-bottom" />
                  {memories.map((memory, index) => (
                    isCopy ? (
                      <button
                        className="film-frame"
                        type="button"
                        key={memory.label}
                        tabIndex={-1}
                        onClick={() => setLightboxIndex(index)}
                      >
                        <img className={memory.portrait ? 'film-photo-portrait' : undefined} src={memory.src} alt="" />
                      </button>
                    ) : (
                      <button
                        className="film-frame"
                        type="button"
                        key={memory.label}
                        onClick={() => setLightboxIndex(index)}
                        aria-label={`Open photo ${index + 1}: ${memory.label}`}
                      >
                        <img className={memory.portrait ? 'film-photo-portrait' : undefined} src={memory.src} alt={memory.alt} />
                      </button>
                    )
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div
            className="reel-word-strip reel-word-strip-bottom"
            role="img"
            aria-label="The Beginning. The Unplanned Days. Pure Happiness. The Wanderer. Golden Memories."
          >
            <div className="reel-word-track reel-word-track-bottom" aria-hidden="true">
              {[0, 1].map((copy) => (
                <span className="reel-word-group" key={copy}>
                  <span>The Beginning</span><i>·</i>
                  <span>The Unplanned Days</span><i>·</i>
                  <span>Pure Happiness</span><i>·</i>
                  <span>The Wanderer</span><i>·</i>
                  <span>Golden Memories</span><i>·</i>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {lightboxIndex !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightboxIndex(null)}>
          <button className="lightbox-close" type="button" onClick={() => setLightboxIndex(null)} aria-label="Close photo">×</button>
          <button className="lightbox-arrow lightbox-prev" type="button" onClick={(event) => { event.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + memories.length) % memories.length) }} aria-label="Previous photo">‹</button>
          <div className={`lightbox-card${memories[lightboxIndex].portrait ? ' lightbox-card-portrait' : ''}`} onClick={(event) => event.stopPropagation()}>
            <img src={memories[lightboxIndex].src} alt={memories[lightboxIndex].alt} />
            <div className="lightbox-caption"><span>{String(lightboxIndex + 1).padStart(2, '0')}</span><strong>{memories[lightboxIndex].label}</strong><p>For Raju, from everyone who loves your story.</p></div>
          </div>
          <button className="lightbox-arrow lightbox-next" type="button" onClick={(event) => { event.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % memories.length) }} aria-label="Next photo">›</button>
        </div>
      )}

      <section
        className={`cake-celebration cake-stage-${cakeStage}${hasCakeRevealed ? ' cake-has-revealed' : ''}${isCakeMusicActive ? ' cake-music-active' : ''}`}
        data-stage={cakeStage}
        aria-label="Birthday cake surprise"
      >
        <div className="cake-ambient-particles" aria-hidden="true">
          {cakeAmbientParticles.map((particle, index) => (
            <span
              key={index}
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ))}
        </div>
        <div className={`cake-display${isCakeCut ? ' is-cut' : ''}`} key={cakeSequenceId} aria-hidden="true">
          <div className="cake-glow" />
          <div className="cake-candles">
            <span className="cake-candle cake-candle-digit"><b>3</b><i /><span className="cake-smoke" /></span>
            <span className="cake-candle cake-candle-digit"><b>0</b><i /><span className="cake-smoke" /></span>
          </div>
          <div className="cake-layer cake-layer-top" />
          <div className="cake-layer cake-layer-bottom" />
          <div className="cake-plate" />
          <div className="cake-knife" />
          <div className="cake-slice" />
          <div className="cake-burst">
            {Array.from({ length: 22 }, (_, index) => {
              const angle = (Math.PI * 2 * index) / 22
              const distance = 90 + (index % 4) * 24
              const style = {
                '--burst-x': `${Math.cos(angle) * distance}px`,
                '--burst-y': `${Math.sin(angle) * distance}px`,
                animationDelay: `${(index % 6) * 0.035}s`,
              } as CSSProperties
              return <span className={index % 3 === 0 ? 'cake-burst-particle is-rose' : 'cake-burst-particle'} key={index} style={style} />
            })}
          </div>
        </div>
        {isCakeMusicActive && (
          <div className="cake-lyrics" role="group" aria-label="పాట సాహిత్యం">
            <p className="cake-lyrics-line" key={cakeLyricIndex} lang="te" aria-live="polite" aria-atomic="true">
              {cakeLyrics[cakeLyricIndex]}
            </p>
          </div>
        )}
        <div className="cake-copy" aria-hidden={hasCakeRevealed}>
          <p className="cake-eyebrow"><span aria-hidden="true">✦</span> One last birthday wish</p>
          <h2 id="cake-title">Your cake is ready, <em>Raju.</em></h2>
          <p>Make a wish, cut your first slice, and let the celebration begin. There’s a special message waiting just for you.</p>
          <button className="cake-cut-button" type="button" onClick={runCakeSequence} disabled={isCakeSequenceRunning || isCakeCut}>
            <Sparkles size={17} aria-hidden="true" />
            {isCakeSequenceRunning ? 'Making your wish…' : 'Cut the cake'}
          </button>
          <span className={`cake-hint${cakeHint === 'Make a wish...' ? ' is-wishing' : ''}`} key={cakeHint} aria-live="polite">
            {cakeHint}
          </span>
        </div>
        <article className="cake-message-card" aria-hidden={cakeStage !== 'revealed'} aria-labelledby="cake-message-title">
          <img className="cake-message-photo" src={desertPortrait} alt="" />
          <p className="cake-message-label">Best wishes</p>
          <h3 id="cake-message-title">Happy birthday, Raju.</h3>
          <div className="cake-message-lines">
            <p className="cake-message-line">I haven’t known you for long, but long enough to know you’re someone worth knowing.</p>
            <p className="cake-message-line">I hope this year is kind to you and brings everything you’re hoping for.</p>
            <p className="cake-message-line">Here’s to more good conversations and good memories ahead.</p>
          </div>
          <button
            className="cake-wish-button"
            type="button"
            onClick={runCakeSequence}
            disabled={isCakeSequenceRunning}
            tabIndex={cakeStage === 'revealed' ? 0 : -1}
          >
            One more wish <span aria-hidden="true">✦</span>
          </button>
        </article>
      </section>
      {isCakeMusicActive && (
        <div className="cake-music-pill" role="group" aria-label="Celebration music">
          <span className={`cake-equalizer${isMusicMuted || !isPlaying ? ' is-muted' : ''}`} aria-hidden="true">
            <i /><i /><i />
          </span>
          <span className="cake-music-title">{songs[activeSong].title}</span>
          <button
            type="button"
            className="cake-mute-button"
            onClick={() => setIsMusicMuted((muted) => !muted)}
            aria-label={isMusicMuted ? 'Unmute music' : 'Mute music'}
            aria-pressed={isMusicMuted}
          >
            {isMusicMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      )}
    </main>
  )
}

export default App

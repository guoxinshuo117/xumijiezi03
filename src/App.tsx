import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowDown,
  Compass,
  Moon,
  Music2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import './App.css'

const ASSET_BASE = import.meta.env.BASE_URL
const heroVideo = `${ASSET_BASE}assets/generated/galaxy-gallery-hero.mp4`
const heroPoster = `${ASSET_BASE}assets/generated/galaxy-gallery-poster.png`
const arcadeDetail = `${ASSET_BASE}assets/generated/moon-arcade-detail.png`

const chapters = [
  {
    index: '01',
    title: '银河展厅',
    eyebrow: 'The Celestial Hall',
    icon: Sparkles,
    image: `${ASSET_BASE}assets/generated/chapter-galaxy-hall.png`,
    alt: '明亮银河穹顶下的浪漫美术馆展厅',
    line: '我们沉入星光编织的寂静，像海在穹顶之下重新学会发光。',
  },
  {
    index: '02',
    title: '月夜拱廊',
    eyebrow: 'Moonlit Arcade',
    icon: Moon,
    image: `${ASSET_BASE}assets/generated/chapter-moon-arcade.png`,
    alt: '月光穿过拱廊洒向银蓝色海面',
    line: '每一道拱形都收容一粒失重的比喻，影子也开始思慕月光。',
  },
  {
    index: '03',
    title: '潮汐星图',
    eyebrow: 'Tidal Atlas',
    icon: Compass,
    image: `${ASSET_BASE}assets/generated/chapter-tidal-atlas.png`,
    alt: '玫瑰金星图与月光海面相互映照',
    line: '星座不再指向远方，它们俯身校准海的呼吸与人的心跳。',
  },
  {
    index: '04',
    title: '窗外海面',
    eyebrow: 'Sea Beyond Glass',
    icon: Waves,
    image: `${ASSET_BASE}assets/generated/chapter-sea-window.png`,
    alt: '拱窗外明亮而浪漫的月夜海面',
    line: '窗只是一层更薄的天空，海从缝隙渗入未言明的暮色。',
  },
]

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    let animationFrame = 0
    const stars = Array.from({ length: 118 }, (_, index) => ({
      x: (index * 137.5) % 1,
      y: (index * 61.7) % 1,
      r: 0.45 + ((index * 19) % 8) / 10,
      phase: index * 0.42,
      speed: 0.00018 + (index % 7) * 0.000035,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * ratio))
      canvas.height = Math.max(1, Math.floor(rect.height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const render = (time: number) => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      context.clearRect(0, 0, width, height)

      const glow = context.createRadialGradient(
        width * 0.5,
        height * 0.42,
        0,
        width * 0.5,
        height * 0.42,
        Math.max(width, height) * 0.72,
      )
      glow.addColorStop(0, 'rgba(255, 234, 193, 0.2)')
      glow.addColorStop(0.38, 'rgba(201, 231, 235, 0.14)')
      glow.addColorStop(1, 'rgba(3, 8, 15, 0)')
      context.fillStyle = glow
      context.fillRect(0, 0, width, height)

      context.strokeStyle = 'rgba(235, 202, 155, 0.24)'
      context.lineWidth = 1
      for (let i = 0; i < stars.length - 1; i += 8) {
        const a = stars[i]
        const b = stars[i + 5]
        context.beginPath()
        context.moveTo(a.x * width, a.y * height)
        context.lineTo(b.x * width, b.y * height)
        context.stroke()
      }

      stars.forEach((star) => {
        star.x = (star.x + star.speed) % 1
        const opacity = 0.46 + Math.sin(time * 0.0014 + star.phase) * 0.36
        context.beginPath()
        context.fillStyle = `rgba(255, 248, 225, ${opacity})`
        context.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2)
        context.fill()
      })

      animationFrame = window.requestAnimationFrame(render)
    }

    resize()
    animationFrame = window.requestAnimationFrame(render)
    window.addEventListener('resize', resize)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="star-field" aria-hidden="true" />
}

type WebAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

function useAmbientAudio() {
  const audioRef = useRef<{
    context: AudioContext
    gain: GainNode
    oscillators: OscillatorNode[]
  } | null>(null)
  const [enabled, setEnabled] = useState(false)

  const toggle = async () => {
    if (!audioRef.current) {
      const AudioContextClass =
        window.AudioContext || (window as WebAudioWindow).webkitAudioContext
      if (!AudioContextClass) return
      const context = new AudioContextClass()
      const gain = context.createGain()
      gain.gain.value = 0.025
      gain.connect(context.destination)

      const frequencies = [110, 164.81, 220]
      const oscillators = frequencies.map((frequency) => {
        const oscillator = context.createOscillator()
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency
        oscillator.connect(gain)
        oscillator.start()
        return oscillator
      })

      audioRef.current = { context, gain, oscillators }
    }

    const audio = audioRef.current
    if (enabled) {
      audio.gain.gain.setTargetAtTime(0, audio.context.currentTime, 0.08)
      setEnabled(false)
    } else {
      await audio.context.resume()
      audio.gain.gain.setTargetAtTime(0.025, audio.context.currentTime, 0.16)
      setEnabled(true)
    }
  }

  useEffect(() => {
    return () => {
      audioRef.current?.oscillators.forEach((oscillator) => oscillator.stop())
      void audioRef.current?.context.close()
    }
  }, [])

  return { enabled, toggle }
}

function App() {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null)
  const [videoPaused, setVideoPaused] = useState(false)
  const { enabled: soundEnabled, toggle: toggleSound } = useAmbientAudio()
  const { scrollYProgress } = useScroll()
  const heroLift = useTransform(scrollYProgress, [0, 0.22], [0, -90])
  const titleFade = useTransform(scrollYProgress, [0, 0.18], [1, 0.25])

  const navItems = useMemo(
    () => [
      { label: '展序', target: 'prologue' },
      { label: '馆藏', target: 'chapters' },
      { label: '星图', target: 'atlas' },
      { label: '尾声', target: 'epilogue' },
    ],
    [],
  )

  const toggleVideo = () => {
    const video = heroVideoRef.current
    if (!video) return

    if (video.paused) {
      void video.play().catch(() => undefined)
      setVideoPaused(false)
    } else {
      video.pause()
      setVideoPaused(true)
    }
  }

  const scrollTo = (target: string) => {
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main>
      <section className="hero-section" id="prologue" aria-label="星辰大海首屏">
        <video
          ref={heroVideoRef}
          className="hero-video"
          src={heroVideo}
          poster={heroPoster}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="hero-scrim" />
        <StarField />

        <header className="site-header" aria-label="主导航">
          <button className="brand-mark" type="button" onClick={() => scrollTo('prologue')}>
            星辰大海
          </button>
          <nav>
            {navItems.map((item) => (
              <button key={item.target} type="button" onClick={() => scrollTo(item.target)}>
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        <motion.div className="hero-copy" style={{ y: heroLift, opacity: titleFade }}>
          <p className="kicker">Romantic Digital Exhibition</p>
          <h1>星辰大海</h1>
          <p className="hero-line">在月光铺开的展厅里，把海和星辰都献给浪漫。</p>
          <p className="hero-note">
            月夜的展厅向海敞开，银河在穹顶缓慢流动。请把时间放轻，
            让一切未说出口的事物，先成为光。
          </p>
          <div className="hero-actions" aria-label="媒体控制">
            <button type="button" onClick={toggleVideo}>
              {videoPaused ? <Play size={18} /> : <Pause size={18} />}
              {videoPaused ? '继续' : '暂停'}影像
            </button>
            <button type="button" onClick={toggleSound}>
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              {soundEnabled ? '关闭' : '开启'}声场
            </button>
          </div>
        </motion.div>

        <button className="scroll-cue" type="button" onClick={() => scrollTo('chapters')}>
          <span>进入展厅</span>
          <ArrowDown size={18} />
        </button>
      </section>

      <section className="intro-band" aria-label="展览序言">
        <div>
          <p className="section-kicker">Curatorial Note</p>
          <h2>一座建在潮汐、月光与星图之间的展厅</h2>
        </div>
        <p>
          这里没有急促的叙事。海面负责呼吸，穹顶负责记忆，光穿过拱廊，
          把每一个观看的人轻轻安放在宇宙最温柔的边缘。
        </p>
      </section>

      <section className="chapters" id="chapters" aria-label="展陈章节">
        {chapters.map((chapter, index) => {
          const Icon = chapter.icon
          return (
            <motion.article
              className="chapter"
              key={chapter.title}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.7, delay: index * 0.06 }}
            >
              <div className="chapter-media">
                <img src={chapter.image} alt={chapter.alt} />
              </div>
              <div className="chapter-copy">
                <div className="chapter-index">{chapter.index}</div>
                <Icon className="chapter-icon" size={24} aria-hidden="true" />
                <p>{chapter.eyebrow}</p>
                <h3>{chapter.title}</h3>
                <blockquote>{chapter.line}</blockquote>
              </div>
            </motion.article>
          )
        })}
      </section>

      <section className="image-panel" id="atlas" aria-label="潮汐星图">
        <motion.div
          className="image-frame"
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-18% 0px' }}
          transition={{ duration: 0.8 }}
        >
          <img src={arcadeDetail} alt="月夜拱廊外的海面与星光" />
        </motion.div>
        <div className="atlas-copy">
          <p className="section-kicker">Tidal Atlas</p>
          <h2>星座不指路，它们替海保存回声。</h2>
          <p>
            拱窗之外，潮汐把月光一遍遍推回岸边。你看见的不是远方，
            而是世界为浪漫保留下来的慢速度。
          </p>
          <div className="metadata-row">
            <span>moon tide</span>
            <span>rose gold atlas</span>
            <span>silver ocean</span>
          </div>
        </div>
      </section>

      <section className="epilogue" id="epilogue" aria-label="结尾诗">
        <Music2 size={28} aria-hidden="true" />
        <p className="section-kicker">Epilogue</p>
        <h2>我们将群星叠成船，</h2>
        <p>
          将海风译作动词。<br />
          在无垠的展厅里，唯一不坠的，<br />
          是尚未定义的爱。
        </p>
      </section>
    </main>
  )
}

export default App

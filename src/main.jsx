import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Play, Pause, SkipBack, SkipForward, ListMusic, Shuffle, Volume2 } from 'lucide-react';
import './styles.css';

const PLAYLIST_ID = 'PLq-bT4s33RYADNkcClDkLPovaKJx0HTDM';

const HORN_TRACKS = ['/horns/horn1.m4a', '/horns/horn2.m4a', '/horns/horn3.m4a', '/horns/horn4.m4a', '/horns/horn5.m4a'];

const quotes = [
  'दम है तो क्रॉस कर, नहीं तो बर्दाश्त कर।',
  'रास्ते लंबे हैं, सफर अपना है।',
  'माँ की दुआ और ट्रक की रफ्तार।',
  'हॉर्न ओके प्लीज़ — सफर जारी है।',
  'जहाँ सड़क खत्म, वहाँ से सफर शुरू।'
];

function App() {
  const [time, setTime] = useState(new Date());
  const [quote, setQuote] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [online, setOnline] = useState(661);
  const [hornPulse, setHornPulse] = useState(false);
  const [hornIndex, setHornIndex] = useState(0);

  const [playerReady, setPlayerReady] = useState(false);
  const [songTitle, setSongTitle] = useState('HINDI SONGS PLAYLIST');
  const [artist, setArtist] = useState('Truck Wala • Indian Highway Music');
  const [thumbnail, setThumbnail] = useState('');
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);

  const playerRef = useRef(null);
  const hornAudioRef = useRef(null);

  useEffect(() => {
    const clock = setInterval(() => setTime(new Date()), 1000);
    const q = setInterval(() => setQuote(v => (v + 1) % quotes.length), 5000);

    return () => {
      clearInterval(clock);
      clearInterval(q);
    };
  }, []);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname || 'localhost';
    const socket = new WebSocket(`${protocol}//${host}:8080`);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'presence') setOnline(data.count);
      } catch {}
    };

    socket.onerror = () => {
      // Keep the UI usable if the presence server is not running.
    };

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    let destroyed = false;

    const createPlayer = () => {
      if (destroyed || playerRef.current || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player('yt-player', {
        width: '200',
        height: '200',
        playerVars: {
          listType: 'playlist',
          list: PLAYLIST_ID,
          controls: 0,
          autoplay: 0,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin
        },
        events: {
          onReady: (event) => {
            event.target.setShuffle(false);
            event.target.setLoop(false);
            setPlayerReady(true);
            updateTrack(event.target);
          },
          onStateChange: (event) => {
            setPlaying(event.data === window.YT.PlayerState.PLAYING);
            if (
              event.data === window.YT.PlayerState.PLAYING ||
              event.data === window.YT.PlayerState.CUED
            ) {
              updateTrack(event.target);
            }
          }
        }
      });
    };

    const updateTrack = (player) => {
      try {
        const data = player.getVideoData();
        if (data?.title) setSongTitle(data.title);
        if (data?.author) setArtist(data.author);
        if (data?.video_id) {
          setThumbnail(`https://i.ytimg.com/vi/${data.video_id}/hqdefault.jpg`);
        }
      } catch {}
    };

    window.__truckWalaCreatePlayer = createPlayer;

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        createPlayer();
      };

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }

    return () => {
      destroyed = true;
      try { playerRef.current?.destroy(); } catch {}
      playerRef.current = null;
      delete window.__truckWalaCreatePlayer;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== 'function') return;

      try {
        setCurrent(player.getCurrentTime() || 0);
        setDuration(player.getDuration() || 0);

        const data = player.getVideoData();
        if (data?.title) setSongTitle(data.title);
        if (data?.author) setArtist(data.author);
        if (data?.video_id) {
          setThumbnail(`https://i.ytimg.com/vi/${data.video_id}/hqdefault.jpg`);
        }
      } catch {}
    }, 500);

    return () => clearInterval(timer);
  }, []);

  const formatTime = time.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).toLowerCase();

  const formatDuration = (seconds) => {
    if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const togglePlay = () => {
    if (!playerReady || !playerRef.current) return;
    if (playing) playerRef.current.pauseVideo();
    else playerRef.current.playVideo();
  };

  const previous = () => playerRef.current?.previousVideo?.();
  const next = () => playerRef.current?.nextVideo?.();

  const toggleShuffle = () => {
    const nextValue = !shuffle;
    setShuffle(nextValue);
    playerRef.current?.setShuffle?.(nextValue);
  };

  const seek = (event) => {
    if (!playerReady || !playerRef.current || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    playerRef.current.seekTo(duration * ratio, true);
  };

  const horn = async () => {
    setHornPulse(true);
    setTimeout(() => setHornPulse(false), 500);

    const audio = hornAudioRef.current;
    if (!audio) return;

    // Play the track assigned to this click, then advance for the next click.
    const trackToPlay = HORN_TRACKS[hornIndex];

    try {
      audio.pause();
      audio.src = trackToPlay;
      audio.load();
      audio.currentTime = 0;
      await audio.play();
      setHornIndex((hornIndex + 1) % HORN_TRACKS.length);
    } catch (error) {
      console.error('Horn playback failed:', error);
      // Keep the index unchanged so the same horn is retried next click.
    }
  };

  const progress = duration ? Math.min(100, (current / duration) * 100) : 0;

  return (
    <main className={`screen ${hornPulse ? 'horn-pulse' : ''}`}>
      <div className="scene" aria-hidden="true" />
      <div id="yt-player" className="youtube-engine" aria-hidden="true" />
      <audio ref={hornAudioRef} preload="auto" playsInline />

      <header className="topbar">
        <div className="live-time">{formatTime}</div>
        <div className="online"><span className="dot" /><strong>{online}</strong><span> on the highway</span></div>
      </header>

      <section className="hero"><h1>ट्रक वाला</h1></section>

      <button className="horn" onClick={horn} aria-label="Play truck horn">
        <span className="horn-icon"><Volume2 size={17} /></span>
        <span><b>हॉर्न ओके प्लीज़</b><small>Horn ok pleaseeee</small></span>
      </button>

      <section className="bottom-zone">
        <div className="quote" key={quote}>{quotes[quote]}</div>

        <div className={`player ${playing ? "playing" : ""}`}>
          <div className="cover">
            {thumbnail ? <img src={thumbnail} alt="" /> : <div className="cover-art">🚛</div>}
          </div>

          <div className="track-info">
            <div className="song">{songTitle}</div>
            <div className="artist">{artist}</div>
            <div className="progress" onClick={seek} role="slider" aria-label="Song progress">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="time-row"><span>{formatDuration(current)}</span><span>{formatDuration(duration)}</span></div>
          </div>

          <div className="controls">
            <button onClick={toggleShuffle} className={shuffle ? 'active-control' : ''} title="Shuffle"><Shuffle size={15}/></button>
            <button onClick={previous} title="Previous"><SkipBack size={17}/></button>
            <button className="play" onClick={togglePlay} title={playerReady ? 'Play/Pause' : 'Loading YouTube playlist'}>
              {playing ? <Pause size={19} fill="currentColor"/> : <Play size={19} fill="currentColor"/>}
            </button>
            <button onClick={next} title="Next"><SkipForward size={17}/></button>
            <button title="Playlist"><ListMusic size={17}/></button>
          </div>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

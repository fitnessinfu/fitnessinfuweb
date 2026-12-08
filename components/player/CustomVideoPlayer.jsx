'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';

export default function CustomVideoPlayer({
  courseSlug,
  currentLesson,
  onLessonChange,
  onLessonCompleted,
  hasPreviousLesson = false,
  hasNextLesson = false,
  availableQualities = ['1080p'],
  isEnrolled = false,
  hasVideo = true,
  user = null,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [selectedQuality, setSelectedQuality] = useState(availableQualities[0] || '1080p');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(hasVideo !== false);
  const [errorMsg, setErrorMsg] = useState(
    hasVideo === false
      ? 'The video media file for this lesson is temporarily unavailable or being processed.'
      : null
  );
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [ticket, setTicket] = useState(null);

  // Fetch short-lived HMAC playback ticket on lesson change
  useEffect(() => {
    let cancelled = false;

    async function loadTicket() {
      if (!currentLesson || hasVideo === false) {
        setTicket(null);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch(`/api/courses/${courseSlug}/video/${currentLesson.id}/ticket`, {
          method: 'POST',
        });
        const data = await res.json();
        if (!cancelled) {
          if (res.ok && data.ticket) {
            setTicket(data.ticket);
            setErrorMsg(null);
          } else {
            setErrorMsg(data.error || 'Failed to authorize video playback ticket.');
            setIsLoading(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.warn('Playback ticket fetch warning:', err);
          setErrorMsg('Unable to reach security verification service.');
          setIsLoading(false);
        }
      }
    }

    loadTicket();
    return () => {
      cancelled = true;
    };
  }, [courseSlug, currentLesson, hasVideo]);

  // Construct secure streaming URL with ticket and quality
  const streamSrc = currentLesson && ticket
    ? `/api/courses/${courseSlug}/video/${currentLesson.id}?quality=${selectedQuality}&ticket=${encodeURIComponent(ticket)}`
    : null;

  // Floating forensic watermark positions: cycles through corners
  const watermarkPositions = useMemo(() => [
    { top: '16px', left: '20px' },
    { top: '16px', right: '20px' },
    { bottom: '70px', right: '20px' },
    { bottom: '70px', left: '20px' },
  ], []);
  const [watermarkIndex, setWatermarkIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWatermarkIndex((idx) => (idx + 1) % watermarkPositions.length);
    }, 14000);
    return () => clearInterval(timer);
  }, [watermarkPositions.length]);

  // Format seconds to MM:SS
  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return '00:00';
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Auto-hide controls during playback
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowSpeedMenu(false);
        setShowQualityMenu(false);
      }, 3000);
    }
  };

  // Play / Pause toggle
  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused || videoRef.current.ended) {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsEnded(false);
        })
        .catch((err) => {
          console.warn('Playback error:', err);
        });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  // Skip 10 seconds backward / forward
  const skipTime = useCallback((seconds) => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration || 1000;
    const newTime = Math.min(Math.max(videoRef.current.currentTime + seconds, 0), dur);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

  // Seek via progress bar
  const handleSeek = (e) => {
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = percent * duration;
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Volume change
  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  // Mute toggle
  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  }, []);

  // Playback rate
  const handleSpeedSelect = (rate) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setShowSpeedMenu(false);
  };

  // Quality switch (preserves current playback position)
  const handleQualitySelect = (quality) => {
    if (quality === selectedQuality) {
      setShowQualityMenu(false);
      return;
    }
    const savedTime = videoRef.current ? videoRef.current.currentTime : currentTime;
    const wasPlaying = isPlaying;
    setSelectedQuality(quality);
    setShowQualityMenu(false);

    // Apply saved timestamp once new source is ready
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = savedTime;
        if (wasPlaying) {
          videoRef.current.play().catch(() => {});
        }
      }
    }, 150);
  };

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  // Sync fullscreen change from escape key
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Keyboard controls & Anti-Rip shortcut blocks
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      // Anti-Download defense: block Ctrl+S, Cmd+S, Ctrl+U, Ctrl+P
      if (
        (e.ctrlKey || e.metaKey) &&
        ['s', 'S', 'u', 'U', 'p', 'P'].includes(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      if (e.code === 'Space' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        skipTime(-10);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        skipTime(10);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, skipTime, toggleMute, toggleFullscreen]);

  // Video event listeners
  const onTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.buffered.length > 0) {
        setBufferedEnd(videoRef.current.buffered.end(videoRef.current.buffered.length - 1));
      }
    }
  };

  const onLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsLoading(false);
      setErrorMsg(null);
    }
  };

  const onVideoEnded = () => {
    setIsPlaying(false);
    setIsEnded(true);
    setShowControls(true);
    // Mark lesson complete automatically
    if (onLessonCompleted && currentLesson) {
      onLessonCompleted(currentLesson.id);
    }
  };

  const onError = () => {
    setIsLoading(false);
    setIsPlaying(false);
    setErrorMsg('Video playback could not be authorized or media file is temporarily unavailable.');
  };

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div
      ref={containerRef}
      className={`fitnessinfu-player-wrap ${isFullscreen ? 'is-fullscreen' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onContextMenu={(e) => {
        e.preventDefault();
        return false;
      }}
    >
      {/* ── TRANSPARENT ANTI-INSPECT / ANTI-SAVE PROTECTION SHIELD ── */}
      <div
        className="fitnessinfu-player-shield"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }}
        onDragStart={(e) => e.preventDefault()}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: 'calc(100% - 64px)',
          zIndex: 4,
          cursor: isPlaying ? 'default' : 'pointer',
          userSelect: 'none',
          WebkitTouchCallout: 'none',
        }}
      />

      {/* ── DYNAMIC FORENSIC ATHLETE WATERMARK ── */}
      <div
        className="fitnessinfu-forensic-watermark"
        style={{
          position: 'absolute',
          ...watermarkPositions[watermarkIndex],
          zIndex: 5,
          pointerEvents: 'none',
          userSelect: 'none',
          padding: '4px 10px',
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          borderRadius: '4px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: 'rgba(255, 255, 255, 0.45)',
          fontSize: '0.68rem',
          fontFamily: 'monospace',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          transition: 'all 2.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        FITNESSINFU SECURE • {user?.email || (isEnrolled ? 'VERIFIED ATHLETE' : 'PREVIEW ATHLETE')}
      </div>

      {/* Video Element (Direct right clicks disabled by pointerEvents: none; shield handles clicks) */}
      <video
        ref={videoRef}
        src={streamSrc}
        className="fitnessinfu-video-element"
        playsInline
        preload="metadata"
        disablePictureInPicture={true}
        controls={false}
        controlsList="nodownload noplaybackrate nopictureinpicture"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
        onEnded={onVideoEnded}
        onError={onError}
        style={{ pointerEvents: 'none' }}
      />

      {/* Loading Overlay */}
      {isLoading && !errorMsg && (
        <div className="player-loading-overlay">
          <div className="player-spinner" />
          <span style={{ fontSize: '0.85rem', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
            Securing Video Stream...
          </span>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && (
        <div className="player-error-overlay">
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔒</div>
          <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: '1px' }}>
            Access Restricted
          </h3>
          <p style={{ color: 'var(--text)', fontSize: '0.9rem', maxWidth: '420px', margin: '6px 0 16px' }}>
            {errorMsg}
          </p>
          {!isEnrolled && (
            <div style={{ fontSize: '0.8rem', color: 'var(--orange-light)', letterSpacing: '1px' }}>
              Enroll in this course to unlock complete high-definition video lessons.
            </div>
          )}
        </div>
      )}

      {/* Lesson Completed Screen Overlay */}
      {isEnded && !errorMsg && (
        <div className="player-ended-overlay">
          <div style={{ fontSize: '2.5rem' }}>🎉</div>
          <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '2.2rem', color: '#fff', letterSpacing: '1px' }}>
            Lesson Completed!
          </h3>
          <p style={{ color: 'var(--text)', fontSize: '0.9rem', marginBottom: '20px' }}>
            Great effort! Your progress has been verified and registered.
          </p>
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.play();
                  setIsEnded(false);
                }
              }}
              className="player-action-btn"
            >
              ↺ Replay Lesson
            </button>
            {hasNextLesson && (
              <button
                onClick={() => onLessonChange?.('next')}
                className="player-action-btn primary"
              >
                Play Next Lesson →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Big Center Play Button Overlay when paused */}
      {!isPlaying && !isLoading && !isEnded && !errorMsg && (
        <div className="player-center-play" onClick={togglePlay}>
          <button className="center-play-icon" title="Play Video">
            ▶
          </button>
        </div>
      )}

      {/* Custom Video Controls Bar */}
      <div className={`player-controls-bar ${showControls || !isPlaying ? 'visible' : ''}`}>
        {/* Scrubber / Progress Bar */}
        <div
          className="player-scrubber-track"
          onClick={handleSeek}
          title="Click to seek"
        >
          <div
            className="player-buffer-fill"
            style={{ width: `${duration ? (bufferedEnd / duration) * 100 : 0}%` }}
          />
          <div
            className="player-progress-fill"
            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          />
          <div
            className="player-scrubber-thumb"
            style={{ left: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>

        {/* Lower Controls Row */}
        <div className="player-controls-row">
          {/* Left Controls: Play, Skip, Prev, Next, Volume, Time */}
          <div className="player-controls-left">
            {/* Play / Pause */}
            <button
              onClick={togglePlay}
              className="player-ctrl-btn"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>

            {/* Skip 10s Backward */}
            <button
              onClick={() => skipTime(-10)}
              className="player-ctrl-btn skip-btn"
              title="Rewind 10 seconds"
            >
              ↺ 10s
            </button>

            {/* Skip 10s Forward */}
            <button
              onClick={() => skipTime(10)}
              className="player-ctrl-btn skip-btn"
              title="Forward 10 seconds"
            >
              10s ↻
            </button>

            {/* Previous Lesson */}
            <button
              onClick={() => onLessonChange?.('prev')}
              disabled={!hasPreviousLesson}
              className="player-ctrl-btn nav-btn"
              title="Previous Lesson"
            >
              ⏮ Prev
            </button>

            {/* Next Lesson */}
            <button
              onClick={() => onLessonChange?.('next')}
              disabled={!hasNextLesson}
              className="player-ctrl-btn nav-btn"
              title="Next Lesson"
            >
              Next ⏭
            </button>

            {/* Volume & Mute */}
            <div className="player-volume-wrap">
              <button
                onClick={toggleMute}
                className="player-ctrl-btn"
                title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
              >
                {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="player-volume-slider"
                title="Volume"
              />
            </div>

            {/* Timestamp */}
            <div className="player-time-display">
              <span>{formatTime(currentTime)}</span> / <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls: Speed, Quality, Fullscreen */}
          <div className="player-controls-right">
            {/* Speed Selector */}
            <div className="player-dropdown-wrap">
              <button
                onClick={() => {
                  setShowSpeedMenu(!showSpeedMenu);
                  setShowQualityMenu(false);
                }}
                className="player-ctrl-btn text-pill"
                title="Playback Speed"
              >
                {playbackRate}×
              </button>

              {showSpeedMenu && (
                <div className="player-menu-popup">
                  <div className="player-menu-title">Speed</div>
                  {speedOptions.map((rate) => (
                    <button
                      key={rate}
                      onClick={() => handleSpeedSelect(rate)}
                      className={`player-menu-option ${playbackRate === rate ? 'active' : ''}`}
                    >
                      {rate}×
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quality Selector */}
            <div className="player-dropdown-wrap">
              <button
                onClick={() => {
                  setShowQualityMenu(!showQualityMenu);
                  setShowSpeedMenu(false);
                }}
                className="player-ctrl-btn text-pill"
                title="Video Quality"
              >
                ⚙ {selectedQuality}
              </button>

              {showQualityMenu && (
                <div className="player-menu-popup">
                  <div className="player-menu-title">Quality</div>
                  {availableQualities.map((qual) => (
                    <button
                      key={qual}
                      onClick={() => handleQualitySelect(qual)}
                      className={`player-menu-option ${selectedQuality === qual ? 'active' : ''}`}
                    >
                      {qual}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className="player-ctrl-btn"
              title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
            >
              {isFullscreen ? '⤦' : '⛶'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

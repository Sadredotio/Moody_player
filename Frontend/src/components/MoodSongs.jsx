import React, { useState, useRef, useEffect } from 'react';

export default function MoodSongs({ Songs, loading }) {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // Handle audio playback
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => console.log('Playback failed:', err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Reset audio when song changes
  useEffect(() => {
    if (audioRef.current && Songs && Songs.length > 0) {
      audioRef.current.currentTime = 0;
      if (isPlaying) {
        audioRef.current.play().catch(err => console.log('Playback failed:', err));
      }
    }
  }, [currentSongIndex, Songs, isPlaying]);

  if (!Songs || Songs.length === 0) {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>🎵 Playlist</h2>
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>{loading ? '⏳ Loading songs...' : '😴 No songs yet'}</p>
          <p style={styles.emptySubtext}>Detect your mood with the camera to get personalized Hindi songs!</p>
        </div>
      </div>
    );
  }

  const currentSong = Songs[currentSongIndex];

  const handlePrevious = () => {
    setCurrentSongIndex((prev) => (prev === 0 ? Songs.length - 1 : prev - 1));
    setIsPlaying(true);
  };

  const handleNext = () => {
    setCurrentSongIndex((prev) => (prev === Songs.length - 1 ? 0 : prev + 1));
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSongSelect = (index) => {
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const openSpotify = () => {
    if (currentSong.spotifyUrl) {
      window.open(currentSong.spotifyUrl, '_blank');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🎵 Now Playing</h2>

      {/* Current Song Display with Album Art */}
      <div style={styles.currentSong}>
        {currentSong.albumArt ? (
          <img 
            src={currentSong.albumArt} 
            alt={currentSong.title}
            style={styles.albumArt}
            onError={(e) => e.target.style.display = 'none'}
          />
        ) : (
          <div style={styles.albumArtPlaceholder}>🎶</div>
        )}
        <div style={styles.songTextInfo}>
          <h3 style={styles.currentTitle}>{currentSong.title}</h3>
          <p style={styles.currentArtist}>{currentSong.artist || 'Unknown Artist'}</p>
          <div style={styles.badgesContainer}>
            <span style={styles.moodBadge}>{currentSong.mood}</span>
            {currentSong.source === 'spotify' && (
              <span style={styles.sourceSpotify}>🎵 Spotify</span>
            )}
            {currentSong.isPreview && (
              <span style={styles.previewBadge}>Preview</span>
            )}
          </div>
        </div>
      </div>

      {/* Audio Player */}
      {currentSong.audio ? (
        <audio
          ref={audioRef}
          controls
          style={styles.audioPlayer}
          src={currentSong.audio}
          onEnded={handleNext}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        >
          Your browser does not support the audio element.
        </audio>
      ) : (
        <div style={styles.noAudioWarning}>
          ℹ️ Preview not available. Set up Spotify API to play song previews!
          <p style={{fontSize: '12px', marginTop: '5px', color: '#666'}}>
            Visit: https://developer.spotify.com/dashboard
          </p>
        </div>
      )}

      {/* Player Controls */}
      <div style={styles.playerControls}>
        <button
          style={{...styles.btn, ...styles.prevBtn}}
          onClick={handlePrevious}
          title="Previous Song"
        >
          ⏮ Prev
        </button>
        <button
          style={{
            ...styles.btn,
            ...styles.playBtn,
            backgroundColor: isPlaying ? '#ff6b6b' : '#1DB954',
          }}
          onClick={handlePlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          style={{...styles.btn, ...styles.nextBtn}}
          onClick={handleNext}
          title="Next Song"
        >
          Next ⏭
        </button>
        {currentSong.spotifyUrl && (
          <button
            style={{...styles.btn, ...styles.spotifyBtn}}
            onClick={openSpotify}
            title="Open in Spotify"
          >
            🎧
          </button>
        )}
      </div>

      {/* Song Counter */}
      <p style={styles.songCounter}>
        {currentSongIndex + 1} / {Songs.length} songs
      </p>

      {/* Playlist */}
      <div style={styles.playlistSection}>
        <h4 style={styles.playlistTitle}>📋 Playlist</h4>
        <div style={styles.playlistContainer}>
          {Songs.map((song, index) => (
            <div
              key={index}
              style={{
                ...styles.playlistItem,
                ...(index === currentSongIndex ? styles.activeItem : {}),
              }}
              onClick={() => handleSongSelect(index)}
            >
              <span style={styles.itemNum}>{index + 1}</span>
              <div style={styles.itemInfo}>
                <p style={styles.itemTitle}>{song.title}</p>
                <p style={styles.itemArtist}>{song.artist}</p>
              </div>
              {song.source === 'spotify' && <span style={styles.spotifyIndicator}>🎵</span>}
              <span style={styles.itemMood}>{song.mood}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
    padding: '15px'
  },
  title: {
    margin: '0 0 15px 0',
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#333'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    textAlign: 'center',
    padding: '20px'
  },
  emptyText: {
    fontSize: '28px',
    color: '#999',
    margin: '10px 0'
  },
  emptySubtext: {
    fontSize: '14px',
    color: '#aaa',
    maxWidth: '300px'
  },
  currentSong: {
    display: 'flex',
    gap: '15px',
    padding: '15px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    marginBottom: '15px',
    alignItems: 'flex-start',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    border: '2px solid #e0e0e0'
  },
  albumArt: {
    width: '80px',
    height: '80px',
    borderRadius: '8px',
    objectFit: 'cover',
    flexShrink: 0,
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
  },
  albumArtPlaceholder: {
    fontSize: '48px',
    width: '80px',
    height: '80px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: '8px',
    flexShrink: 0
  },
  songTextInfo: {
    flex: 1,
    minWidth: 0
  },
  currentTitle: {
    margin: '0 0 5px 0',
    fontSize: '16px',
    color: '#333',
    fontWeight: 'bold',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical'
  },
  currentArtist: {
    margin: '0 0 8px 0',
    fontSize: '13px',
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  badgesContainer: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  moodBadge: {
    display: 'inline-block',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: 'bold'
  },
  sourceSpotify: {
    display: 'inline-block',
    backgroundColor: '#1DB954',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: 'bold'
  },
  previewBadge: {
    display: 'inline-block',
    backgroundColor: '#ff9800',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '10px',
    fontWeight: 'bold'
  },
  audioPlayer: {
    width: '100%',
    height: '32px',
    marginBottom: '12px',
    accentColor: '#1DB954',
    borderRadius: '6px'
  },
  noAudioWarning: {
    backgroundColor: '#e3f2fd',
    color: '#1565c0',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '12px',
    textAlign: 'center',
    fontSize: '13px',
    border: '2px solid #1976d2',
    fontWeight: '500'
  },
  playerControls: {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  btn: {
    padding: '10px 12px',
    fontSize: '12px',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    color: 'white',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '60px'
  },
  prevBtn: {
    backgroundColor: '#008CBA'
  },
  playBtn: {
    flex: 1.3,
    backgroundColor: '#1DB954'
  },
  nextBtn: {
    backgroundColor: '#008CBA'
  },
  spotifyBtn: {
    backgroundColor: '#1DB954',
    flex: 0.8
  },
  songCounter: {
    textAlign: 'center',
    fontSize: '12px',
    color: '#999',
    margin: '0 0 12px 0'
  },
  playlistSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  playlistTitle: {
    margin: '10px 0',
    paddingLeft: '15px',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
    borderBottom: '1px solid #e0e0e0'
  },
  playlistContainer: {
    flex: 1,
    overflowY: 'auto',
    paddingRight: '8px'
  },
  playlistItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderBottom: '1px solid #f0f0f0',
    cursor: 'pointer',
    transition: 'all 0.2s',
    backgroundColor: '#fafafa',
    '&:hover': {
      backgroundColor: '#f0f0f0'
    }
  },
  activeItem: {
    backgroundColor: '#e8f5e9',
    borderLeft: '4px solid #1DB954',
    fontWeight: 'bold'
  },
  itemNum: {
    fontSize: '11px',
    color: '#999',
    minWidth: '20px',
    textAlign: 'center'
  },
  itemInfo: {
    flex: 1,
    minWidth: 0
  },
  itemTitle: {
    margin: '0',
    fontSize: '12px',
    color: '#333',
    fontWeight: '500',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  itemArtist: {
    margin: '2px 0 0 0',
    fontSize: '11px',
    color: '#999',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  spotifyIndicator: {
    fontSize: '12px'
  },
  itemMood: {
    display: 'inline-block',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '10px',
    fontWeight: 'bold',
    minWidth: '50px',
    textAlign: 'center'
  }
};

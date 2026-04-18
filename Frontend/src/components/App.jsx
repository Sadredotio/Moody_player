import { useState, useEffect } from 'react'
import FacialExpression from "./FacialExpression"
import './App.css'
import MoodSongs from './MoodSongs'

function App() {
  const [songs, setSongs] = useState([])
  const [loadingMood, setLoadingMood] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentMood, setCurrentMood] = useState('')
  const [detectedMood, setDetectedMood] = useState('')
  const [manualFetch, setManualFetch] = useState(false)
  const [triggerCapture, setTriggerCapture] = useState(false)

  // Fetch Hindi songs from Spotify API based on mood
  const fetchHindiSongs = async (mood) => {
    try {
      setLoading(true)
      setCurrentMood(mood)
      
      const response = await fetch(`http://localhost:3000/api/hindi-songs?mood=${mood}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch songs')
      }

      const data = await response.json()
      
      if (data.songs && data.songs.length > 0) {
        setSongs(data.songs)
        console.log(`Fetched ${data.songs.length} songs for mood: ${mood}`)
      } else {
        console.warn('No songs found for mood:', mood)
        setSongs([])
      }
    } catch (error) {
      console.error('Error fetching songs:', error)
      setSongs([])
      alert('Error fetching songs. Make sure backend is running on port 3000!')
    } finally {
      setLoading(false)
    }
  }

  // Manual button to fetch songs by detected mood
  const handleFetchByMood = () => {
    if (!detectedMood) {
      alert('Please wait for mood detection or show your face to the camera')
      return
    }
    setManualFetch(true)
    fetchHindiSongs(detectedMood)
  }

  // Handle detect face button
  const handleDetectFace = () => {
    setDetectedMood('')
    setSongs([])
    setCurrentMood('')
    setTriggerCapture(true)
    // Reset trigger after a moment
    setTimeout(() => setTriggerCapture(false), 100)
  }

  // Auto-fetch songs when mood is detected (with higher confidence threshold)
  useEffect(() => {
    if (loadingMood && !manualFetch) {
      const timer = setTimeout(() => {
        fetchHindiSongs(loadingMood)
      }, 1000)

      return () => clearTimeout(timer)
    }
    setManualFetch(false)
  }, [loadingMood])

  return (
    <div className="app-container">
      <div className="camera-section">
        <FacialExpression 
          setSongs={setSongs} 
          setLoadingMood={setLoadingMood}
          onMoodDetected={setDetectedMood}
          triggerCapture={triggerCapture}
        />
        
        {/* Control Buttons */}
        <div style={styles.controlPanel}>
          <div style={styles.moodDisplay}>
            {detectedMood && (
              <div style={styles.moodInfo}>
                <p style={styles.detectedMoodLabel}>🎭 Detected Mood:</p>
                <h3 style={styles.detectedMoodValue}>{detectedMood}</h3>
              </div>
            )}
          </div>
          
          <div style={styles.buttonGroup}>
            <button
              onClick={handleDetectFace}
              style={{
                ...styles.button,
                ...styles.detectButton
              }}
            >
              🎭 Detect Face
            </button>
            <button
              onClick={handleFetchByMood}
              disabled={loading || !detectedMood}
              style={{
                ...styles.button,
                ...styles.playButton,
                backgroundColor: loading || !detectedMood ? '#ccc' : '#1DB954',
                opacity: loading || !detectedMood ? 0.6 : 1
              }}
            >
              {loading ? '⏳ Loading Songs...' : '🎵 Get Songs for Mood'}
            </button>
          </div>
        </div>
      </div>
      
      <div className="songs-section">
        <div className="header-info">
          {currentMood && (
            <p className="current-mood">
              🎭 Playing: <strong>{currentMood}</strong>
              {loading && <span className="spinner">...</span>}
            </p>
          )}
        </div>
        <MoodSongs Songs={songs} loading={loading} />
      </div>
    </div>
  )
}

const styles = {
  controlPanel: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#f0f0f0',
    borderTop: '1px solid #ddd',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    alignItems: 'center'
  },
  moodDisplay: {
    width: '100%',
    textAlign: 'center'
  },
  moodInfo: {
    padding: '10px 15px',
    backgroundColor: 'rgba(29, 185, 84, 0.1)',
    borderRadius: '8px',
    border: '2px solid #1DB954'
  },
  detectedMoodLabel: {
    margin: '0 0 5px 0',
    fontSize: '12px',
    color: '#666',
    fontWeight: 'bold'
  },
  detectedMoodValue: {
    margin: '0',
    fontSize: '24px',
    color: '#1DB954',
    fontWeight: 'bold'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    width: '100%',
    justifyContent: 'center'
  },
  button: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    color: 'white',
    transition: 'all 0.3s',
    minWidth: '180px'
  },
  detectButton: {
    backgroundColor: '#667eea',
    boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
  },
  playButton: {
    backgroundColor: '#1DB954',
    boxShadow: '0 2px 8px rgba(29, 185, 84, 0.3)'
  }
}

export default App
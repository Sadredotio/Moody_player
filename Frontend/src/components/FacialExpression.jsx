import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

export default function FacialExpression({ setSongs, setLoadingMood, onMoodDetected, triggerCapture }) {
  const videoRef = useRef();
  const canvasRef = useRef();
  const [detectedMood, setDetectedMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const detectionIntervalRef = useRef(null);

  // Enhanced mood detection with confidence score
  const getMoodFromExpressions = (expressions) => {
    if (!expressions) return { mood: 'Neutral', confidence: 0 };
    
    const moodMap = {
      happy: 'Happy',
      sad: 'Sad',
      angry: 'Angry',
      fearful: 'Fearful',
      disgusted: 'Disgusted',
      surprised: 'Surprised',
      neutral: 'Neutral'
    };

    let maxExpression = 'neutral';
    let maxValue = expressions.neutral || 0;

    Object.entries(expressions).forEach(([emotion, value]) => {
      if (value > maxValue) {
        maxValue = value;
        maxExpression = emotion;
      }
    });

    return {
      mood: moodMap[maxExpression] || 'Neutral',
      confidence: Math.round((maxValue || 0) * 100)
    };
  };

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        setLoading(true);
        
        // Load multiple detection models for better accuracy
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL), // Better facial landmarks
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL) // Better face recognition
        ]);
        
        console.log('All face detection models loaded successfully');
        setLoading(false);
      } catch (error) {
        console.error('Error loading models:', error);
        setLoading(false);
      }
    };

    const startVideo = () => {
      navigator.mediaDevices
        .getUserMedia({ 
          video: { 
            width: { ideal: 1280 }, 
            height: { ideal: 720 },
            facingMode: 'user'
          } 
        })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => console.error('Error accessing webcam: ', err));
    };

    const handleVideoPlay = () => {
      const detectionInterval = setInterval(async () => {
        if (videoRef.current && canvasRef.current) {
          try {
            // Improved detection with better options
            const detections = await faceapi
              .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions({
                inputSize: 416,
                scoreThreshold: 0.5
              }))
              .withFaceLandmarks()
              .withFaceExpressions()
              .withFaceDescriptors();

            const canvas = canvasRef.current;
            const displaySize = {
              width: videoRef.current.videoWidth,
              height: videoRef.current.videoHeight,
            };

            faceapi.matchDimensions(canvas, displaySize);
            const resized = faceapi.resizeResults(detections, displaySize);

            // Clear and redraw
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw detections with better visualization
            faceapi.draw.drawDetections(canvas, resized);
            faceapi.draw.drawFaceLandmarks(canvas, resized);
            faceapi.draw.drawFaceExpressions(canvas, resized);

            // Update face count
            setFaceCount(detections.length);

            // Update mood based on primary face detected
            if (detections.length > 0 && detections[0].expressions) {
              const { mood, confidence } = getMoodFromExpressions(detections[0].expressions);
              setDetectedMood(mood);
              setConfidence(confidence);
              
              // Notify parent component
              if (onMoodDetected) {
                onMoodDetected(mood);
              }
            }
          } catch (error) {
            console.error('Error during face detection:', error);
          }
        }
      }, 300);

      detectionIntervalRef.current = detectionInterval;
      return () => clearInterval(detectionInterval);
    };

    loadModels().then(() => {
      startVideo();
      if (videoRef.current) {
        const cleanup = handleVideoPlay();
        return cleanup;
      }
    });
  }, [setLoadingMood, onMoodDetected, triggerCapture]);

  // Listen for trigger to capture - SEPARATE EFFECT AT TOP LEVEL
  useEffect(() => {
    if (triggerCapture) {
      // Perform capture asynchronously
      (async () => {
        if (videoRef.current && canvasRef.current) {
          try {
            const detections = await faceapi
              .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions({
                inputSize: 416,
                scoreThreshold: 0.5
              }))
              .withFaceLandmarks()
              .withFaceExpressions()
              .withFaceDescriptors();

            const canvas = canvasRef.current;
            const displaySize = {
              width: videoRef.current.videoWidth,
              height: videoRef.current.videoHeight,
            };

            faceapi.matchDimensions(canvas, displaySize);
            const resized = faceapi.resizeResults(detections, displaySize);

            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            faceapi.draw.drawDetections(canvas, resized);
            faceapi.draw.drawFaceLandmarks(canvas, resized);
            faceapi.draw.drawFaceExpressions(canvas, resized);

            setFaceCount(detections.length);

            if (detections.length > 0 && detections[0].expressions) {
              const { mood, confidence } = getMoodFromExpressions(detections[0].expressions);
              setDetectedMood(mood);
              setConfidence(confidence);
              
              if (onMoodDetected) {
                onMoodDetected(mood);
              }

              console.log(`✓ Face captured! Mood: ${mood}, Confidence: ${confidence}%`);
            } else {
              alert('❌ No face detected. Please ensure your face is visible in the camera.');
            }
          } catch (error) {
            console.error('Error during capture:', error);
            alert('Error capturing face. Please try again.');
          }
        }
      })();
    }
  }, [triggerCapture, onMoodDetected]);

  return (
    <div style={styles.container}>
      <div style={styles.videoContainer}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={styles.video}
        />
        <canvas
          ref={canvasRef}
          style={styles.canvas}
        />
      </div>

      {/* Mood Information Display */}
      {detectedMood && (
        <div style={styles.moodInfo}>
          <div style={styles.moodDisplay}>
            <h2 style={styles.moodText}>😊 {detectedMood}</h2>
            <p style={styles.confidence}>Confidence: {confidence}%</p>
            <p style={styles.faceCount}>Faces Detected: {faceCount}</p>
          </div>
        </div>
      )}

      {loading && (
        <div style={styles.loadingOverlay}>
          <p>Loading face detection models...</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundColor: '#1a1a1a'
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transform: 'scaleX(-1)'
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    transform: 'scaleX(-1)'
  },
  moodInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    color: '#fff',
    padding: '15px 25px',
    borderRadius: '10px',
    backdropFilter: 'blur(10px)',
    border: '2px solid #4CAF50'
  },
  moodDisplay: {
    textAlign: 'center'
  },
  moodText: {
    margin: '0 0 10px 0',
    fontSize: '24px'
  },
  confidence: {
    margin: '5px 0',
    fontSize: '14px',
    color: '#4CAF50'
  },
  faceCount: {
    margin: '5px 0',
    fontSize: '12px',
    color: '#888'
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '18px'
  }
};

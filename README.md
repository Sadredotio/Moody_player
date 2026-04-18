# 🎭 Moody Player - Emotion-Based Music Discovery

A web application that detects your facial emotions and recommends songs based on your mood!

## Features

- **Real-time Facial Emotion Detection**: Uses face-api.js to detect 7 different emotions from your webcam
- **Mood-Based Song Recommendation**: Automatically fetches and plays songs matching your detected mood
- **Music Player**: Built-in player with playlist management and playback controls
- **Modern UI**: Responsive design with intuitive controls
- **Backend API**: Express.js API for song management

## Project Structure

```
Moody_player/
├── Backend/
│   ├── src/
│   │   ├── app.js                 # Express app setup
│   │   ├── db/
│   │   │   └── db.js              # MongoDB connection
│   │   ├── models/
│   │   │   └── song.model.js      # Song schema
│   │   ├── routes/
│   │   │   ├── song.routes.js     # Song endpoints
│   │   │   └── admin.routes.js    # Admin endpoints
│   │   └── service/
│   │       └── storage.service.js # File upload service
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── Frontend/
    ├── src/
    │   ├── components/
    │   │   ├── FacialExpression.jsx   # Face detection component
    │   │   ├── MoodSongs.jsx          # Music player component
    │   │   └── App.jsx
    │   ├── main.jsx
    │   └── App.css
    ├── public/
    │   └── models/                    # face-api.js models
    ├── package.json
    └── vite.config.js
```

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. **Navigate to Backend directory:**
   ```bash
   cd Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure .env file:**
   ```env
   MONGO_URL=mongodb://localhost:27017/moody_player
   PORT=3000
   IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
   IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
   IMAGEKIT_URL=your_imagekit_url_endpoint
   ```

5. **Start Backend Server (Development):**
   ```bash
   npm run dev
   ```
   
   Or for production:
   ```bash
   npm start
   ```


### Frontend Setup

1. **Navigate to Frontend directory:**
   ```bash
   cd Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start Frontend Development Server:**
   ```bash
   npm run dev
   ```

4. **Open in Browser:**
   ```
   http://localhost:5173
   ```

## API Endpoints

### Song Routes

- **GET /song/songs?mood=<mood>** - Get songs by mood
  ```json
  Query: mood=Happy, Sad, Angry, Fearful, Disgusted, Surprised, Neutral
  ```


## How to Use

1. **Start both Backend and Frontend** servers as shown above

2. **Allow Webcam Access** when prompted in the browser

3. **Position Your Face** in front of the webcam - the app will start detecting emotions immediately

4. **Wait for Mood Detection** - the detected mood will display in the interface

5. **Click "Get Songs for This Mood"** button to fetch songs for your detected emotion

6. **Play Songs** using the music player controls:
   - Use Play/Pause button or player controls
   - Click on any song in the playlist to play it
   - Use Next/Previous buttons to navigate

## Emotions Supported

- **Happy**: Upbeat, positive music
- **Sad**: Melancholic, emotional music
- **Angry**: Energetic, intense music
- **Fearful**: Suspenseful, dark music
- **Disgusted**: Dark, edgy music
- **Surprised**: Dynamic, varied music
- **Neutral**: Calm, steady music

## Technology Stack

### Backend
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Multer** - File upload
- **ImageKit** - Cloud storage
- **CORS** - Cross-origin support
- **dotenv** - Environment variables

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **face-api.js** - Facial detection & emotion recognition
- **HTML5 Audio API** - Music playback

## Audio Files

Demo songs use SoundHelix test audio files. In production, replace with actual music files:
- Upload files to a cloud storage service (ImageKit, AWS S3, etc.)
- Update the song documents with proper audio URLs

## Troubleshooting

### Webcam not opening
- Check browser permissions for camera access
- Ensure HTTPS is used (required for camera access)
- Try a different browser

### Backend connection error
- Ensure MongoDB is running
- Check MONGO_URL in .env file
- Verify backend server is running on port 3000

### No songs found
- Seed demo songs using `/admin/seed` endpoint
- Check MongoDB connection and database

### CORS errors
- Backend CORS is already enabled
- Ensure frontend runs on localhost:5173

### Face detection not working
- Ensure face-api.js models are loaded (check in browser console)
- Download latest models from: https://github.com/vladmandic/face-api

## Environment Variables

```env
# MongoDB Connection URL
MONGO_URL=mongodb://localhost:27017/moody_player

# Server Port
PORT=3000

# ImageKit Configuration (for file uploads)
IMAGEKIT_PUBLIC_KEY=your_key
IMAGEKIT_PRIVATE_KEY=your_key
IMAGEKIT_URL=your_url_endpoint
```


## Features to Add

- [ ] User authentication
- [ ] Save favorite songs
- [ ] Playlist creation
- [ ] Social sharing
- [ ] Advanced audio visualization
- [ ] Multiple language support
- [ ] Export playlist
- [ ] Real Spotify Integration
- [ ] Mobile app version

---

**Enjoy discovering music based on your mood! 🎵**

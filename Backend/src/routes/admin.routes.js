const express = require('express');
const router = express.Router();
const songModel = require("../models/song.model");

// Admin endpoint to seed demo songs (for testing)
router.post('/seed', async (req, res) => {
  try {
    // Clear existing songs
    await songModel.deleteMany({});

    // Add demo songs for different moods
    const demoSongs = [
      {
        title: "Walking on Sunshine",
        artist: "Katrina & The Waves",
        mood: "Happy",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
      },
      {
        title: "Good as Hell",
        artist: "Lizzo",
        mood: "Happy",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
      },
      {
        title: "Tears in Heaven",
        artist: "Eric Clapton",
        mood: "Sad",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
      },
      {
        title: "Someone Like You",
        artist: "Adele",
        mood: "Sad",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
      },
      {
        title: "Enter Sandman",
        artist: "Metallica",
        mood: "Angry",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
      },
      {
        title: "Scary Mask",
        artist: "Eminem",
        mood: "Angry",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
      },
      {
        title: "Thriller",
        artist: "Michael Jackson",
        mood: "Fearful",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
      },
      {
        title: "Ghostemane",
        artist: "Ghost Myself",
        mood: "Fearful",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
      },
      {
        title: "When You Were Gone",
        artist: "The Cranberries",
        mood: "Neutral",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
      },
      {
        title: "Wish You Were Here",
        artist: "Pink Floyd",
        mood: "Neutral",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
      }
    ];

    const createdSongs = await songModel.insertMany(demoSongs);

    res.status(201).json({
      message: 'Demo songs seeded successfully',
      songs: createdSongs
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error seeding songs',
      error: error.message
    });
  }
});

// Get all songs (for demo purposes)
router.get('/all', async (req, res) => {
  try {
    const songs = await songModel.find();
    res.status(200).json({
      message: "All songs fetched successfully",
      count: songs.length,
      songs
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching songs',
      error: error.message
    });
  }
});

module.exports = router;
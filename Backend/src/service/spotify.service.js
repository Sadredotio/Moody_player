const axios = require('axios');

// Mood to Spotify seed genres mapping
const MOOD_TO_GENRES = {
  'Happy': ['happy', 'feel-good', 'pop', 'bollywood'],
  'Sad': ['sad', 'acoustic', 'indie', 'soul'],
  'Angry': ['metal', 'hip-hop', 'punk', 'rock'],
  'Fearful': ['ambient', 'electronic', 'dark'],
  'Disgusted': ['alternative', 'punk', 'metal'],
  'Surprised': ['pop', 'dance', 'electronic'],
  'Neutral': ['pop', 'indie', 'bollywood']
};

// Mood to search keywords for Hindi songs
const MOOD_TO_HINDI_KEYWORDS = {
  'Happy': ['khushi', 'naach', 'party', 'joyful hindi songs'],
  'Sad': ['sad hindi', 'dard', 'emotional hindi', 'ghazal'],
  'Angry': ['rock hindi', 'aggressive hindi', 'angry bollywood'],
  'Fearful': ['ambient hindi', 'mysterious', 'psychedelic hindi'],
  'Disgusted': ['edgy hindi', 'rebellious', 'alternative hindi'],
  'Surprised': ['upbeat hindi', 'dance hindi', 'electro hindi'],
  'Neutral': ['chill hindi', 'lofi hindi', 'indie hindi']
};

class SpotifyService {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  // Get Spotify Access Token
  async getAccessToken() {
    try {
      // Check if token is still valid
      if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const clientId = process.env.SPOTIFY_CLIENT_ID;
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        console.warn('Spotify credentials not configured. Using fallback songs.');
        return null;
      }

      const response = await axios.post('https://accounts.spotify.com/api/token', 
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
      
      return this.accessToken;
    } catch (error) {
      console.error('Error getting Spotify token:', error.message);
      return null;
    }
  }

  // Search Hindi songs by mood
  async getHindiSongsByMood(mood) {
    try {
      const token = await this.getAccessToken();
      
      if (!token) {
        console.log('Using fallback Hindi songs for mood:', mood);
        return this.getFallbackHindiSongs(mood);
      }

      const keywords = MOOD_TO_HINDI_KEYWORDS[mood] || MOOD_TO_HINDI_KEYWORDS['Neutral'];
      const searchQuery = `${keywords[0]} hindi`;

      const response = await axios.get('https://api.spotify.com/v1/search', {
        params: {
          q: searchQuery,
          type: 'track',
          limit: 10,
          market: 'IN' // India market for Hindi songs
        },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.tracks.items.length === 0) {
        return this.getFallbackHindiSongs(mood);
      }

      return response.data.tracks.items.map(track => ({
        title: track.name,
        artist: track.artists[0].name,
        audio: track.preview_url, // Preview URL (30 seconds)
        mood: mood,
        albumArt: track.album.images[0]?.url,
        spotifyUrl: track.external_urls.spotify,
        isPreview: true,
        source: 'spotify'
      })).filter(song => song.audio !== null); // Filter out songs without preview
    } catch (error) {
      console.error('Error fetching Hindi songs from Spotify:', error.message);
      return this.getFallbackHindiSongs(mood);
    }
  }

  // Fallback: Curated Hindi songs database (info only, no preview)
  getFallbackHindiSongs(mood) {
    const hindiSongs = {
      'Happy': [
        { title: 'Badshah - Paagal', artist: 'Badshah', mood: 'Happy', source: 'fallback' },
        { title: 'Yaari Hai', artist: 'Diler Mehndi', mood: 'Happy', source: 'fallback' },
        { title: 'Mundian To Bach Ke', artist: 'Panjabi MC', mood: 'Happy', source: 'fallback' },
        { title: 'Gallan Goodiyaan', artist: 'Daler Mehndi', mood: 'Happy', source: 'fallback' },
        { title: 'Khud Ke Liye', artist: 'Badshah', mood: 'Happy', source: 'fallback' }
      ],
      'Sad': [
        { title: 'Tum Hi Ho', artist: 'Arijit Singh', mood: 'Sad', source: 'fallback' },
        { title: 'Agar Tum Saath Ho', artist: 'Arijit Singh', mood: 'Sad', source: 'fallback' },
        { title: 'Ae Dil Hai Mushkil', artist: 'Arijit Singh', mood: 'Sad', source: 'fallback' },
        { title: 'Raaz Aankhon Mein', artist: 'Neha Kakkar', mood: 'Sad', source: 'fallback' },
        { title: 'Baarish Ban Jaana', artist: 'Atif Aslam', mood: 'Sad', source: 'fallback' }
      ],
      'Angry': [
        { title: 'Galliyan', artist: 'Alia Bhatt', mood: 'Angry', source: 'fallback' },
        { title: 'Badtameez Dil', artist: 'Benny Dayal', mood: 'Angry', source: 'fallback' },
        { title: 'Dangerous', artist: 'Arijit Singh', mood: 'Angry', source: 'fallback' },
        { title: 'Masti', artist: 'Arijit Singh', mood: 'Angry', source: 'fallback' },
        { title: 'High Heels', artist: 'Arijit Singh', mood: 'Angry', source: 'fallback' }
      ],
      'Fearful': [
        { title: 'Dil Ibadat', artist: 'Arijit Singh', mood: 'Fearful', source: 'fallback' },
        { title: 'Iktara', artist: 'Arijit Singh', mood: 'Fearful', source: 'fallback' },
        { title: 'Sunn Raha Hai', artist: 'Arijit Singh', mood: 'Fearful', source: 'fallback' },
        { title: 'Duniya', artist: 'Arijit Singh', mood: 'Fearful', source: 'fallback' },
        { title: 'Phir Kabhi', artist: 'Arijit Singh', mood: 'Fearful', source: 'fallback' }
      ],
      'Disgusted': [
        { title: 'Badtameez Dil', artist: 'Benny Dayal', mood: 'Disgusted', source: 'fallback' },
        { title: 'Duma Dum', artist: 'Badshah', mood: 'Disgusted', source: 'fallback' },
        { title: 'Party All Night', artist: 'Badshah', mood: 'Disgusted', source: 'fallback' },
        { title: 'Wakhra Swag', artist: 'Badshah', mood: 'Disgusted', source: 'fallback' },
        { title: 'Positive Vibes', artist: 'Badshah', mood: 'Disgusted', source: 'fallback' }
      ],
      'Surprised': [
        { title: 'What a Wonderful Thing', artist: 'Diljit Dosanjh', mood: 'Surprised', source: 'fallback' },
        { title: 'Mundian To Bach Ke', artist: 'Panjabi MC', mood: 'Surprised', source: 'fallback' },
        { title: 'Dj Wale Babu', artist: 'Badshah', mood: 'Surprised', source: 'fallback' },
        { title: 'One Kiss', artist: 'Badshah', mood: 'Surprised', source: 'fallback' },
        { title: 'Gal Ban Gayi', artist: 'Badshah', mood: 'Surprised', source: 'fallback' }
      ],
      'Neutral': [
        { title: 'Tera Ban Jaunga', artist: 'Akhil Sachdeva', mood: 'Neutral', source: 'fallback' },
        { title: 'Soch Na Sake', artist: 'Arijit Singh', mood: 'Neutral', source: 'fallback' },
        { title: 'Raabta', artist: 'Arijit Singh', mood: 'Neutral', source: 'fallback' },
        { title: 'Samjhavan Ke Saath', artist: 'Arjun Kanungo', mood: 'Neutral', source: 'fallback' },
        { title: 'Sukoon', artist: 'Arijit Singh', mood: 'Neutral', source: 'fallback' }
      ]
    };

    return hindiSongs[mood] || hindiSongs['Neutral'];
  }

  // Get full Bollywood/Hindi songs with Spotify data
  async getFullHindiSongs(mood) {
    const token = await this.getAccessToken();
    
    if (!token) {
      return this.getFallbackHindiSongs(mood);
    }

    try {
      // Search for Hindi/Bollywood songs matching the mood
      const genres = MOOD_TO_GENRES[mood] || MOOD_TO_GENRES['Neutral'];
      const searchQuery = `bollywood hindi ${genres[0]}`;

      const response = await axios.get('https://api.spotify.com/v1/search', {
        params: {
          q: searchQuery,
          type: 'track',
          limit: 20,
          market: 'IN'
        },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      return response.data.tracks.items.map(track => ({
        title: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        mood: mood,
        albumArt: track.album.images[0]?.url,
        spotifyUrl: track.external_urls.spotify,
        audio: track.preview_url,
        isPreview: true,
        source: 'spotify'
      })).filter(song => song.audio !== null);
    } catch (error) {
      console.error('Error fetching full Hindi songs:', error.message);
      return this.getFallbackHindiSongs(mood);
    }
  }
}

module.exports = new SpotifyService();

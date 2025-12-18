
export interface PrayerRecord {
  id: string;
  userName: string;
  request: string;
  prayer: string;
  timestamp: Date;
  audioData?: string; // base64 (prayer speech)
  hymnTitle?: string; // Recommended hymn title
  hymnUrl?: string;   // URL to hymn instrumental
}

export interface GeminiResponse {
  text: string;
  audio?: string;
}

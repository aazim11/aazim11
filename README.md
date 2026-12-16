# Tilawah

A respectful Quran web app for listening to the full Quran (114 surahs) with:

- **Sheikh Saud Al-Shuraim**
- **Sheikh Yasser Al-Dossary**

## Features

- Audio and Video modes (thematic cinematic backgrounds in Video)
- Arabic + English (Saheeh International) + Urdu (Fatah Muhammad Jalandhari)
- Reciter picker, ayah navigation, continue from last position
- Optional mosque-hall ambience (subtle WebAudio low-shelf + reverb)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Audio streams surah murattal from quranicaudio.com (with qurancdn verse timings) for Al-Shuraim and Al-Dossary — chosen after A/B against user sample clips. Text from api.quran.com. Background stills are remote Unsplash URLs (not bundled). Mosque ambience (WebAudio) is on by default.

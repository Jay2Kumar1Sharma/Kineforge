# Your own voice, with captions

Kineforge uses a real recording that the person gives you. It never makes an artificial voice. If there is no recording, ask for one or make the video without a voice.

## 1. Record
A phone in a quiet room with soft furniture is enough. Hold it a hand's width away. Read one sentence for each scene and pause for about a second between them. MP3, WAV and M4A all work. Loudness is corrected for you; echo and background noise are not.

## 2. Add it to the storyboard
Put the files in the video's `media` folder:

    "voice": { "file": "me.m4a", "captions": "me.srt", "style": "pop" }

| Field | Meaning |
|---|---|
| `file` | The recording |
| `captions` | An `.srt` or `.vtt`, a `.json` with word times from a speech-to-text tool, or a plain `.txt` with the words as spoken |
| `style` | `pop`: words arrive as they are said, the current one in colour. `line`: the phrase on a dark plate, calm and clear. `karaoke`: the phrase stays and a coloured box follows the words |
| `start` | Seconds into the video when the recording begins. 0 if left out |
| `volume` | 1 is normal. 1.3 puts the voice further in front of the music |
| `place` | `bottom` if left out, `top`, or the distance from the top in pixels |

**How exact are the times?** Files with a time for each word are exact. A normal `.srt` is exact for each phrase, and words inside it are estimated from their length. A plain `.txt` is **approximate**: Kineforge finds the pauses in the recording and shares the words between them. It works best with clear pauses and with the exact words that were spoken. Always watch the draft with sound.

## 3. Fit the scenes to the speech
The video is as long as its scenes, not as long as the recording. The checker warns when the voice is still speaking at the end. `suggestBeats` in `engine/captions.mjs` proposes the beats for each scene, with the words that belong to it. Read its suggestion: it matches words and pauses, not meaning. If a scene needs more time than the speech gives it, record a longer pause.

Say more than the screen shows, or say it differently. Reading a headline aloud word for word is dull. With captions on, keep headlines short.

## What happens by itself
- Captions keep to one or two short lines in the area apps leave free, and scenes move up to make room. Scenes get about a quarter less height, and full ones are made smaller to fit. A full `feed` or a long ending becomes hard to read, so use simpler scenes with a voice.
- Music gets quieter while you speak and returns in the pauses. The finished sound is about -14 LUFS, the level phones and apps expect.
- Hindi and other joined scripts are only ever split between words.
- An `.srt` is saved next to the finished video. Instagram, YouTube and others accept it as their own captions, which can be translated and searched. If you upload it, viewers may see both, so choose one.

## Before you publish
Have a native speaker read the captions. Get permission from anyone whose voice you use. Check names and numbers: speech-to-text tools often get them wrong.

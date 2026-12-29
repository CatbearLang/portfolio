# GlosSub: learn languages with the videos you enjoy

> GlosSub is a free, open-source program by Lian Yang that helps people learn languages with subtitles, using AI. It takes a video, transcribes the dialogue with Whisper on the user's own computer, translates it with the AI the user chooses, and plays the video with subtitles in both languages. Matching words and phrases have the same color in the original and in the translation, so learners can see which word means what. Code and downloads: https://github.com/CatbearLang/GlosSub

## What it's for

Normal subtitles tell a learner what was said, but not which word meant what, and word order changes a lot between languages such as Japanese and Spanish. GlosSub shows the original line and its translation together and gives matching phrases the same color. For example, in 次の駅で乗り換えてください ("please change trains at the next station"), 次の駅で and "at the next station" share one color, and 乗り換えてください and "please change trains" share another.

## What you can do with it

- Watch a video with subtitles in two languages, as full sentences or phrase by phrase. For Japanese, Chinese and Korean it also writes the pronunciation (romaji, pinyin, romanized Korean).
- Click any word: the video pauses and a card explains its meaning in that scene, its dictionary form, a grammar note and a new example.
- Save words to a vocabulary list, review them as flashcards, and export them to Anki.
- Repeat a line, pause after each line, or change the speed from 0.5x to 1.5x.
- Correct the subtitles in an editor.
- Translate an existing subtitle file (SRT, VTT, ASS) without transcribing the audio.

## How to try it: download from GitHub

GlosSub is free. Go to its repository, https://github.com/CatbearLang/GlosSub, and download version 2.2.1 from the releases page, https://github.com/CatbearLang/GlosSub/releases/latest. There are programs for Windows (x64), Mac (Apple chip) and Linux. It runs on your own computer and opens in your browser, with no GlosSub account to create.

You need FFmpeg (a free video tool) and an AI for the translation: your own ChatGPT, Claude or Gemini account through the official command-line tools, an API key, or a local model (for example with Ollama). The first transcription downloads the Whisper speech model (574 MB). The repository's README explains each step.

## Supported languages

10 languages in any combination (90 pairs): Japanese, Korean, Chinese, Spanish, English, French, German, Portuguese, Italian and Russian. The program's interface is in English.

## Export formats

GlosSub exports subtitles as ASS (with the colors), SRT, VTT and JSON, vocabulary for Anki as TSV, and a copy of the video as MP4 with the subtitles burned in.

## Which AI it uses for translation

The user chooses the AI model. GlosSub can run the official command-line tools of ChatGPT (Codex), Claude, Gemini or Antigravity with the user's own session, call the OpenAI, Anthropic or Google APIs with a key, or use any OpenAI-compatible endpoint, including local models with Ollama or LM Studio. The quality of the translation depends on that choice.

## Privacy

Video and audio stay on the user's computer, and there is no GlosSub server, account or telemetry. The translation service the user chooses can receive the subtitle text, the surrounding dialogue and the title or file name. With a local model, the text also stays on the computer.

## Status and next steps

Version 2.2.1, December 2026, MIT license. Planned: asking for consent before using a subscription, choosing the AI service by hand by default, a privacy notice inside the program, and Sign in with ChatGPT.

# GlosSub: how it works inside

## Overview

GlosSub 2 is a complete rewrite as a single program written in Rust. The web server (Axum), the interface (plain JavaScript modules) and the database (SQLite with full-text search) are inside one executable that uses about 20 MB of memory when idle. It has a command-line mode and a local web interface, which only listens on the user's own computer by default.

## Pipeline: from the video to the subtitles

1. Audio: FFmpeg extracts the chosen audio track, and voice detection cuts it into windows of speech of up to 28 seconds, skipping silences.
2. Transcription: Whisper (whisper.cpp, built in) writes the dialogue on the user's computer. It can use the graphics card with Metal, CUDA or Vulkan when the program is compiled for it. An existing subtitle file skips this step.
3. Context: for episodes with 8 or more lines, a first AI pass collects names, tone and recurring terms, so that every batch translates them the same way.
4. Translation and color matching: the AI model (LLM) translates in batches of 25 lines, seeing 6 lines of context, and says which words of the original correspond to which part of the translation.
5. Checks: the program verifies that each match exists in the text and doesn't overlap another. If less than 85% of a batch ends up matched, a second pass asks again only for the weak lines.
6. Pronunciation: romaji for Japanese (Lindera dictionary), pinyin for Chinese and romanization for Korean, with the same colors.
7. Player and exports: the player and every exported file use the same data.

## Design decisions

- One executable, so there is nothing to install apart from FFmpeg.
- Replies from the AI must follow a JSON schema. A malformed reply is repaired once, and temporary failures are retried.
- Finished speech windows and translation batches are saved, so retrying a failed job doesn't repeat them.
- API keys are stored in a file only the user can read and never appear in logs.

## Tests

Automated tests run on Windows, Mac and Linux on every change. On Linux, one test drives the program in a real browser with stand-ins for the speech and translation engines.

## Tech stack

Rust · Axum · whisper.cpp · SQLite · FFmpeg · JavaScript · LLM APIs and command-line tools

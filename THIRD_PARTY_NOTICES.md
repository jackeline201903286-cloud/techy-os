# Third-party notices

The original Computerfuchs project bundles the third-party assets listed below.
Its original code is © 2026 Philipp Weber under the MIT License (see `LICENSE`).
This adaptation retains those notices and adds the Techy learning activities.

Techy OS adaptation: Jackeline Canel (project direction, educational design, adaptation and development), with AI development assistance from ChatGPT (OpenAI). See CONTRIBUTORS.md. The original copyright notice and third-party licenses remain unchanged.

## Fluent Emoji (images in `public/emoji/`)

The colourful pictures are a curated subset of the *Color* style of
[Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft,
optimised with SVGO. They are used unchanged in appearance.

- Licence: MIT — full text in `public/emoji/LICENSE-fluentui-emoji.txt`
- Copyright (c) Microsoft Corporation

## Fonts (bundled at build time via Fontsource)

- [Nunito](https://fonts.google.com/specimen/Nunito) by Vernon Adams and others — SIL Open Font License 1.1
- [Fredoka](https://fonts.google.com/specimen/Fredoka) by Milena Brandão and Hafontia — SIL Open Font License 1.1

The font files are served from the same origin as the app. No request goes to
Google Fonts or any other third-party server.

## Songs

The melodies in `src/core/songs.ts` – *Alle meine Entchen*, *Hänschen klein*,
*Bruder Jakob*, the melody known as *Morgen kommt der Weihnachtsmann* (*Ah !
vous dirai-je, maman*) and *Zum Geburtstag viel Glück* (*Good Morning to All* by
Mildred and Patty Hill, 1893) – are traditional or long in the public domain.
They were written down as note sequences for this project and are played with
Web Audio; no recordings are included.

## Runtime libraries

- [React](https://react.dev) and React DOM — MIT License

## Techy mascot

In version 0.2.4, `src/os/TechyArt.tsx` draws a code-native SVG mascot based on the visual reference supplied by the project owner: a white and blue robot face with pink earpieces and a mint antenna. `public/brand/techy.svg` and the PNG installation icons are exports of that SVG. No new license for the supplied reference artwork or character is asserted here.

The desktop icons and illustrations in the new mathematics, programming and page-drag activities are original SVG drawings for this adaptation. The programming activities use a small original block interpreter; they do not include Scratch, ScratchJr or their artwork or logos.

## Additions in Techy OS 0.3.0

The two principal pet drawings, their accessory SVGs, the language and observation illustrations, the short story, the pixel-art template, the music icons and the block story studio are code-native additions for this adaptation. The studio is an original implementation, not a bundled copy of ScratchJr, Scratch or their visual assets. The music workshop uses local Web Audio synthesis and contains no sampled instrument recordings.

## Additions in Techy OS 0.4.0

The five subject folder icons, the food illustrations, the additional short stories and their scenes, and the typing activities are original code and content for this adaptation. Pet vocalizations are synthesized locally with Web Audio; no human speech, sampled animal recordings or third-party audio files are used for pet care.

The project owner supplied *Mokito-web*, by Samuel Moniz Pereira, as a functional reference for a virtual pet's care and reactions. No Mokito source code, sprites, fonts or audio are bundled. Its custom license is not replaced or asserted to be MIT here.

The supplied *Jumpstart Activity Book* informed the categories of observation, letters, counting and matching. The book, its illustrations and its text are not redistributed in this project; new content is written in Spanish. Its scope and page references are recorded separately in the teaching guide.

# Lost the Plot

**Read a few pages. Say what you remember. Watch it as a short film.**

- Live app: [lost-the-plot-delta.vercel.app](https://lost-the-plot-delta.vercel.app)
- Demo films: [lost-the-plot-delta.vercel.app/demo](https://lost-the-plot-delta.vercel.app/demo)
- Demo video: [youtu.be/gfTq_ZbDp7I](https://youtu.be/gfTq_ZbDp7I)

A new film takes about 3 minutes, so start with the demo films. No login needed.

![A cut paper film: Ramanujan sends a letter to Hardy. The subtitles are the exact words it was given.](public/films/ramanujan-day-1.jpg)

## The problem

We read a book, and forget most of it a week later. Lost the Plot gives you a reason to say it in your own words: they become a film.

Made for the Sarvam Year-End Hackathon, track **Read More Books**.

## What it does

1. You read a few pages of your book.
2. You talk about them for up to 60 seconds, in your own language.
3. You get a short animated film, made only from what you said. If you got something wrong, the film shows it your way.
4. You come back tomorrow. If you stopped at an open question, the film ends on it, and the next day can answer it.
5. You finish the book, and all your days become one movie.

## How it uses Sarvam

| Sarvam product | What it does here | Code |
| --- | --- | --- |
| Dictate | Turns your speech into text while you talk | [`voice/dictate.ts`](voice/dictate.ts) |
| Translate (Mayura) | Tells the film agent what your words mean in English | [`voice/translate.ts`](voice/translate.ts) |
| Prism | Picks the look: flat cartoon for made-up stories, cut paper for real things | [`mastra/choose-style.ts`](mastra/choose-style.ts) |
| Token Factory (DeepSeek, `deepseekv4.1-flash-1214`) | Writes the plan of the film, and draws the special things in your story | [`mastra/film-agent.ts`](mastra/film-agent.ts), [`mastra/draw-thing.ts`](mastra/draw-thing.ts) |
| Language detection | Finds the language of the film, so it gets the right voice | [`voice/speak.ts`](voice/speak.ts) |
| Bulbul | Reads every subtitle out loud | [`voice/speak.ts`](voice/speak.ts) |

## How it works

This is not a video model.

1. The AI writes a plan of the film: the scenes, the people, the places and the subtitles.
2. Our code checks the plan and tells the AI what to fix. For example, the subtitles must be your own words.
3. If we have no picture of a thing, like a pair of iron tongs, the AI draws it. Our code rebuilds the drawing from simple shapes, so no code from the AI ever runs.
4. Our own engine draws the film in your browser and adds music and the voice. You can save it as a video.

## Languages

English, Hindi, Marathi, Bengali, Punjabi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam. You can also mix Hindi and English.

The subtitles stay in the language you spoke.

## Run it yourself

You need [Node.js](https://nodejs.org) 22.13 or newer, and a Sarvam API key.

1. Get the code:

   ```bash
   git clone https://github.com/tan-oi/Lost-the-Plot.git
   cd Lost-the-Plot
   npm install
   ```

2. Make a file named `.env.local` in the project folder, and put your key in it:

   ```bash
   SARVAM_API_KEY=your-key
   ```

   **Never commit this file.** Git ignores it already. Only the server uses the key.

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open [localhost:3000/books](http://localhost:3000/books), add a book, and talk about it.

A new film uses Sarvam credits. To see films without a key, open [localhost:3000/demo](http://localhost:3000/demo) or [localhost:3000/books?samples](http://localhost:3000/books?samples).

## What isn't perfect yet

- A new film takes about 3 minutes.
- Sometimes a drawing fails or takes too long. Then the film uses a ready-made picture.
- Your books are saved only in your own browser. On another phone or computer, the shelf doesn't have them.

## Credits

- Small pictures: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT).
- Fonts and the map: see [`kits/color/CREDITS.md`](kits/color/CREDITS.md) and [`kits/paper/CREDITS.md`](kits/paper/CREDITS.md).
- Facts about books: [Open Library](https://openlibrary.org).
- The film agent runs on [Mastra](https://mastra.ai).

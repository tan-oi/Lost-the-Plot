# Lost the Plot

**Read a few pages. Say what you remember. Watch it as a short film.**

Lost the Plot helps you remember the books you read. After reading, you talk about the book for up to 60 seconds, in your own language. The app turns your words into a short animated clip. Each day of reading adds a clip, and together they become one movie of the whole book.

Made for the Sarvam Year-End Hackathon, track "Read More Books".

## Setup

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

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open [localhost:3000/books](http://localhost:3000/books), add a book, and talk about it.

A new clip takes about 2 to 3 minutes and uses Sarvam credits. To see finished films without a key, open [localhost:3000/books?samples](http://localhost:3000/books?samples).

## How it uses Sarvam

| Sarvam product                        | What it does here                                               | Code                                               |
| ------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| Dictate                               | Turns your speech into text while you talk                      | [`voice/dictate.ts`](voice/dictate.ts)             |
| Translate (Mayura)                    | Tells the film agent what your words mean in English            | [`voice/translate.ts`](voice/translate.ts)         |
| Prism                                 | Picks the look: flat cartoon for stories, cut paper for facts   | [`mastra/choose-style.ts`](mastra/choose-style.ts) |
| Token Factory (DeepSeek, `deepseekv4.1-flash-1214`) | Writes the film, and draws the special things in your story | [`mastra/film-agent.ts`](mastra/film-agent.ts), [`mastra/draw-thing.ts`](mastra/draw-thing.ts) |

DeepSeek does not make a video. It writes a plan of the film, our code checks that plan, and our own engine draws it in your browser. The subtitles are your own words, in the language you spoke. The films have letters for English, Hindi, Marathi, Bengali, Punjabi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam.

## Credits

Small pictures are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). All licences are in [`kits/color/CREDITS.md`](kits/color/CREDITS.md) and [`kits/paper/CREDITS.md`](kits/paper/CREDITS.md).

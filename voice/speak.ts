import { SarvamAI, SarvamAIClient } from "sarvamai";

// Reads the lines of a film out loud. Bulbul only says the text it gets, it can't add its own ideas.

type Language = SarvamAI.TextToSpeechLanguage;

type Voice = Pick<SarvamAI.TextToSpeechRequest, "model" | "speaker">;

// Bulbul v4 has voices made for telling stories, but not in every language.
const storyteller = (speaker: SarvamAI.TextToSpeechSpeaker): Voice => ({
  model: "bulbul:v4-flash",
  speaker,
});
// This one speaks all 11 languages.
const everyLanguage: Voice = { model: "bulbul:v3", speaker: "shubh" };

const voices: Record<Language, Voice> = {
  "en-IN": storyteller("shubh_en_narration"),
  "hi-IN": storyteller("shubh_enhi_companion"), // people mix Hindi and English
  "mr-IN": storyteller("mrunal_mr_narration"),
  "ta-IN": storyteller("gokul_ta_narration"),
  "te-IN": storyteller("kavitha_te_narration"),
  "kn-IN": storyteller("suchitra_kn_narration"),
  "pa-IN": storyteller("harpreet_pa_narration"),
  "bn-IN": storyteller("bimal_bn_suspense"),
  "gu-IN": storyteller("bhavik_gu_conversation"),
  "ml-IN": everyLanguage,
  "od-IN": everyLanguage,
};

const longestSample = 1000; // Sarvam finds the language in up to 1000 letters
const patience = { timeoutInSeconds: 20, maxRetries: 1 }; // for one line

/** One MP3 for each line, as base64 text. Null means that this line has no voice. */
export async function speak(lines: string[]): Promise<(string | null)[]> {
  const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });
  const language = await findLanguage(client, lines.join(" "));
  if (!language) return lines.map(() => null);
  return Promise.all(
    lines.map((line) => (hasWords(line) ? speakLine(client, line, language) : null)),
  );
}

const hasWords = (line: string) => /[\p{Letter}\p{Number}]/u.test(line);

/** Hindi and Marathi use the same letters, so the letters alone are not enough. */
async function findLanguage(client: SarvamAIClient, text: string) {
  const { language_code } = await client.text.identifyLanguage({
    input: text.slice(0, longestSample),
  });
  return language_code && language_code in voices ? (language_code as Language) : null;
}

async function speakLine(client: SarvamAIClient, text: string, language_code: Language) {
  try {
    const { audios } = await client.textToSpeech.convert(
      {
        text,
        language_code,
        ...voices[language_code],
        temperature: 0.3, // low, so it reads calmly and doesn't make strange sounds
        speech_sample_rate: 24000,
        output_audio_codec: "mp3",
      },
      patience,
    );
    return audios[0] ?? null;
  } catch (error) {
    console.warn("Voice, one line is missing:", error);
    return null;
  }
}


const SPEECH_API_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";

const SPEECH_MODEL = "whisper-large-v3";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export const transcribeAudio = async (audioBlob) => {
  const formData = new FormData();

  const extension = audioBlob.type.includes("ogg")
    ? "ogg"
    : audioBlob.type.includes("mp4")
      ? "m4a"
      : "webm";

  const audioFile = new File(
    [audioBlob],
    `recording.${extension}`,
    { type: audioBlob.type }
  );

  formData.append("file", audioFile);
  formData.append("model", SPEECH_MODEL);
  formData.append("language", "fa");

  const response = await fetch(SPEECH_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.error?.message || "Speech transcription failed"
    );
  }

  const data = await response.json();

  if (!data.text) {
    throw new Error("No speech detected");
  }

  return data.text.trim();
};

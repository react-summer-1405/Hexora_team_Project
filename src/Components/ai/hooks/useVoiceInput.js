
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { transcribeAudio } from "../../../core/services/ai/speechService";

const useVoiceInput = () => {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

   
  const startSpeechRecognition = (setFieldValue) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.lang = "fa-IR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognitionRef.current = recognition;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");

      setFieldValue("message", transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech Error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Speech Recognition Error:", error);
      setIsListening(false);
    }
  };

   
  const startMediaRecording = async (setFieldValue, currentMessage) => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      toast.error("مرورگر شما از ضبط صدا پشتیبانی نمی‌کند.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsListening(false);

        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType,
        });

        stream.getTracks().forEach((track) => track.stop());

        mediaRecorderRef.current = null;
        audioChunksRef.current = [];

        if (!audioBlob.size) return;

        setIsTranscribing(true);

        try {
          const transcript = await transcribeAudio(audioBlob);

          setFieldValue(
            "message",
            [currentMessage, transcript].filter(Boolean).join(" ")
          );
        } catch (error) {
          console.error("Transcription Error:", error);
          toast.error("تبدیل صدا به متن ناموفق بود.");
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsListening(true);
    } catch (error) {
      console.error("Microphone Error:", error);
      toast.error("دسترسی به میکروفون امکان‌پذیر نیست.");
      setIsListening(false);
    }
  };

  const handleVoiceInput = async (setFieldValue, currentMessage) => {
    if (isListening) {
      recognitionRef.current?.stop();

      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }

      setIsListening(false);
      return;
    }

    if (isTranscribing) return;

    const isFirefox = /firefox/i.test(navigator.userAgent);

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition && !isFirefox) {
      startSpeechRecognition(setFieldValue);
    } else {
      await startMediaRecording(setFieldValue, currentMessage);
    }
  };

  return {
    isListening,
    isTranscribing,
    handleVoiceInput,
  };
};

export default useVoiceInput;

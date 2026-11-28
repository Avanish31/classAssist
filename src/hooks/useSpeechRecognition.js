'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * useSpeechRecognition
 *
 * Wraps the browser Web Speech API (SpeechRecognition / webkitSpeechRecognition).
 * Returns helpers the dashboard can call.
 *
 * @param {(text: string) => void} onCaption  Called with every recognised transcript chunk
 */
export function useSpeechRecognition(onCaption) {
  const recognitionRef = useRef(null);
  const [isListening, setIsListening]   = useState(false);
  const [isSupported, setIsSupported]   = useState(true);
  const [error, setError]               = useState(null);
  const onCaptionRef = useRef(onCaption);
  onCaptionRef.current = onCaption;

  useEffect(() => {
    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous      = true;
    recognition.interimResults  = true;
    recognition.lang            = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript   = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t + ' ';
        } else {
          interimTranscript += t;
        }
      }

      if (finalTranscript) onCaptionRef.current({ type: 'final',   text: finalTranscript });
      if (interimTranscript) onCaptionRef.current({ type: 'interim', text: interimTranscript });
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        setError('Microphone permission was denied. Please allow microphone access in your browser settings.');
      } else if (event.error === 'no-speech') {
        // non-fatal, just keep going
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      // If we're supposed to be listening but it ended unexpectedly, restart.
      // This handles auto-pause after silence.
      setIsListening((prev) => {
        if (prev) {
          try { recognition.start(); } catch (_) {}
          return true;
        }
        return false;
      });
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.stop(); } catch (_) {}
    };
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      // already started
      setIsListening(true);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.stop(); } catch (_) {}
    setIsListening(false);
  }, []);

  return { isListening, isSupported, error, startListening, stopListening };
}

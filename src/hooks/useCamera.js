'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

// ---------------------------------------------------------------------------
// TensorFlow.js Hand-Pose Sign-Language Recogniser
//
// Uses @tensorflow-models/hand-pose-detection (MediaPipeHands, tfjs runtime)
// to extract 21 hand landmarks from the webcam feed and classify a supported
// set of classroom sign-language gestures.
// ---------------------------------------------------------------------------

export const SUPPORTED_GESTURES = [
  { label: 'Hello', hint: 'Open palm (all fingers extended)' },
  { label: 'Good', hint: 'Thumbs up' },
  { label: 'No', hint: 'Closed fist' },
  { label: 'Question', hint: 'Index finger raised' },
  { label: 'Repeat', hint: 'Two fingers (V-sign)' },
  { label: 'I understand', hint: 'OK sign (thumb & index pinch)' },
  { label: 'I love you', hint: 'ASL ILY (thumb, index & pinky)' },
];

let detectorPromise = null;

/**
 * Lazily loads TensorFlow.js and the MediaPipeHands detector in the browser.
 */
async function getHandDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const handPoseDetection = await import('@tensorflow-models/hand-pose-detection');
      return handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        {
          runtime: 'tfjs',
          modelType: 'lite',
          maxHands: 1,
        }
      );
    })().catch((err) => {
      detectorPromise = null;
      throw err;
    });
  }
  return detectorPromise;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Classifies 21 MediaPipe hand landmarks into a supported gesture label.
 *
 * @param {Array<{x: number, y: number}>} kp
 * @returns {string|null}
 */
function classifyHandLandmarks(kp) {
  if (!kp || kp.length < 21) return null;

  const wrist = kp[0];
  const thumbIp = kp[3];
  const thumbTip = kp[4];
  const indexMcp = kp[5];
  const indexPip = kp[6];
  const indexTip = kp[8];
  const middleMcp = kp[9];
  const middlePip = kp[10];
  const middleTip = kp[12];
  const ringMcp = kp[13];
  const ringPip = kp[14];
  const ringTip = kp[16];
  const pinkyMcp = kp[17];
  const pinkyPip = kp[18];
  const pinkyTip = kp[20];

  const palmSize = distance(wrist, middleMcp) || 1;

  const isFingerExtended = (tip, pip, mcp) =>
    distance(wrist, tip) > distance(wrist, pip) * 1.05 &&
    distance(wrist, tip) > distance(wrist, mcp) * 1.15;

  const indexOpen = isFingerExtended(indexTip, indexPip, indexMcp);
  const middleOpen = isFingerExtended(middleTip, middlePip, middleMcp);
  const ringOpen = isFingerExtended(ringTip, ringPip, ringMcp);
  const pinkyOpen = isFingerExtended(pinkyTip, pinkyPip, pinkyMcp);

  const thumbOut =
    distance(thumbTip, pinkyMcp) > distance(thumbIp, pinkyMcp) * 1.05 &&
    distance(thumbTip, indexMcp) > palmSize * 0.35;

  const thumbIndexPinch = distance(thumbTip, indexTip) < palmSize * 0.48;
  const thumbPointingUp =
    thumbTip.y < thumbIp.y - palmSize * 0.08 &&
    thumbTip.y < wrist.y - palmSize * 0.25 &&
    distance(thumbTip, indexMcp) > palmSize * 0.35;

  // 1. OK / "I understand"
  if (thumbIndexPinch && middleOpen && ringOpen && pinkyOpen) {
    return 'I understand';
  }

  // 2. ASL "I love you" (thumb + index + pinky)
  if (thumbOut && indexOpen && !middleOpen && !ringOpen && pinkyOpen) {
    return 'I love you';
  }

  // 3. Open palm -> "Hello"
  if (thumbOut && indexOpen && middleOpen && ringOpen && pinkyOpen) {
    return 'Hello';
  }

  // 4. V-sign -> "Repeat"
  if (indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
    return 'Repeat';
  }

  // 5. Index finger raised -> "Question"
  if (indexOpen && !middleOpen && !ringOpen && !pinkyOpen && !thumbIndexPinch) {
    return 'Question';
  }

  // 6. Thumbs up -> "Good"
  if (!indexOpen && !middleOpen && !ringOpen && !pinkyOpen && thumbPointingUp) {
    return 'Good';
  }

  // 7. Closed fist -> "No"
  if (!indexOpen && !middleOpen && !ringOpen && !pinkyOpen && !thumbPointingUp && !thumbOut) {
    return 'No';
  }

  return null;
}

/**
 * Runs TensorFlow.js hand-pose inference on a video/canvas frame.
 *
 * @param {object} detector - Loaded hand-pose-detection detector
 * @param {HTMLVideoElement|HTMLCanvasElement|ImageData} input - Frame input
 * @returns {Promise<string|null>} - Detected gesture label or null
 */
export async function runInference(detector, input) {
  if (!detector || !input) return null;
  const hands = await detector.estimateHands(input, { flipHorizontal: false });
  if (!hands || hands.length === 0) return null;
  return classifyHandLandmarks(hands[0].keypoints);
}

// ---------------------------------------------------------------------------

const INFERENCE_INTERVAL_MS = 100;
const STABILITY_FRAMES = 3;
const COOLDOWN_MS = 1800;

/**
 * useCamera
 *
 * Manages webcam stream lifecycle, loads the TensorFlow.js hand-pose model,
 * and runs real-time gesture recognition while the camera is active.
 *
 * @param {React.RefObject<HTMLVideoElement>} videoRef
 * @param {(label: string) => void} onGesture
 */
export function useCamera(videoRef, onGesture) {
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const detectorRef = useRef(null);
  const isRunningRef = useRef(false);
  const lastInferenceTimeRef = useRef(0);
  const candidateRef = useRef({ label: null, count: 0 });
  const lastEmittedRef = useRef({ label: null, time: 0 });

  const onGestureRef = useRef(onGesture);
  onGestureRef.current = onGesture;

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Offscreen canvas for pixel sampling
  useEffect(() => {
    if (typeof document !== 'undefined') {
      canvasRef.current = document.createElement('canvas');
    }
  }, []);

  const processFrame = useCallback(async () => {
    if (!isRunningRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const now = performance.now();

    if (
      video &&
      canvas &&
      detectorRef.current &&
      video.readyState >= 2 &&
      now - lastInferenceTimeRef.current >= INFERENCE_INTERVAL_MS
    ) {
      lastInferenceTimeRef.current = now;
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 240;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      try {
        const label = await runInference(detectorRef.current, canvas);
        if (!isRunningRef.current) return;

        if (label) {
          if (candidateRef.current.label === label) {
            candidateRef.current.count += 1;
          } else {
            candidateRef.current = { label, count: 1 };
          }

          if (candidateRef.current.count >= STABILITY_FRAMES) {
            const elapsed = Date.now() - lastEmittedRef.current.time;
            if (lastEmittedRef.current.label !== label || elapsed >= COOLDOWN_MS) {
              lastEmittedRef.current = { label, time: Date.now() };
              onGestureRef.current(label);
            }
          }
        } else {
          candidateRef.current = { label: null, count: 0 };
        }
      } catch (err) {
        console.warn('Hand-pose inference error:', err);
      }
    }

    if (isRunningRef.current) {
      rafRef.current = requestAnimationFrame(processFrame);
    }
  }, [videoRef]);

  const startCamera = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    candidateRef.current = { label: null, count: 0 };
    lastEmittedRef.current = { label: null, time: 0 };

    try {
      const [stream, detector] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        }),
        getHandDetector(),
      ]);

      detectorRef.current = detector;
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      isRunningRef.current = true;
      setIsCameraOn(true);
      rafRef.current = requestAnimationFrame(processFrame);
    } catch (err) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission was denied. Please allow camera access in your browser settings.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found. Please connect a webcam and try again.');
      } else {
        setError(`Camera or model error: ${err.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [videoRef, processFrame]);

  const stopCamera = useCallback(() => {
    isRunningRef.current = false;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, [videoRef]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return { isCameraOn, isLoading, error, startCamera, stopCamera };
}

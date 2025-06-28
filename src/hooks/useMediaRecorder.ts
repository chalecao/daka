import { useState, useRef, useCallback, useEffect } from 'react';
import { Config, rangeOptions, operationOptions } from '../components/ConfigScreen';

interface UseMediaRecorderReturn {
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  error: string | null;
}

export const useMediaRecorder = (config: Config): UseMediaRecorderReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!navigator?.mediaDevices?.getDisplayMedia) {
      setError("您的设备不支持网页屏幕录制功能");
    }
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError("您的设备不支持麦克风功能");
    }
  }, []);
  const startRecording = useCallback(async () => {
    try {
      setError(null);

      // 请求屏幕录制权限
      let displayStream = null;
      if (!navigator.mediaDevices.getDisplayMedia) {
        setError("您的设备不支持网页屏幕录制功能");
      } else {
        try {
          displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
          });
        } catch (err) {
          setError('屏幕录制权限被拒绝');
          return;
        }
      }

      // 请求麦克风权限
      let audioStream = null;
      if (!navigator.mediaDevices.getUserMedia) {
        setError("您的设备不支持麦克风功能");
      } else {
        try {
          audioStream = await navigator.mediaDevices.getUserMedia({
            audio: true
          });
        } catch (err) {
          setError('麦克风权限被拒绝');
          return;
        }
      }

      // 合并音频流
      const combinedStream = new MediaStream([
        ...(displayStream?.getTracks() || []),
        ...(audioStream?.getTracks() || [])
      ]);

      streamRef.current = combinedStream;

      const mediaRecorder = new MediaRecorder(combinedStream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `数学打卡-${rangeOptions.find(item => item.value === config.range)?.label}-${operationOptions.find(item => item.value === config.operation)?.label}-${config.cardCount}题-${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      };

      mediaRecorder.start();
      setIsRecording(true);

    } catch (err) {
      setError(err instanceof Error ? err.message : '录制启动失败');
      console.error('Recording error:', err);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // 停止所有轨道
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  }, [isRecording]);

  return {
    isRecording,
    startRecording,
    stopRecording,
    error
  };
};
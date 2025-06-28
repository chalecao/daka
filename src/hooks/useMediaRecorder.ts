import { useState, useRef, useCallback, useEffect } from 'react';
import html2canvas from 'html2canvas'; // 新增依赖
import { Config, rangeOptions, operationOptions } from '../components/ConfigScreen';

interface UseMediaRecorderReturn {
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: (disable?: boolean) => void;
  error: string | null;
  isFallbackMode: boolean; // 新增状态，标识是否使用备选方案
}

export const useMediaRecorder = (config: Config): UseMediaRecorderReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false); // 是否使用Canvas备选方案
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 新增备选方案相关refs
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const screenshotIntervalRef = useRef<number | null>(null);
  const disableDownload = useRef<boolean>(false);

  useEffect(() => {
    // 检测浏览器支持情况
    const supportsRecording = !!navigator.mediaDevices?.getDisplayMedia;
    setIsFallbackMode(!supportsRecording);
    // setIsFallbackMode(true);

    if (!supportsRecording) {
      setError("您的浏览器不支持屏幕录制，将使用备选截图方案");
    }
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError("您的设备不支持麦克风功能");
    }

    // 清理函数
    return () => {
      if (screenshotIntervalRef.current) {
        clearInterval(screenshotIntervalRef.current || 0);
      }
      if (audioRecorderRef.current) {
        audioRecorderRef.current.stop();
      }
    };
  }, []);

  // 截图函数
  const captureScreenshot = useCallback(async () => {
    try {
      const canvas = await html2canvas(document.body);
      return canvas.toDataURL('image/png');
    } catch (err) {
      console.error('截图失败:', err);
      setError('截图失败，请重试');
      return '';
    }
  }, []);

  const getFileName = useCallback(() => {
    return `数学打卡-${rangeOptions.find(item => item.value === config.range)?.label}-${operationOptions.find(item => item.value === config.operation)?.label}-${config.cardCount}题-${new Date().toLocaleDateString()}_${new Date().toLocaleTimeString()}.mp4`;
  }, [config]);

  const drawImg = (screenshot: string, ctx: any, width: number, height: number) => {
    const img = new Image();
    img.src = screenshot;
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
    };
  }

  const startRecording = useCallback(async () => {
    try {
      setError(null);

      let combinedStream: MediaStream;
      // 备选方案：Canvas截图 + 音频录制
      if (isFallbackMode) {
        setIsRecording(true);

        // 1. 获取麦克风权限
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

        // 2. 启动定时截图
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const screenshot = await captureScreenshot();
        // 设置Canvas尺寸（根据截图尺寸）
        const firstImg = new Image();
        firstImg.src = screenshot;
        await new Promise(r => firstImg.onload = r);
        const width = firstImg.width;
        const height = firstImg.height;
        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(firstImg, 0, 0, width, height);
        screenshotIntervalRef.current = setInterval(async () => {
          const tmp = await captureScreenshot();
          drawImg(tmp, ctx as any, width, height);
        }, 1000);
        // 创建媒体流
        const stream = canvas.captureStream(10);

        combinedStream = new MediaStream([
          ...stream.getTracks(),
          ...audioStream.getTracks()
        ]);
      } else {

        // 原方案：屏幕录制 + 麦克风
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });

        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

        combinedStream = new MediaStream([
          ...displayStream.getTracks(),
          ...audioStream.getTracks()
        ]);
      }

      streamRef.current = combinedStream;
      const mediaRecorder = new MediaRecorder(combinedStream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        if (!disableDownload.current) {
          const blob = new Blob(chunks, { type: 'video/mp4' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = getFileName();
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);

    } catch (err) {
      setError(err instanceof Error ? err.message : '录制启动失败');
      setIsRecording(false);
      console.error('Recording error:', err);
    }
  }, [isFallbackMode, config, captureScreenshot]);

  const stopRecording = useCallback(async (disable?: boolean) => {
    if (!isRecording) return;
    if (disable) {
      disableDownload.current = true;
    } else {
      disableDownload.current = false;
    }
    const stopRecord = () => {
      // 原方案停止处理
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      }
    }
    // 备选方案停止处理
    if (isFallbackMode) {
      setTimeout(() => {
        if (screenshotIntervalRef.current) {
          clearInterval(screenshotIntervalRef.current);
          screenshotIntervalRef.current = null;
        }
        stopRecord();
      }, 1000);

    } else {
      stopRecord();
    }

  }, [isRecording, isFallbackMode, config]);

  return {
    isRecording,
    startRecording,
    stopRecording,
    error,
    isFallbackMode // 暴露当前模式
  };
};
import React, { useState, useEffect } from 'react';
import ConfigScreen, { Config } from './components/ConfigScreen';
import PracticeScreen from './components/PracticeScreen';
import ResultScreen from './components/ResultScreen';
import { useMediaRecorder } from './hooks/useMediaRecorder';

type Screen = 'config' | 'practice' | 'result';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('config');
  const [config, setConfig] = useState<Config>({
    range: 10,
    operation: 'add',
    cardCount: 10,
    recording: false
  });
  const [practiceResult, setPracticeResult] = useState<{
    timeSpent: number;
    cardCount: number;
    hasRecording: boolean;
  }>({
    timeSpent: 0,
    cardCount: 0,
    hasRecording: false
  });

  const { isRecording, startRecording, stopRecording, error } = useMediaRecorder(config);

  // 更新配置
  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  // 开始练习
  const handleStart = async () => {
    if (config.recording) {
      try {
        await startRecording();
      } catch (err) {
        alert('录制功能启动失败，但可以继续练习');
      }
    }
    setCurrentScreen('practice');
  };

  // 完成练习
  const handleComplete = (timeSpent: number) => {
    if (config.recording && isRecording) {
      stopRecording();
    }

    setPracticeResult({
      timeSpent,
      cardCount: config.cardCount,
      hasRecording: config.recording
    });
    setCurrentScreen('result');
  };

  // 重新开始
  const handleRestart = () => {
    setCurrentScreen('config');
    setPracticeResult({
      timeSpent: 0,
      cardCount: 0,
      hasRecording: false
    });
  };

  // 返回配置
  const handleBack = () => {
    if (config.recording && isRecording) {
      stopRecording(true);
    }
    setCurrentScreen('config');
  };

  // 错误提示
  useEffect(() => {
    if (error) {
      console.log(`录制错误: ${error}`);
    }
  }, [error]);

  // 渲染当前屏幕
  const renderScreen = () => {
    switch (currentScreen) {
      case 'config':
        return (
          <ConfigScreen
            config={config}
            onConfigChange={handleConfigChange}
            onStart={handleStart}
            error={error}
          />
        );
      case 'practice':
        return (
          <PracticeScreen
            config={config}
            onBack={handleBack}
            onComplete={handleComplete}
          />
        );
      case 'result':
        return (
          <ResultScreen
            timeSpent={practiceResult.timeSpent}
            cardCount={practiceResult.cardCount}
            hasRecording={practiceResult.hasRecording}
            onRestart={handleRestart}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="font-sans antialiased">
      {renderScreen()}
    </div>
  );
}

export default App;
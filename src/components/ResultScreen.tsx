import React, { useEffect, useState } from 'react';
import { Trophy, Clock, RotateCcw, Download } from 'lucide-react';

interface ResultScreenProps {
  timeSpent: number;
  cardCount: number;
  hasRecording: boolean;
  onRestart: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({
  timeSpent,
  cardCount,
  hasRecording,
  onRestart
}) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    setShowConfetti(true);

    // 如果有录音录屏，提示保存
    if (hasRecording) {
      setTimeout(() => {
        setShowAlert(false);
      }, 1000);
    }
  }, [hasRecording]);

  // 格式化时间
  const formatTime = (time: number) => {
    const seconds = Math.floor(time / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}分${remainingSeconds}秒`;
  };

  // 计算平均时间
  const averageTime = Math.floor(timeSpent / cardCount / 1000);

  // 获取评价
  const getEvaluation = () => {
    if (averageTime <= 3) return { text: '超级棒！', color: 'text-green-600', emoji: '🌟' };
    if (averageTime <= 5) return { text: '很棒！', color: 'text-blue-600', emoji: '👍' };
    if (averageTime <= 8) return { text: '不错！', color: 'text-yellow-600', emoji: '😊' };
    return { text: '继续加油！', color: 'text-orange-600', emoji: '💪' };
  };

  const evaluation = getEvaluation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-blue-50 to-purple-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* 背景装饰 */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <span className="text-2xl">
                {['🎉', '🎊', '⭐', '🌟', '✨'][Math.floor(Math.random() * 5)]}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-6 max-w-2xl w-full text-center space-y-4 sm:space-y-6 relative z-10">
        {/* 奖杯图标 */}
        <div className="flex justify-center">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-4 sm:p-6">
            <Trophy className="w-16 h-16 text-white" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-6xl flex items-center justify-center">
            {evaluation.emoji}
            <p className={`text-3xl font-bold ${evaluation.color}`}>
              {evaluation.text}
            </p>
          </div>

        </div>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
          <div className="bg-blue-50 rounded-2xl p-3">
            <div className="text-3xl font-bold text-blue-600">{cardCount}</div>
            <div className="text-gray-600 text-lg">完成题目</div>
          </div>

          <div className="bg-green-50 rounded-2xl p-3">
            <div className="text-lg sm:text-2xl font-bold text-green-600 flex items-center justify-center">
              <Clock className="w-8 h-8 mr-2" />
              {formatTime(timeSpent)}
            </div>
            <div className="text-gray-600 text-lg">总用时</div>
          </div>

          <div className="bg-purple-50 rounded-2xl p-3">
            <div className="text-3xl font-bold text-purple-600">{averageTime}秒</div>
            <div className="text-gray-600 text-lg">平均每题</div>
          </div>
        </div>

        {/* 录音录屏提示 */}
        {hasRecording && showAlert && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-2 sm:p-4">
            <div className="flex items-center justify-center space-x-3 text-red-600">
              <Download className="w-6 h-6" />
              <span className="font-bold text-sm sm:text-base">录屏文件生成中...</span>
            </div>
          </div>
        )}

        {/* 按钮组 */}
        <div className="space-y-4">
          <button
            onClick={onRestart}
            className="w-full py-4 px-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-xl rounded-2xl transition-all duration-200 transform hover:scale-105 hover:shadow-xl flex items-center justify-center space-x-3"
          >
            <RotateCcw className="w-6 h-6" />
            <span>再来一次</span>
          </button>

          <div className="text-gray-500 text-lg">
            继续练习，让数学变得更简单！
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;
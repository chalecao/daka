import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle } from 'lucide-react';
import { rangeOptions } from './ConfigScreen';

interface PracticeScreenProps {
  config: {
    range: number;
    operation: string;
    cardCount: number;
    recording: boolean;
  };
  onBack: () => void;
  onComplete: (timeSpent: number) => void;
}

interface MathProblem {
  id: number;
  question?: string;
  answer?: number;
}

const PracticeScreen: React.FC<PracticeScreenProps> = ({ config, onBack, onComplete }) => {
  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const generateProblem = () => {
    let num1, num2, operator, question, answer;

    const [start, end] = rangeOptions.find((item) => item.value === config.range)?.range || [];
    if (config.operation === 'add') {
      // 加法逻辑
      if (config.range > 20) { // 50或100范围
        // 生成两个两位数（10-99），但不超过end
        num1 = Math.floor(Math.random() * (Math.min(89, end - 10) - 10 + 1)) + 10;
        num2 = Math.floor(Math.random() * (Math.min(89, end - num1 - 1) - 10 + 1)) + 10;
      } else {
        // 10或20范围
        num1 = Math.floor(Math.random() * (end - 1)) + 1; // 1到end-1
        num2 = Math.floor(Math.random() * (end - num1)) + 1; // 确保和不超过end
      }
      operator = '+';
      answer = num1 + num2;
    } else if (config.operation === 'subtract') {
      // 减法逻辑
      if (config.range > 20) { // 50或100范围
        // 生成两位数被减数（20-99）
        num1 = Math.floor(Math.random() * (end - 20 + 1)) + 20;
        // 生成两位数减数（10到num1-1），确保结果>0
        num2 = Math.floor(Math.random() * (Math.min(89, num1 - 1) - 10 + 1)) + 10;
      } else {
        // 10或20范围
        num1 = Math.floor(Math.random() * (end - start - 1)) + start + 2; // 最小值start+2
        num2 = Math.floor(Math.random() * (num1 - 1)) + 1; // 确保结果>=1
      }
      operator = '-';
      answer = num1 - num2;
    } else if (config.operation === 'multi') {
      // 乘法逻辑
      num1 = Math.floor(Math.random() * config.range); // 0到end-1
      num2 = Math.floor(Math.random() * config.range); // 确保和不超过end
      if (num1 === 0) num1 = Math.floor(Math.random() * (config.range - 1)) + 1;
      if (num2 === 0) num2 = Math.floor(Math.random() * (config.range - 1)) + 1;
      operator = 'x';
      answer = num1 * num2;
    } else if (config.operation === '') {

    } else { // mixed
      const isAdd = Math.random() > 0.5;
      if (isAdd) {
        // 加法逻辑
        if (config.range > 20) { // 50或100范围
          // 生成两个两位数（10-99），但不超过end
          num1 = Math.floor(Math.random() * (Math.min(89, end - 10) - 10 + 1)) + 10;
          num2 = Math.floor(Math.random() * (Math.min(89, end - num1 - 1) - 10 + 1)) + 10;
        } else {
          // 10或20范围
          num1 = Math.floor(Math.random() * (end - 1)) + 1; // 1到end-1
          num2 = Math.floor(Math.random() * (end - num1)) + 1; // 确保和不超过end
        }
        operator = '+';
        answer = num1 + num2;
      } else {
        // 减法逻辑
        if (config.range > 20) { // 50或100范围
          // 生成两位数被减数（20-99）
          num1 = Math.floor(Math.random() * (end - 20 + 1)) + 20;
          // 生成两位数减数（10到num1-1），确保结果>0
          num2 = Math.floor(Math.random() * (Math.min(89, num1 - 1) - 10 + 1)) + 10;
        } else {
          // 10或20范围
          num1 = Math.floor(Math.random() * (end - start - 1)) + start + 2; // 最小值start+2
          num2 = Math.floor(Math.random() * (num1 - 1)) + 1; // 确保结果>=1
        }
        operator = '-';
        answer = num1 - num2;
      }
    }

    question = `${num1} ${operator} ${num2}= ?`;
    return { question, answer };
  }
  // 生成数学题目
  const generateProblems = () => {
    const newProblems: MathProblem[] = [];
    for (let i = 0; i < config.cardCount; i++) {
      newProblems.push({ id: i + 1, ...generateProblem() });
    }
    setProblems(newProblems);
  };

  // 更新计时器
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 100);

    return () => clearInterval(timer);
  }, [startTime]);

  // 初始化题目
  useEffect(() => {
    generateProblems();
    setStartTime(Date.now());
  }, []);

  // 下一题
  const nextProblem = () => {
    if (currentIndex < problems.length - 1) {
      setIsAnimating(true);
      setShowAnswer(false);

      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setIsAnimating(false);
      }, 200);
    } else {
      // 完成所有题目
      onComplete(elapsedTime);
    }
  };

  // 显示答案
  const toggleAnswer = () => {
    setShowAnswer(!showAnswer);
  };

  // 格式化时间
  const formatTime = (time: number) => {
    const seconds = Math.floor(time / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (problems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-2xl font-bold text-gray-700">准备题目中...</div>
      </div>
    );
  }

  const currentProblem = problems[currentIndex];
  const colorOptions = [
    { color: 'bg-green-400' },
    { color: 'bg-blue-400' },
    { color: 'bg-orange-400' },
    { color: 'bg-red-400' },
    { color: 'bg-lime-400' },
    { color: 'bg-pink-400' },
    { color: 'bg-cyan-400' },
    { color: 'bg-purple-400' }
  ];
  const btnColor = colorOptions[currentIndex % colorOptions.length].color;
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-white shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-gray-700">
            <Clock className="w-5 h-5" />
            <span className="font-mono text-lg">{formatTime(elapsedTime)}</span>
          </div>

          <div className="text-gray-700">
            <span className="font-bold text-lg">{currentIndex + 1}</span>
            <span className="text-gray-500"> / {problems.length}</span>
          </div>
        </div>
      </div>

      {/* 进度条 */}
      <div className="w-full bg-gray-200 h-2">
        <div
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / problems.length) * 100}%` }}
        />
      </div>

      {/* 卡片区域 */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="relative w-full max-w-lg">
          <div
            className={`bg-white rounded-3xl shadow-2xl p-8 text-center will-change-auto transform transition-all duration-200 ${isAnimating ? 'scale-95 opacity-0 rotate-6' : 'scale-100 opacity-100 rotate-0'
              }`}
            onClick={nextProblem}
          >
            <div className="space-y-8">
              <div className="text-7xl sm:text-8xl font-bold text-gray-800 leading-tight">
                {currentProblem?.question?.split('=')[0]}
              </div>
              <div className="text-7xl sm:text-8xl font-bold text-gray-800 leading-tight">
                = ?
              </div>
              {showAnswer && (
                <div className="text-5xl font-bold text-green-600 animate-pulse">
                  {currentProblem.answer}
                </div>
              )}

              <div className="space-y-4">
                <button
                  className={`w-full py-4 px-6 ${btnColor} text-white font-bold text-xl rounded-2xl transition-all duration-200 transform hover:scale-105`}
                >
                  下一个
                </button>

                {/* <span className="text-gray-500 text-lg inline-block mt-6" onClick={(e) => {
                  e.stopPropagation();
                  toggleAnswer();
                }}>
                  {showAnswer ? '隐藏答案' : '显示答案'}
                </span> */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 完成指示器 */}
      {currentIndex === problems.length - 1 && (
        <div className="text-center p-4 absolute bottom-0 w-full">
          <div className="inline-flex items-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-full font-bold text-lg animate-bounce">
            <CheckCircle className="w-6 h-6" />
            <span>最后一题！点击完成</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PracticeScreen;
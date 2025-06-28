import React from 'react';
import { Play, Mic, Video } from 'lucide-react';

export interface Config {
  range: number;
  operation: string;
  cardCount: number;
  recording: boolean;
}

interface ConfigScreenProps {
  config: Config;
  onConfigChange: (key: string, value: any) => void;
  onStart: () => void;
  error: string | null;
}
export const rangeOptions = [
  { value: 10, range: [0, 10], label: '10以内', color: 'bg-green-400' },
  { value: 20, range: [10, 20], label: '20以内', color: 'bg-blue-400' },
  { value: 50, range: [20, 50], label: '50以内', color: 'bg-pink-400' },
  { value: 100, range: [50, 100], label: '100以内', color: 'bg-purple-400' }
];

export const operationOptions = [
  { value: 'add', label: '加法', color: 'bg-lime-400' },
  { value: 'subtract', label: '减法', color: 'bg-red-400' },
  { value: 'mixed', label: '加减混合', color: 'bg-orange-400' },
  { value: 'multi', label: '乘法', color: 'bg-cyan-400' }
];

const Slogen = [
  '数学小宇宙爆发吧！⛽️',
  '大脑越练越强，数学是健身房！👍',
  '你是数学界的创意艺术家！🌹',
  '用数学给生活施魔法吧！🪄',
  '数学是思维的体操，越跳越高！🤸',
  '一千个愿望，不如一个行动！🌟',
  '你的思路比导航还清晰哦！😍'
];

const ConfigScreen: React.FC<ConfigScreenProps> = ({ config, onConfigChange, onStart, error }) => {

  const cardCountOptions = [10, 20, 50, 100];
  let recordText = "录音录屏";
  if (error?.includes('屏幕录制')) {
    recordText = '录音';
  } else if (error?.includes('麦克风')) {
    recordText = '';
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-8 max-w-2xl w-full space-y-4 sm:space-y-6">
        <div className="text-center">
          <h1 className="text-lg sm:text-3xl font-bold text-gray-800 mb-2">数学打卡</h1>
          <p className="text-gray-600 text-xs sm:text-lg">{Slogen[Math.floor(Math.random() * Slogen.length)]}</p>
        </div>

        {/* 数字范围选择 */}
        <div className="space-y-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-700 flex items-center">
            <span className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">1</span>
            选择数字范围
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {rangeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onConfigChange('range', option.value);
                  if (config.operation === 'multi' && option.value > 10) {
                    onConfigChange('operation', 'add');
                  }
                }}
                className={`py-4 px-1 rounded-2xl font-bold text-xs sm:text-lg transition-all duration-200 transform hover:scale-105 ${config.range === option.value
                  ? `${option.color} shadow-lg scale-105 text-white`
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* 运算类型选择 */}
        <div className="space-y-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-700 flex items-center">
            <span className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">2</span>
            选择运算类型
          </h2>
          <div className={`grid gap-2 transition-all duration-200 sm:gap-3 ${config.range < 20 ? 'grid-cols-4' : 'grid-cols-3'}`}>
            {operationOptions.filter((option) => option.value !== 'multi' || config.range < 20).map((option) => (
              <button
                key={option.value}
                onClick={() => onConfigChange('operation', option.value)}
                className={`py-4 px-1 rounded-2xl font-bold text-xs sm:text-lg transition-all duration-200 transform hover:scale-105 ${config.operation === option.value
                  ? `${option.color} shadow-lg scale-105 text-white`
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* 卡片数量选择 */}
        <div className="space-y-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-700 flex items-center">
            <span className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">3</span>
            选择卡片个数
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {cardCountOptions.map((count) => (
              <button
                key={count}
                onClick={() => onConfigChange('cardCount', count)}
                className={`py-4 px-4 rounded-2xl font-bold text-xs sm:text-lg transition-all duration-200 transform hover:scale-105 ${config.cardCount === count
                  ? 'bg-pink-400 text-white shadow-lg scale-105'
                  : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                  }`}
              >
                {count}个
              </button>
            ))}
          </div>
        </div>

        {/* 录音录屏选择 */}
        <div className="space-y-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-700 flex items-center">
            <span className="bg-purple-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">4</span>
            录音录屏
          </h2>
          <button
            onClick={() => onConfigChange('recording', !config.recording)}
            className={`w-full py-3 sm:py-4 px-6 rounded-2xl font-bold text-base transition-all duration-200 transform  flex items-center justify-center space-x-3 ${config.recording
              ? 'bg-red-500 text-white shadow-lg'
              : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
              }`}
          >
            <Mic className="w-6 h-6" />
            <Video className="w-6 h-6" />
            {recordText && <span>{config.recording ? `已开启${recordText}` : `点击开启${recordText}`}</span>}
          </button>
        </div>

        {/* 开始按钮 */}
        <button
          onClick={onStart}
          className="w-full py-4 sm:py-6 px-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-2xl rounded-2xl transition-all duration-200 transform hover:scale-105 hover:shadow-xl flex items-center justify-center space-x-3"
        >
          <Play className="w-8 h-8" />
          <span>开始打卡</span>
        </button>
      </div>
    </div>
  );
};

export default ConfigScreen;
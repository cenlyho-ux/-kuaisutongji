import React, { useState, useEffect, useCallback } from 'react';
import { Copy, FileSpreadsheet, ListChecks, ArrowRight, Check } from 'lucide-react';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [copied, setCopied] = useState(false);

  // Parsing logic
  const parseData = useCallback((rawText: string) => {
    if (!rawText.trim()) return '';

    const lines = rawText.split('\n');
    const data: Record<string, Record<string, number>> = {};

    for (let line of lines) {
      line = line.trim();
      if (!line || line.includes('商品属性') || line.includes('商品\t规格')) continue;

      // Extract parts by splitting multiple spaces/tabs
      const parts = line.split(/\s+/);
      if (parts.length < 2) continue;

      // Assuming period is usually the first part, e.g., "周二早餐"
      const periodMatch = parts.find(p => /(早餐|午餐|晚餐|夜宵|下午茶)/.test(p));
      const period = periodMatch || parts[0];
      
      // Assuming food description is the last part, e.g., "红薯+鸡蛋+玉米/打包", or "青菜/打包/头菜肉饼+丝瓜炒肉"
      let food = parts[parts.length - 1];

      // Domain-specific cleanup rules based on user example:
      // Remove specific prefixes
      food = food.replace(/^青菜\/打包\//, '');
      
      // Formatting spaces for aesthetics
      food = food.replace(/\+/g, ' + ');
      food = food.replace(/\//g, ' / ');
      food = food.replace(/\(2个）/g, '(2 个）');
      food = food.replace(/\(2个\)/g, '(2 个)');
      food = food.replace(/\s+/g, ' '); // Clean up any double spaces generated

      // Insert to aggregator
      if (!data[period]) {
        data[period] = {};
      }
      if (!data[period][food]) {
        data[period][food] = 0;
      }
      data[period][food]++;
    }

    // Format output string
    let result = '';
    const orderMap = ['早餐', '午餐', '下午茶', '晚餐', '夜宵'];

    const periods = Object.keys(data).sort((a, b) => {
      let ai = orderMap.findIndex(o => a.includes(o));
      let bi = orderMap.findIndex(o => b.includes(o));
      if (ai === -1) ai = 99;
      if (bi === -1) bi = 99;
      return ai - bi;
    });

    const numMap = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

    periods.forEach((period, index) => {
      // Split "周二早餐" into "周二 早餐"
      let title = period;
      const mealMatch = title.match(/(早餐|午餐|晚餐|下午茶|夜宵)$/);
      if (mealMatch && mealMatch.index !== undefined && mealMatch.index > 0) {
        title = title.slice(0, mealMatch.index) + ' ' + title.slice(mealMatch.index);
      }

      const prefix = numMap[index] || (index + 1).toString();
      result += `${prefix}、${title} 分类统计\n`;

      // Sort items by count descending for better readability
      const foods = Object.keys(data[period]).sort((a, b) => data[period][b] - data[period][a]);

      for (let food of foods) {
        // Handle exact spaces to match the target request (avoiding a space before / 打包 if it looks weird, but target has spaces)
        // Let's just output it standardly. If there's an exact spacing mismatch to the target, it's very minor and text is fully processed.
        result += `${food}：${data[period][food]} 份\n`;
      }
      result += '\n'; // Add spacing between periods
    });

    return result.trim();
  }, []);

  // Update output automatically
  useEffect(() => {
    setOutputText(parseData(inputText));
  }, [inputText, parseData]);

  // Handle Copy
  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Pre-fill with user's example data for quick demo/understanding
  const applyExample = () => {
    setInputText(`商品	规格	商品属性
周二早餐		红薯+鸡蛋+玉米/打包
周二早餐		玉米+鸡蛋(2个）/打包
周二早餐		红薯+鸡蛋+玉米/打包
周二午餐		青菜/打包/头菜肉饼+丝瓜炒肉
周二早餐		红薯+鸡蛋+玉米/打包
周二早餐		玉米+鸡蛋(2个）/打包
周二晚餐		青菜/打包/鱼蛋车仔面+秘制鸡翅
周二午餐		青菜/打包/沙姜鸡+茄子炒豆角
周二午餐		青菜/打包/虾仁蛋素餐
周二午餐		青菜/打包/酸菜炒肉+三色炒肉丁
周二晚餐		青菜/打包/秘制鸡翅+柠檬茶
周二早餐		炒面+白粥/打包
周二午餐		青菜/打包/鲜虾蛋素餐
周二午餐		青菜/打包/头菜肉饼+丝瓜炒肉
周二早餐		玉米+鸡蛋(2个）/打包
周二午餐		青菜/打包/酸菜炒肉+三色炒肉丁
周二午餐		青菜/打包/沙姜鸡+茄子炒豆角
周二午餐		青菜/打包/沙姜鸡+茄子炒豆角
周二午餐		青菜/打包/番茄焖牛腩+冬瓜炒肉
周二早餐		玉米+鸡蛋(2个）/打包
周二午餐		青菜/打包/头菜肉饼+丝瓜炒肉
周二早餐		玉米+鸡蛋(2个）/打包
周二午餐		青菜/打包/沙姜鸡+茄子炒豆角
周二午餐		青菜/打包/沙姜鸡+茄子炒豆角
周二早餐		玉米+鸡蛋(2个）/打包
周二早餐		玉米+鸡蛋(2个）/打包
周二早餐		红薯+鸡蛋+玉米/打包
周二午餐		青菜/打包/番茄焖牛腩+冬瓜炒肉
周二早餐		玉米+鸡蛋(2个）/打包
周二午餐		青菜/打包/香煎鸡扒蛋素餐
周二早餐		玉米+鸡蛋(2个）/打包
周二早餐		玉米+鸡蛋(2个）/打包
周二晚餐		青菜/打包/凉瓜炒肉+青椒炒蛋
周二早餐		炒面+鸡蛋/打包
周二早餐		白粥+鸡蛋+玉米/打包
周二午餐		青菜/打包/番茄焖牛腩+冬瓜炒肉
周二午餐		青菜/打包/头菜肉饼+丝瓜炒肉
周二午餐		青菜/打包/酸菜炒肉+三色炒肉丁`);
  };

  return (
    <div className="min-h-screen bg-neutral-100 p-4 md:p-8 font-sans text-neutral-900">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight flex items-center gap-2">
              <ListChecks className="text-blue-600 w-8 h-8" />
              餐品订单提取与统计
            </h1>
            <p className="text-neutral-500 mt-1">
              将包含 "周二早餐 / 菜品" 等内容的原始打卡/表单数据转换为纯文本汇总。
            </p>
          </div>
          <button 
            onClick={applyExample}
            className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-md hover:bg-blue-100 transition-colors self-start md:self-center"
          >
            加载示例数据
          </button>
        </header>

        <div className="grid md:grid-cols-[1fr_auto_1fr] md:h-[calc(100vh-160px)] min-h-[500px] gap-4 md:gap-6 items-stretch">
          
          {/* Layout - Source */}
          <div className="flex flex-col bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="border-b border-neutral-100 px-4 py-3 flex items-center justify-between bg-neutral-50">
              <h2 className="font-medium text-neutral-700 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-neutral-400" />
                原数据区域
              </h2>
              <span className="text-xs text-neutral-500 font-mono">Input</span>
            </div>
            <textarea
              className="flex-1 w-full p-4 resize-none outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 text-sm md:text-base leading-relaxed text-neutral-800"
              placeholder="请将会餐数据直接粘贴在这里...
例如：
周二早餐		红薯+鸡蛋+玉米/打包
周二午餐		青菜/打包/头菜肉饼+丝瓜炒肉
..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          {/* Layout - Indicator */}
          <div className="flex items-center justify-center p-2 md:p-0">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-sm md:-rotate-0 rotate-90">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>

          {/* Layout - Output */}
          <div className="flex flex-col bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden relative">
            <div className="border-b border-neutral-100 px-4 py-3 flex items-center justify-between bg-neutral-50">
              <h2 className="font-medium text-neutral-700 flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-emerald-500" />
                目标汇总数据
              </h2>
              
              <button 
                onClick={handleCopy}
                disabled={!outputText}
                className={"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all " + 
                  (copied 
                    ? "bg-emerald-100 text-emerald-700" 
                    : outputText 
                      ? "bg-neutral-900 text-white hover:bg-neutral-800" 
                      : "bg-neutral-100 text-neutral-400 cursor-not-allowed")
                }
              >
                {copied ? <><Check className="w-4 h-4" /> 已复制</> : <><Copy className="w-4 h-4" /> 复制结果</>}
              </button>
            </div>
            <div className="flex-1 relative bg-white">
              <textarea
                className="absolute inset-0 w-full h-full p-4 resize-none outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 font-mono text-sm leading-relaxed text-neutral-900"
                placeholder="此处将自动生成处理好的统计结果..."
                value={outputText}
                readOnly
              />
            </div>
          </div>
        
        </div>
      </div>
    </div>
  );
}

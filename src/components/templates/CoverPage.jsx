import React from 'react'

export default function CoverPage({ mainTitle, coverQuote, highlights = [], authorTag }) {
  return (
    <div className="w-full h-full bg-white p-20 flex flex-col justify-between relative">
      {/* 主标题区域 */}
      <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6">
        {/* 装饰线条 */}
        <div className="w-16 h-0.5 bg-black"></div>
        
        {/* 主标题 - 使用衬线体 */}
        <h1 className="text-6xl font-serif font-bold text-black leading-tight max-w-4xl">
          {mainTitle || '主标题'}
        </h1>
        
        {/* 装饰线条 */}
        <div className="w-16 h-0.5 bg-black"></div>
      </div>

      {/* 中间区域：金句和看点 */}
      <div className="space-y-8 mb-12">
        {/* 封面金句 */}
        {coverQuote && (
          <div className="text-center">
            <p className="text-2xl text-black leading-relaxed max-w-3xl mx-auto">
              {coverQuote}
            </p>
          </div>
        )}

        {/* 看点列表 */}
        {highlights.length > 0 && (
          <div className="space-y-4">
            {highlights.map((highlight, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-2 h-2 bg-black rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-lg text-black leading-relaxed flex-1">
                  {highlight}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 底部作者信息 */}
      <div className="text-right">
        <p className="text-sm text-gray-400">{authorTag || '小红书号:gsandyboom'}</p>
      </div>
    </div>
  )
}


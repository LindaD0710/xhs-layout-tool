import React from 'react'

export default function ContentPage({ number, subtitle, content, authorTag, fontSize = 1.0 }) {
  const baseFontSize = 36
  const actualFontSize = baseFontSize * fontSize

  return (
    <div className="w-full h-full bg-white p-20 flex flex-col">
      {/* 顶部：序号和子标题 */}
      <div className="mb-12">
        {/* 巨大的数字序号 - 使用衬线体 */}
        <div className="mb-4">
          <span className="text-8xl font-serif font-bold text-black leading-none">
            {number || '01'}
          </span>
        </div>
        
        {/* 装饰短横线 */}
        <div className="w-24 h-0.5 bg-black mb-6"></div>
        
        {/* 子标题 - 使用衬线体 */}
        {subtitle && (
          <h2 className="text-4xl font-serif font-semibold text-black leading-tight mb-8">
            {subtitle}
          </h2>
        )}
      </div>

      {/* 正文内容 - 使用无衬线体，大量留白 */}
      <div className="flex-1 overflow-hidden">
        <div 
          className="text-black leading-relaxed space-y-6"
          style={{ 
            fontSize: `${actualFontSize}px`,
            fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
          }}
        >
          {content.split('\n\n').map((paragraph, index) => (
            <p key={index} className="mb-6">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* 底部作者信息 */}
      <div className="mt-8 text-right">
        <p className="text-sm text-gray-400">{authorTag || '小红书号:gsandyboom'}</p>
      </div>
    </div>
  )
}


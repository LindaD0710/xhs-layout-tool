import React from 'react'
import { FileText } from 'lucide-react'

export default function LeftSidebar({ pages, currentIndex, onSelectPage }) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-gray-500 mb-3">页面导航</div>
      
      {/* 所有页面缩略图 */}
      {pages.map((page, index) => {
        const isCover = index === 0 || page.type === 'cover'
        
        return (
          <button
            key={index}
            onClick={() => onSelectPage(index)}
            className={`w-full p-3 rounded border-2 transition-all ${
              currentIndex === index
                ? 'border-black bg-black text-white'
                : 'border-[#E5E5E5] bg-white hover:border-gray-400'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {isCover ? (
                <>
                  <FileText size={14} />
                  <span className="text-xs font-medium">封面</span>
                </>
              ) : (
                <span className="text-xs font-medium">{page.number || String(index).padStart(2, '0')}</span>
              )}
            </div>
            <div className="text-xs opacity-70 line-clamp-2">
              {isCover ? '主标题 + 金句' : (page.subtitle || '正文内容')}
            </div>
          </button>
        )
      })}
    </div>
  )
}


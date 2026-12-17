import React from 'react'
import { useApp } from '../context/AppContext'
import { FileText, Image as ImageIcon } from 'lucide-react'

export default function Sidebar() {
  const { pages, currentPageIndex, setCurrentPageIndex } = useApp()

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-sm text-gray-700">页面导航</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {pages.map((page, index) => (
          <button
            key={index}
            onClick={() => setCurrentPageIndex(index)}
            className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
              currentPageIndex === index
                ? 'border-black bg-gray-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {page.type === 'cover' ? (
                <ImageIcon className="w-4 h-4 text-gray-500" />
              ) : (
                <FileText className="w-4 h-4 text-gray-500" />
              )}
              <span className="text-xs font-medium text-gray-600">
                {page.type === 'cover' ? '封面' : `第${index}页`}
              </span>
            </div>
            <div className="text-xs text-gray-500 line-clamp-2">
              {page.type === 'cover' 
                ? page.mainTitle 
                : page.subTitle || `页面 ${index}`
              }
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}


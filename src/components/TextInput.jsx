import React from 'react'
import { Loader2, Sparkles } from 'lucide-react'

export default function TextInput({ value, onChange, onAnalyze, isLoading }) {
  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="请粘贴公众号长文全文..."
        className="w-full h-96 p-4 border-2 border-gray-200 rounded-lg resize-none focus:border-black focus:outline-none transition-colors"
        disabled={isLoading}
      />
      
      <button
        onClick={onAnalyze}
        disabled={isLoading || !value.trim()}
        className="w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>AI分析中...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>开始分析并排版</span>
          </>
        )}
      </button>
    </div>
  )
}


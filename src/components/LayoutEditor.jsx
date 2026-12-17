import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import Sidebar from './Sidebar'
import PreviewArea from './PreviewArea'
import EditPanel from './EditPanel'
import TextInput from './TextInput'
import { analyzeText } from '../services/aiService'
import { Loader2 } from 'lucide-react'

export default function LayoutEditor() {
  const { pages, setPages, isLoading, setIsLoading } = useApp()
  const [inputText, setInputText] = useState('')

  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      alert('请输入文本内容')
      return
    }

    setIsLoading(true)
    try {
      const result = await analyzeText(inputText)
      
      // 构建页面数据
      const newPages = [
        {
          type: 'cover',
          mainTitle: result.mainTitle,
          coverQuote: result.coverQuote,
          highlights: result.highlights
        },
        ...result.pages.map((page, index) => ({
          type: 'content',
          pageNumber: String(index + 1).padStart(2, '0'),
          subTitle: page.subTitle,
          content: page.content
        }))
      ]
      
      setPages(newPages)
    } catch (error) {
      console.error('分析失败:', error)
      alert('分析失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  if (pages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="w-full max-w-2xl px-8">
          <h1 className="text-4xl font-bold mb-4 text-center serif-title">小红书爆文排版工具</h1>
          <p className="text-gray-600 text-center mb-8">输入公众号长文，AI自动完成排版</p>
          
          <TextInput 
            value={inputText}
            onChange={setInputText}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex">
      <Sidebar />
      <PreviewArea />
      <EditPanel />
    </div>
  )
}


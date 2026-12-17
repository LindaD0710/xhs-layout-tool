import React, { useState, useCallback } from 'react'
import { Sparkles, Download, Settings } from 'lucide-react'
import LeftSidebar from './components/LeftSidebar'
import PreviewArea from './components/PreviewArea'
import RightPanel from './components/RightPanel'
import { analyzeContent } from './services/aiService'
import { exportPage, exportAllPages } from './services/exportService'

const CANVAS_WIDTH = 1080
const CANVAS_HEIGHT = 1440

function App() {
  const [inputText, setInputText] = useState('')
  const [pages, setPages] = useState([])
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [globalSettings, setGlobalSettings] = useState({
    mainTitle: '',
    authorTag: '小红书号:gsandyboom',
    fontSize: 1.0
  })

  const handleAnalyze = useCallback(async () => {
    if (!inputText.trim()) {
      alert('请输入内容')
      return
    }

    setIsAnalyzing(true)
    try {
      const result = await analyzeContent(inputText)
      setPages(result.pages)
      setGlobalSettings(prev => ({
        ...prev,
        mainTitle: result.mainTitle,
        coverQuote: result.coverQuote,
        highlights: result.highlights
      }))
      setCurrentPageIndex(0)
    } catch (error) {
      console.error('分析失败:', error)
      alert('分析失败，请检查网络连接或API配置')
    } finally {
      setIsAnalyzing(false)
    }
  }, [inputText])

  const handleUpdatePage = useCallback((index, updates) => {
    setPages(prev => prev.map((page, i) => 
      i === index ? { ...page, ...updates } : page
    ))
  }, [])

  const handleExportCurrent = useCallback(async () => {
    if (pages.length === 0) return
    const page = pages[currentPageIndex]
    await exportPage(page, currentPageIndex, globalSettings, CANVAS_WIDTH, CANVAS_HEIGHT)
  }, [pages, currentPageIndex, globalSettings])

  const handleExportAll = useCallback(async () => {
    if (pages.length === 0) return
    await exportAllPages(pages, globalSettings, CANVAS_WIDTH, CANVAS_HEIGHT)
  }, [pages, globalSettings])

  return (
    <div className="h-screen flex flex-col bg-[#F5F5F5]">
      {/* 顶部工具栏 */}
      <header className="bg-white border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-black">小红书爆文排版工具</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCurrent}
            disabled={pages.length === 0}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Download size={16} />
            导出当前页
          </button>
          <button
            onClick={handleExportAll}
            disabled={pages.length === 0}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Download size={16} />
            批量导出
          </button>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧输入区 */}
        <div className="w-80 bg-white border-r border-[#E5E5E5] p-6 flex flex-col">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">输入公众号长文</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="粘贴您的长文内容..."
              className="w-full h-64 p-3 border border-[#E5E5E5] rounded resize-none focus:outline-none focus:border-black text-sm"
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !inputText.trim()}
            className="w-full py-3 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>AI分析中...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>AI智能分析</span>
              </>
            )}
          </button>
          
          {pages.length > 0 && (
            <div className="mt-6 pt-6 border-t border-[#E5E5E5]">
              <div className="text-sm text-gray-600 mb-2">已生成 {pages.length} 页</div>
              <LeftSidebar
                pages={pages}
                currentIndex={currentPageIndex}
                onSelectPage={setCurrentPageIndex}
              />
            </div>
          )}
        </div>

        {/* 中间预览区 */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
          {pages.length > 0 ? (
            <PreviewArea
              page={pages[currentPageIndex]}
              pageIndex={currentPageIndex}
              globalSettings={globalSettings}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
            />
          ) : (
            <div className="text-center text-gray-400">
              <Sparkles size={48} className="mx-auto mb-4 opacity-50" />
              <p>输入内容并点击"AI智能分析"开始</p>
            </div>
          )}
        </div>

        {/* 右侧属性面板 */}
        {pages.length > 0 && (
          <RightPanel
            globalSettings={globalSettings}
            onUpdateGlobalSettings={setGlobalSettings}
            currentPage={pages[currentPageIndex]}
            currentPageIndex={currentPageIndex}
            onUpdatePage={handleUpdatePage}
          />
        )}
      </div>
    </div>
  )
}

export default App

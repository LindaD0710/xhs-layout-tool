import React from 'react'
import { Settings, Type, User } from 'lucide-react'

export default function RightPanel({
  globalSettings,
  onUpdateGlobalSettings,
  currentPage,
  currentPageIndex,
  onUpdatePage
}) {
  const isCover = currentPageIndex === 0

  return (
    <div className="w-80 bg-white border-l border-[#E5E5E5] p-6 overflow-y-auto">
      <div className="space-y-6">
        {/* 全局设置 */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Settings size={16} />
            <h3 className="font-medium text-sm">全局设置</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-2 text-gray-600">
                主标题
              </label>
              <input
                type="text"
                value={globalSettings.mainTitle}
                onChange={(e) => onUpdateGlobalSettings({ ...globalSettings, mainTitle: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black"
                maxLength={15}
                placeholder="15字以内"
              />
            </div>

            {isCover && (
              <>
                <div>
                  <label className="block text-xs font-medium mb-2 text-gray-600">
                    封面金句
                  </label>
                  <textarea
                    value={globalSettings.coverQuote || ''}
                    onChange={(e) => onUpdateGlobalSettings({ ...globalSettings, coverQuote: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black resize-none"
                    rows={3}
                    placeholder="20-50字深度金句"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-2 text-gray-600">
                    看点列表（每行一个）
                  </label>
                  <textarea
                    value={globalSettings.highlights?.join('\n') || ''}
                    onChange={(e) => onUpdateGlobalSettings({ 
                      ...globalSettings, 
                      highlights: e.target.value.split('\n').filter(h => h.trim()) 
                    })}
                    className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black resize-none"
                    rows={5}
                    placeholder="每行一个看点"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium mb-2 text-gray-600">
                作者角标
              </label>
              <input
                type="text"
                value={globalSettings.authorTag}
                onChange={(e) => onUpdateGlobalSettings({ ...globalSettings, authorTag: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black"
                placeholder="小红书号:xxx"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-2 text-gray-600">
                字体大小: {(globalSettings.fontSize * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.8"
                max="1.2"
                step="0.05"
                value={globalSettings.fontSize}
                onChange={(e) => onUpdateGlobalSettings({ ...globalSettings, fontSize: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* 单页编辑 */}
        {!isCover && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Type size={16} />
              <h3 className="font-medium text-sm">当前页编辑</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-2 text-gray-600">
                  子标题（10字以内）
                </label>
                <input
                  type="text"
                  value={currentPage.subtitle || ''}
                  onChange={(e) => onUpdatePage(currentPageIndex, { subtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-2 text-gray-600">
                  正文内容（原样保留）
                </label>
                <textarea
                  value={currentPage.content || ''}
                  onChange={(e) => onUpdatePage(currentPageIndex, { content: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-black resize-none font-mono"
                  rows={8}
                  readOnly
                  title="正文内容保持原样，不可修改"
                />
                <p className="text-xs text-gray-400 mt-1">
                  提示：正文内容100%原样保留，如需修改请返回输入区重新分析
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


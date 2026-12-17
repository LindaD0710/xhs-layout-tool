import html2canvas from 'html2canvas'
import JSZip from 'jszip'

const SCALE = 3 // 3倍高清采样

// 导出单页
export async function exportPage(page, pageIndex, globalSettings, width, height) {
  const element = await renderPageToElement(page, pageIndex, globalSettings, width, height)
  
  const canvas = await html2canvas(element, {
    scale: SCALE,
    width: width,
    height: height,
    useCORS: true,
    backgroundColor: '#FFFFFF'
  })
  
  // 下载
  const link = document.createElement('a')
  link.download = `小红书长图文_${pageIndex === 0 ? '封面' : `第${pageIndex}页`}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

// 批量导出所有页面
export async function exportAllPages(pages, globalSettings, width, height) {
  const zip = new JSZip()
  const promises = []
  
  // 生成所有页面的图片
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    const element = await renderPageToElement(page, i, globalSettings, width, height)
    
    const promise = html2canvas(element, {
      scale: SCALE,
      width: width,
      height: height,
      useCORS: true,
      backgroundColor: '#FFFFFF'
    }).then(canvas => {
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          const fileName = i === 0 ? '封面.png' : `第${i}页.png`
          zip.file(fileName, blob)
          resolve()
        }, 'image/png')
      })
    })
    
    promises.push(promise)
  }
  
  // 等待所有图片生成完成
  await Promise.all(promises)
  
  // 生成ZIP并下载
  const blob = await zip.generateAsync({ type: 'blob' })
  const link = document.createElement('a')
  link.download = '小红书长图文_全部页面.zip'
  link.href = URL.createObjectURL(blob)
  link.click()
  
  // 清理
  setTimeout(() => URL.revokeObjectURL(link.href), 100)
}

// 渲染页面到DOM元素（用于导出）
async function renderPageToElement(page, pageIndex, globalSettings, width, height) {
  // 创建临时容器
  const container = document.createElement('div')
  container.style.width = `${width}px`
  container.style.height = `${height}px`
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.style.backgroundColor = '#FFFFFF'
  document.body.appendChild(container)
  
  // 根据页面类型渲染
  const isCover = pageIndex === 0 || page.type === 'cover'
  if (isCover) {
    // 封面页
    container.innerHTML = `
      <div style="width: ${width}px; height: ${height}px; background: white; padding: 80px; display: flex; flex-direction: column; justify-content: space-between; font-family: 'Noto Serif SC', serif;">
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 24px;">
          <div style="width: 64px; height: 2px; background: black;"></div>
          <h1 style="font-size: 72px; font-weight: bold; color: black; line-height: 1.2; max-width: 920px; font-family: 'Noto Serif SC', serif;">
            ${globalSettings.mainTitle || '主标题'}
          </h1>
          <div style="width: 64px; height: 2px; background: black;"></div>
        </div>
        <div style="margin-bottom: 48px;">
          ${globalSettings.coverQuote ? `
            <p style="text-align: center; font-size: 24px; color: black; line-height: 1.6; max-width: 960px; margin: 0 auto 32px;">
              ${globalSettings.coverQuote}
            </p>
          ` : ''}
          ${globalSettings.highlights && globalSettings.highlights.length > 0 ? `
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${globalSettings.highlights.map(h => `
                <div style="display: flex; align-items: start; gap: 16px;">
                  <div style="width: 8px; height: 8px; background: black; border-radius: 50%; margin-top: 8px; flex-shrink: 0;"></div>
                  <p style="font-size: 18px; color: black; line-height: 1.6; flex: 1;">
                    ${h}
                  </p>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div style="text-align: right;">
          <p style="font-size: 14px; color: #999999;">${globalSettings.authorTag || '小红书号:gsandyboom'}</p>
        </div>
      </div>
    `
  } else {
    // 正文页
    const fontSize = 36 * globalSettings.fontSize
    container.innerHTML = `
      <div style="width: ${width}px; height: ${height}px; background: white; padding: 80px; display: flex; flex-direction: column; font-family: sans-serif;">
        <div style="margin-bottom: 48px;">
          <div style="margin-bottom: 16px;">
            <span style="font-size: 96px; font-weight: bold; color: black; line-height: 1; font-family: 'Noto Serif SC', serif;">
              ${page.number || String(pageIndex).padStart(2, '0')}
            </span>
          </div>
          <div style="width: 96px; height: 2px; background: black; margin-bottom: 24px;"></div>
          ${page.subtitle ? `
            <h2 style="font-size: 48px; font-weight: 600; color: black; line-height: 1.2; margin-bottom: 32px; font-family: 'Noto Serif SC', serif;">
              ${page.subtitle}
            </h2>
          ` : ''}
        </div>
        <div style="flex: 1; overflow: hidden;">
          <div style="color: black; line-height: 1.8; font-size: ${fontSize}px; font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;">
            ${(page.content || '').split('\n\n').map(p => `<p style="margin-bottom: 24px;">${p}</p>`).join('')}
          </div>
        </div>
        <div style="margin-top: 32px; text-align: right;">
          <p style="font-size: 14px; color: #999999;">${globalSettings.authorTag || '小红书号:gsandyboom'}</p>
        </div>
      </div>
    `
  }
  
  // 等待字体加载和渲染完成
  await new Promise(resolve => setTimeout(resolve, 200))
  
  // 清理：导出后移除临时元素
  setTimeout(() => {
    if (container.parentNode) {
      container.parentNode.removeChild(container)
    }
  }, 1000)
  
  return container
}


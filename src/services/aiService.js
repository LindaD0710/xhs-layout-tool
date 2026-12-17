// AI分析服务
// 注意：这里使用模拟AI，实际使用时需要替换为真实的AI API调用

export async function analyzeContent(text) {
  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 1500))

  // 提取主标题（15字以内）
  const mainTitle = extractMainTitle(text)
  
  // 提取封面金句
  const coverQuote = extractCoverQuote(text)
  
  // 提取看点（3-5个）
  const highlights = extractHighlights(text)
  
  // 原样切分段落（100%还原原文）
  const contentPages = splitContent(text)
  
  // 添加封面页作为第一页
  const pages = [
    {
      type: 'cover',
      mainTitle,
      coverQuote,
      highlights
    },
    ...contentPages
  ]
  
  return {
    mainTitle,
    coverQuote,
    highlights,
    pages
  }
}

// 提取主标题（15字以内）
function extractMainTitle(text) {
  // 查找第一段或包含关键词的句子
  const lines = text.split(/\n/).filter(l => l.trim().length > 0)
  const firstLine = lines[0]?.trim() || ''
  
  // 如果第一行较短且包含关键词，直接使用
  if (firstLine.length <= 15 && /[如何怎样为什么什么方法技巧策略]/g.test(firstLine)) {
    return firstLine
  }
  
  // 查找包含关键词的句子
  const sentences = text.match(/[^。！？]+[。！？]/g) || []
  for (const sentence of sentences) {
    const clean = sentence.replace(/[。！？]/g, '').trim()
    if (clean.length <= 15 && clean.length >= 5) {
      if (/[如何怎样为什么什么方法技巧策略]/g.test(clean)) {
        return clean
      }
    }
  }
  
  // 默认返回前15个字符
  return text.substring(0, 15).replace(/[。！？\n]/g, '')
}

// 提取封面金句
function extractCoverQuote(text) {
  // 查找较长的、有深度的句子
  const sentences = text.match(/[^。！？]+[。！？]/g) || []
  let bestQuote = ''
  let maxLength = 0
  
  for (const sentence of sentences) {
    const clean = sentence.replace(/[。！？]/g, '').trim()
    // 寻找20-50字的深度句子
    if (clean.length >= 20 && clean.length <= 50) {
      // 包含深度关键词
      if (/[不是而是才能决定不能但]/g.test(clean)) {
        if (clean.length > maxLength) {
          maxLength = clean.length
          bestQuote = clean
        }
      }
    }
  }
  
  // 如果没找到，选择最长的合适句子
  if (!bestQuote) {
    for (const sentence of sentences) {
      const clean = sentence.replace(/[。！？]/g, '').trim()
      if (clean.length >= 15 && clean.length <= 60) {
        if (clean.length > maxLength) {
          maxLength = clean.length
          bestQuote = clean
        }
      }
    }
  }
  
  return bestQuote || text.substring(0, 40).replace(/[。！？\n]/g, '')
}

// 提取看点（3-5个）
function extractHighlights(text) {
  const highlights = []
  const sentences = text.match(/[^。！？]+[。！？]/g) || []
  
  // 查找包含关键信息的句子
  const keywords = ['时间', '不是', '而是', '才能', '决定', '不能', '但', '应该', '可以', '需要']
  
  for (const sentence of sentences) {
    const clean = sentence.replace(/[。！？]/g, '').trim()
    if (clean.length >= 10 && clean.length <= 60) {
      const hasKeyword = keywords.some(kw => clean.includes(kw))
      if (hasKeyword && !highlights.includes(clean) && highlights.length < 5) {
        highlights.push(clean)
      }
    }
  }
  
  // 如果不够，补充其他合适的句子
  if (highlights.length < 3) {
    for (const sentence of sentences) {
      const clean = sentence.replace(/[。！？]/g, '').trim()
      if (clean.length >= 10 && clean.length <= 60 && 
          !highlights.includes(clean) && highlights.length < 5) {
        highlights.push(clean)
      }
    }
  }
  
  return highlights.slice(0, 5)
}

// 原样切分内容（100%还原原文，不修改任何字符）
function splitContent(text) {
  const pages = []
  
  // 按段落分割（保留空行作为分隔）
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0)
  
  // 识别标题段落（数字开头、较短、或包含特殊标记）
  const sections = []
  let currentSection = { title: '', content: [] }
  
  paragraphs.forEach(para => {
    const trimmed = para.trim()
    
    // 判断是否为标题
    if (isTitle(trimmed)) {
      // 保存上一节
      if (currentSection.content.length > 0 || currentSection.title) {
        sections.push(currentSection)
      }
      // 开始新节
      currentSection = { title: trimmed, content: [] }
    } else {
      // 添加到当前节的内容
      currentSection.content.push(trimmed)
    }
  })
  
  // 添加最后一节
  if (currentSection.content.length > 0 || currentSection.title) {
    sections.push(currentSection)
  }
  
  // 如果没有识别到标题，按段落长度切分
  if (sections.length === 0) {
    let currentPageContent = []
    let currentLength = 0
    const maxLength = 800 // 每页大约800字
    
    paragraphs.forEach(para => {
      const length = para.length
      if (currentLength + length > maxLength && currentPageContent.length > 0) {
        pages.push({
          type: 'content',
          number: String(pages.length + 1).padStart(2, '0'),
          subtitle: generateSubtitle(currentPageContent.join('\n\n')),
          content: currentPageContent.join('\n\n') // 100%原样保留
        })
        currentPageContent = [para]
        currentLength = length
      } else {
        currentPageContent.push(para)
        currentLength += length
      }
    })
    
    // 添加最后一页
    if (currentPageContent.length > 0) {
      pages.push({
        type: 'content',
        number: String(pages.length + 1).padStart(2, '0'),
        subtitle: generateSubtitle(currentPageContent.join('\n\n')),
        content: currentPageContent.join('\n\n')
      })
    }
  } else {
    // 有标题的情况，每节一页
    sections.forEach((section, index) => {
      const content = section.content.join('\n\n')
      pages.push({
        type: 'content',
        number: String(index + 1).padStart(2, '0'),
        subtitle: section.title || generateSubtitle(content),
        content: content || section.title // 100%原样保留
      })
    })
  }
  
  return pages
}

// 判断是否为标题
function isTitle(text) {
  // 数字开头（如 "01"、"02"）
  if (/^\d{2,}/.test(text)) return true
  // 包含"、"且长度较短
  if (text.includes('、') && text.length < 30) return true
  // 以"第"开头且较短
  if (/^第[一二三四五六七八九十\d]+/.test(text) && text.length < 30) return true
  // 较短且不包含句号
  if (text.length < 25 && !text.includes('。') && !text.includes('！') && !text.includes('？')) return true
  return false
}

// 生成子标题（10字以内）
function generateSubtitle(content) {
  // 从内容第一句提取
  const firstSentence = content.split(/[。！？]/)[0]?.trim() || ''
  if (firstSentence.length <= 10 && firstSentence.length >= 3) {
    return firstSentence
  }
  
  // 查找关键词句
  const keywords = ['通过', '如何', '怎样', '为什么', '什么', '方法', '技巧', '策略']
  const sentences = content.match(/[^。！？]+[。！？]/g) || []
  for (const sentence of sentences) {
    const clean = sentence.replace(/[。！？]/g, '').trim()
    if (clean.length <= 10 && clean.length >= 3) {
      if (keywords.some(kw => clean.includes(kw))) {
        return clean
      }
    }
  }
  
  // 默认返回前10个字符
  return content.substring(0, 10).replace(/[。！？\n]/g, '')
}

// 实际使用时，替换为真实的AI API调用
export async function analyzeContentWithAPI(text, apiKey, apiType = 'gemini') {
  // 示例：使用Google Gemini API
  if (apiType === 'gemini') {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `请分析以下文本，提取：
1. 主标题（15字以内）
2. 封面金句（20-50字）
3. 3-5个看点
4. 按逻辑切分为3-8页，每页配10字以内的子标题
要求：正文必须100%原样保留，不能修改任何字符。

文本：
${text}`
          }]
        }]
      })
    })
    const data = await response.json()
    // 解析返回结果...
    // 这里需要根据实际API返回格式解析
  }
  
  // 示例：使用 OpenAI 兼容接口（也兼容阿里云百炼 / DeepSeek）
  if (apiType === 'openai') {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `请分析以下文本...（同上）`
        }]
      })
    })
    const data = await response.json()
    // 解析返回结果...
  }
  
  // 默认使用模拟分析
  return analyzeContent(text)
}

// 小红书长图文排版工具
// 图片尺寸：1080x1440 (小红书标准尺寸)

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1440;
const COVER_BG_COLOR = '#F5F5DC'; // 浅米色
const CONTENT_BG_COLOR = '#FFFFFF'; // 白色

let currentPage = 0;
let pages = [];
let analyzedData = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('previewCanvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    document.getElementById('analyzeBtn').addEventListener('click', handleAnalyze);
    document.getElementById('exportBtn').addEventListener('click', handleExport);
    document.getElementById('prevPage').addEventListener('click', () => changePage(-1));
    document.getElementById('nextPage').addEventListener('click', () => changePage(1));
    document.getElementById('updateBtn').addEventListener('click', handleUpdate);
});

// 分析文本并生成排版
async function handleAnalyze() {
    const inputText = document.getElementById('inputText').value.trim();
    if (!inputText) {
        alert('请输入文本内容');
        return;
    }

    // 显示加载状态
    const btn = document.getElementById('analyzeBtn');
    btn.disabled = true;
    btn.textContent = '分析中...';

    try {
        // 分析文本
        analyzedData = analyzeText(inputText);
        
        // 生成页面
        pages = generatePages(analyzedData);
        
        // 显示编辑区域
        document.getElementById('editingSection').style.display = 'block';
        populateEditFields(analyzedData);
        
        // 显示第一页
        currentPage = 0;
        renderPage(currentPage);
        
        // 更新按钮状态
        document.getElementById('exportBtn').disabled = false;
        updatePageControls();
        
    } catch (error) {
        console.error('分析失败:', error);
        alert('分析失败，请重试');
    } finally {
        btn.disabled = false;
        btn.textContent = '分析并排版';
    }
}

// 文本分析
function analyzeText(text) {
    // 拆解段落
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    
    // 提取小标题（以数字开头或包含"、"的段落）
    const sections = [];
    let currentSection = { title: '', paragraphs: [] };
    
    paragraphs.forEach(para => {
        const trimmed = para.trim();
        // 判断是否为标题（数字开头、较短、或包含特殊标记）
        if (isTitle(trimmed)) {
            if (currentSection.paragraphs.length > 0) {
                sections.push(currentSection);
            }
            currentSection = { title: trimmed, paragraphs: [] };
        } else {
            currentSection.paragraphs.push(trimmed);
        }
    });
    
    if (currentSection.paragraphs.length > 0 || currentSection.title) {
        sections.push(currentSection);
    }
    
    // 提炼大标题和副标题
    const mainTitle = extractMainTitle(text);
    const subTitle = extractSubTitle(text);
    
    // 提炼引言
    const introduction = extractIntroduction(text);
    
    // 提炼要点
    const bulletPoints = extractBulletPoints(text);
    
    return {
        mainTitle,
        subTitle,
        introduction,
        bulletPoints,
        sections
    };
}

// 判断是否为标题
function isTitle(text) {
    // 数字开头（如 "01"、"02"）
    if (/^\d{2,}/.test(text)) return true;
    // 包含"、"且长度较短
    if (text.includes('、') && text.length < 30) return true;
    // 以"第"开头且较短
    if (/^第[一二三四五六七八九十\d]+/.test(text) && text.length < 30) return true;
    return false;
}

// 提取主标题
function extractMainTitle(text) {
    // 尝试从第一段提取
    const firstParagraph = text.split(/\n/)[0].trim();
    if (firstParagraph.length > 0 && firstParagraph.length < 50) {
        return firstParagraph;
    }
    
    // 查找包含关键词的句子
    const keywords = ['如何', '怎样', '为什么', '什么', '方法', '技巧', '策略'];
    for (const keyword of keywords) {
        const match = text.match(new RegExp(`[^。！？]*${keyword}[^。！？]*[。！？]`, 'g'));
        if (match && match[0].length < 50) {
            return match[0].replace(/[。！？]/g, '');
        }
    }
    
    // 默认返回前30个字符
    return text.substring(0, 30).replace(/[。！？\n]/g, '');
}

// 提取副标题
function extractSubTitle(text) {
    const lines = text.split(/\n/).filter(l => l.trim().length > 0);
    if (lines.length > 1 && lines[1].length < 50) {
        return lines[1].trim();
    }
    return '';
}

// 提取引言
function extractIntroduction(text) {
    // 查找第一段较长的段落作为引言
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 20);
    if (paragraphs.length > 0) {
        return paragraphs[0].substring(0, 200);
    }
    return '';
}

// 提取要点
function extractBulletPoints(text) {
    const points = [];
    
    // 查找列表项（以"、"、"•"、"·"开头，或包含"是"、"应该"等关键词）
    const lines = text.split(/\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.length > 10 && trimmed.length < 100) {
            // 包含要点关键词
            if (/[是应该可以需要].*[。，]/.test(trimmed) || 
                /^[•·\-\d]/.test(trimmed) ||
                trimmed.includes('、')) {
                points.push(trimmed.replace(/^[•·\-\d\s、]+/, ''));
            }
        }
    }
    
    // 如果找到的要点少于3个，从段落中提取关键句子
    if (points.length < 3) {
        // 优先提取包含关键词的句子
        const keywords = ['时间', '不是', '而是', '才能', '不是', '而是', '决定', '不能', '但'];
        const sentences = text.match(/[^。！？]+[。！？]/g) || [];
        
        // 先找包含关键词的句子
        sentences.forEach(s => {
            const clean = s.replace(/[。！？]/g, '').trim();
            if (clean.length > 15 && clean.length < 100 && points.length < 5) {
                const hasKeyword = keywords.some(kw => clean.includes(kw));
                if (hasKeyword || points.length < 2) {
                    points.push(clean);
                }
            }
        });
        
        // 如果还不够，添加其他合适的句子
        if (points.length < 3) {
            sentences.forEach(s => {
                const clean = s.replace(/[。！？]/g, '').trim();
                if (clean.length > 15 && clean.length < 100 && points.length < 5 && !points.includes(clean)) {
                    points.push(clean);
                }
            });
        }
    }
    
    return points.slice(0, 5); // 最多5个要点
}

// 生成页面
function generatePages(data) {
    const pageList = [];
    
    // 封面页
    pageList.push({
        type: 'cover',
        mainTitle: data.mainTitle,
        subTitle: data.subTitle,
        introduction: data.introduction,
        bulletPoints: data.bulletPoints
    });
    
    // 正文页
    data.sections.forEach((section, index) => {
        pageList.push({
            type: 'content',
            sectionNumber: String(index + 1).padStart(2, '0'),
            title: section.title,
            paragraphs: section.paragraphs
        });
    });
    
    return pageList;
}

// 填充编辑字段
function populateEditFields(data) {
    document.getElementById('mainTitle').value = data.mainTitle;
    document.getElementById('subTitle').value = data.subTitle;
    document.getElementById('introduction').value = data.introduction;
    document.getElementById('bulletPoints').value = data.bulletPoints.join('\n');
}

// 更新预览
function handleUpdate() {
    // 更新分析数据
    analyzedData.mainTitle = document.getElementById('mainTitle').value;
    analyzedData.subTitle = document.getElementById('subTitle').value;
    analyzedData.introduction = document.getElementById('introduction').value;
    analyzedData.bulletPoints = document.getElementById('bulletPoints').value.split('\n').filter(p => p.trim());
    
    // 重新生成页面
    pages = generatePages(analyzedData);
    
    // 重新渲染
    renderPage(currentPage);
    updatePageControls();
}

// 渲染页面
function renderPage(pageIndex) {
    const canvas = document.getElementById('previewCanvas');
    const ctx = canvas.getContext('2d');
    
    const page = pages[pageIndex];
    if (!page) return;
    
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    if (page.type === 'cover') {
        renderCoverPage(ctx, page);
    } else {
        renderContentPage(ctx, page);
    }
}

// 渲染封面页
function renderCoverPage(ctx, page) {
    // 背景
    ctx.fillStyle = COVER_BG_COLOR;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const padding = 80;
    let y = 200; // 从更靠上的位置开始
    
    // 主标题
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    const mainTitleLines = wrapText(ctx, page.mainTitle, CANVAS_WIDTH - padding * 2, 72);
    mainTitleLines.forEach((line, i) => {
        ctx.fillText(line, CANVAS_WIDTH / 2, y + i * 90);
    });
    y += mainTitleLines.length * 90 + 30;
    
    // 副标题
    if (page.subTitle) {
        ctx.font = 'bold 72px sans-serif';
        const subTitleLines = wrapText(ctx, page.subTitle, CANVAS_WIDTH - padding * 2, 72);
        subTitleLines.forEach((line, i) => {
            ctx.fillText(line, CANVAS_WIDTH / 2, y + i * 90);
        });
        y += subTitleLines.length * 90 + 80;
    } else {
        y += 50;
    }
    
    // 要点列表
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'left';
    const bulletX = padding + 50;
    const maxWidth = CANVAS_WIDTH - padding * 2 - 50;
    
    page.bulletPoints.forEach((point, index) => {
        if (index >= 5) return; // 最多5个要点
        if (y > CANVAS_HEIGHT - 250) return; // 防止超出页面
        
        // 绘制三角形标记（右箭头）
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(bulletX - 35, y + 6);
        ctx.lineTo(bulletX - 20, y);
        ctx.lineTo(bulletX - 20, y + 12);
        ctx.closePath();
        ctx.fill();
        
        // 绘制文字
        const lines = wrapText(ctx, point, maxWidth, 32);
        lines.forEach((line, i) => {
            ctx.fillText(line, bulletX, y + i * 42);
        });
        y += lines.length * 42 + 30;
    });
    
    // 右侧垂直文字
    ctx.save();
    ctx.translate(CANVAS_WIDTH - 50, CANVAS_HEIGHT / 2 - 40);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#888888';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('中信出版', 0, 0);
    ctx.fillText('授权发布', 0, 35);
    ctx.restore();
    
    // 底部左侧提示
    ctx.fillStyle = '#000000';
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'left';
    ctx.beginPath();
    ctx.moveTo(padding + 20, CANVAS_HEIGHT - 100);
    ctx.lineTo(padding + 20, CANVAS_HEIGHT - 88);
    ctx.lineTo(padding + 35, CANVAS_HEIGHT - 94);
    ctx.closePath();
    ctx.fill();
    ctx.fillText('左滑阅读本期内容', padding + 40, CANVAS_HEIGHT - 105);
    
    // 底部右侧账号信息
    ctx.fillStyle = '#888888';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('小红书号:gsandyboom', CANVAS_WIDTH - padding, CANVAS_HEIGHT - 50);
}

// 渲染正文页
function renderContentPage(ctx, page) {
    // 背景
    ctx.fillStyle = CONTENT_BG_COLOR;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const padding = 80;
    let y = padding;
    
    // 章节编号和标题
    if (page.sectionNumber && page.title) {
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 60px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        // 编号
        ctx.fillText(page.sectionNumber, padding, y);
        y += 80;
        
        // 标题
        ctx.font = 'bold 48px sans-serif';
        const titleLines = wrapText(ctx, page.title, CANVAS_WIDTH - padding * 2, 48);
        titleLines.forEach((line, i) => {
            ctx.fillText(line, padding, y + i * 60, CANVAS_WIDTH - padding * 2);
        });
        y += titleLines.length * 60 + 40;
    }
    
    // 段落
    ctx.font = '36px sans-serif';
    ctx.fillStyle = '#000000';
    
    page.paragraphs.forEach(paragraph => {
        const lines = wrapText(ctx, paragraph, CANVAS_WIDTH - padding * 2, 36);
        lines.forEach((line, i) => {
            ctx.fillText(line, padding, y + i * 50, CANVAS_WIDTH - padding * 2);
        });
        y += lines.length * 50 + 30;
        
        // 如果超出页面，停止绘制
        if (y > CANVAS_HEIGHT - 100) {
            return;
        }
    });
    
    // 底部水印
    ctx.fillStyle = '#CCCCCC';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('小红书号:gsandyboom', CANVAS_WIDTH - padding, CANVAS_HEIGHT - 50);
}

// 文本换行（优化中文处理）
function wrapText(ctx, text, maxWidth, fontSize) {
    if (!text) return [];
    
    // 设置字体以确保测量准确
    ctx.font = `${fontSize}px sans-serif`;
    
    const chars = text.split('');
    const lines = [];
    let currentLine = '';
    
    for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        const testLine = currentLine + char;
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && currentLine.length > 0) {
            lines.push(currentLine);
            currentLine = char;
        } else {
            currentLine = testLine;
        }
    }
    
    if (currentLine.length > 0) {
        lines.push(currentLine);
    }
    
    return lines;
}

// 切换页面
function changePage(delta) {
    const newPage = currentPage + delta;
    if (newPage >= 0 && newPage < pages.length) {
        currentPage = newPage;
        renderPage(currentPage);
        updatePageControls();
    }
}

// 更新页面控制
function updatePageControls() {
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const pageInfo = document.getElementById('pageInfo');
    
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage >= pages.length - 1;
    
    if (currentPage === 0) {
        pageInfo.textContent = '封面页';
    } else {
        pageInfo.textContent = `第 ${currentPage} 页`;
    }
}

// 导出图片
function handleExport() {
    pages.forEach((page, index) => {
        // 创建临时canvas
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = CANVAS_WIDTH;
        tempCanvas.height = CANVAS_HEIGHT;
        const tempCtx = tempCanvas.getContext('2d');
        
        // 渲染页面
        if (page.type === 'cover') {
            renderCoverPage(tempCtx, page);
        } else {
            renderContentPage(tempCtx, page);
        }
        
        // 下载
        setTimeout(() => {
            const link = document.createElement('a');
            link.download = `小红书长图文_${index === 0 ? '封面' : `第${index}页`}.png`;
            link.href = tempCanvas.toDataURL('image/png');
            link.click();
        }, index * 200);
    });
}


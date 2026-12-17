import React, { useRef, useEffect, useState } from 'react'
import CoverPage from './templates/CoverPage'
import ContentPage from './templates/ContentPage'

export default function PreviewArea({ page, pageIndex, globalSettings, width, height }) {
  const containerRef = useRef(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 40
        const containerHeight = containerRef.current.clientHeight - 40
        const scaleX = containerWidth / width
        const scaleY = containerHeight / height
        setScale(Math.min(scaleX, scaleY, 1))
      }
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [width, height])

  if (!page) return null

  const isCover = pageIndex === 0 || page.type === 'cover'

  return (
    <div 
      ref={containerRef}
      className="flex items-center justify-center w-full h-full"
      style={{ transition: 'opacity 0.3s' }}
    >
      <div
        style={{
          width: width,
          height: height,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          transition: 'transform 0.3s'
        }}
        className="bg-white shadow-lg"
      >
        {isCover ? (
          <CoverPage
            mainTitle={page.mainTitle || globalSettings.mainTitle}
            coverQuote={page.coverQuote || globalSettings.coverQuote}
            highlights={page.highlights || globalSettings.highlights}
            authorTag={globalSettings.authorTag}
          />
        ) : (
          <ContentPage
            number={page.number}
            subtitle={page.subtitle}
            content={page.content}
            authorTag={globalSettings.authorTag}
            fontSize={globalSettings.fontSize}
          />
        )}
      </div>
    </div>
  )
}

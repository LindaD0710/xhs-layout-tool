import React, { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [pages, setPages] = useState([])
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [globalSettings, setGlobalSettings] = useState({
    mainTitle: '',
    authorTag: '小红书号:gsandyboom',
    fontSize: 1.0
  })

  const updatePage = useCallback((index, updates) => {
    setPages(prev => {
      const newPages = [...prev]
      if (newPages[index]) {
        newPages[index] = { ...newPages[index], ...updates }
      }
      return newPages
    })
  }, [])

  const updateGlobalSettings = useCallback((settings) => {
    setGlobalSettings(prev => ({ ...prev, ...settings }))
  }, [])

  return (
    <AppContext.Provider value={{
      pages,
      setPages,
      currentPageIndex,
      setCurrentPageIndex,
      isLoading,
      setIsLoading,
      globalSettings,
      updateGlobalSettings,
      updatePage
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}


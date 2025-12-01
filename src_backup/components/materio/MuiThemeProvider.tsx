"use client"

import { createTheme, ThemeProvider } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'
import { useTheme } from '@/components/theme/theme-provider'

// Materio-inspired color palettes
const createMaterioTheme = (mode: 'light' | 'dark', variant = 'default') => {
  const themes = {
    default: {
      primary: {
        main: '#696CFF',
        light: '#8B85FF', 
        dark: '#5E61E6',
        contrastText: '#fff'
      },
      secondary: {
        main: '#8A8D93',
        light: '#DCDFE4',
        dark: '#777B82',
        contrastText: '#fff'
      },
      success: {
        main: '#72E128',
        light: '#83E542',
        dark: '#64C623',
        contrastText: '#fff'
      },
      warning: {
        main: '#FF9800',
        light: '#FFB547',
        dark: '#F57C00',
        contrastText: '#fff'
      },
      error: {
        main: '#FF4D49',
        light: '#FF6B68',
        dark: '#E04440',
        contrastText: '#fff'
      },
      info: {
        main: '#16B1FF',
        light: '#42C4FF',
        dark: '#139CE0',
        contrastText: '#fff'
      }
    },
    modern: {
      primary: {
        main: '#7367F0',
        light: '#9E95F5',
        dark: '#5E50EE',
        contrastText: '#fff'
      },
      secondary: {
        main: '#82868B',
        light: '#BCBFC4',
        dark: '#6F7378',
        contrastText: '#fff'
      }
    },
    minimal: {
      primary: {
        main: '#6C757D',
        light: '#ADB5BD',
        dark: '#495057',
        contrastText: '#fff'
      },
      secondary: {
        main: '#F8F9FA',
        light: '#FFFFFF',
        dark: '#DEE2E6',
        contrastText: '#212529'
      }
    }
  }

  const selectedTheme = themes[variant] || themes.default

  return createTheme({
    palette: {
      mode,
      ...selectedTheme,
      background: {
        default: mode === 'light' ? '#F5F5F9' : '#25293C',
        paper: mode === 'light' ? '#FFFFFF' : '#2F3349'
      },
      text: {
        primary: mode === 'light' ? '#3A3541' : '#CFCDE0',
        secondary: mode === 'light' ? '#6F6B7D' : '#9E9BB0'
      },
      divider: mode === 'light' ? 'rgba(58, 53, 65, 0.12)' : 'rgba(231, 227, 252, 0.12)'
    },
    typography: {
      fontFamily: '"Inter", "Public Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
      h1: {
        fontSize: '3rem',
        fontWeight: 500,
        lineHeight: 1.2
      },
      h2: {
        fontSize: '2.25rem',
        fontWeight: 500,
        lineHeight: 1.3
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 500,
        lineHeight: 1.4
      },
      h4: {
        fontSize: '1.375rem',
        fontWeight: 500,
        lineHeight: 1.5
      },
      h5: {
        fontSize: '1.125rem',
        fontWeight: 500,
        lineHeight: 1.6
      },
      h6: {
        fontSize: '0.9375rem',
        fontWeight: 500,
        lineHeight: 1.6
      },
      subtitle1: {
        fontSize: '1rem',
        fontWeight: 400,
        lineHeight: 1.5
      },
      body1: {
        fontSize: '0.9375rem',
        fontWeight: 400,
        lineHeight: 1.5
      },
      body2: {
        fontSize: '0.8125rem',
        fontWeight: 400,
        lineHeight: 1.5
      }
    },
    shape: {
      borderRadius: 6
    },
    shadows: mode === 'light' ? [
      'none',
      '0px 2px 4px 0px rgba(58, 53, 65, 0.1)',
      '0px 2px 8px 0px rgba(58, 53, 65, 0.12)',
      '0px 4px 16px 0px rgba(58, 53, 65, 0.12)',
      '0px 8px 24px 0px rgba(58, 53, 65, 0.15)',
      '0px 8px 32px 0px rgba(58, 53, 65, 0.2)',
      // Continue with more shadow definitions...
    ] : [
      'none',
      '0px 2px 4px 0px rgba(15, 20, 34, 0.4)',
      '0px 2px 8px 0px rgba(15, 20, 34, 0.4)',
      '0px 4px 16px 0px rgba(15, 20, 34, 0.4)',
      '0px 8px 24px 0px rgba(15, 20, 34, 0.4)',
      '0px 8px 32px 0px rgba(15, 20, 34, 0.4)',
      // Continue with more shadow definitions...
    ],
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: mode === 'light' ? '0px 2px 8px 0px rgba(58, 53, 65, 0.12)' : '0px 2px 8px 0px rgba(15, 20, 34, 0.4)',
            borderRadius: 6,
            '&:hover': {
              boxShadow: mode === 'light' ? '0px 4px 16px 0px rgba(58, 53, 65, 0.12)' : '0px 4px 16px 0px rgba(15, 20, 34, 0.4)'
            }
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: 6,
            padding: '8px 22px'
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0px 2px 8px 0px rgba(58, 53, 65, 0.2)'
            }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 6
          }
        }
      }
    }
  })
}

interface MuiThemeProviderProps {
  children: React.ReactNode
}

export function MuiThemeProvider({ children }: MuiThemeProviderProps) {
  const { theme } = useTheme()
  
  const isDark = theme === 'dark' || theme === 'neon'
  const variant = theme === 'modern' ? 'modern' : theme === 'minimal' ? 'minimal' : 'default'
  
  const muiTheme = createMaterioTheme(isDark ? 'dark' : 'light', variant)

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
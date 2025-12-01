"use client"

import { useState, useEffect } from 'react'
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  InputBase,
  alpha,
  useTheme,
  useMediaQuery,
  Breadcrumbs,
  Link,
  Chip
} from '@mui/material'
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications,
  Settings,
  AccountCircle,
  Logout,
  Person,
  Palette,
  NavigateNext
} from '@mui/icons-material'
import { MaterioNavigation } from './MaterioNavigation'
import { ThemeSwitcher } from '@/components/theme/theme-switcher'
import { usePathname } from 'next/navigation'

interface MaterioLayoutProps {
  children: React.ReactNode
}

export function MaterioLayout({ children }: MaterioLayoutProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))
  const pathname = usePathname()
  
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null)
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null)

  // Close mobile drawer when route changes
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget)
  }

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null)
  }

  const handleNotificationOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget)
  }

  const handleNotificationClose = () => {
    setNotificationAnchor(null)
  }

  // Generate breadcrumbs from pathname
  const generateBreadcrumbs = () => {
    const pathSegments = pathname?.split('/').filter(Boolean) || []
    const breadcrumbs = [
      { label: 'Dashboard', href: '/', isLast: pathSegments.length === 0 }
    ]

    pathSegments.forEach((segment, index) => {
      const href = '/' + pathSegments.slice(0, index + 1).join('/')
      const label = segment.charAt(0).toUpperCase() + segment.slice(1)
      const isLast = index === pathSegments.length - 1
      
      breadcrumbs.push({ label, href, isLast })
    })

    return breadcrumbs
  }

  const breadcrumbs = generateBreadcrumbs()

  return (
    <Box sx={{ display: 'flex' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { lg: `calc(100% - ${260}px)` },
          ml: { lg: `${260}px` },
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          borderBottom: `1px solid ${theme.palette.divider}`,
          zIndex: theme.zIndex.drawer + 1
        }}
      >
        <Toolbar sx={{ px: { xs: 2, sm: 3 }, minHeight: 64 }}>
          {/* Mobile menu button */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { lg: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Search */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.common.black, 0.04),
              '&:hover': {
                backgroundColor: alpha(theme.palette.common.black, 0.06),
              },
              marginLeft: 0,
              width: '100%',
              maxWidth: 400,
              display: { xs: 'none', sm: 'block' }
            }}
          >
            <Box
              sx={{
                padding: theme.spacing(0, 2),
                height: '100%',
                position: 'absolute',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SearchIcon sx={{ color: 'text.secondary', fontSize: '1.25rem' }} />
            </Box>
            <InputBase
              placeholder="Search…"
              inputProps={{ 'aria-label': 'search' }}
              sx={{
                color: 'inherit',
                width: '100%',
                '& .MuiInputBase-input': {
                  padding: theme.spacing(1, 1, 1, 0),
                  paddingLeft: `calc(1em + ${theme.spacing(4)})`,
                  transition: theme.transitions.create('width'),
                  fontSize: '0.875rem'
                },
              }}
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Header Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Theme Switcher */}
            <IconButton sx={{ p: 1 }}>
              <ThemeSwitcher />
            </IconButton>

            {/* Notifications */}
            <IconButton
              size="large"
              color="inherit"
              onClick={handleNotificationOpen}
              sx={{ p: 1 }}
            >
              <Badge badgeContent={4} color="error">
                <Notifications sx={{ fontSize: '1.375rem' }} />
              </Badge>
            </IconButton>

            {/* Settings */}
            <IconButton size="large" color="inherit" sx={{ p: 1 }}>
              <Settings sx={{ fontSize: '1.375rem' }} />
            </IconButton>

            {/* User Avatar */}
            <IconButton
              size="large"
              edge="end"
              aria-label="account of current user"
              aria-controls="user-menu"
              aria-haspopup="true"
              onClick={handleUserMenuOpen}
              color="inherit"
              sx={{ p: 0.5, ml: 1 }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  backgroundColor: theme.palette.primary.main,
                  fontSize: '1rem',
                  fontWeight: 600
                }}
              >
                A
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* User Menu */}
      <Menu
        id="user-menu"
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            borderRadius: 2,
            boxShadow: theme.shadows[8]
          }
        }}
      >
        <MenuItem onClick={handleUserMenuClose}>
          <Person sx={{ mr: 2, fontSize: '1.25rem' }} />
          Profile
        </MenuItem>
        <MenuItem onClick={handleUserMenuClose}>
          <Settings sx={{ mr: 2, fontSize: '1.25rem' }} />
          Settings
        </MenuItem>
        <MenuItem onClick={handleUserMenuClose}>
          <Logout sx={{ mr: 2, fontSize: '1.25rem' }} />
          Logout
        </MenuItem>
      </Menu>

      {/* Notification Menu */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={handleNotificationClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 300,
            borderRadius: 2,
            boxShadow: theme.shadows[8]
          }
        }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Notifications
          </Typography>
        </Box>
        <MenuItem>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              New order received
            </Typography>
            <Typography variant="caption" color="text.secondary">
              2 minutes ago
            </Typography>
          </Box>
        </MenuItem>
        <MenuItem>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Low stock alert
            </Typography>
            <Typography variant="caption" color="text.secondary">
              1 hour ago
            </Typography>
          </Box>
        </MenuItem>
      </Menu>

      {/* Navigation Drawer */}
      <MaterioNavigation
        open={isMobile ? mobileOpen : true}
        onClose={handleDrawerToggle}
        variant={isMobile ? 'temporary' : 'permanent'}
        width={260}
      />

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { lg: `calc(100% - ${260}px)` },
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default
        }}
      >
        {/* Toolbar spacer */}
        <Toolbar />
        
        {/* Content */}
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          {/* Breadcrumbs */}
          {breadcrumbs.length > 1 && (
            <Breadcrumbs
              separator={<NavigateNext fontSize="small" />}
              sx={{ mb: 3 }}
            >
              {breadcrumbs.map((crumb, index) => (
                <Link
                  key={crumb.href}
                  color={crumb.isLast ? "textPrimary" : "textSecondary"}
                  href={crumb.href}
                  sx={{
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: crumb.isLast ? 500 : 400,
                    '&:hover': {
                      textDecoration: crumb.isLast ? 'none' : 'underline'
                    }
                  }}
                >
                  {crumb.label}
                </Link>
              ))}
            </Breadcrumbs>
          )}

          {children}
        </Box>
      </Box>
    </Box>
  )
}
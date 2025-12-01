"use client"

import { useState } from 'react'
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Avatar,
  Chip,
  Collapse,
  Divider,
  useTheme,
  alpha
} from '@mui/material'
import {
  Dashboard,
  ShoppingCart,
  Inventory,
  People,
  LocalShipping,
  Receipt,
  Assessment,
  Settings,
  Palette,
  ExpandLess,
  ExpandMore,
  Circle
} from '@mui/icons-material'
import { usePathname, useRouter } from 'next/navigation'

const navigationItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: Dashboard,
    description: "Overview & Analytics"
  },
  {
    title: "Point of Sale",
    href: "/pos", 
    icon: ShoppingCart,
    description: "Kasir & Penjualan",
    badge: "Hot"
  },
  {
    title: "Products",
    href: "/products",
    icon: Inventory,
    description: "Manajemen Produk"
  },
  {
    title: "Sales",
    href: "/sales",
    icon: Receipt,
    description: "Riwayat Penjualan"
  },
  {
    title: "Customers", 
    href: "/customers",
    icon: People,
    description: "Data Pelanggan"
  },
  {
    title: "Suppliers",
    href: "/suppliers", 
    icon: LocalShipping,
    description: "Data Supplier"
  },
  {
    title: "Purchases",
    href: "/purchases",
    icon: ShoppingCart,
    description: "Pembelian & Stok"
  },
  {
    title: "Reports",
    href: "/reports",
    icon: Assessment, 
    description: "Laporan & Analisis"
  },
  {
    title: "Themes",
    href: "/themes",
    icon: Palette,
    description: "Customize tampilan",
    badge: "New"
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Konfigurasi sistem"
  }
]

interface MaterioNavigationProps {
  open: boolean
  onClose: () => void
  variant?: 'permanent' | 'temporary'
  width?: number
}

export function MaterioNavigation({ 
  open, 
  onClose, 
  variant = 'permanent',
  width = 260 
}: MaterioNavigationProps) {
  const theme = useTheme()
  const pathname = usePathname()
  const router = useRouter()
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname?.startsWith(href)
  }

  const handleItemClick = (href: string) => {
    router.push(href)
    if (variant === 'temporary') {
      onClose()
    }
  }

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev => 
      prev.includes(title) 
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  const DrawerContent = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo/Brand Section */}
      <Box sx={{ p: 3, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              backgroundColor: theme.palette.primary.main,
              width: 40,
              height: 40,
              fontSize: '1.25rem',
              fontWeight: 600
            }}
          >
            N
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              Nameless POS
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Admin Dashboard
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        <List sx={{ px: 2 }}>
          {navigationItems.map((item, index) => {
            const isItemActive = isActive(item.href)
            const hasSubItems = false // For future sub-menu implementation
            
            return (
              <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => hasSubItems ? toggleExpanded(item.title) : handleItemClick(item.href)}
                  sx={{
                    borderRadius: 2,
                    minHeight: 44,
                    px: 2,
                    py: 1,
                    backgroundColor: isItemActive ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                    color: isItemActive ? theme.palette.primary.main : theme.palette.text.primary,
                    border: isItemActive ? `1px solid ${alpha(theme.palette.primary.main, 0.12)}` : '1px solid transparent',
                    '&:hover': {
                      backgroundColor: isItemActive 
                        ? alpha(theme.palette.primary.main, 0.12)
                        : alpha(theme.palette.text.primary, 0.04)
                    }
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 36,
                      color: isItemActive ? theme.palette.primary.main : theme.palette.text.secondary
                    }}
                  >
                    <item.icon sx={{ fontSize: '1.375rem' }} />
                  </ListItemIcon>
                  
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ fontWeight: isItemActive ? 600 : 500 }}>
                        {item.title}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                        {item.description}
                      </Typography>
                    }
                    sx={{ my: 0 }}
                  />

                  {/* Badge */}
                  {item.badge && (
                    <Chip
                      label={item.badge}
                      size="small"
                      color={item.badge === 'Hot' ? 'error' : 'primary'}
                      sx={{
                        height: 18,
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        '& .MuiChip-label': {
                          px: 1
                        }
                      }}
                    />
                  )}

                  {/* Expand Icon for sub-items */}
                  {hasSubItems && (
                    expandedItems.includes(item.title) ? <ExpandLess /> : <ExpandMore />
                  )}
                </ListItemButton>

                {/* Sub-items (Future Implementation) */}
                {hasSubItems && (
                  <Collapse in={expandedItems.includes(item.title)} timeout="auto">
                    <List component="div" disablePadding sx={{ ml: 2 }}>
                      {/* Sub-menu items would go here */}
                    </List>
                  </Collapse>
                )}
              </ListItem>
            )
          })}
        </List>
      </Box>

      {/* Footer Section */}
      <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
        <Box
          sx={{
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            borderRadius: 2,
            p: 2,
            textAlign: 'center'
          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Version 1.0.0
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Materio Design
          </Typography>
        </Box>
      </Box>
    </Box>
  )

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: open ? width : 0,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: width,
          boxSizing: 'border-box',
          backgroundColor: theme.palette.background.paper,
          borderRight: `1px solid ${theme.palette.divider}`,
          ...(variant === 'temporary' && {
            boxShadow: theme.shadows[8]
          })
        },
      }}
      ModalProps={{
        keepMounted: true // Better mobile performance
      }}
    >
      <DrawerContent />
    </Drawer>
  )
}

// Simplified navigation item component for custom usage
export function MaterioNavItem({
  title,
  icon: Icon,
  active = false,
  badge,
  onClick,
  description
}: {
  title: string
  icon: any
  active?: boolean
  badge?: string
  onClick?: () => void
  description?: string
}) {
  const theme = useTheme()
  
  return (
    <ListItemButton
      onClick={onClick}
      sx={{
        borderRadius: 2,
        minHeight: 44,
        px: 2,
        py: 1,
        backgroundColor: active ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
        color: active ? theme.palette.primary.main : theme.palette.text.primary,
        border: active ? `1px solid ${alpha(theme.palette.primary.main, 0.12)}` : '1px solid transparent',
        '&:hover': {
          backgroundColor: active 
            ? alpha(theme.palette.primary.main, 0.12)
            : alpha(theme.palette.text.primary, 0.04)
        }
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: 36,
          color: active ? theme.palette.primary.main : theme.palette.text.secondary
        }}
      >
        <Icon sx={{ fontSize: '1.375rem' }} />
      </ListItemIcon>
      
      <ListItemText
        primary={
          <Typography variant="body2" sx={{ fontWeight: active ? 600 : 500 }}>
            {title}
          </Typography>
        }
        secondary={description && (
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            {description}
          </Typography>
        )}
        sx={{ my: 0 }}
      />

      {badge && (
        <Chip
          label={badge}
          size="small"
          color="primary"
          sx={{
            height: 18,
            fontSize: '0.6875rem',
            fontWeight: 600,
            '& .MuiChip-label': {
              px: 1
            }
          }}
        />
      )}
    </ListItemButton>
  )
}
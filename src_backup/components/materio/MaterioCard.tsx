"use client"

import {
  Card as MuiCard,
  CardContent as MuiCardContent,
  CardHeader as MuiCardHeader,
  CardActions as MuiCardActions,
  Typography,
  Box,
  Chip,
  IconButton,
  Avatar,
  LinearProgress
} from '@mui/material'
import {
  MoreVert,
  TrendingUp,
  TrendingDown,
  Remove
} from '@mui/icons-material'
import { ReactNode } from 'react'

interface MaterioStatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    type: 'up' | 'down' | 'neutral'
    label?: string
  }
  icon?: ReactNode
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
  avatarColor?: string
  avatarSx?: any
}

export function MaterioStatsCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  color = 'primary',
  avatarColor,
  avatarSx
}: MaterioStatsCardProps) {
  const getTrendIcon = () => {
    switch (trend?.type) {
      case 'up':
        return <TrendingUp sx={{ fontSize: '1rem' }} />
      case 'down':
        return <TrendingDown sx={{ fontSize: '1rem' }} />
      default:
        return <Remove sx={{ fontSize: '1rem' }} />
    }
  }

  const getTrendColor = () => {
    switch (trend?.type) {
      case 'up':
        return 'success.main'
      case 'down':
        return 'error.main'
      default:
        return 'text.secondary'
    }
  }

  return (
    <MuiCard 
      sx={{ 
        height: '100%',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)'
        }
      }}
    >
      <MuiCardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          
          <Avatar 
            sx={{
              backgroundColor: avatarColor || `${color}.main`,
              color: 'white',
              width: 42,
              height: 42,
              ...avatarSx
            }}
          >
            {icon}
          </Avatar>
        </Box>

        {trend && (
          <Box display="flex" alignItems="center" mt={2}>
            <Box 
              display="flex" 
              alignItems="center" 
              sx={{ color: getTrendColor() }}
            >
              {getTrendIcon()}
              <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 500 }}>
                {trend.value > 0 ? '+' : ''}{trend.value}%
              </Typography>
            </Box>
            {trend.label && (
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                {trend.label}
              </Typography>
            )}
          </Box>
        )}
      </MuiCardContent>
    </MuiCard>
  )
}

interface MaterioAnalyticsCardProps {
  title: string
  value: string | number
  subtitle?: string
  percentage: number
  percentageColor?: string
  avatarIcon?: ReactNode
  avatarColor?: string
  trend?: 'up' | 'down' | 'neutral'
}

export function MaterioAnalyticsCard({
  title,
  value,
  subtitle,
  percentage,
  percentageColor = 'success.main',
  avatarIcon,
  avatarColor = 'primary.main',
  trend = 'up'
}: MaterioAnalyticsCardProps) {
  return (
    <MuiCard sx={{ height: '100%' }}>
      <MuiCardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>

          <Avatar sx={{ backgroundColor: avatarColor, width: 38, height: 38 }}>
            {avatarIcon}
          </Avatar>
        </Box>

        <LinearProgress 
          variant="determinate" 
          value={Math.abs(percentage)} 
          sx={{ 
            height: 6, 
            borderRadius: 3,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              backgroundColor: percentageColor,
              borderRadius: 3
            }
          }} 
        />
        
        <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
          <Typography variant="caption" color="text.secondary">
            Progress
          </Typography>
          <Box display="flex" alignItems="center">
            {trend === 'up' ? <TrendingUp sx={{ fontSize: '1rem', color: 'success.main' }} /> : 
             trend === 'down' ? <TrendingDown sx={{ fontSize: '1rem', color: 'error.main' }} /> :
             <Remove sx={{ fontSize: '1rem', color: 'text.secondary' }} />}
            <Typography 
              variant="body2" 
              sx={{ 
                ml: 0.5, 
                fontWeight: 500,
                color: trend === 'up' ? 'success.main' : trend === 'down' ? 'error.main' : 'text.secondary'
              }}
            >
              {percentage > 0 ? '+' : ''}{percentage}%
            </Typography>
          </Box>
        </Box>
      </MuiCardContent>
    </MuiCard>
  )
}

interface MaterioActionCardProps {
  title: string
  description?: string
  action?: string
  onAction?: () => void
  children?: ReactNode
  headerAction?: ReactNode
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
}

export function MaterioActionCard({
  title,
  description,
  action,
  onAction,
  children,
  headerAction,
  color = 'primary'
}: MaterioActionCardProps) {
  return (
    <MuiCard sx={{ height: '100%' }}>
      <MuiCardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
        }
        subheader={description}
        action={
          headerAction || (
            <IconButton>
              <MoreVert />
            </IconButton>
          )
        }
        sx={{ pb: 1 }}
      />
      
      <MuiCardContent sx={{ pt: 0 }}>
        {children}
      </MuiCardContent>

      {(action && onAction) && (
        <MuiCardActions sx={{ p: 3, pt: 0 }}>
          <Chip 
            label={action}
            onClick={onAction}
            color={color}
            variant="outlined"
            sx={{ fontWeight: 500 }}
          />
        </MuiCardActions>
      )}
    </MuiCard>
  )
}
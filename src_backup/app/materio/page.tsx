"use client"

import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  Paper,
  Stack,
  LinearProgress,
  Fab
} from '@mui/material'
import {
  Dashboard,
  TrendingUp,
  ShoppingCart,
  People,
  Assessment,
  Add,
  Download,
  Share,
  Inventory,
  AttachMoney,
  LocalShipping
} from '@mui/icons-material'
import { MaterioStatsCard, MaterioAnalyticsCard, MaterioActionCard } from '@/components/materio/MaterioCard'
import { MuiThemeProvider } from '@/components/materio/MuiThemeProvider'
import { MaterioLayout } from '@/components/materio/MaterioLayout'

export default function MaterioPage() {
  const statsData = [
    {
      title: "Total Revenue",
      value: "Rp 45.2M",
      trend: { value: 12.8, type: 'up' as const, label: 'vs last month' },
      icon: <AttachMoney />,
      color: 'success' as const
    },
    {
      title: "Total Orders",
      value: "1,247",
      trend: { value: 8.2, type: 'up' as const, label: 'this week' },
      icon: <ShoppingCart />,
      color: 'primary' as const
    },
    {
      title: "Total Customers",
      value: "892",
      trend: { value: -3.1, type: 'down' as const, label: 'vs last week' },
      icon: <People />,
      color: 'info' as const
    },
    {
      title: "Products",
      value: "2,486",
      trend: { value: 15.3, type: 'up' as const, label: 'in stock' },
      icon: <Inventory />,
      color: 'warning' as const
    }
  ]

  const analyticsData = [
    {
      title: "Sales Target",
      value: "78%",
      subtitle: "Rp 35M / Rp 45M",
      percentage: 78,
      avatarIcon: <TrendingUp />,
      trend: 'up' as const
    },
    {
      title: "Inventory Level", 
      value: "Good",
      subtitle: "2,486 items available",
      percentage: 85,
      percentageColor: 'warning.main',
      avatarIcon: <Inventory />,
      avatarColor: 'warning.main',
      trend: 'neutral' as const
    },
    {
      title: "Customer Satisfaction",
      value: "4.8/5",
      subtitle: "Based on 156 reviews",
      percentage: 96,
      percentageColor: 'success.main',
      avatarIcon: <People />,
      avatarColor: 'success.main',
      trend: 'up' as const
    }
  ]

  return (
    <MuiThemeProvider>
      <MaterioLayout>
        <Box>
          {/* Page Header */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                  Materio Dashboard 🎨
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Beautiful Material-UI inspired dashboard design system
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={2}>
                <Button variant="outlined" startIcon={<Share />}>
                  Share
                </Button>
                <Button variant="contained" startIcon={<Download />}>
                  Export
                </Button>
              </Stack>
            </Box>
            
            <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
              <Chip label="Material-UI" color="primary" size="small" />
              <Chip label="Responsive" color="success" size="small" />
              <Chip label="Modern Design" color="info" size="small" />
              <Chip label="Free Template" color="warning" size="small" />
            </Stack>
          </Box>

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {statsData.map((stat, index) => (
              <Grid item xs={12} sm={6} lg={3} key={index}>
                <MaterioStatsCard
                  title={stat.title}
                  value={stat.value}
                  trend={stat.trend}
                  icon={stat.icon}
                  color={stat.color}
                />
              </Grid>
            ))}
          </Grid>

          {/* Analytics & Charts Row */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Analytics Cards */}
            <Grid item xs={12} md={8}>
              <Grid container spacing={3}>
                {analyticsData.map((data, index) => (
                  <Grid item xs={12} sm={4} key={index}>
                    <MaterioAnalyticsCard
                      title={data.title}
                      value={data.value}
                      subtitle={data.subtitle}
                      percentage={data.percentage}
                      percentageColor={data.percentageColor}
                      avatarIcon={data.avatarIcon}
                      avatarColor={data.avatarColor}
                      trend={data.trend}
                    />
                  </Grid>
                ))}
              </Grid>
            </Grid>

            {/* Quick Actions Card */}
            <Grid item xs={12} md={4}>
              <MaterioActionCard
                title="Quick Actions"
                description="Common dashboard operations"
              >
                <Stack spacing={2}>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<Add />}
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Add New Product
                  </Button>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<ShoppingCart />}
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Process Order
                  </Button>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<Assessment />}
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Generate Report
                  </Button>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<LocalShipping />}
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Track Shipment
                  </Button>
                </Stack>
              </MaterioActionCard>
            </Grid>
          </Grid>

          {/* Feature Showcase */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Design System Info */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ backgroundColor: 'primary.main', mr: 2 }}>
                      <Dashboard />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Material Design System
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Based on Google's Material Design guidelines, providing consistent 
                    and intuitive user experience across all components.
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                      Key Features:
                    </Typography>
                    <Stack spacing={1}>
                      {[
                        'Responsive Grid System',
                        'Consistent Typography',
                        'Material Shadows & Elevation',
                        'Smooth Animations',
                        'Accessibility Support'
                      ].map((feature) => (
                        <Box key={feature} sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: 'primary.main',
                              mr: 1
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {feature}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>

                  <LinearProgress 
                    variant="determinate" 
                    value={85} 
                    sx={{ mb: 1, height: 6, borderRadius: 3 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Implementation Progress: 85%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Color Palette */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Color Palette
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Carefully selected colors that work harmoniously together
                  </Typography>

                  <Grid container spacing={2}>
                    {[
                      { name: 'Primary', color: 'primary.main' },
                      { name: 'Secondary', color: 'secondary.main' },
                      { name: 'Success', color: 'success.main' },
                      { name: 'Warning', color: 'warning.main' },
                      { name: 'Error', color: 'error.main' },
                      { name: 'Info', color: 'info.main' }
                    ].map((item) => (
                      <Grid item xs={4} key={item.name}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Box
                            sx={{
                              width: '100%',
                              height: 48,
                              backgroundColor: item.color,
                              borderRadius: 2,
                              mb: 1,
                              border: '1px solid',
                              borderColor: 'divider'
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {item.name}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Integration Status */}
          <Paper sx={{ p: 3, backgroundColor: 'primary.main', color: 'primary.contrastText', borderRadius: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={8}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                  🎉 Materio Design System Ready!
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9, mb: 2 }}>
                  Your dashboard now includes professional Material-UI components 
                  inspired by Materio template design patterns.
                </Typography>
                <Stack direction="row" spacing={2}>
                  <Chip 
                    label="MUI Components" 
                    sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'inherit' }}
                  />
                  <Chip 
                    label="Responsive Layout" 
                    sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'inherit' }}
                  />
                  <Chip 
                    label="Modern Design" 
                    sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'inherit' }}
                  />
                </Stack>
              </Grid>
              <Grid item xs={12} md={4} sx={{ textAlign: 'center' }}>
                <Button 
                  variant="contained" 
                  size="large"
                  sx={{ 
                    backgroundColor: 'rgba(255,255,255,0.2)', 
                    color: 'inherit',
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.3)'
                    }
                  }}
                  startIcon={<Dashboard />}
                >
                  Explore Components
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Floating Action Button */}
          <Fab
            color="primary"
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: theme => theme.zIndex.speedDial
            }}
          >
            <Add />
          </Fab>
        </Box>
      </MaterioLayout>
    </MuiThemeProvider>
  )
}
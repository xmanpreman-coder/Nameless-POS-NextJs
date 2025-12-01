import { Outfit } from 'next/font/google';
import './globals.css';

import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider as CustomThemeProvider } from '@/context/ThemeContext';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { lightTheme } from '@/theme/theme';

const outfit = Outfit({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <MuiThemeProvider theme={lightTheme}>
          <CustomThemeProvider>
            <SidebarProvider>{children}</SidebarProvider>
          </CustomThemeProvider>
        </MuiThemeProvider>
      </body>
    </html>
  );
}

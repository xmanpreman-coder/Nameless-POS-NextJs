'use client';

import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
    interface Theme {
        custom?: {
            [key: string]: any;
        };
    }
    interface ThemeOptions {
        custom?: {
            [key: string]: any;
        };
    }
}

export const lightTheme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#465fff',
        },
        secondary: {
            main: '#7a5af8',
        },
        background: {
            default: '#f9fafb',
            paper: '#ffffff',
        },
    },
    custom: {},
});

export const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#465fff',
        },
        secondary: {
            main: '#7a5af8',
        },
        background: {
            default: '#111827',
            paper: '#1f2937',
        },
    },
    custom: {},
});

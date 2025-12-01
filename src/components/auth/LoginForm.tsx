'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { authenticate } from '@/app/lib/actions';
import { Button, TextField, Paper, Typography, Box, Alert } from '@mui/material';

export default function LoginForm() {
    const [errorMessage, dispatch] = useFormState(authenticate, undefined);

    return (
        <form action={dispatch}>
            <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400, mx: 'auto', mt: 8 }}>
                <Typography variant="h5" component="h1" gutterBottom align="center">
                    Nameless POS Login
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                        id="email"
                        type="email"
                        name="email"
                        label="Email Address"
                        variant="outlined"
                        fullWidth
                        required
                        autoFocus
                    />

                    <TextField
                        id="password"
                        type="password"
                        name="password"
                        label="Password"
                        variant="outlined"
                        fullWidth
                        required
                    />

                    {errorMessage && (
                        <Alert severity="error">{errorMessage}</Alert>
                    )}

                    <LoginButton />
                </Box>
            </Paper>
        </form>
    );
}

function LoginButton() {
    const { pending } = useFormStatus();

    return (
        <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={pending}
        >
            {pending ? 'Logging in...' : 'Log in'}
        </Button>
    );
}

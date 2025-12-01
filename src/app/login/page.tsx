import LoginForm from '@/components/auth/LoginForm';
import { Box } from '@mui/material';

export default function LoginPage() {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.100'
            }}
        >
            <LoginForm />
        </Box>
    );
}

import {
  AppBar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { logout } from '../api/auth';
import { useSessionStore } from '../auth/sessionStore';
import { LanguageSwitch } from '../i18n/LanguageSwitch';

const navLinkSx = {
  color: 'inherit',
  '&.active': { textDecoration: 'underline' },
};

export function AppLayout() {
  const { t } = useTranslation();
  const user = useSessionStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => {
      useSessionStore.getState().clear();
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">{t('common.appName')}</Typography>
          <Button
            component={NavLink}
            to="/vacancies"
            sx={{ ...navLinkSx, ml: 3 }}
          >
            {t('nav.vacancies')}
          </Button>
          <Button component={NavLink} to="/candidates" sx={navLinkSx}>
            {t('nav.candidates')}
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Box sx={{ mr: 2 }}>
            <LanguageSwitch color="inherit" />
          </Box>
          <Typography sx={{ mr: 2 }}>{user?.email}</Typography>
          <Button color="inherit" onClick={() => logoutMutation.mutate()}>
            {t('nav.logout')}
          </Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Outlet />
      </Container>
    </>
  );
}

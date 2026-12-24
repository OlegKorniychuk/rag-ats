import { Box } from '@mui/material';
import { Outlet } from 'react-router';
import { LanguageSwitch } from '../i18n/LanguageSwitch';

/** Pages outside the app bar (login, register, apply, 404) get the switch in a corner. */
export function PublicLayout() {
  return (
    <>
      <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}>
        <LanguageSwitch />
      </Box>
      <Outlet />
    </>
  );
}

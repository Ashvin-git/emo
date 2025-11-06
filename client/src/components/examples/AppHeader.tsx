import AppHeader from '../AppHeader';
import { ThemeProvider } from '@/hooks/use-theme';

export default function AppHeaderExample() {
  return (
    <ThemeProvider>
      <AppHeader />
    </ThemeProvider>
  );
}

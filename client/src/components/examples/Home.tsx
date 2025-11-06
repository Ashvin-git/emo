import Home from '../../pages/Home';
import { ThemeProvider } from '@/hooks/use-theme';

export default function HomeExample() {
  return (
    <ThemeProvider>
      <Home />
    </ThemeProvider>
  );
}

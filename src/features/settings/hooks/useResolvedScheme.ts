import { useColorScheme } from 'react-native';
import { useAppSelector } from '@/app/hooks';
import { resolveScheme, selectThemeMode } from '../settingsSlice';

/** The scheme the app should render with right now. */
export function useResolvedScheme() {
  const mode = useAppSelector(selectThemeMode);
  const device = useColorScheme();
  return resolveScheme(mode, device);
}

import { useWindowDimensions } from 'react-native';

/** Number of card columns for the current window width (phones → tablets). */
export function useGridColumns(): number {
  const { width } = useWindowDimensions();
  if (width >= 1000) {
    return 4;
  }
  if (width >= 680) {
    return 3;
  }
  return 2;
}

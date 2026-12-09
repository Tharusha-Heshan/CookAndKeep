import { parseSettings, serializeSettings } from '../persistence';
import reducer, {
  resolveScheme,
  settingsLoaded,
  themeModeChanged,
} from '../settingsSlice';

describe('settings (dark mode)', () => {
  it('defaults to following the device', () => {
    expect(reducer(undefined, { type: '@@init' })).toEqual({
      themeMode: 'system',
    });
  });

  it('changes and loads the theme mode', () => {
    let state = reducer(undefined, themeModeChanged('dark'));
    expect(state.themeMode).toBe('dark');
    state = reducer(state, settingsLoaded({ themeMode: 'light' }));
    expect(state.themeMode).toBe('light');
  });

  it('resolves the scheme from the mode and device setting', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', null)).toBe('light');
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });

  it('round-trips the saved choice and ignores bad data', () => {
    expect(parseSettings(serializeSettings({ themeMode: 'dark' }))).toEqual({
      themeMode: 'dark',
    });
    expect(parseSettings('{"themeMode":"purple"}').themeMode).toBe('system');
    expect(parseSettings('oops').themeMode).toBe('system');
    expect(parseSettings(null).themeMode).toBe('system');
  });
});

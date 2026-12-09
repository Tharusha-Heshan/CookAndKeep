import {
  PermissionStatus,
  resolvePermission,
  toOutcome,
} from '../services/permissionLogic';

const fake = (status: PermissionStatus) => jest.fn(async () => status);

describe('resolvePermission', () => {
  it('does not prompt when permission is already granted', async () => {
    const request = fake('granted');
    await expect(resolvePermission(fake('granted'), request)).resolves.toBe(
      'granted',
    );
    expect(request).not.toHaveBeenCalled();
  });

  it('prompts when still askable and returns the answer', async () => {
    const request = fake('granted');
    await expect(resolvePermission(fake('denied'), request)).resolves.toBe(
      'granted',
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('reports a fresh denial so the app can explain and offer to retry', async () => {
    await expect(
      resolvePermission(fake('denied'), fake('denied')),
    ).resolves.toBe('denied');
  });

  it('reports "blocked" when the user chose "don\'t ask again"', async () => {
    await expect(
      resolvePermission(fake('denied'), fake('blocked')),
    ).resolves.toBe('blocked');
  });

  it('never prompts when blocked or unavailable', async () => {
    const request = fake('granted');
    await expect(resolvePermission(fake('blocked'), request)).resolves.toBe(
      'blocked',
    );
    await expect(resolvePermission(fake('unavailable'), request)).resolves.toBe(
      'unavailable',
    );
    expect(request).not.toHaveBeenCalled();
  });

  it('treats iOS "limited" photo access as granted', () => {
    expect(toOutcome('limited')).toBe('granted');
  });
});

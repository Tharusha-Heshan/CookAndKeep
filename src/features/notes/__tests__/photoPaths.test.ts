import {
  buildPhotoFileName,
  extensionOf,
  toFilePath,
} from '../services/photoPaths';

describe('photo paths', () => {
  it('keeps known image extensions and defaults to jpg', () => {
    expect(extensionOf('file:///cache/a.PNG')).toBe('png');
    expect(extensionOf('file:///cache/a.heic?x=1')).toBe('heic');
    expect(extensionOf('content://media/123')).toBe('jpg');
    expect(extensionOf('file:///cache/evil.exe')).toBe('jpg');
  });

  it('builds a unique, file-system safe name per upload', () => {
    expect(buildPhotoFileName('52772', 'file:///x/y.jpeg', 1700)).toBe(
      'meal-52772-1700.jpeg',
    );
    expect(buildPhotoFileName('../../etc', 'a.jpg', 1)).toBe('meal-etc-1.jpg');
  });

  it('converts file URIs to decoded paths', () => {
    expect(toFilePath('file:///data/My%20Photos/a.jpg')).toBe(
      '/data/My Photos/a.jpg',
    );
    expect(toFilePath('/already/a/path.jpg')).toBe('/already/a/path.jpg');
  });
});

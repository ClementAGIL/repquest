import { mediaExtension, mediaFileName, parseVideoUrl } from './user-media';

describe('mediaExtension', () => {
  it('prefers the MIME type, falls back to the URI, rejects other types', () => {
    expect(mediaExtension('image', 'content://media/123', 'image/jpeg')).toBe('jpg');
    expect(mediaExtension('video', 'file:///x/clip.MP4?x=1')).toBe('mp4');
    expect(mediaExtension('image', 'file:///x/clip.mp4')).toBeNull();
    expect(mediaExtension('image', 'file:///x/run.sh', 'application/x-sh')).toBeNull();
  });
});

describe('mediaFileName', () => {
  it('sanitises the exercise id', () => {
    expect(mediaFileName('../push up', 'image', 'jpg', 42)).toBe('___push_up-image-42.jpg');
  });
});

describe('parseVideoUrl', () => {
  it('accepts https links only', () => {
    expect(parseVideoUrl(' https://youtu.be/abc ')).toBe('https://youtu.be/abc');
    expect(parseVideoUrl('http://youtu.be/abc')).toBeNull();
    expect(parseVideoUrl('javascript:alert(1)')).toBeNull();
    expect(parseVideoUrl('youtube')).toBeNull();
  });
});

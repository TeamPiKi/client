import { describe, expect, it } from 'vitest';

import { fetchExternalImage } from './fetchExternalImage';
import { isPublicIpAddress } from './isPublicIpAddress';
import { parseExternalImageUrl } from './parseExternalImageUrl';

describe('isPublicIpAddress', () => {
  it.each(['8.8.8.8', '104.16.0.1', '172.32.0.1', '2606:4700::1111'])(
    '공인 주소 %s 는 허용한다',
    address => {
      expect(isPublicIpAddress(address)).toBe(true);
    }
  );

  it.each([
    '0.0.0.0',
    '10.0.0.1',
    '100.64.0.1',
    '127.0.0.1',
    '169.254.169.254',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.0.1',
    '224.0.0.1',
    '255.255.255.255',
    '::',
    '::1',
    '::ffff:127.0.0.1',
    '64:ff9b::7f00:1',
    'fc00::1',
    'fe80::1',
    '2002:7f00:1::',
    'example.com',
  ])('내부망·예약 주소 %s 는 막는다', address => {
    expect(isPublicIpAddress(address)).toBe(false);
  });
});

describe('parseExternalImageUrl', () => {
  it('https 이미지 주소는 쿼리까지 그대로 통과시킨다', () => {
    expect(parseExternalImageUrl('https://shop.example/a.jpg?w=500')?.href).toBe(
      'https://shop.example/a.jpg?w=500'
    );
  });

  it('상대 경로 리다이렉트는 현재 주소 기준으로 푼다', () => {
    expect(parseExternalImageUrl('/b.jpg', new URL('https://shop.example/a.jpg'))?.href).toBe(
      'https://shop.example/b.jpg'
    );
  });

  it.each([
    null,
    '',
    'a.jpg',
    'http://shop.example/a.jpg',
    'file:///etc/passwd',
    'data:image/png;base64,AAAA',
    'https://user:pw@shop.example/a.jpg',
    'https://shop.example:8443/a.jpg',
    'https://127.0.0.1/a.jpg',
    'https://2130706433/a.jpg',
    'https://0x7f.1/a.jpg',
    'https://[::1]/a.jpg',
    'https://169.254.169.254/latest/meta-data',
  ])('허용하지 않는 주소 %s 는 거부한다', value => {
    expect(parseExternalImageUrl(value)).toBeNull();
  });
});

describe('fetchExternalImage', () => {
  it('내부망 IP 를 가리키는 도메인은 연결하지 않는다', async () => {
    await expect(fetchExternalImage(new URL('https://localhost/a.jpg'))).rejects.toThrow(
      'NON_PUBLIC_ADDRESS'
    );
  });
});

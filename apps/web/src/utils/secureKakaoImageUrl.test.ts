import axios from 'axios';
import { describe, expect, it } from 'vitest';

import { kakaoImageResponseTransformers, secureKakaoImageUrls } from './secureKakaoImageUrl';

describe('secureKakaoImageUrls', () => {
  it('http 카카오 프로필 주소를 https 로 바꾼다', () => {
    expect(
      secureKakaoImageUrls(
        '{"profileImage":"http://k.kakaocdn.net/dn/a/b/img_640x640.jpg","name":"a"}'
      )
    ).toBe('{"profileImage":"https://k.kakaocdn.net/dn/a/b/img_640x640.jpg","name":"a"}');
  });

  it('한 응답에 여러 개가 있어도 모두 바꾼다', () => {
    expect(
      secureKakaoImageUrls('["http://k.kakaocdn.net/a.jpg","http://img1.kakaocdn.net/b.jpg"]')
    ).toBe('["https://k.kakaocdn.net/a.jpg","https://img1.kakaocdn.net/b.jpg"]');
  });

  it('문자열 값 안에서 따옴표로 감싼 주소는 그대로 둔다', () => {
    const body = String.raw`{"memo":"상품 설명 \"http://k.kakaocdn.net/a.jpg\""}`;
    expect(secureKakaoImageUrls(body)).toBe(body);
  });

  it('주소 안쪽 쿼리에 든 http 주소는 그대로 둔다', () => {
    const body = '"https://img1.kakaocdn.net/thumb/?fname=http://t1.kakaocdn.net/a.jpeg"';
    expect(secureKakaoImageUrls(body)).toBe(body);
  });

  it.each([
    '"https://k.kakaocdn.net/a.jpg"',
    '"http://shop.example/a.jpg"',
    '"http://kakaocdn.net.evil.example/a.jpg"',
    '"http://evilkakaocdn.net/a.jpg"',
    '"상품 설명 http://k.kakaocdn.net/a.jpg"',
  ])('대상이 아닌 값 %s 는 그대로 둔다', body => {
    expect(secureKakaoImageUrls(body)).toBe(body);
  });
});

describe('kakaoImageResponseTransformers', () => {
  it('axios 응답이 JSON 으로 파싱된 뒤에도 https 주소가 남는다', async () => {
    const api = axios.create({
      transformResponse: kakaoImageResponseTransformers,
      adapter: async config => ({
        data: '{"data":{"profileImage":"http://k.kakaocdn.net/a.jpg"},"code":null}',
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config,
      }),
    });

    const { data } = await api.get('/users/me');

    expect(data).toEqual({ data: { profileImage: 'https://k.kakaocdn.net/a.jpg' }, code: null });
  });
});

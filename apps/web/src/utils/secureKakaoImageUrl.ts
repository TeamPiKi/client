import axios from 'axios';
import type { AxiosResponseTransformer } from 'axios';

const INSECURE_KAKAO_IMAGE_URL = /(^|[^\\])"http:\/\/([a-z0-9.-]+\.kakaocdn\.net\/)/gi;

/**
 * 응답 본문의 카카오 프로필 주소를 https 로 바꾼다.
 * NOTE: 카카오는 프로필 주소를 http 로 내려주는데, iOS 앱 웹뷰는 http 요청을 차단해 사진이 깨짐
 */
export const secureKakaoImageUrls = (body: string) =>
  body.replace(INSECURE_KAKAO_IMAGE_URL, '$1"https://$2');

/** JSON 파싱 전의 본문에 적용한다 — 프로필 사진을 쓰는 화면마다 바꾸지 않아도 된다 */
export const kakaoImageResponseTransformers: AxiosResponseTransformer[] = [
  data => (typeof data === 'string' ? secureKakaoImageUrls(data) : data),
  ...[axios.defaults.transformResponse ?? []].flat(),
];

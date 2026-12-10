export function onRequestGet({ env }) {
  const key = env.KAKAO_JAVASCRIPT_KEY;
  return Response.json({
    kakaoJavaScriptKey: typeof key === 'string' && /^[a-f0-9]{32}$/i.test(key) ? key : null,
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestGet({ request, env }) {
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if ([...query].length < 2 || [...query].length > 100) {
    return Response.json({ error: 'Invalid search query' }, { status: 400 });
  }

  const useKakao = Boolean(env.KAKAO_REST_API_KEY);
  const upstream = new URL(useKakao
    ? 'https://dapi.kakao.com/v2/local/search/keyword.json'
    : 'https://photon.komoot.io/api/');
  upstream.searchParams.set(useKakao ? 'query' : 'q', query);
  upstream.searchParams.set(useKakao ? 'size' : 'limit', '10');

  const provider = useKakao ? 'kakao' : 'photon';
  try {
    const response = await fetch(upstream, {
      headers: useKakao ? { Authorization: 'KakaoAK ' + env.KAKAO_REST_API_KEY } : {},
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return Response.json({ error: 'Place provider request failed', provider, upstreamStatus: response.status }, { status: 502 });
    }
    const data = await response.json();
    if (useKakao) {
      return Response.json({
        places: data.documents.map(place => ({
          name: place.place_name,
          category: place.category_group_code || '',
          categoryName: place.category_name || '',
          lat: Number(place.y),
          lng: Number(place.x),
          address: place.road_address_name || place.address_name,
          region: (place.address_name || place.road_address_name || '').split(' ').slice(0, 2).join(' '),
          source: '카카오맵',
        })),
      });
    }
    return Response.json({ features: data.features });
  } catch {
    return Response.json({ error: 'Place search unavailable', provider }, { status: 502 });
  }
}

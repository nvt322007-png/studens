import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM = [106.7009, 10.7769]; // [kinh độ, vĩ độ]

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: HCM,
      zoom: 11,
    });
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(HCM)
      .addTo(map);

    // Ô tìm kiếm địa điểm
    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa điểm...',
    });
    map.addControl(geocoder, 'top-left');
    geocoder.on('result', (event) => {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    });

    // Click trên bản đồ
    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    map.on('click', selectPoint);

    // Dọn dẹp khi ẩn bản đồ
    return () => {
      map.off('click', selectPoint);
      marker.remove();
      map.remove();
    };
  }, [token]);

  if (!token) {
    return <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  }
  return (
    <div ref={containerRef} className="map-container"
      style={{ width: '100%', height: '360px' }}
      aria-label="Bản đồ chọn vị trí" />
  );
}

export default MapView;
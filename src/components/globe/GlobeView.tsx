'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { UniversityNode } from '@/lib/universityData';

// Dynamically import react-globe.gl to prevent SSR issues with Three.js
const Globe = dynamic(() => import('react-globe.gl'), { ssr: false });

interface GlobeViewProps {
  onNodeClick: (node: UniversityNode, position: { x: number; y: number }) => void;
  universities: UniversityNode[];
}

interface CountryLabel {
  lat: number;
  lng: number;
  label: string;
}

interface CountryFeature {
  properties?: { ISO_A2?: string };
}

interface CountryCollection {
  features: CountryFeature[];
}

const COUNTRY_LABELS: CountryLabel[] = [
  { lat: 20.5937, lng: 78.9629, label: 'INDIA' },
  { lat: 35.8617, lng: 104.1954, label: 'CHINA' },
  { lat: 61.5240, lng: 105.3188, label: 'RUSSIA' },
  { lat: 30.3753, lng: 69.3451, label: 'PAKISTAN' },
  { lat: 23.6850, lng: 90.3563, label: 'BANGLADESH' },
  { lat: 7.8731, lng: 80.7718, label: 'SRI LANKA' },
  { lat: 28.3949, lng: 84.1240, label: 'NEPAL' },
  { lat: 33.9391, lng: 67.7100, label: 'AFGHANISTAN' },
  { lat: 32.4279, lng: 53.6880, label: 'IRAN' },
  { lat: -0.7893, lng: 113.9213, label: 'INDONESIA' },
  { lat: 4.2105, lng: 101.9758, label: 'MALAYSIA' },
  { lat: 12.8797, lng: 121.7740, label: 'PHILIPPINES' },
  { lat: 23.6978, lng: 120.9605, label: 'TAIWAN' },
  { lat: 35.9078, lng: 127.7669, label: 'SOUTH KOREA' },
  { lat: 40.3399, lng: 127.5101, label: 'NORTH KOREA' },
  { lat: 46.8625, lng: 103.8467, label: 'MONGOLIA' },
  { lat: 41.3775, lng: 64.5853, label: 'UZBEKISTAN' },
  { lat: 23.8859, lng: 45.0792, label: 'SAUDI ARABIA' },
  { lat: 26.8206, lng: 30.8025, label: 'EGYPT' },
  { lat: 26.3351, lng: 17.2283, label: 'LIBYA' },
  { lat: 17.6078, lng: 8.0817, label: 'NIGER' },
  { lat: 15.4542, lng: 18.7322, label: 'CHAD' },
  { lat: 12.8628, lng: 30.2176, label: 'SUDAN' },
  { lat: 15.5527, lng: 48.5164, label: 'YEMEN' },
];

export default function GlobeView({ onNodeClick, universities }: GlobeViewProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [countries, setCountries] = useState<CountryCollection>({ features: [] });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const entry = entries[0];
      if (entry && entry.contentRect) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // Fetch GeoJSON for vector map
  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries)
      .catch(console.error);
  }, []);

  // Initialize camera — carefully check that globeRef.current and controls exist
  useEffect(() => {
    if (globeRef.current && dimensions.width > 0) {
      globeRef.current.pointOfView({ lat: 20, lng: 80, altitude: 1.2 });
      if (typeof globeRef.current.controls === 'function') {
        const controls = globeRef.current.controls();
        if (controls) {
          controls.autoRotate = false;
          controls.enableZoom = true;
        }
      }
    }
  }, [dimensions.width]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes pulseRing {
            0% { transform: scale(0.8); opacity: 0.8; }
            100% { transform: scale(2.4); opacity: 0; }
          }
          .globe-marker-wrapper {
            transform: translate(-50%, -50%);
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            pointer-events: auto;
          }
          /* Active university marker — emerald pulsing */
          .globe-marker-core {
            width: 10px;
            height: 10px;
            background-color: transparent;
            border: 2px solid #34d399;
            border-radius: 50%;
            box-shadow: 0 0 10px #34d399, inset 0 0 4px #34d399;
            z-index: 2;
          }
          .globe-marker-ring {
            position: absolute;
            width: 10px;
            height: 10px;
            border: 2px solid #34d399;
            border-radius: 50%;
            animation: pulseRing 2s infinite cubic-bezier(0.215, 0.61, 0.355, 1);
            z-index: 1;
          }
          /* Dimmed university marker — no builders yet */
          .globe-marker-core--dimmed {
            width: 8px;
            height: 8px;
            background-color: transparent;
            border: 1.5px solid rgba(129, 140, 248, 0.45);
            border-radius: 50%;
            box-shadow: 0 0 6px rgba(129, 140, 248, 0.2);
            z-index: 2;
          }
          .globe-marker-ring--dimmed {
            display: none;
          }
        `
      }} />

      {dimensions.width > 0 && (
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0,0,0,0)"
          showAtmosphere={true}
          atmosphereColor="#111111"
          atmosphereAltitude={0.1}
          
          // Vector Polygons instead of image
          polygonsData={countries.features.filter((d) => d.properties?.ISO_A2 !== 'AQ')}
          polygonAltitude={0.005}
          polygonCapColor={() => '#111111'}
          polygonSideColor={() => '#000000'}
          polygonStrokeColor={() => '#333333'}
          
          // Country text labels
          labelsData={COUNTRY_LABELS}
          labelLat={d => (d as CountryLabel).lat}
          labelLng={d => (d as CountryLabel).lng}
          labelText={d => (d as CountryLabel).label}
          labelSize={1.2}
          labelDotRadius={0.1}
          labelAltitude={0.015}
          labelColor={() => 'rgba(255, 255, 255, 0.8)'}
          labelResolution={2}

          // HTML Markers for Universities — now from live data
          htmlElementsData={universities}
          htmlTransitionDuration={0}
          htmlElement={(d: object) => {
            const uni = d as UniversityNode;
            const isActive = uni.builderCount > 0;
            
            const wrapper = document.createElement('div');
            wrapper.className = 'globe-marker-wrapper';

            const core = document.createElement('div');
            core.className = isActive ? 'globe-marker-core' : 'globe-marker-core--dimmed';

            const ring = document.createElement('div');
            ring.className = isActive ? 'globe-marker-ring' : 'globe-marker-ring--dimmed';

            wrapper.appendChild(core);
            wrapper.appendChild(ring);

            wrapper.onclick = (e) => {
              // Smoothly zoom the camera to the clicked location
              if (globeRef.current) {
                globeRef.current.pointOfView(
                  { lat: uni.lat, lng: uni.lng, altitude: 0.1 }, 
                  2000 // 2000ms smooth animation
                );
              }
              onNodeClick(uni, { x: e.clientX, y: e.clientY });
            };

            return wrapper;
          }}
        />
      )}
    </div>
  );
}

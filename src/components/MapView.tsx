'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapPin, X, Navigation } from 'lucide-react';
import { Program } from '@/types/program';

interface MapViewProps {
  programs: Program[];
  selectedProgram: Program | null;
  onSelectProgram: (program: Program | null) => void;
}

export function MapView({ programs, selectedProgram, onSelectProgram }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Use MapLibre with a free tile source (OpenMapTiles via Stadia Maps or similar)
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://demotiles.maplibre.org/style.json', // Free demo style
      center: [-122.1797, 37.8770], // Orinda center
      zoom: 10.5,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setMapLoaded(true);

      // Add source for programs
      map.current!.addSource('programs', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: programs.map(p => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
            properties: {
              id: p.id,
              name: p.name,
              city: p.city,
              type: p.type,
              neuro: p.neurodiversitySupport[0],
              rating: p.rating,
            },
          })),
        },
      });

      // Add circles for each program
      map.current!.addLayer({
        id: 'program-circles',
        type: 'circle',
        source: 'programs',
        paint: {
          'circle-radius': 12,
          'circle-color': '#059669', // emerald-600
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.9,
        },
      });

      // Add pulse ring for selected
      map.current!.addLayer({
        id: 'program-selected',
        type: 'circle',
        source: 'programs',
        paint: {
          'circle-radius': 18,
          'circle-color': '#a7f3d0', // emerald-100
          'circle-stroke-width': 2,
          'circle-stroke-color': '#059669',
          'circle-opacity': 0.6,
        },
        filter: ['==', 'id', ''],
      });

      // Add labels
      map.current!.addLayer({
        id: 'program-labels',
        type: 'symbol',
        source: 'programs',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
          'text-size': 11,
          'text-offset': [0, 1.8],
          'text-anchor': 'top',
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#1e293b',
          'text-halo-color': '#ffffff',
          'text-halo-width': 2,
        },
      });
    });

    // Click handler
    map.current.on('click', 'program-circles', (e) => {
      const feature = e.features?.[0];
      if (feature?.properties?.id) {
        const program = programs.find(p => p.id === feature.properties.id);
        if (program) onSelectProgram(program);
      }
    });

    // Hover cursor
    map.current.on('mouseenter', 'program-circles', () => {
      map.current!.getCanvas().style.cursor = 'pointer';
    });
    map.current.on('mouseleave', 'program-circles', () => {
      map.current!.getCanvas().style.cursor = '';
    });

    // Update selected pulse when selectedProgram changes
    const updateSelected = () => {
      if (!map.current || !mapLoaded) return;
      const filter: maplibregl.FilterSpecification = selectedProgram
        ? ['==', 'id', selectedProgram.id]
        : ['==', 'id', ''];
      map.current.setFilter('program-selected', filter);
    };
    updateSelected();

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Re-run when selectedProgram changes
  useEffect(() => {
    if (map.current && mapLoaded) {
      const filter: maplibregl.FilterSpecification = selectedProgram
        ? ['==', 'id', selectedProgram.id]
        : ['==', 'id', ''];
      map.current.setFilter('program-selected', filter);
    }
  }, [selectedProgram, mapLoaded]);

  if (!mapLoaded) {
    return (
      <div className="relative w-full h-[500px] bg-slate-100 rounded-3xl flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-600 text-sm">Loading map…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={mapContainer} className="w-full h-[500px] rounded-3xl overflow-hidden shadow-lg" />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-lg border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <div className="w-3 h-3 rounded-full bg-emerald-600 border-2 border-white" />
          <span>Community Programs</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700 mt-1">
          <div className="w-5 h-5 rounded-full border-2 border-emerald-600 bg-emerald-100/50 flex items-center justify-center">
            <span className="text-[8px] font-bold text-emerald-700">★</span>
          </div>
          <span>Selected</span>
        </div>
      </div>

      {/* Selected program card */}
      {selectedProgram && (
        <div className="absolute bottom-4 right-4 z-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 max-w-sm animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 text-sm truncate">{selectedProgram.name}</h4>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {selectedProgram.city} · {selectedProgram.type.replace('-', ' ')}
              </p>
              <p className="text-xs text-purple-700 mt-1 flex items-center gap-1">
                🧠 {selectedProgram.neurodiversitySupport[0]}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                  <span className="fill-amber-400 text-amber-400">★</span> {selectedProgram.rating?.toFixed(1) || '—'}
                </span>
                <span className="text-xs text-slate-500">({selectedProgram.reviewCount || 0} reviews)</span>
              </div>
            </div>
            <button
              onClick={() => onSelectProgram(null)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { COLOR_A, COLOR_B, NO_DATA, rampColor } from "@/lib/ramp";
import { rankOf, type CountryFeature, type Indicator, type World } from "@/lib/world";

type Props = {
  world: World;
  layer: Indicator;
  a: string | null;
  b: string | null;
  onPick: (iso2: string) => void;
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default function GlobeCanvas({ world, layer, a, b, onPick }: Props) {
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Câmera acompanha o país escolhido (A, ou B quando a comparação começa).
  const focus = b ?? a;
  useEffect(() => {
    const country = focus ? world.byIso.get(focus) : null;
    if (!country || !globe.current) return;
    const controls = globe.current.controls() as { autoRotate: boolean };
    controls.autoRotate = false;
    globe.current.pointOfView({ lat: country.center.lat, lng: country.center.lng, altitude: 1.9 }, 900);
  }, [focus, world]);

  const onReady = useCallback(() => {
    const instance = globe.current;
    if (!instance) return;
    const controls = instance.controls() as {
      autoRotate: boolean;
      autoRotateSpeed: number;
      enableZoom: boolean;
    };
    controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotateSpeed = 0.45;
    controls.enableZoom = false; // a roda do mouse continua rolando a página
    // O wrapper expõe os métodos do globe.gl, mas o tipo só lista alguns.
    const withMaterial = instance as unknown as {
      globeMaterial?: () => { color: { set(c: string): void } };
    };
    withMaterial.globeMaterial?.().color.set("#0f1923");
    instance.pointOfView({ lat: -12, lng: -50, altitude: 2.0 });
  }, []);

  const colorOf = useCallback(
    (feature: object) => {
      const { iso2 } = (feature as CountryFeature).properties;
      if (iso2 === a) return COLOR_A;
      if (iso2 === b) return COLOR_B;
      const country = world.byIso.get(iso2);
      const rank = country ? rankOf(world, country, layer.id) : null;
      return rank === null ? NO_DATA : rampColor(rank / 100);
    },
    [world, layer, a, b],
  );

  const altitudeOf = useCallback(
    (feature: object) => {
      const { iso2 } = (feature as CountryFeature).properties;
      if (iso2 === a || iso2 === b) return 0.07;
      return iso2 === hover ? 0.035 : 0.008;
    },
    [a, b, hover],
  );

  const labelOf = useCallback(
    (feature: object) => {
      const { iso2 } = (feature as CountryFeature).properties;
      const country = world.byIso.get(iso2);
      if (!country) return "";
      const reading = country.values[layer.id];
      const value = reading ? `${layer.format(reading.value)} · ${reading.year}` : "sem dado";
      return `<div style="font:12px system-ui;padding:6px 10px;background:#0b0f14;border:1px solid #28313b;border-radius:10px;color:#e9eef2"><strong>${escapeHtml(country.nome)}</strong><br/><span style="color:#8794a3">${escapeHtml(layer.label)}: ${escapeHtml(value)}</span></div>`;
    },
    [world, layer],
  );

  return (
    <div ref={box} className="absolute inset-0 cursor-grab active:cursor-grabbing">
      {size.width > 0 && (
        <Globe
          ref={globe}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          showGraticules
          atmosphereColor="#5eead4"
          atmosphereAltitude={0.16}
          onGlobeReady={onReady}
          polygonsData={world.features}
          polygonCapColor={colorOf}
          polygonSideColor={() => "rgba(94, 234, 212, 0.12)"}
          polygonStrokeColor={() => "rgba(7, 10, 15, 0.9)"}
          polygonAltitude={altitudeOf}
          polygonsTransitionDuration={250}
          polygonLabel={labelOf}
          onPolygonHover={(feature) =>
            setHover(feature ? (feature as CountryFeature).properties.iso2 : null)
          }
          onPolygonClick={(feature) => onPick((feature as CountryFeature).properties.iso2)}
        />
      )}
    </div>
  );
}

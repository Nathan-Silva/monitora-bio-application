import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Camera, MapPin, Activity } from 'lucide-react';
import { CAMERA_TRAPS, SPECIES, useAppStore } from '../store';
import { CameraBadge } from '../components/StatusBadge';
import { format, parseISO } from 'date-fns';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const statusColor = { active: '#16a34a', maintenance: '#d97706', inactive: '#ef4444' };

export function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const { sightings } = useAppStore();

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    mapInstance.current = L.map(mapRef.current).setView([-15.79, -47.94], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(mapInstance.current);

    CAMERA_TRAPS.forEach((ct) => {
      const icon = L.divIcon({
        html: `<div style="background:${statusColor[ct.status]};width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
        className: '',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const ctSightings = sightings.filter((s) => s.cameraTrapId === ct.id);
      const lastSpecies = ctSightings.length > 0
        ? SPECIES.find((sp) => sp.id === ctSightings[0].speciesId)
        : null;

      const marker = L.marker([ct.lat, ct.lng], { icon });
      marker.addTo(mapInstance.current!);
      marker.bindPopup(`
        <div style="min-width:180px;font-family:sans-serif">
          <b style="font-size:13px">${ct.name}</b><br/>
          <span style="color:#666;font-size:11px">${ct.location}</span><br/>
          <span style="color:#666;font-size:11px">Habitat: ${ct.habitat}</span><br/>
          <hr style="margin:6px 0"/>
          <div style="font-size:11px">
            <b>${ct.totalCaptures}</b> capturas · ${ctSightings.length} registros<br/>
            ${lastSpecies ? `Último: <b>${lastSpecies.commonName}</b>` : 'Sem registros'}
          </div>
        </div>
      `);
    });

    sightings.forEach((s) => {
      const species = SPECIES.find((sp) => sp.id === s.speciesId);
      const icon = L.divIcon({
        html: `<div style="background:${species?.color ?? '#888'};width:8px;height:8px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);opacity:0.7"></div>`,
        className: '',
        iconSize: [8, 8],
        iconAnchor: [4, 4],
      });
      const m = L.marker([s.lat + (Math.random() - 0.5) * 0.001, s.lng + (Math.random() - 0.5) * 0.001], { icon });
      m.addTo(mapInstance.current!);
      m.bindTooltip(`${species?.commonName} · ${s.date} ${s.time}`, { direction: 'top' });
    });

    return () => {
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, []);

  const selected = CAMERA_TRAPS.find((c) => c.id === selectedCamera);
  const cameraSightings = selectedCamera ? sightings.filter((s) => s.cameraTrapId === selectedCamera) : [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Mapa & Câmeras Trap</h2>
        <p className="text-slate-500 text-sm mt-1">Distribuição geográfica das câmeras e avistamentos</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div ref={mapRef} className="h-[500px] rounded-2xl shadow-sm border border-slate-100" />
          <div className="flex gap-4 mt-3 text-xs text-slate-500 justify-center">
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-600" /> Câmera ativa</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500" /> Manutenção</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> Inativa</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" /> Avistamento</div>
          </div>
        </div>

        <div className="space-y-3 overflow-y-auto max-h-[540px] pr-1">
          {CAMERA_TRAPS.map((ct) => {
            const count = sightings.filter((s) => s.cameraTrapId === ct.id).length;
            const isSelected = selectedCamera === ct.id;
            return (
              <button
                key={ct.id}
                onClick={() => setSelectedCamera(isSelected ? null : ct.id)}
                className={`w-full text-left bg-white rounded-2xl p-4 shadow-sm border transition-all ${
                  isSelected ? 'border-green-500 ring-1 ring-green-400' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Camera size={16} className="text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{ct.name}</p>
                      <p className="text-xs text-slate-400">{ct.location}</p>
                    </div>
                  </div>
                  <CameraBadge status={ct.status} />
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <Activity size={11} /> {ct.totalCaptures} capturas
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={11} /> {ct.habitat}
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-1">{count} avistamentos registrados</p>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-green-200">
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Camera size={16} className="text-green-600" /> {selected.name} — Registros recentes
          </h3>
          {cameraSightings.length === 0 ? (
            <p className="text-slate-400 text-sm">Nenhum avistamento registrado para esta câmera.</p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {cameraSightings.slice(0, 4).map((s) => {
                const sp = SPECIES.find((sp) => sp.id === s.speciesId);
                return (
                  <div key={s.id} className="rounded-xl overflow-hidden border border-slate-100">
                    <img src={s.thumbnailUrl} alt={sp?.commonName} className="w-full h-24 object-cover" />
                    <div className="p-2">
                      <p className="text-xs font-semibold text-slate-700 truncate">{sp?.commonName}</p>
                      <p className="text-xs text-slate-400">{format(parseISO(s.date), 'dd/MM')} · {s.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

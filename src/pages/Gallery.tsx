import { useState } from 'react';
import { X, ZoomIn, Clock, MapPin, Tag } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useAppStore, SPECIES, CAMERA_TRAPS } from '../store';

export function Gallery() {
  const { sightings } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const displayed = sightings.filter((s) => {
    if (!filter) return true;
    const sp = SPECIES.find((sp) => sp.id === s.speciesId);
    return sp?.commonName.toLowerCase().includes(filter.toLowerCase()) ||
      sp?.scientificName.toLowerCase().includes(filter.toLowerCase());
  }).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  const selected = sightings.find((s) => s.id === selectedId);
  const selectedSpecies = SPECIES.find((sp) => sp.id === selected?.speciesId);
  const selectedCamera = CAMERA_TRAPS.find((c) => c.id === selected?.cameraTrapId);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Galeria de Imagens</h2>
          <p className="text-slate-500 text-sm mt-1">{displayed.length} imagem(ns) de câmeras trap</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter('')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!filter ? 'bg-green-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'}`}
          >
            Todas
          </button>
          {SPECIES.filter((sp) => sightings.some((s) => s.speciesId === sp.id)).map((sp) => (
            <button
              key={sp.id}
              onClick={() => setFilter(filter === sp.commonName ? '' : sp.commonName)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === sp.commonName ? 'text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'}`}
              style={filter === sp.commonName ? { backgroundColor: sp.color } : {}}
            >
              {sp.commonName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {displayed.map((s) => {
          const species = SPECIES.find((sp) => sp.id === s.speciesId);
          return (
            <div
              key={s.id}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedId(s.id)}
            >
              <div className="relative overflow-hidden">
                <img
                  src={s.thumbnailUrl}
                  alt={species?.commonName}
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <ZoomIn size={28} className="text-white" />
                </div>
                <div className="absolute top-2 right-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full text-white ${s.confidence >= 90 ? 'bg-emerald-600' : s.confidence >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}>
                    {s.confidence}%
                  </span>
                </div>
              </div>
              <div className="p-3">
                <p className="font-semibold text-slate-800 text-sm truncate">{species?.commonName}</p>
                <p className="text-xs italic text-slate-400 truncate">{species?.scientificName}</p>
                <div className="flex items-center gap-1 mt-1.5 text-xs text-slate-400">
                  <Clock size={10} /> {format(parseISO(s.date), 'dd/MM/yyyy')} {s.time}
                </div>
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {s.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="px-1.5 py-0.5 bg-green-50 text-green-700 text-xs rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedId(null)}>
          <div
            className="bg-white rounded-2xl overflow-hidden max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img src={selected.imageUrl} alt={selectedSpecies?.commonName} className="w-full h-96 object-cover" />
              <button
                onClick={() => setSelectedId(null)}
                className="absolute top-4 right-4 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{selectedSpecies?.commonName}</h3>
                  <p className="text-slate-400 italic text-sm">{selectedSpecies?.scientificName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${selected.confidence >= 90 ? 'text-emerald-600' : selected.confidence >= 75 ? 'text-amber-500' : 'text-red-500'}`}>
                    {selected.confidence}%
                  </span>
                  <span className="text-slate-400 text-sm">de confiança</span>
                </div>
                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-green-600 shrink-0" />
                    {format(parseISO(selected.date), 'dd/MM/yyyy')} às {selected.time}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-green-600 shrink-0" />
                    {selectedCamera?.name} · {selectedCamera?.location}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Pelagem</p>
                  <p className="text-slate-600 text-sm">{selected.coatNotes}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Comportamento</p>
                  <p className="text-slate-600 text-sm">{selected.behaviorNotes}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-slate-400">Indivíduos</p>
                    <p className="text-xl font-bold text-slate-700">{selected.individualCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Sexo</p>
                    <p className="text-sm font-semibold text-slate-700">{selected.gender === 'male' ? 'Macho' : selected.gender === 'female' ? 'Fêmea' : 'Indef.'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Idade</p>
                    <p className="text-sm font-semibold text-slate-700">{selected.ageClass === 'adult' ? 'Adulto' : selected.ageClass === 'juvenile' ? 'Juvenil' : selected.ageClass === 'cub' ? 'Filhote' : 'Indef.'}</p>
                  </div>
                </div>
                {selected.notes && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Observações</p>
                    <p className="text-slate-600 text-sm">{selected.notes}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                    <Tag size={11} /> Tags
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.tags.map((tag) => (
                      <span key={tag} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                  <div>
                    <p className="font-medium">Lat</p>
                    <p className="font-mono">{selected.lat.toFixed(4)}</p>
                  </div>
                  <div>
                    <p className="font-medium">Lng</p>
                    <p className="font-mono">{selected.lng.toFixed(4)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

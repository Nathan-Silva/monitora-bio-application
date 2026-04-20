import { useState } from 'react';
import { Search } from 'lucide-react';
import { SPECIES, useAppStore } from '../store';
import { ConservationBadge } from '../components/StatusBadge';

export function SpeciesCatalog() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const { sightings } = useAppStore();

  const displayed = SPECIES.filter((sp) =>
    sp.commonName.toLowerCase().includes(search.toLowerCase()) ||
    sp.scientificName.toLowerCase().includes(search.toLowerCase()) ||
    sp.family.toLowerCase().includes(search.toLowerCase())
  );

  const selectedSpecies = SPECIES.find((sp) => sp.id === selected);
  const speciesSightings = sightings.filter((s) => s.speciesId === selected);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Catálogo de Espécies</h2>
        <p className="text-slate-500 text-sm mt-1">{displayed.length} espécie(s) monitorada(s)</p>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, família..."
          className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-3">
          {displayed.map((sp) => {
            const count = sightings.filter((s) => s.speciesId === sp.id).length;
            const isSelected = selected === sp.id;
            return (
              <button
                key={sp.id}
                onClick={() => setSelected(isSelected ? null : sp.id)}
                className={`w-full text-left bg-white rounded-2xl p-4 shadow-sm border transition-all flex items-center gap-3 ${
                  isSelected ? 'border-green-500 ring-1 ring-green-400' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <img src={sp.imageUrl} alt={sp.commonName} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm">{sp.commonName}</p>
                  <p className="text-xs italic text-slate-400 truncate">{sp.scientificName}</p>
                  <p className="text-xs text-slate-400">{sp.family}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <ConservationBadge status={sp.conservationStatus} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-bold" style={{ color: sp.color }}>{count}</p>
                  <p className="text-xs text-slate-400">registros</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          {selectedSpecies ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="relative">
                <img src={selectedSpecies.imageUrl} alt={selectedSpecies.commonName} className="w-full h-52 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent flex items-end p-5">
                  <div>
                    <h3 className="text-2xl font-bold text-white">{selectedSpecies.commonName}</h3>
                    <p className="text-white/80 italic text-sm">{selectedSpecies.scientificName}</p>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <ConservationBadge status={selectedSpecies.conservationStatus} />
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">{selectedSpecies.family}</span>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{selectedSpecies.description}</p>

                <div>
                  <h4 className="font-semibold text-slate-700 text-sm mb-2">Características de Pelagem</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSpecies.coatPatterns.map((p) => (
                      <span key={p} className="px-3 py-1 rounded-full text-xs font-medium border" style={{ borderColor: selectedSpecies.color, color: selectedSpecies.color, background: `${selectedSpecies.color}15` }}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {speciesSightings.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-slate-700 text-sm mb-3">Avistamentos Recentes</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {speciesSightings.slice(0, 6).map((s) => (
                        <div key={s.id} className="rounded-xl overflow-hidden">
                          <img src={s.thumbnailUrl} alt="" className="w-full h-20 object-cover" />
                          <p className="text-xs text-slate-400 text-center py-1">{s.date} · {s.time}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xl font-bold text-slate-700">{speciesSightings.length}</p>
                        <p className="text-xs text-slate-400">avistamentos</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xl font-bold text-slate-700">
                          {speciesSightings.reduce((sum, s) => sum + s.individualCount, 0)}
                        </p>
                        <p className="text-xs text-slate-400">indivíduos</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xl font-bold text-slate-700">
                          {Math.round(speciesSightings.reduce((s, sg) => s + sg.confidence, 0) / speciesSightings.length)}%
                        </p>
                        <p className="text-xs text-slate-400">conf. média</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl h-full flex items-center justify-center border border-slate-100 p-12">
              <div className="text-center text-slate-400">
                <img src="https://images.unsplash.com/photo-1473830395890-84feeb5e5459?w=200" alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-4 opacity-40" />
                <p className="font-medium">Selecione uma espécie</p>
                <p className="text-sm mt-1">Veja detalhes de pelagem, conservação e avistamentos</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

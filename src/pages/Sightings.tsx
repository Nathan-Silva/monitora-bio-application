import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, Clock, Eye, ChevronDown, ChevronUp, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useAppStore, SPECIES, CAMERA_TRAPS } from '../store';

const weatherLabels = { clear: 'Limpo', cloudy: 'Nublado', rain: 'Chuva', fog: 'Névoa' };
const genderLabels = { male: 'Macho', female: 'Fêmea', unknown: 'Indefinido' };
const ageLabels = { adult: 'Adulto', juvenile: 'Juvenil', cub: 'Filhote', unknown: 'Indefinido' };

export function Sightings() {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters, filteredSightings } = useAppStore();
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const sightings = filteredSightings();

  const displayed = sightings.filter((s) => {
    if (!search) return true;
    const sp = SPECIES.find((sp) => sp.id === s.speciesId);
    return (
      sp?.commonName.toLowerCase().includes(search.toLowerCase()) ||
      sp?.scientificName.toLowerCase().includes(search.toLowerCase()) ||
      s.coatNotes.toLowerCase().includes(search.toLowerCase()) ||
      s.tags.some((t) => t.includes(search.toLowerCase()))
    );
  }).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  const hasActiveFilters =
    filters.speciesId || filters.cameraTrapId || filters.startDate || filters.endDate || filters.confidence > 0 || filters.weatherCondition;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Avistamentos</h2>
          <p className="text-slate-500 text-sm mt-1">{displayed.length} registro(s) encontrado(s)</p>
        </div>
        <button
          onClick={() => navigate('/novo')}
          className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
        >
          + Novo Registro
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por espécie, pelagem ou tag..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors ${
            hasActiveFilters ? 'border-green-500 text-green-700 bg-green-50' : 'border-slate-200 text-slate-600 bg-white hover:border-slate-300'
          }`}
        >
          <Filter size={16} />
          Filtros
          {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-green-500" />}
        </button>
      </div>

      {showFilters && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Espécie</label>
            <select
              value={filters.speciesId}
              onChange={(e) => setFilters({ speciesId: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Todas as espécies</option>
              {SPECIES.map((sp) => (
                <option key={sp.id} value={sp.id}>{sp.commonName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Câmera Trap</label>
            <select
              value={filters.cameraTrapId}
              onChange={(e) => setFilters({ cameraTrapId: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Todas as câmeras</option>
              {CAMERA_TRAPS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Clima</label>
            <select
              value={filters.weatherCondition}
              onChange={(e) => setFilters({ weatherCondition: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Qualquer</option>
              <option value="clear">Limpo</option>
              <option value="cloudy">Nublado</option>
              <option value="rain">Chuva</option>
              <option value="fog">Névoa</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Data inicial</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ startDate: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Data final</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ endDate: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Confiança mínima: <span className="font-bold text-slate-700">{filters.confidence}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={filters.confidence}
              onChange={(e) => setFilters({ confidence: Number(e.target.value) })}
              className="w-full accent-green-600"
            />
          </div>
          {hasActiveFilters && (
            <div className="col-span-full flex justify-end">
              <button onClick={resetFilters} className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 font-medium">
                <X size={14} /> Limpar filtros
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {displayed.map((s) => {
          const species = SPECIES.find((sp) => sp.id === s.speciesId);
          const camera = CAMERA_TRAPS.find((c) => c.id === s.cameraTrapId);
          return (
            <div
              key={s.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md cursor-pointer transition-shadow"
              onClick={() => navigate(`/avistamentos/${s.id}`)}
            >
              <div className="flex">
                <img src={s.thumbnailUrl} alt={species?.commonName} className="w-32 h-32 object-cover shrink-0" />
                <div className="p-4 flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{species?.commonName}</h3>
                      <p className="text-slate-400 text-xs italic">{species?.scientificName}</p>
                    </div>
                    <span className={`text-sm font-bold shrink-0 ${s.confidence >= 90 ? 'text-emerald-600' : s.confidence >= 75 ? 'text-amber-500' : 'text-red-500'}`}>
                      {s.confidence}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                    <Clock size={12} />
                    {format(parseISO(s.date), 'dd/MM/yyyy')} às {s.time}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                    <MapPin size={12} />
                    {camera?.name} · {camera?.location}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
                    <Eye size={12} />
                    {s.individualCount} ind. · {genderLabels[s.gender || 'unknown']} · {ageLabels[s.ageClass || 'unknown']}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 truncate">{s.coatNotes}</p>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {s.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-1.5 py-0.5 bg-green-50 text-green-700 text-xs rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <Eye size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhum avistamento encontrado</p>
          <p className="text-sm mt-1">Tente ajustar os filtros ou a busca</p>
        </div>
      )}
    </div>
  );
}

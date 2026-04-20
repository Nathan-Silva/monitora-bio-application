import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Thermometer, Sun, Cloud, CloudRain, Wind, Tag, Eye } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAppStore, SPECIES, CAMERA_TRAPS } from '../store';
import { ConservationBadge } from '../components/StatusBadge';

const weatherInfo = {
  clear: { icon: <Sun size={16} className="text-amber-500" />, label: 'Céu Limpo' },
  cloudy: { icon: <Cloud size={16} className="text-slate-400" />, label: 'Nublado' },
  rain: { icon: <CloudRain size={16} className="text-blue-500" />, label: 'Chuva' },
  fog: { icon: <Wind size={16} className="text-slate-400" />, label: 'Névoa' },
};

const genderLabels = { male: 'Macho', female: 'Fêmea', unknown: 'Indefinido' };
const ageLabels = { adult: 'Adulto', juvenile: 'Juvenil', cub: 'Filhote', unknown: 'Indefinido' };

export function SightingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sightings } = useAppStore();

  const sighting = sightings.find((s) => s.id === id);
  if (!sighting) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Avistamento não encontrado.</p>
        <button onClick={() => navigate('/avistamentos')} className="mt-4 text-green-600 hover:underline">
          Voltar
        </button>
      </div>
    );
  }

  const species = SPECIES.find((sp) => sp.id === sighting.speciesId);
  const camera = CAMERA_TRAPS.find((c) => c.id === sighting.cameraTrapId);
  const weather = weatherInfo[sighting.weatherCondition];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors"
        >
          <ArrowLeft size={18} /> Voltar
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-800">{species?.commonName}</h2>
          <p className="text-slate-400 text-sm italic">{species?.scientificName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
            <img src={sighting.imageUrl} alt={species?.commonName} className="w-full h-72 object-cover" />
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Clock size={14} />
                  {format(parseISO(sighting.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })} às {sighting.time}
                </div>
                <div className="flex items-center gap-1.5">
                  {weather.icon} {weather.label}
                </div>
                {sighting.temperature !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <Thermometer size={14} /> {sighting.temperature}°C
                  </div>
                )}
              </div>
              <span className={`text-xl font-bold ${sighting.confidence >= 90 ? 'text-emerald-600' : sighting.confidence >= 75 ? 'text-amber-500' : 'text-red-500'}`}>
                {sighting.confidence}% <span className="text-xs font-normal text-slate-400">confiança</span>
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-semibold text-slate-700">Padrão de Pelagem</h3>
            <p className="text-slate-600 text-sm leading-relaxed">{sighting.coatNotes}</p>
            {species && (
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Características típicas da espécie</p>
                <div className="flex flex-wrap gap-2">
                  {species.coatPatterns.map((p) => (
                    <span key={p} className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs rounded-full border border-amber-100">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-700 mb-3">Comportamento Observado</h3>
            <p className="text-slate-600 text-sm leading-relaxed">{sighting.behaviorNotes}</p>
          </div>

          {sighting.notes && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h3 className="font-semibold text-slate-700 mb-3">Observações Adicionais</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{sighting.notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
            <h3 className="font-semibold text-slate-700">Informações do Indivíduo</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-xs text-slate-400">Indivíduos</p>
                <p className="text-2xl font-bold text-slate-700">{sighting.individualCount}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-xs text-slate-400">Sexo</p>
                <p className="text-sm font-semibold text-slate-700">{genderLabels[sighting.gender || 'unknown']}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center col-span-2">
                <p className="text-xs text-slate-400">Classe Etária</p>
                <p className="text-sm font-semibold text-slate-700">{ageLabels[sighting.ageClass || 'unknown']}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
              <MapPin size={16} className="text-green-600" /> Localização
            </h3>
            <div className="bg-green-50 rounded-xl p-3 space-y-2 text-sm">
              <div>
                <p className="text-xs text-slate-400">Câmera Trap</p>
                <p className="font-semibold text-slate-700">{camera?.name}</p>
                <p className="text-slate-500 text-xs">{camera?.location}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <p className="text-xs text-slate-400">Latitude</p>
                  <p className="font-mono text-xs text-slate-700">{sighting.lat.toFixed(4)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Longitude</p>
                  <p className="font-mono text-xs text-slate-700">{sighting.lng.toFixed(4)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Habitat</p>
                <p className="text-slate-600 text-xs">{camera?.habitat}</p>
              </div>
            </div>
          </div>

          {species && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-semibold text-slate-700">Sobre a Espécie</h3>
              <div className="flex items-center gap-3">
                <img src={species.imageUrl} alt={species.commonName} className="w-14 h-14 rounded-xl object-cover" />
                <div>
                  <p className="font-semibold text-sm text-slate-700">{species.commonName}</p>
                  <p className="text-xs italic text-slate-400">{species.scientificName}</p>
                  <p className="text-xs text-slate-400">{species.family}</p>
                </div>
              </div>
              <ConservationBadge status={species.conservationStatus} />
              <p className="text-slate-600 text-xs leading-relaxed">{species.description}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Tag size={16} className="text-green-600" /> Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {sighting.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-100">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Eye size={16} className="text-green-600" /> Registros desta Câmera
            </h3>
            <p className="text-3xl font-bold text-slate-700">{camera?.totalCaptures}</p>
            <p className="text-slate-400 text-xs">capturas totais</p>
            <p className="text-xs text-slate-400 mt-2">Última verificação: {camera?.lastCheck}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { Eye, Camera, BookOpen, TrendingUp, Clock, MapPin, Sun, Cloud, CloudRain, Wind } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatCard } from '../components/StatCard';
import { useAppStore, SPECIES, CAMERA_TRAPS } from '../store';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const weatherIcons = {
  clear: <Sun size={14} className="text-amber-500" />,
  cloudy: <Cloud size={14} className="text-slate-400" />,
  rain: <CloudRain size={14} className="text-blue-500" />,
  fog: <Wind size={14} className="text-slate-300" />,
};

const weatherLabels = { clear: 'Limpo', cloudy: 'Nublado', rain: 'Chuva', fog: 'Névoa' };

export function Dashboard() {
  const { sightings } = useAppStore();
  const navigate = useNavigate();

  const activeCameras = CAMERA_TRAPS.filter((c) => c.status === 'active').length;
  const totalCaptures = CAMERA_TRAPS.reduce((sum, c) => sum + c.totalCaptures, 0);
  const avgConfidence = Math.round(sightings.reduce((s, sg) => s + sg.confidence, 0) / sightings.length);

  const speciesCounts = SPECIES.map((sp) => ({
    name: sp.commonName,
    count: sightings.filter((s) => s.speciesId === sp.id).length,
    color: sp.color,
  })).filter((s) => s.count > 0).sort((a, b) => b.count - a.count);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    return {
      day: format(d, 'dd/MM'),
      registros: sightings.filter((s) => s.date === dateStr).length,
    };
  });

  const recentSightings = [...sightings].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-slate-500 text-sm mt-1">
          {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avistamentos" value={sightings.length} subtitle="total registrado" icon={Eye} color="text-green-600" bgColor="bg-green-100" />
        <StatCard title="Câmeras Ativas" value={`${activeCameras}/${CAMERA_TRAPS.length}`} subtitle="em operação" icon={Camera} color="text-blue-600" bgColor="bg-blue-100" />
        <StatCard title="Espécies" value={speciesCounts.length} subtitle="identificadas" icon={BookOpen} color="text-purple-600" bgColor="bg-purple-100" />
        <StatCard title="Confiança Média" value={`${avgConfidence}%`} subtitle="identificação por IA" icon={TrendingUp} color="text-amber-600" bgColor="bg-amber-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Registros nos Últimos 7 Dias</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={last7Days}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="registros" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Espécies Registradas</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={speciesCounts} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {speciesCounts.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [value, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {speciesCounts.slice(0, 4).map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                <span className="truncate">{s.name}</span>
                <span className="ml-auto font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 flex items-center gap-2">
            <Clock size={16} className="text-green-600" /> Avistamentos Recentes
          </h3>
          <button onClick={() => navigate('/avistamentos')} className="text-green-600 text-sm font-medium hover:underline">
            Ver todos
          </button>
        </div>
        <div className="divide-y divide-slate-50">
          {recentSightings.map((s) => {
            const species = SPECIES.find((sp) => sp.id === s.speciesId);
            const camera = CAMERA_TRAPS.find((c) => c.id === s.cameraTrapId);
            return (
              <div
                key={s.id}
                className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/avistamentos/${s.id}`)}
              >
                <img src={s.thumbnailUrl} alt={species?.commonName} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm">{species?.commonName}</p>
                  <p className="text-slate-400 text-xs italic">{species?.scientificName}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-xs text-slate-500 justify-end">
                    <MapPin size={12} /> {camera?.name}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{format(parseISO(s.date), 'dd/MM/yyyy')} · {s.time}</p>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    {weatherIcons[s.weatherCondition]}
                    <span className="text-xs text-slate-400">{weatherLabels[s.weatherCondition]}</span>
                  </div>
                </div>
                <div className="text-right shrink-0 w-12">
                  <span className={`text-sm font-bold ${s.confidence >= 90 ? 'text-emerald-600' : s.confidence >= 75 ? 'text-amber-500' : 'text-red-500'}`}>
                    {s.confidence}%
                  </span>
                  <p className="text-xs text-slate-400">conf.</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

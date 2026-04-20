import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Upload, PlusCircle } from 'lucide-react';
import { useAppStore, SPECIES, CAMERA_TRAPS } from '../store';
import { SightingFormData, Sighting } from '../types';

const initialForm: SightingFormData = {
  speciesId: '',
  cameraTrapId: '',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  lat: '',
  lng: '',
  imageUrl: '',
  confidence: 85,
  coatNotes: '',
  behaviorNotes: '',
  weatherCondition: 'clear',
  temperature: '',
  individualCount: 1,
  gender: 'unknown',
  ageClass: 'unknown',
  notes: '',
  tags: '',
};

const sampleImages: Record<string, string> = {
  'sp-01': 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=800',
  'sp-02': 'https://images.unsplash.com/photo-1456926631375-92c8ce872def?w=800',
  'sp-03': 'https://images.unsplash.com/photo-1551186988-83b59e851a52?w=800',
  'sp-04': 'https://images.unsplash.com/photo-1564466809058-bf4114d55352?w=800',
  'sp-05': 'https://images.unsplash.com/photo-1501706362039-c06b2d715385?w=800',
  'sp-06': 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=800',
  'sp-07': 'https://images.unsplash.com/photo-1484406566174-9da000fda645?w=800',
  'sp-08': 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=800',
};

export function NewSighting() {
  const navigate = useNavigate();
  const { addSighting } = useAppStore();
  const [form, setForm] = useState<SightingFormData>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SightingFormData, string>>>({});

  const update = (field: keyof SightingFormData, value: string | number) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'cameraTrapId') {
        const ct = CAMERA_TRAPS.find((c) => c.id === value);
        if (ct) {
          next.lat = ct.lat.toString();
          next.lng = ct.lng.toString();
        }
      }
      if (field === 'speciesId' && !form.imageUrl) {
        next.imageUrl = sampleImages[value as string] || '';
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof SightingFormData, string>> = {};
    if (!form.speciesId) newErrors.speciesId = 'Selecione uma espécie';
    if (!form.cameraTrapId) newErrors.cameraTrapId = 'Selecione uma câmera trap';
    if (!form.date) newErrors.date = 'Informe a data';
    if (!form.time) newErrors.time = 'Informe o horário';
    if (!form.coatNotes) newErrors.coatNotes = 'Descreva as características de pelagem';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const ct = CAMERA_TRAPS.find((c) => c.id === form.cameraTrapId);
    const newSighting: Sighting = {
      id: `sg-${Date.now()}`,
      speciesId: form.speciesId,
      cameraTrapId: form.cameraTrapId,
      date: form.date,
      time: form.time,
      lat: parseFloat(form.lat) || ct?.lat || -15.79,
      lng: parseFloat(form.lng) || ct?.lng || -47.94,
      imageUrl: form.imageUrl || sampleImages[form.speciesId] || 'https://images.unsplash.com/photo-1473830395890-84feeb5e5459?w=800',
      thumbnailUrl: (form.imageUrl || sampleImages[form.speciesId] || 'https://images.unsplash.com/photo-1473830395890-84feeb5e5459?w=400').replace('w=800', 'w=300'),
      confidence: form.confidence,
      coatNotes: form.coatNotes,
      behaviorNotes: form.behaviorNotes,
      weatherCondition: form.weatherCondition,
      temperature: form.temperature ? parseFloat(form.temperature) : undefined,
      individualCount: form.individualCount,
      gender: form.gender,
      ageClass: form.ageClass,
      notes: form.notes,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    };

    addSighting(newSighting);
    setSubmitted(true);
    setTimeout(() => navigate(`/avistamentos/${newSighting.id}`), 2000);
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-4 p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={36} className="text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Registro salvo com sucesso!</h3>
          <p className="text-slate-500 text-sm">Redirecionando para o avistamento...</p>
        </div>
      </div>
    );
  }

  const selectedSpecies = SPECIES.find((sp) => sp.id === form.speciesId);

  const field = (label: string, children: React.ReactNode, error?: string) => (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
    </div>
  );

  const inputCls = (err?: string) =>
    `w-full border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white`;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-green-100 rounded-xl p-2.5">
          <PlusCircle size={20} className="text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Novo Registro</h2>
          <p className="text-slate-500 text-sm">Adicionar avistamento de câmera trap</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-semibold text-slate-700">Identificação</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {field('Espécie *',
              <div>
                <select value={form.speciesId} onChange={(e) => update('speciesId', e.target.value)} className={inputCls(errors.speciesId)}>
                  <option value="">Selecionar espécie...</option>
                  {SPECIES.map((sp) => <option key={sp.id} value={sp.id}>{sp.commonName} ({sp.scientificName})</option>)}
                </select>
                {selectedSpecies && (
                  <div className="flex items-center gap-2 mt-2 p-2 bg-slate-50 rounded-lg">
                    <img src={selectedSpecies.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <p className="text-xs font-medium text-slate-700">{selectedSpecies.commonName}</p>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {selectedSpecies.coatPatterns.slice(0, 2).map((p) => (
                          <span key={p} className="text-xs text-amber-600 bg-amber-50 rounded px-1">{p}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>,
              errors.speciesId
            )}
            {field('Câmera Trap *',
              <select value={form.cameraTrapId} onChange={(e) => update('cameraTrapId', e.target.value)} className={inputCls(errors.cameraTrapId)}>
                <option value="">Selecionar câmera...</option>
                {CAMERA_TRAPS.map((ct) => <option key={ct.id} value={ct.id}>{ct.name} – {ct.location}</option>)}
              </select>,
              errors.cameraTrapId
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {field('Data *', <input type="date" value={form.date} onChange={(e) => update('date', e.target.value)} className={inputCls(errors.date)} />, errors.date)}
            {field('Horário *', <input type="time" value={form.time} onChange={(e) => update('time', e.target.value)} className={inputCls(errors.time)} />, errors.time)}
            {field('Latitude', <input type="number" step="any" value={form.lat} onChange={(e) => update('lat', e.target.value)} placeholder="-15.7801" className={inputCls()} />)}
            {field('Longitude', <input type="number" step="any" value={form.lng} onChange={(e) => update('lng', e.target.value)} placeholder="-47.9292" className={inputCls()} />)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-semibold text-slate-700">Detalhes do Avistamento</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {field('Nº de Indivíduos',
              <input type="number" min={1} value={form.individualCount} onChange={(e) => update('individualCount', parseInt(e.target.value))} className={inputCls()} />
            )}
            {field('Sexo',
              <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className={inputCls()}>
                <option value="unknown">Indefinido</option>
                <option value="male">Macho</option>
                <option value="female">Fêmea</option>
              </select>
            )}
            {field('Classe Etária',
              <select value={form.ageClass} onChange={(e) => update('ageClass', e.target.value)} className={inputCls()}>
                <option value="unknown">Indefinido</option>
                <option value="adult">Adulto</option>
                <option value="juvenile">Juvenil</option>
                <option value="cub">Filhote</option>
              </select>
            )}
            {field('Temperatura (°C)',
              <input type="number" value={form.temperature} onChange={(e) => update('temperature', e.target.value)} placeholder="ex: 24" className={inputCls()} />
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {field('Condição Climática',
              <select value={form.weatherCondition} onChange={(e) => update('weatherCondition', e.target.value)} className={inputCls()}>
                <option value="clear">Céu Limpo</option>
                <option value="cloudy">Nublado</option>
                <option value="rain">Chuva</option>
                <option value="fog">Névoa</option>
              </select>
            )}
            {field(`Confiança de Identificação: ${form.confidence}%`,
              <input type="range" min={0} max={100} value={form.confidence} onChange={(e) => update('confidence', parseInt(e.target.value))} className="w-full accent-green-600 mt-1" />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-semibold text-slate-700">Notas e Imagem</h3>
          {field('Características de Pelagem *',
            <textarea
              value={form.coatNotes}
              onChange={(e) => update('coatNotes', e.target.value)}
              placeholder="Descreva padrões de pelagem, manchas, coloração, características distintivas..."
              rows={3}
              className={`${inputCls(errors.coatNotes)} resize-none`}
            />,
            errors.coatNotes
          )}
          {field('Comportamento Observado',
            <textarea
              value={form.behaviorNotes}
              onChange={(e) => update('behaviorNotes', e.target.value)}
              placeholder="Descreva o comportamento do animal na imagem..."
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white resize-none"
            />
          )}
          {field('Observações Adicionais',
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Informações extras relevantes..."
              rows={2}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white resize-none"
            />
          )}
          {field('Tags (separadas por vírgula)',
            <input
              value={form.tags}
              onChange={(e) => update('tags', e.target.value)}
              placeholder="noturno, bebedouro, macho-adulto..."
              className={inputCls()}
            />
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">URL da Imagem</label>
            <div className="flex gap-2">
              <input
                value={form.imageUrl}
                onChange={(e) => update('imageUrl', e.target.value)}
                placeholder="https://..."
                className={`flex-1 ${inputCls()}`}
              />
              <button type="button" className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 rounded-xl text-slate-500 hover:border-slate-300 text-sm">
                <Upload size={14} /> Upload
              </button>
            </div>
            {form.imageUrl && (
              <img src={form.imageUrl} alt="" className="mt-2 w-full h-40 object-cover rounded-xl" onError={(e) => (e.currentTarget.style.display = 'none')} />
            )}
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors flex items-center gap-2">
            <PlusCircle size={16} /> Salvar Registro
          </button>
        </div>
      </form>
    </div>
  );
}

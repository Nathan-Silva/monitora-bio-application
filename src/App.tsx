import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Sightings } from './pages/Sightings';
import { SightingDetail } from './pages/SightingDetail';
import { MapPage } from './pages/MapPage';
import { Gallery } from './pages/Gallery';
import { SpeciesCatalog } from './pages/SpeciesCatalog';
import { NewSighting } from './pages/NewSighting';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/avistamentos" element={<Sightings />} />
          <Route path="/avistamentos/:id" element={<SightingDetail />} />
          <Route path="/mapa" element={<MapPage />} />
          <Route path="/galeria" element={<Gallery />} />
          <Route path="/especies" element={<SpeciesCatalog />} />
          <Route path="/novo" element={<NewSighting />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

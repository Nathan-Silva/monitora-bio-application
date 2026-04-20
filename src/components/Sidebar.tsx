import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Camera,
  Eye,
  BookOpen,
  Image,
  PlusCircle,
  Leaf,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/avistamentos', icon: Eye, label: 'Avistamentos' },
  { to: '/mapa', icon: Camera, label: 'Mapa & Câmeras' },
  { to: '/galeria', icon: Image, label: 'Galeria de Imagens' },
  { to: '/especies', icon: BookOpen, label: 'Catálogo de Espécies' },
  { to: '/novo', icon: PlusCircle, label: 'Novo Registro' },
];

export function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-green-950 text-white flex flex-col shadow-xl">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-green-800">
        <div className="bg-green-500 rounded-xl p-2">
          <Leaf size={22} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-base leading-tight">MonitoraBio</h1>
          <p className="text-green-400 text-xs">Fauna Silvestre</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-green-600 text-white'
                  : 'text-green-300 hover:bg-green-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-green-800">
        <p className="text-green-500 text-xs text-center">
          MonitoraBio v1.0.0
        </p>
      </div>
    </aside>
  );
}

import { BarChart3, Boxes, Gauge, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import CategoriesPage from './pages/CategoriesPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PerformancePage from './pages/PerformancePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';

const pages = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, component: DashboardPage },
  { key: 'products', label: 'Produtos', icon: Boxes, component: ProductsPage },
  { key: 'categories', label: 'Categorias', icon: BarChart3, component: CategoriesPage },
  { key: 'performance', label: 'Performance', icon: Gauge, component: PerformancePage },
];

export default function App() {
  const [activePageKey, setActivePageKey] = useState('dashboard');
  const activePage = pages.find((page) => page.key === activePageKey);
  const ActivePageComponent = activePage.component;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">P</span>
          <div>
            <strong>PostgreSQL</strong>
            <span>Index Lab</span>
          </div>
        </div>

        <nav className="navigation">
          {pages.map((page) => {
            const Icon = page.icon;

            return (
              <button
                key={page.key}
                className={page.key === activePageKey ? 'navigation-button active' : 'navigation-button'}
                onClick={() => setActivePageKey(page.key)}
                title={page.label}
              >
                <Icon size={18} />
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="main-content">
        <ActivePageComponent />
      </main>
    </div>
  );
}

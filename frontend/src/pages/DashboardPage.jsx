import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Message from '../components/Message.jsx';
import { getDashboardSummary } from '../services/dashboardApi.js';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <section>
      <PageHeader
        title="Dashboard"
        description="Visão rápida da massa de dados usada para estudar os planos de execução."
      />

      {error && <Message type="error">{error}</Message>}

      <div className="metric-grid">
        <MetricCard label="Produtos" value={summary?.totalProducts} />
        <MetricCard label="Ativos" value={summary?.activeProducts} />
        <MetricCard label="Inativos" value={summary?.inactiveProducts} />
        <MetricCard label="Categorias" value={summary?.categories} />
      </div>
    </section>
  );
}

function MetricCard({ label, value }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value?.toLocaleString('pt-BR') || '...'}</strong>
    </article>
  );
}

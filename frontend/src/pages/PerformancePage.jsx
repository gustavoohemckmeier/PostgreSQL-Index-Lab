import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import Message from '../components/Message.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { listPerformanceScenarios, runPerformanceScenario } from '../services/performanceApi.js';

export default function PerformancePage() {
  const [scenarios, setScenarios] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [runningKey, setRunningKey] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listPerformanceScenarios()
      .then(setScenarios)
      .catch((requestError) => setError(requestError.message));
  }, []);

  async function handleRunScenario(key) {
    try {
      setError('');
      setRunningKey(key);
      const result = await runPerformanceScenario(key);
      setSelectedResult(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRunningKey('');
    }
  }

  return (
    <section>
      <PageHeader
        title="Performance dos Índices"
        description="Execute consultas reais e leia o EXPLAIN ANALYZE com uma explicação em linguagem simples."
      />

      {error && <Message type="error">{error}</Message>}

      <div className="scenario-grid">
        {scenarios.map((scenario) => (
          <article className="scenario-card" key={scenario.key}>
            <span>{scenario.indexName}</span>
            <h2>{scenario.title}</h2>
            <p>{scenario.explanation}</p>
            <button className="primary-button" onClick={() => handleRunScenario(scenario.key)} disabled={runningKey === scenario.key}>
              <Play size={16} />
              {runningKey === scenario.key ? 'Executando...' : 'Executar'}
            </button>
          </article>
        ))}
      </div>

      {selectedResult && (
        <section className="explain-panel">
          <h2>{selectedResult.title}</h2>
          <div className="result-metrics">
            <span>Tempo: {selectedResult.executionTimeMs?.toFixed(3)} ms</span>
            <span>Planejamento: {selectedResult.planningTimeMs?.toFixed(3)} ms</span>
            <span>Registros retornados: {selectedResult.rowCount}</span>
          </div>
          <Message>{selectedResult.simpleExplanation}</Message>
          <p>{selectedResult.educationalExplanation}</p>
          <div className="sample-table">
            <h3>Amostra do resultado</h3>
            <pre>{JSON.stringify(selectedResult.sampleRows, null, 2)}</pre>
          </div>
          <pre>{selectedResult.explain}</pre>
        </section>
      )}
    </section>
  );
}

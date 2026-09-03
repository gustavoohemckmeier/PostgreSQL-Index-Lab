import { Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import Message from '../components/Message.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { listCategories } from '../services/categoryApi.js';
import { createProduct, deleteProduct, listProducts } from '../services/productApi.js';

const initialProductForm = {
  name: '',
  description: '',
  sku: '',
  categoryId: '',
  price: '',
  stock: '',
  active: true,
  latitude: '-23.550520',
  longitude: '-46.633309',
};

export default function ProductsPage() {
  const [categories, setCategories] = useState([]);
  const [productsResult, setProductsResult] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({
    search: '',
    categoryId: '',
    minimumPrice: '',
    maximumPrice: '',
    sortDirection: 'asc',
    page: 1,
    pageSize: 20,
  });
  const [form, setForm] = useState(initialProductForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listCategories().then(setCategories).catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [filters]);

  async function loadProducts() {
    try {
      setError('');
      const result = await listProducts(filters);
      setProductsResult(result);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function updateFilter(field, value) {
    setFilters((currentFilters) => ({ ...currentFilters, [field]: value, page: 1 }));
  }

  function updateForm(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  async function handleCreateProduct(event) {
    event.preventDefault();

    try {
      setError('');
      await createProduct(form);
      setMessage('Produto criado. Tente repetir o mesmo SKU para ver o erro amigável do índice único.');
      setForm(initialProductForm);
      await loadProducts();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteProduct(productId) {
    await deleteProduct(productId);
    await loadProducts();
  }

  return (
    <section>
      <PageHeader
        title="Produtos"
        description="Catálogo com pesquisa, filtros, ordenação por preço e paginação."
      />

      {error && <Message type="error">{error}</Message>}
      {message && <Message>{message}</Message>}

      <div className="toolbar">
        <label className="input-with-icon">
          <Search size={16} />
          <input
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
            placeholder="Pesquisar por nome ou SKU"
          />
        </label>

        <select value={filters.categoryId} onChange={(event) => updateFilter('categoryId', event.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          value={filters.minimumPrice}
          onChange={(event) => updateFilter('minimumPrice', event.target.value)}
          placeholder="Preço mínimo"
          type="number"
        />

        <input
          value={filters.maximumPrice}
          onChange={(event) => updateFilter('maximumPrice', event.target.value)}
          placeholder="Preço máximo"
          type="number"
        />

        <select value={filters.sortDirection} onChange={(event) => updateFilter('sortDirection', event.target.value)}>
          <option value="asc">Menor preço</option>
          <option value="desc">Maior preço</option>
        </select>
      </div>

      <div className="content-grid">
        <form className="form-panel" onSubmit={handleCreateProduct}>
          <h2>Novo produto</h2>
          <input value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Nome" />
          <input value={form.sku} onChange={(event) => updateForm('sku', event.target.value)} placeholder="SKU único" />
          <textarea
            value={form.description}
            onChange={(event) => updateForm('description', event.target.value)}
            placeholder="Descrição"
          />
          <select value={form.categoryId} onChange={(event) => updateForm('categoryId', event.target.value)}>
            <option value="">Categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input value={form.price} onChange={(event) => updateForm('price', event.target.value)} placeholder="Preço" type="number" />
          <input value={form.stock} onChange={(event) => updateForm('stock', event.target.value)} placeholder="Estoque" type="number" />
          <input value={form.latitude} onChange={(event) => updateForm('latitude', event.target.value)} placeholder="Latitude" />
          <input value={form.longitude} onChange={(event) => updateForm('longitude', event.target.value)} placeholder="Longitude" />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => updateForm('active', event.target.checked)}
            />
            Ativo
          </label>
          <button className="primary-button" type="submit">
            <Plus size={16} />
            Criar produto
          </button>
        </form>

        <div className="table-panel">
          <div className="table-summary">
            <strong>{productsResult.total.toLocaleString('pt-BR')}</strong>
            <span>produtos encontrados</span>
          </div>

          {productsResult.items.length === 0 ? (
            <EmptyState message="Nenhum produto encontrado." />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>SKU</th>
                  <th>Preço</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {productsResult.items.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category?.name}</td>
                    <td>{product.sku}</td>
                    <td>{Number(product.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td>
                      <button className="icon-button" onClick={() => handleDeleteProduct(product.id)} title="Excluir produto">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="pagination">
            <button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>
              Anterior
            </button>
            <span>
              Página {productsResult.page} de {productsResult.totalPages || 1}
            </span>
            <button
              disabled={filters.page >= productsResult.totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              Próxima
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Message from '../components/Message.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../services/categoryApi.js';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      setCategories(await listCategories());
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleCreateCategory(event) {
    event.preventDefault();
    await createCategory(newCategory);
    setNewCategory({ name: '', description: '' });
    await loadCategories();
  }

  async function handleUpdateCategory(category) {
    await updateCategory(category.id, category);
    await loadCategories();
  }

  async function handleDeleteCategory(categoryId) {
    await deleteCategory(categoryId);
    await loadCategories();
  }

  function updateCategoryInState(categoryId, field, value) {
    setCategories((currentCategories) =>
      currentCategories.map((category) =>
        category.id === categoryId ? { ...category, [field]: value } : category
      )
    );
  }

  return (
    <section>
      <PageHeader title="Categorias" description="CRUD simples para organizar os produtos do catálogo." />

      {error && <Message type="error">{error}</Message>}

      <form className="toolbar" onSubmit={handleCreateCategory}>
        <input
          value={newCategory.name}
          onChange={(event) => setNewCategory({ ...newCategory, name: event.target.value })}
          placeholder="Nome da categoria"
        />
        <input
          value={newCategory.description}
          onChange={(event) => setNewCategory({ ...newCategory, description: event.target.value })}
          placeholder="Descrição"
        />
        <button className="primary-button" type="submit">
          <Plus size={16} />
          Criar
        </button>
      </form>

      <div className="table-panel">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Descrição</th>
              <th>Produtos</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <input value={category.name} onChange={(event) => updateCategoryInState(category.id, 'name', event.target.value)} />
                </td>
                <td>
                  <input
                    value={category.description || ''}
                    onChange={(event) => updateCategoryInState(category.id, 'description', event.target.value)}
                  />
                </td>
                <td>{category._count?.products || 0}</td>
                <td className="row-actions">
                  <button className="icon-button" onClick={() => handleUpdateCategory(category)} title="Salvar categoria">
                    <Save size={16} />
                  </button>
                  <button className="icon-button" onClick={() => handleDeleteCategory(category.id)} title="Excluir categoria">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

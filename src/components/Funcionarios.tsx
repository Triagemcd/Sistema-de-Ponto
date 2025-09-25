import React, { useState, useEffect } from 'react';
import { funcionarioService } from '../services/firebaseService';
import { Funcionario } from '../types';
import { Plus, Edit, Trash2, User, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const Funcionarios: React.FC = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFuncionario, setEditingFuncionario] = useState<Funcionario | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    numero: '',
    cargo: '',
    dataAdmissao: '',
    ativo: true
  });

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const carregarFuncionarios = async () => {
    try {
      setLoading(true);
      const dados = await funcionarioService.listar();
      setFuncionarios(dados);
    } catch (error) {
      toast.error('Erro ao carregar funcionários');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingFuncionario) {
        await funcionarioService.atualizar(editingFuncionario.id, formData);
        toast.success('Funcionário atualizado com sucesso!');
      } else {
        await funcionarioService.criar(formData);
        toast.success('Funcionário criado com sucesso!');
      }
      
      setShowModal(false);
      setEditingFuncionario(null);
      resetForm();
      carregarFuncionarios();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar funcionário');
    }
  };

  const handleEdit = (funcionario: Funcionario) => {
    setEditingFuncionario(funcionario);
    setFormData({
      nome: funcionario.nome,
      numero: funcionario.numero,
      cargo: funcionario.cargo || '',
      dataAdmissao: funcionario.dataAdmissao,
      ativo: funcionario.ativo
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este funcionário?')) {
      try {
        await funcionarioService.excluir(id);
        toast.success('Funcionário excluído com sucesso!');
        carregarFuncionarios();
      } catch (error) {
        toast.error('Erro ao excluir funcionário');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      numero: '',
      cargo: '',
      dataAdmissao: '',
      ativo: true
    });
  };

  const openModal = () => {
    setEditingFuncionario(null);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingFuncionario(null);
    resetForm();
  };

  const funcionariosFiltrados = funcionarios.filter(funcionario =>
    funcionario.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    funcionario.numero.includes(searchTerm) ||
    (funcionario.cargo && funcionario.cargo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Funcionários</h3>
            <p className="text-sm text-gray-500">
              Gerencie os funcionários do sistema
            </p>
          </div>
          <button
            onClick={openModal}
            className="btn btn-primary mt-4 sm:mt-0"
          >
            <Plus className="w-4 h-4" />
            Adicionar Funcionário
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar funcionários..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Nome</th>
                <th>Cargo</th>
                <th>Data Admissão</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    {searchTerm ? 'Nenhum funcionário encontrado' : 'Nenhum funcionário cadastrado'}
                  </td>
                </tr>
              ) : (
                funcionariosFiltrados.map((funcionario) => (
                  <tr key={funcionario.id}>
                    <td className="font-medium">{funcionario.numero}</td>
                    <td>
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        {funcionario.nome}
                      </div>
                    </td>
                    <td>{funcionario.cargo || 'N/A'}</td>
                    <td>{new Date(funcionario.dataAdmissao).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        funcionario.ativo 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {funcionario.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(funcionario)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(funcionario.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingFuncionario ? 'Editar Funcionário' : 'Adicionar Funcionário'}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="form-input"
                  placeholder="Digite o nome completo"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Número *</label>
                <input
                  type="text"
                  required
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  className="form-input"
                  placeholder="Digite o número do funcionário"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Cargo</label>
                <input
                  type="text"
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  className="form-input"
                  placeholder="Digite o cargo (opcional)"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Data de Admissão *</label>
                <input
                  type="date"
                  required
                  value={formData.dataAdmissao}
                  onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.ativo}
                    onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                    className="mr-2"
                  />
                  Funcionário ativo
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {editingFuncionario ? 'Atualizar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Funcionarios;

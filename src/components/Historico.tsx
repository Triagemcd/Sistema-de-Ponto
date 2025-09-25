import React, { useState, useEffect } from 'react';
import { registroService, funcionarioService } from '../services/firebaseService';
import { RegistroPonto, Funcionario } from '../types';
import { Calendar, Search, Filter, User, Clock, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Historico: React.FC = () => {
  const [registros, setRegistros] = useState<RegistroPonto[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    dataInicio: '',
    dataFim: '',
    funcionarioId: '',
    status: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [funcionariosData, registrosData] = await Promise.all([
        funcionarioService.listar(),
        registroService.listarPorPeriodo(
          filtros.dataInicio || '2020-01-01',
          filtros.dataFim || format(new Date(), 'yyyy-MM-dd')
        )
      ]);
      
      setFuncionarios(funcionariosData);
      setRegistros(registrosData);
    } catch (error) {
      toast.error('Erro ao carregar histórico');
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = async () => {
    try {
      setLoading(true);
      const dataInicio = filtros.dataInicio || '2020-01-01';
      const dataFim = filtros.dataFim || format(new Date(), 'yyyy-MM-dd');
      
      let registrosFiltrados = await registroService.listarPorPeriodo(dataInicio, dataFim);
      
      if (filtros.funcionarioId) {
        registrosFiltrados = registrosFiltrados.filter(r => r.funcionarioId === filtros.funcionarioId);
      }
      
      if (filtros.status) {
        if (filtros.status === 'presente') {
          registrosFiltrados = registrosFiltrados.filter(r => r.presente);
        } else if (filtros.status === 'falta') {
          registrosFiltrados = registrosFiltrados.filter(r => !r.presente);
        } else if (filtros.status === 'atraso') {
          registrosFiltrados = registrosFiltrados.filter(r => 
            r.presente && r.horaEntrada && r.horaEntrada > '08:00'
          );
        }
      }
      
      setRegistros(registrosFiltrados);
    } catch (error) {
      toast.error('Erro ao aplicar filtros');
    } finally {
      setLoading(false);
    }
  };

  const limparFiltros = () => {
    setFiltros({
      dataInicio: '',
      dataFim: '',
      funcionarioId: '',
      status: ''
    });
    setSearchTerm('');
    carregarDados();
  };

  const registrosFiltrados = registros.filter(registro => {
    const funcionario = funcionarios.find(f => f.id === registro.funcionarioId);
    return (
      registro.funcionarioNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      registro.funcionarioNumero.includes(searchTerm) ||
      (funcionario?.cargo && funcionario.cargo.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const getStatusRegistro = (registro: RegistroPonto) => {
    if (!registro.presente) return 'falta';
    if (registro.horaEntrada && registro.horaEntrada > '08:00') return 'atraso';
    return 'presente';
  };

  const getEstatisticas = () => {
    const total = registros.length;
    const presentes = registros.filter(r => r.presente).length;
    const faltas = registros.filter(r => !r.presente).length;
    const atrasos = registros.filter(r => r.presente && r.horaEntrada && r.horaEntrada > '08:00').length;
    
    return { total, presentes, faltas, atrasos };
  };

  const estatisticas = getEstatisticas();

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
            <h3 className="text-lg font-medium text-gray-900">Histórico de Registros</h3>
            <p className="text-sm text-gray-500">
              Visualize o histórico de presenças e faltas
            </p>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center">
            <Calendar className="w-8 h-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Registros</p>
              <p className="text-2xl font-bold text-gray-900">{estatisticas.total}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <Check className="w-8 h-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Presenças</p>
              <p className="text-2xl font-bold text-green-600">{estatisticas.presentes}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <X className="w-8 h-8 text-red-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Faltas</p>
              <p className="text-2xl font-bold text-red-600">{estatisticas.faltas}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Atrasos</p>
              <p className="text-2xl font-bold text-yellow-600">{estatisticas.atrasos}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="form-label">Data Início</label>
            <input
              type="date"
              value={filtros.dataInicio}
              onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
              className="form-input"
            />
          </div>
          
          <div>
            <label className="form-label">Data Fim</label>
            <input
              type="date"
              value={filtros.dataFim}
              onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
              className="form-input"
            />
          </div>
          
          <div>
            <label className="form-label">Funcionário</label>
            <select
              value={filtros.funcionarioId}
              onChange={(e) => setFiltros({ ...filtros, funcionarioId: e.target.value })}
              className="form-select"
            >
              <option value="">Todos</option>
              {funcionarios.map(funcionario => (
                <option key={funcionario.id} value={funcionario.id}>
                  {funcionario.nome}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="form-label">Status</label>
            <select
              value={filtros.status}
              onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}
              className="form-select"
            >
              <option value="">Todos</option>
              <option value="presente">Presente</option>
              <option value="falta">Falta</option>
              <option value="atraso">Atraso</option>
            </select>
          </div>
          
          <div className="flex items-end space-x-2">
            <button
              onClick={aplicarFiltros}
              className="btn btn-primary flex-1"
            >
              <Filter className="w-4 h-4" />
              Filtrar
            </button>
            <button
              onClick={limparFiltros}
              className="btn btn-secondary"
            >
              Limpar
            </button>
          </div>
        </div>
      </div>

      {/* Busca */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nome, número ou cargo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
          />
        </div>
      </div>

      {/* Tabela */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Funcionário</th>
                <th>Número</th>
                <th>Status</th>
                <th>Hora Entrada</th>
                <th>Hora Saída</th>
                <th>Observações</th>
              </tr>
            </thead>
            <tbody>
              {registrosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    {searchTerm || filtros.funcionarioId || filtros.status 
                      ? 'Nenhum registro encontrado com os filtros aplicados'
                      : 'Nenhum registro encontrado'
                    }
                  </td>
                </tr>
              ) : (
                registrosFiltrados.map((registro) => {
                  const funcionario = funcionarios.find(f => f.id === registro.funcionarioId);
                  const status = getStatusRegistro(registro);
                  
                  return (
                    <tr key={registro.id}>
                      <td>
                        {format(parseISO(registro.data), 'dd/MM/yyyy', { locale: ptBR })}
                      </td>
                      <td>
                        <div className="flex items-center">
                          <User className="w-4 h-4 text-gray-400 mr-2" />
                          {registro.funcionarioNome}
                        </div>
                      </td>
                      <td className="font-medium">{registro.funcionarioNumero}</td>
                      <td>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          status === 'presente' 
                            ? 'bg-green-100 text-green-800'
                            : status === 'atraso'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {status === 'presente' ? 'Presente' : status === 'atraso' ? 'Atraso' : 'Falta'}
                        </span>
                      </td>
                      <td>
                        {registro.horaEntrada ? (
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-1" />
                            {registro.horaEntrada}
                          </div>
                        ) : '-'}
                      </td>
                      <td>
                        {registro.horaSaida ? (
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-1" />
                            {registro.horaSaida}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="max-w-xs truncate">
                        {registro.observacoes || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Historico;

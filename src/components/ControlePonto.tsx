import React, { useState, useEffect } from 'react';
import { funcionarioService, registroService } from '../services/firebaseService';
import { Funcionario, RegistroPonto } from '../types';
import { Clock, Check, X, Save, Calendar, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ControlePonto: React.FC = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [registros, setRegistros] = useState<RegistroPonto[]>([]);
  const [dataSelecionada, setDataSelecionada] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModalHorario, setShowModalHorario] = useState<{
    funcionario: Funcionario;
    registro: RegistroPonto | null;
  } | null>(null);
  const [horarioData, setHorarioData] = useState({
    horaEntrada: '',
    horaSaida: '',
    observacoes: ''
  });

  useEffect(() => {
    carregarDados();
  }, [dataSelecionada]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [funcionariosData, registrosData] = await Promise.all([
        funcionarioService.listar(),
        registroService.listarPorData(dataSelecionada)
      ]);
      
      setFuncionarios(funcionariosData.filter(f => f.ativo));
      setRegistros(registrosData);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const togglePresenca = async (funcionario: Funcionario) => {
    try {
      setSaving(true);
      const registroExistente = registros.find(r => r.funcionarioId === funcionario.id);
      
      if (registroExistente) {
        // Atualizar registro existente
        await registroService.atualizar(registroExistente.id, {
          presente: !registroExistente.presente,
          horaEntrada: !registroExistente.presente ? '08:00' : undefined,
          horaSaida: !registroExistente.presente ? '17:00' : undefined
        });
      } else {
        // Criar novo registro
        await registroService.criar({
          funcionarioId: funcionario.id,
          funcionarioNome: funcionario.nome,
          funcionarioNumero: funcionario.numero,
          data: dataSelecionada,
          presente: true,
          horaEntrada: '08:00',
          horaSaida: '17:00'
        });
      }
      
      await carregarDados();
      toast.success('Presença atualizada com sucesso!');
    } catch (error) {
      toast.error('Erro ao atualizar presença');
    } finally {
      setSaving(false);
    }
  };

  const abrirModalHorario = (funcionario: Funcionario) => {
    const registro = registros.find(r => r.funcionarioId === funcionario.id) || null;
    setShowModalHorario({ funcionario, registro });
    setHorarioData({
      horaEntrada: registro?.horaEntrada || '08:00',
      horaSaida: registro?.horaSaida || '17:00',
      observacoes: registro?.observacoes || ''
    });
  };

  const salvarHorarios = async () => {
    if (!showModalHorario) return;
    
    try {
      setSaving(true);
      const { funcionario, registro } = showModalHorario;
      
      if (registro) {
        await registroService.atualizar(registro.id, {
          horaEntrada: horarioData.horaEntrada,
          horaSaida: horarioData.horaSaida,
          observacoes: horarioData.observacoes
        });
      } else {
        await registroService.criar({
          funcionarioId: funcionario.id,
          funcionarioNome: funcionario.nome,
          funcionarioNumero: funcionario.numero,
          data: dataSelecionada,
          presente: true,
          horaEntrada: horarioData.horaEntrada,
          horaSaida: horarioData.horaSaida,
          observacoes: horarioData.observacoes
        });
      }
      
      setShowModalHorario(null);
      await carregarDados();
      toast.success('Horários salvos com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar horários');
    } finally {
      setSaving(false);
    }
  };

  const getStatusFuncionario = (funcionario: Funcionario) => {
    const registro = registros.find(r => r.funcionarioId === funcionario.id);
    if (!registro) return 'falta';
    if (!registro.presente) return 'falta';
    if (registro.horaEntrada && registro.horaEntrada > '08:00') return 'atraso';
    return 'presente';
  };

  const getEstatisticas = () => {
    const total = funcionarios.length;
    const presentes = registros.filter(r => r.presente).length;
    const faltas = total - presentes;
    const atrasos = registros.filter(r => r.presente && r.horaEntrada && r.horaEntrada > '08:00').length;
    const percentual = total > 0 ? (presentes / total) * 100 : 0;
    
    return { total, presentes, faltas, atrasos, percentual };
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
            <h3 className="text-lg font-medium text-gray-900">Controle de Ponto</h3>
            <p className="text-sm text-gray-500">
              Marque a presença dos funcionários
            </p>
          </div>
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 text-gray-400 mr-2" />
              <input
                type="date"
                value={dataSelecionada}
                onChange={(e) => setDataSelecionada(e.target.value)}
                className="form-input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center">
            <User className="w-8 h-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{estatisticas.total}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <Check className="w-8 h-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Presentes</p>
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

      {/* Lista de Funcionários */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Nome</th>
                <th>Status</th>
                <th>Hora Entrada</th>
                <th>Hora Saída</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionarios.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    Nenhum funcionário cadastrado
                  </td>
                </tr>
              ) : (
                funcionarios.map((funcionario) => {
                  const registro = registros.find(r => r.funcionarioId === funcionario.id);
                  const status = getStatusFuncionario(funcionario);
                  
                  return (
                    <tr key={funcionario.id}>
                      <td className="font-medium">{funcionario.numero}</td>
                      <td>{funcionario.nome}</td>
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
                      <td>{registro?.horaEntrada || '-'}</td>
                      <td>{registro?.horaSaida || '-'}</td>
                      <td>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => togglePresenca(funcionario)}
                            disabled={saving}
                            className={`btn btn-sm ${
                              registro?.presente 
                                ? 'btn-danger' 
                                : 'btn-success'
                            }`}
                          >
                            {registro?.presente ? (
                              <>
                                <X className="w-4 h-4" />
                                Marcar Falta
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4" />
                                Marcar Presença
                              </>
                            )}
                          </button>
                          
                          {registro?.presente && (
                            <button
                              onClick={() => abrirModalHorario(funcionario)}
                              className="btn btn-sm btn-secondary"
                            >
                              <Clock className="w-4 h-4" />
                              Horários
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Horários */}
      {showModalHorario && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                Configurar Horários - {showModalHorario.funcionario.nome}
              </h3>
              <button 
                className="modal-close" 
                onClick={() => setShowModalHorario(null)}
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label">Hora de Entrada</label>
                <input
                  type="time"
                  value={horarioData.horaEntrada}
                  onChange={(e) => setHorarioData({ ...horarioData, horaEntrada: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hora de Saída</label>
                <input
                  type="time"
                  value={horarioData.horaSaida}
                  onChange={(e) => setHorarioData({ ...horarioData, horaSaida: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Observações</label>
                <textarea
                  value={horarioData.observacoes}
                  onChange={(e) => setHorarioData({ ...horarioData, observacoes: e.target.value })}
                  className="form-input"
                  rows={3}
                  placeholder="Observações sobre o funcionário (opcional)"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowModalHorario(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={salvarHorarios}
                disabled={saving}
              >
                <Save className="w-4 h-4" />
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlePonto;

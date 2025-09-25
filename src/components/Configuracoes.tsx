import React, { useState } from 'react';
import { registroService } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';
import { Trash2, Settings, AlertTriangle, Database, User, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const Configuracoes: React.FC = () => {
  const { supervisor } = useAuth();
  const [showModalLimpeza, setShowModalLimpeza] = useState(false);
  const [loading, setLoading] = useState(false);
  const [configuracoes, setConfiguracoes] = useState({
    horaEntradaPadrao: '08:00',
    horaSaidaPadrao: '17:00',
    toleranciaAtraso: 15,
    diasUteis: [1, 2, 3, 4, 5] // Segunda a sexta
  });

  const handleLimparDados = async () => {
    try {
      setLoading(true);
      await registroService.excluirTodos();
      toast.success('Todos os registros de ponto foram excluídos com sucesso!');
      setShowModalLimpeza(false);
    } catch (error) {
      toast.error('Erro ao limpar dados');
    } finally {
      setLoading(false);
    }
  };

  const salvarConfiguracoes = () => {
    // Aqui você implementaria a lógica para salvar as configurações
    // Por enquanto, apenas simular
    toast.success('Configurações salvas com sucesso!');
  };

  const diasSemana = [
    { valor: 0, nome: 'Domingo' },
    { valor: 1, nome: 'Segunda-feira' },
    { valor: 2, nome: 'Terça-feira' },
    { valor: 3, nome: 'Quarta-feira' },
    { valor: 4, nome: 'Quinta-feira' },
    { valor: 5, nome: 'Sexta-feira' },
    { valor: 6, nome: 'Sábado' }
  ];

  const toggleDiaUtil = (dia: number) => {
    const novosDias = configuracoes.diasUteis.includes(dia)
      ? configuracoes.diasUteis.filter(d => d !== dia)
      : [...configuracoes.diasUteis, dia];
    
    setConfiguracoes({ ...configuracoes, diasUteis: novosDias });
  };

  return (
    <div>
      {/* Header */}
      <div className="card">
        <div className="flex items-center">
          <Settings className="w-6 h-6 text-blue-500 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-gray-900">Configurações</h3>
            <p className="text-sm text-gray-500">
              Configure o sistema e gerencie os dados
            </p>
          </div>
        </div>
      </div>

      {/* Informações do Supervisor */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <User className="w-5 h-5 mr-2" />
          Informações do Supervisor
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Nome</label>
            <input
              type="text"
              value={supervisor?.nome || ''}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
          <div>
            <label className="form-label">PIN de Acesso</label>
            <input
              type="text"
              value={supervisor?.pin || ''}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* Configurações de Horário */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2" />
          Configurações de Horário
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="form-label">Hora de Entrada Padrão</label>
            <input
              type="time"
              value={configuracoes.horaEntradaPadrao}
              onChange={(e) => setConfiguracoes({ ...configuracoes, horaEntradaPadrao: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">Hora de Saída Padrão</label>
            <input
              type="time"
              value={configuracoes.horaSaidaPadrao}
              onChange={(e) => setConfiguracoes({ ...configuracoes, horaSaidaPadrao: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">Tolerância para Atraso (minutos)</label>
            <input
              type="number"
              min="0"
              max="60"
              value={configuracoes.toleranciaAtraso}
              onChange={(e) => setConfiguracoes({ ...configuracoes, toleranciaAtraso: parseInt(e.target.value) })}
              className="form-input"
            />
          </div>
        </div>
      </div>

      {/* Dias Úteis */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Dias Úteis</h4>
        <p className="text-sm text-gray-600 mb-4">
          Selecione os dias da semana que são considerados dias úteis:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {diasSemana.map((dia) => (
            <label key={dia.valor} className="flex items-center">
              <input
                type="checkbox"
                checked={configuracoes.diasUteis.includes(dia.valor)}
                onChange={() => toggleDiaUtil(dia.valor)}
                className="mr-2"
              />
              {dia.nome}
            </label>
          ))}
        </div>
      </div>

      {/* Salvar Configurações */}
      <div className="card">
        <button
          onClick={salvarConfiguracoes}
          className="btn btn-primary"
        >
          <Settings className="w-4 h-4" />
          Salvar Configurações
        </button>
      </div>

      {/* Gerenciamento de Dados */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <Database className="w-5 h-5 mr-2" />
          Gerenciamento de Dados
        </h4>
        <div className="alert alert-warning">
          <AlertTriangle className="w-5 h-5" />
          <div>
            <strong>Atenção!</strong> As ações abaixo são irreversíveis. 
            Certifique-se de fazer backup dos dados importantes antes de prosseguir.
          </div>
        </div>
        
        <div className="mt-4">
          <button
            onClick={() => setShowModalLimpeza(true)}
            className="btn btn-danger"
          >
            <Trash2 className="w-4 h-4" />
            Limpar Todos os Registros de Ponto
          </button>
          <p className="text-sm text-gray-600 mt-2">
            Esta ação irá excluir todos os registros de ponto, mantendo apenas os funcionários cadastrados.
          </p>
        </div>
      </div>

      {/* Informações do Sistema */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Informações do Sistema</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Versão:</strong> 1.0.0</p>
            <p><strong>Plataforma:</strong> Firebase</p>
            <p><strong>Banco de Dados:</strong> Firestore</p>
          </div>
          <div>
            <p><strong>Autenticação:</strong> Firebase Auth</p>
            <p><strong>Hospedagem:</strong> Firebase Hosting</p>
            <p><strong>Última Atualização:</strong> {new Date().toLocaleDateString('pt-BR')}</p>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação */}
      {showModalLimpeza && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Confirmar Limpeza de Dados</h3>
              <button
                className="modal-close"
                onClick={() => setShowModalLimpeza(false)}
              >
                ×
              </button>
            </div>
            
            <div className="alert alert-danger">
              <AlertTriangle className="w-5 h-5" />
              <div>
                <strong>ATENÇÃO!</strong> Esta ação é irreversível e irá excluir:
                <ul className="list-disc list-inside mt-2">
                  <li>Todos os registros de ponto</li>
                  <li>Todos os históricos de presença</li>
                  <li>Todos os dados de horários</li>
                </ul>
                <p className="mt-2">
                  <strong>Os funcionários cadastrados serão mantidos.</strong>
                </p>
              </div>
            </div>
            
            <p className="text-gray-600 mb-4">
              Tem certeza absoluta que deseja continuar?
            </p>
            
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModalLimpeza(false)}
              >
                Cancelar
              </button>
              <button
                className="btn btn-danger"
                onClick={handleLimparDados}
                disabled={loading}
              >
                {loading ? (
                  <div className="spinner w-4 h-4"></div>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Confirmar Exclusão
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Configuracoes;

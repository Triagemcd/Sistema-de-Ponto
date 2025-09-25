import React, { useState, useEffect } from 'react';
import { funcionarioService, registroService, estatisticasService } from '../services/firebaseService';
import { Funcionario, EstatisticasDia } from '../types';
import { 
  Users, 
  Clock, 
  Check, 
  X, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  UserCheck,
  UserX
} from 'lucide-react';
import { format, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Dashboard: React.FC = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [estatisticasHoje, setEstatisticasHoje] = useState<EstatisticasDia | null>(null);
  const [estatisticasOntem, setEstatisticasOntem] = useState<EstatisticasDia | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const hoje = format(new Date(), 'yyyy-MM-dd');
      const ontem = format(subDays(new Date(), 1), 'yyyy-MM-dd');
      
      const [funcionariosData, statsHoje, statsOntem] = await Promise.all([
        funcionarioService.listar(),
        estatisticasService.obterEstatisticasDia(hoje),
        estatisticasService.obterEstatisticasDia(ontem)
      ]);
      
      setFuncionarios(funcionariosData.filter(f => f.ativo));
      setEstatisticasHoje(statsHoje);
      setEstatisticasOntem(statsOntem);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFuncionariosRecentes = () => {
    return funcionarios
      .sort((a, b) => new Date(b.dataAdmissao).getTime() - new Date(a.dataAdmissao).getTime())
      .slice(0, 5);
  };

  const getVariacaoPresenca = () => {
    if (!estatisticasHoje || !estatisticasOntem) return 0;
    return estatisticasHoje.percentualPresenca - estatisticasOntem.percentualPresenca;
  };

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
        <div className="flex items-center">
          <TrendingUp className="w-6 h-6 text-blue-500 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-gray-900">Dashboard</h3>
            <p className="text-sm text-gray-500">
              Visão geral do sistema de controle de ponto
            </p>
          </div>
        </div>
      </div>

      {/* Estatísticas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Funcionários</p>
              <p className="text-2xl font-bold text-gray-900">{funcionarios.length}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <Check className="w-8 h-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Presentes Hoje</p>
              <p className="text-2xl font-bold text-green-600">
                {estatisticasHoje?.presentes || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <X className="w-8 h-8 text-red-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Faltas Hoje</p>
              <p className="text-2xl font-bold text-red-600">
                {estatisticasHoje?.faltas || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Atrasos Hoje</p>
              <p className="text-2xl font-bold text-yellow-600">
                {estatisticasHoje?.atrasos || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Comparação com Ontem */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Presença Hoje vs Ontem
          </h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Hoje</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${estatisticasHoje?.percentualPresenca || 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {estatisticasHoje?.percentualPresenca.toFixed(1) || 0}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Ontem</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${estatisticasOntem?.percentualPresenca || 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {estatisticasOntem?.percentualPresenca.toFixed(1) || 0}%
                </span>
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Variação</span>
                <span className={`text-sm font-medium ${
                  getVariacaoPresenca() >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {getVariacaoPresenca() >= 0 ? '+' : ''}{getVariacaoPresenca().toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Funcionários Recentes
          </h4>
          
          <div className="space-y-3">
            {getFuncionariosRecentes().length === 0 ? (
              <p className="text-sm text-gray-500">Nenhum funcionário cadastrado</p>
            ) : (
              getFuncionariosRecentes().map((funcionario) => (
                <div key={funcionario.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{funcionario.nome}</p>
                    <p className="text-xs text-gray-500">
                      Admitido em {format(new Date(funcionario.dataAdmissao), 'dd/MM/yyyy', { locale: ptBR })}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">#{funcionario.numero}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Alertas e Notificações */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          Alertas e Notificações
        </h4>
        
        <div className="space-y-3">
          {estatisticasHoje && estatisticasHoje.percentualPresenca < 80 && (
            <div className="alert alert-warning">
              <AlertCircle className="w-5 h-5" />
              <div>
                <strong>Atenção!</strong> A taxa de presença hoje está abaixo de 80% 
                ({estatisticasHoje.percentualPresenca.toFixed(1)}%).
              </div>
            </div>
          )}
          
          {estatisticasHoje && estatisticasHoje.atrasos > 0 && (
            <div className="alert alert-warning">
              <Clock className="w-5 h-5" />
              <div>
                <strong>Atrasos Detectados!</strong> {estatisticasHoje.atrasos} funcionário(s) 
                chegaram atrasado(s) hoje.
              </div>
            </div>
          )}
          
          {funcionarios.length === 0 && (
            <div className="alert alert-warning">
              <UserX className="w-5 h-5" />
              <div>
                <strong>Nenhum Funcionário Cadastrado!</strong> 
                Adicione funcionários para começar a usar o sistema.
              </div>
            </div>
          )}
          
          {funcionarios.length > 0 && (!estatisticasHoje || estatisticasHoje.presentes === 0) && (
            <div className="alert alert-warning">
              <UserCheck className="w-5 h-5" />
              <div>
                <strong>Nenhuma Presença Registrada!</strong> 
                Marque as presenças dos funcionários no controle de ponto.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Ações Rápidas</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/funcionarios"
            className="btn btn-primary w-full justify-center"
          >
            <Users className="w-4 h-4" />
            Gerenciar Funcionários
          </a>
          <a
            href="/ponto"
            className="btn btn-success w-full justify-center"
          >
            <Check className="w-4 h-4" />
            Marcar Presenças
          </a>
          <a
            href="/relatorios"
            className="btn btn-secondary w-full justify-center"
          >
            <TrendingUp className="w-4 h-4" />
            Ver Relatórios
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

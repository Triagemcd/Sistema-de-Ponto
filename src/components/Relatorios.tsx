import React, { useState, useEffect } from 'react';
import { relatorioService } from '../services/relatorioService';
import { funcionarioService } from '../services/firebaseService';
import { Funcionario, RelatorioPonto } from '../types';
import { FileText, Download, Calendar, User, BarChart3, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Relatorios: React.FC = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [relatorios, setRelatorios] = useState<RelatorioPonto[]>([]);
  const [loading, setLoading] = useState(false);
  const [filtros, setFiltros] = useState({
    dataInicio: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    dataFim: format(new Date(), 'yyyy-MM-dd'),
    funcionarioId: '',
    tipoRelatorio: 'completo'
  });

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const carregarFuncionarios = async () => {
    try {
      const dados = await funcionarioService.listar();
      setFuncionarios(dados.filter(f => f.ativo));
    } catch (error) {
      toast.error('Erro ao carregar funcionários');
    }
  };

  const gerarRelatorio = async () => {
    try {
      setLoading(true);
      let relatoriosData: RelatorioPonto[] = [];

      if (filtros.tipoRelatorio === 'completo') {
        relatoriosData = await relatorioService.gerarRelatorioCompleto(
          filtros.dataInicio,
          filtros.dataFim
        );
      } else {
        relatoriosData = await relatorioService.gerarRelatorioDia(filtros.dataInicio);
      }

      // Filtrar por funcionário específico se selecionado
      if (filtros.funcionarioId) {
        relatoriosData = relatoriosData.filter(r => r.funcionario.id === filtros.funcionarioId);
      }

      setRelatorios(relatoriosData);
      toast.success('Relatório gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  const exportarExcel = () => {
    if (relatorios.length === 0) {
      toast.error('Gere um relatório primeiro');
      return;
    }

    try {
      const nomeArquivo = filtros.tipoRelatorio === 'completo' 
        ? 'relatorio-completo' 
        : 'relatorio-diario';
      
      if (filtros.tipoRelatorio === 'completo') {
        relatorioService.exportarDetalhadoParaExcel(relatorios, nomeArquivo);
      } else {
        relatorioService.exportarParaExcel(relatorios, nomeArquivo);
      }
      
      toast.success('Relatório exportado com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar relatório');
    }
  };

  const aplicarFiltroRapido = (tipo: string) => {
    const hoje = new Date();
    let dataInicio = '';
    let dataFim = format(hoje, 'yyyy-MM-dd');

    switch (tipo) {
      case 'hoje':
        dataInicio = format(hoje, 'yyyy-MM-dd');
        break;
      case 'semana':
        dataInicio = format(subDays(hoje, 7), 'yyyy-MM-dd');
        break;
      case 'mes':
        dataInicio = format(startOfMonth(hoje), 'yyyy-MM-dd');
        dataFim = format(endOfMonth(hoje), 'yyyy-MM-dd');
        break;
      case 'ultimos30':
        dataInicio = format(subDays(hoje, 30), 'yyyy-MM-dd');
        break;
    }

    setFiltros({ ...filtros, dataInicio, dataFim });
  };

  const getEstatisticasGerais = () => {
    if (relatorios.length === 0) return { totalPresencas: 0, totalFaltas: 0, totalAtrasos: 0, mediaPresenca: 0 };
    
    const totalPresencas = relatorios.reduce((acc, r) => acc + r.totalPresencas, 0);
    const totalFaltas = relatorios.reduce((acc, r) => acc + r.totalFaltas, 0);
    const totalAtrasos = relatorios.reduce((acc, r) => acc + r.totalAtrasos, 0);
    const mediaPresenca = relatorios.reduce((acc, r) => acc + r.percentualPresenca, 0) / relatorios.length;
    
    return { totalPresencas, totalFaltas, totalAtrasos, mediaPresenca };
  };

  const estatisticas = getEstatisticasGerais();

  return (
    <div>
      {/* Header */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Relatórios</h3>
            <p className="text-sm text-gray-500">
              Gere e exporte relatórios de ponto em Excel
            </p>
          </div>
        </div>
      </div>

      {/* Filtros Rápidos */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Filtros Rápidos</h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => aplicarFiltroRapido('hoje')}
            className="btn btn-secondary btn-sm"
          >
            Hoje
          </button>
          <button
            onClick={() => aplicarFiltroRapido('semana')}
            className="btn btn-secondary btn-sm"
          >
            Última Semana
          </button>
          <button
            onClick={() => aplicarFiltroRapido('mes')}
            className="btn btn-secondary btn-sm"
          >
            Este Mês
          </button>
          <button
            onClick={() => aplicarFiltroRapido('ultimos30')}
            className="btn btn-secondary btn-sm"
          >
            Últimos 30 Dias
          </button>
        </div>
      </div>

      {/* Filtros Detalhados */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Filtros Detalhados</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="form-label">Tipo de Relatório</label>
            <select
              value={filtros.tipoRelatorio}
              onChange={(e) => setFiltros({ ...filtros, tipoRelatorio: e.target.value })}
              className="form-select"
            >
              <option value="completo">Relatório Completo</option>
              <option value="diario">Relatório Diário</option>
            </select>
          </div>
          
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
              disabled={filtros.tipoRelatorio === 'diario'}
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
        </div>
        
        <div className="flex space-x-4 mt-4">
          <button
            onClick={gerarRelatorio}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <div className="spinner w-4 h-4"></div>
            ) : (
              <>
                <BarChart3 className="w-4 h-4" />
                Gerar Relatório
              </>
            )}
          </button>
          
          {relatorios.length > 0 && (
            <button
              onClick={exportarExcel}
              className="btn btn-success"
            >
              <Download className="w-4 h-4" />
              Exportar Excel
            </button>
          )}
        </div>
      </div>

      {/* Estatísticas do Relatório */}
      {relatorios.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-blue-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Presenças</p>
                <p className="text-2xl font-bold text-blue-600">{estatisticas.totalPresencas}</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <User className="w-8 h-8 text-red-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Faltas</p>
                <p className="text-2xl font-bold text-red-600">{estatisticas.totalFaltas}</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-yellow-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Atrasos</p>
                <p className="text-2xl font-bold text-yellow-600">{estatisticas.totalAtrasos}</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <BarChart3 className="w-8 h-8 text-green-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Média Presença</p>
                <p className="text-2xl font-bold text-green-600">
                  {estatisticas.mediaPresenca.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabela de Relatório */}
      {relatorios.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-medium text-gray-900">Resultado do Relatório</h4>
            <div className="text-sm text-gray-500">
              {filtros.tipoRelatorio === 'completo' 
                ? `${format(parseISO(filtros.dataInicio), 'dd/MM/yyyy', { locale: ptBR })} - ${format(parseISO(filtros.dataFim), 'dd/MM/yyyy', { locale: ptBR })}`
                : format(parseISO(filtros.dataInicio), 'dd/MM/yyyy', { locale: ptBR })
              }
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Número</th>
                  <th>Cargo</th>
                  <th>Presenças</th>
                  <th>Faltas</th>
                  <th>Atrasos</th>
                  <th>% Presença</th>
                </tr>
              </thead>
              <tbody>
                {relatorios.map((relatorio) => (
                  <tr key={relatorio.funcionario.id}>
                    <td>
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        {relatorio.funcionario.nome}
                      </div>
                    </td>
                    <td className="font-medium">{relatorio.funcionario.numero}</td>
                    <td>{relatorio.funcionario.cargo || 'N/A'}</td>
                    <td>
                      <span className="text-green-600 font-medium">
                        {relatorio.totalPresencas}
                      </span>
                    </td>
                    <td>
                      <span className="text-red-600 font-medium">
                        {relatorio.totalFaltas}
                      </span>
                    </td>
                    <td>
                      <span className="text-yellow-600 font-medium">
                        {relatorio.totalAtrasos}
                      </span>
                    </td>
                    <td>
                      <span className={`font-medium ${
                        relatorio.percentualPresenca >= 90 
                          ? 'text-green-600' 
                          : relatorio.percentualPresenca >= 70 
                          ? 'text-yellow-600' 
                          : 'text-red-600'
                      }`}>
                        {relatorio.percentualPresenca.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Instruções */}
      <div className="card">
        <h4 className="text-md font-medium text-gray-900 mb-4">Como usar</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p>• <strong>Relatório Completo:</strong> Mostra estatísticas de um período específico</p>
          <p>• <strong>Relatório Diário:</strong> Mostra apenas os dados de um dia específico</p>
          <p>• <strong>Exportar Excel:</strong> Gera um arquivo .xlsx com os dados do relatório</p>
          <p>• <strong>Filtros Rápidos:</strong> Aplicam períodos pré-definidos automaticamente</p>
        </div>
      </div>
    </div>
  );
};

export default Relatorios;

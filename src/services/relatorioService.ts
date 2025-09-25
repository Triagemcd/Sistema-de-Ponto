import * as XLSX from 'xlsx';
import { Funcionario, RegistroPonto, RelatorioPonto } from '../types';
import { funcionarioService, registroService } from './firebaseService';

export const relatorioService = {
  async gerarRelatorioCompleto(dataInicio: string, dataFim: string): Promise<RelatorioPonto[]> {
    const funcionarios = await funcionarioService.listar();
    const funcionariosAtivos = funcionarios.filter(f => f.ativo);
    const registros = await registroService.listarPorPeriodo(dataInicio, dataFim);

    const relatorios: RelatorioPonto[] = funcionariosAtivos.map(funcionario => {
      const registrosFuncionario = registros.filter(r => r.funcionarioId === funcionario.id);
      
      const totalPresencas = registrosFuncionario.filter(r => r.presente).length;
      const totalFaltas = registrosFuncionario.filter(r => !r.presente).length;
      const totalAtrasos = registrosFuncionario.filter(r => 
        r.presente && r.horaEntrada && r.horaEntrada > '08:00'
      ).length;
      
      const totalDias = registrosFuncionario.length;
      const percentualPresenca = totalDias > 0 ? (totalPresencas / totalDias) * 100 : 0;

      return {
        funcionario,
        registros: registrosFuncionario,
        totalPresencas,
        totalFaltas,
        totalAtrasos,
        percentualPresenca
      };
    });

    return relatorios;
  },

  async gerarRelatorioDia(data: string): Promise<RelatorioPonto[]> {
    const funcionarios = await funcionarioService.listar();
    const funcionariosAtivos = funcionarios.filter(f => f.ativo);
    const registros = await registroService.listarPorData(data);

    const relatorios: RelatorioPonto[] = funcionariosAtivos.map(funcionario => {
      const registroFuncionario = registros.find(r => r.funcionarioId === funcionario.id);
      
      const totalPresencas = registroFuncionario?.presente ? 1 : 0;
      const totalFaltas = registroFuncionario?.presente ? 0 : 1;
      const totalAtrasos = registroFuncionario?.presente && 
        registroFuncionario.horaEntrada && 
        registroFuncionario.horaEntrada > '08:00' ? 1 : 0;
      
      const percentualPresenca = totalPresencas * 100;

      return {
        funcionario,
        registros: registroFuncionario ? [registroFuncionario] : [],
        totalPresencas,
        totalFaltas,
        totalAtrasos,
        percentualPresenca
      };
    });

    return relatorios;
  },

  exportarParaExcel(relatorios: RelatorioPonto[], nomeArquivo: string = 'relatorio-ponto'): void {
    // Preparar dados para o Excel
    const dadosExcel = relatorios.map(relatorio => {
      const funcionario = relatorio.funcionario;
      const ultimoRegistro = relatorio.registros[0]; // Mais recente
      
      return {
        'Número': funcionario.numero,
        'Nome': funcionario.nome,
        'Cargo': funcionario.cargo || 'N/A',
        'Data Admissão': funcionario.dataAdmissao,
        'Total Presenças': relatorio.totalPresencas,
        'Total Faltas': relatorio.totalFaltas,
        'Total Atrasos': relatorio.totalAtrasos,
        'Percentual Presença': `${relatorio.percentualPresenca.toFixed(1)}%`,
        'Última Presença': ultimoRegistro?.presente ? 'Sim' : 'Não',
        'Última Hora Entrada': ultimoRegistro?.horaEntrada || 'N/A',
        'Última Hora Saída': ultimoRegistro?.horaSaida || 'N/A',
        'Observações': ultimoRegistro?.observacoes || 'N/A'
      };
    });

    // Criar workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(dadosExcel);

    // Ajustar largura das colunas
    const colWidths = [
      { wch: 10 }, // Número
      { wch: 25 }, // Nome
      { wch: 20 }, // Cargo
      { wch: 15 }, // Data Admissão
      { wch: 15 }, // Total Presenças
      { wch: 12 }, // Total Faltas
      { wch: 15 }, // Total Atrasos
      { wch: 18 }, // Percentual Presença
      { wch: 15 }, // Última Presença
      { wch: 18 }, // Última Hora Entrada
      { wch: 18 }, // Última Hora Saída
      { wch: 30 }  // Observações
    ];
    ws['!cols'] = colWidths;

    // Adicionar planilha ao workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório de Ponto');

    // Gerar arquivo
    const dataAtual = new Date().toISOString().split('T')[0];
    const nomeCompleto = `${nomeArquivo}-${dataAtual}.xlsx`;
    XLSX.writeFile(wb, nomeCompleto);
  },

  exportarDetalhadoParaExcel(relatorios: RelatorioPonto[], nomeArquivo: string = 'relatorio-detalhado'): void {
    const wb = XLSX.utils.book_new();

    // Planilha de resumo
    const resumoData = relatorios.map(relatorio => ({
      'Número': relatorio.funcionario.numero,
      'Nome': relatorio.funcionario.nome,
      'Cargo': relatorio.funcionario.cargo || 'N/A',
      'Total Presenças': relatorio.totalPresencas,
      'Total Faltas': relatorio.totalFaltas,
      'Total Atrasos': relatorio.totalAtrasos,
      'Percentual Presença': `${relatorio.percentualPresenca.toFixed(1)}%`
    }));

    const wsResumo = XLSX.utils.json_to_sheet(resumoData);
    XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo');

    // Planilha detalhada
    const detalhesData: any[] = [];
    relatorios.forEach(relatorio => {
      relatorio.registros.forEach(registro => {
        detalhesData.push({
          'Número': relatorio.funcionario.numero,
          'Nome': relatorio.funcionario.nome,
          'Data': registro.data,
          'Presente': registro.presente ? 'Sim' : 'Não',
          'Hora Entrada': registro.horaEntrada || 'N/A',
          'Hora Saída': registro.horaSaida || 'N/A',
          'Observações': registro.observacoes || 'N/A'
        });
      });
    });

    const wsDetalhes = XLSX.utils.json_to_sheet(detalhesData);
    XLSX.utils.book_append_sheet(wb, wsDetalhes, 'Detalhes');

    // Gerar arquivo
    const dataAtual = new Date().toISOString().split('T')[0];
    const nomeCompleto = `${nomeArquivo}-${dataAtual}.xlsx`;
    XLSX.writeFile(wb, nomeCompleto);
  }
};

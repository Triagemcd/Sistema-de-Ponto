export interface Funcionario {
  id: string;
  nome: string;
  numero: string;
  cargo?: string;
  dataAdmissao: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RegistroPonto {
  id: string;
  funcionarioId: string;
  funcionarioNome: string;
  funcionarioNumero: string;
  data: string; // YYYY-MM-DD
  presente: boolean;
  horaEntrada?: string; // HH:MM
  horaSaida?: string; // HH:MM
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supervisor {
  id: string;
  pin: string;
  nome: string;
  email?: string; // Opcional para compatibilidade
  createdAt: string;
}

export interface RelatorioPonto {
  funcionario: Funcionario;
  registros: RegistroPonto[];
  totalPresencas: number;
  totalFaltas: number;
  totalAtrasos: number;
  percentualPresenca: number;
}

export interface ConfiguracaoSistema {
  horaEntradaPadrao: string;
  horaSaidaPadrao: string;
  toleranciaAtraso: number; // em minutos
  diasUteis: number[]; // 0-6 (domingo a sábado)
}

export type StatusPresenca = 'presente' | 'falta' | 'atraso';

export interface EstatisticasDia {
  data: string;
  totalFuncionarios: number;
  presentes: number;
  faltas: number;
  atrasos: number;
  percentualPresenca: number;
}

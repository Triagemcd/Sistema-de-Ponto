import { supervisorService } from './firebaseService';
import { Supervisor } from '../types';

// Sistema de autenticação por PIN (sem Firebase Auth)
export const authService = {
  async criarConta(pin: string, nome: string): Promise<Supervisor> {
    try {
      // Verificar se PIN já existe
      const supervisorExistente = await supervisorService.buscarPorPin(pin);
      if (supervisorExistente) {
        throw new Error('Este PIN já está em uso');
      }

      // Criar registro do supervisor no Firestore
      const supervisor: Omit<Supervisor, 'id' | 'createdAt'> = {
        pin,
        nome,
        email: '' // Campo vazio para compatibilidade
      };

      const supervisorId = await supervisorService.criar(supervisor);
      
      return {
        id: supervisorId,
        ...supervisor,
        createdAt: new Date().toISOString()
      };
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao criar conta');
    }
  },

  async fazerLogin(pin: string): Promise<Supervisor> {
    try {
      // Buscar supervisor por PIN
      const supervisor = await supervisorService.buscarPorPin(pin);
      if (!supervisor) {
        throw new Error('PIN incorreto');
      }

      // Salvar sessão no localStorage
      localStorage.setItem('supervisor_session', JSON.stringify(supervisor));
      
      return supervisor;
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao fazer login');
    }
  },

  async fazerLogout(): Promise<void> {
    try {
      // Remover sessão do localStorage
      localStorage.removeItem('supervisor_session');
    } catch (error: any) {
      throw new Error('Erro ao fazer logout');
    }
  },

  onAuthStateChanged(callback: (user: Supervisor | null) => void): () => void {
    // Verificar se há sessão salva
    const session = localStorage.getItem('supervisor_session');
    if (session) {
      try {
        const supervisor = JSON.parse(session);
        callback(supervisor);
      } catch (error) {
        localStorage.removeItem('supervisor_session');
        callback(null);
      }
    } else {
      callback(null);
    }

    // Retornar função de cleanup (não necessária para localStorage)
    return () => {};
  },

  getCurrentUser(): Supervisor | null {
    const session = localStorage.getItem('supervisor_session');
    if (session) {
      try {
        return JSON.parse(session);
      } catch (error) {
        localStorage.removeItem('supervisor_session');
        return null;
      }
    }
    return null;
  },

  getErrorMessage(errorCode: string): string {
    const errorMessages: { [key: string]: string } = {
      'PIN_IN_USE': 'Este PIN já está em uso',
      'INVALID_PIN': 'PIN incorreto',
      'PIN_TOO_SHORT': 'O PIN deve ter pelo menos 4 dígitos',
      'PIN_TOO_LONG': 'O PIN deve ter no máximo 8 dígitos',
      'NETWORK_ERROR': 'Erro de conexão. Verifique sua internet'
    };

    return errorMessages[errorCode] || 'Erro desconhecido';
  }
};

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Funcionario, RegistroPonto, Supervisor, EstatisticasDia } from '../types';

// Coleções
const FUNCIONARIOS_COLLECTION = 'funcionarios';
const REGISTROS_COLLECTION = 'registros';
const SUPERVISORES_COLLECTION = 'supervisores';

// Funcionários
export const funcionarioService = {
  async criar(funcionario: Omit<Funcionario, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = new Date().toISOString();
    const docRef = await addDoc(collection(db, FUNCIONARIOS_COLLECTION), {
      ...funcionario,
      createdAt: now,
      updatedAt: now
    });
    return docRef.id;
  },

  async listar(): Promise<Funcionario[]> {
    const querySnapshot = await getDocs(
      query(collection(db, FUNCIONARIOS_COLLECTION), orderBy('nome'))
    );
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Funcionario));
  },

  async buscarPorId(id: string): Promise<Funcionario | null> {
    const docRef = doc(db, FUNCIONARIOS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Funcionario;
    }
    return null;
  },

  async atualizar(id: string, dados: Partial<Funcionario>): Promise<void> {
    const docRef = doc(db, FUNCIONARIOS_COLLECTION, id);
    await updateDoc(docRef, {
      ...dados,
      updatedAt: new Date().toISOString()
    });
  },

  async excluir(id: string): Promise<void> {
    const docRef = doc(db, FUNCIONARIOS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  async buscarPorNumero(numero: string): Promise<Funcionario | null> {
    const q = query(
      collection(db, FUNCIONARIOS_COLLECTION),
      where('numero', '==', numero),
      where('ativo', '==', true)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as Funcionario;
    }
    return null;
  }
};

// Registros de Ponto
export const registroService = {
  async criar(registro: Omit<RegistroPonto, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = new Date().toISOString();
    const docRef = await addDoc(collection(db, REGISTROS_COLLECTION), {
      ...registro,
      createdAt: now,
      updatedAt: now
    });
    return docRef.id;
  },

  async listarPorData(data: string): Promise<RegistroPonto[]> {
    const q = query(
      collection(db, REGISTROS_COLLECTION),
      where('data', '==', data),
      orderBy('funcionarioNome')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as RegistroPonto));
  },

  async listarPorFuncionario(funcionarioId: string, limite?: number): Promise<RegistroPonto[]> {
    let q = query(
      collection(db, REGISTROS_COLLECTION),
      where('funcionarioId', '==', funcionarioId),
      orderBy('data', 'desc')
    );
    
    if (limite) {
      q = query(q, limit(limite));
    }
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as RegistroPonto));
  },

  async listarPorPeriodo(dataInicio: string, dataFim: string): Promise<RegistroPonto[]> {
    const q = query(
      collection(db, REGISTROS_COLLECTION),
      where('data', '>=', dataInicio),
      where('data', '<=', dataFim),
      orderBy('data', 'desc'),
      orderBy('funcionarioNome')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as RegistroPonto));
  },

  async atualizar(id: string, dados: Partial<RegistroPonto>): Promise<void> {
    const docRef = doc(db, REGISTROS_COLLECTION, id);
    await updateDoc(docRef, {
      ...dados,
      updatedAt: new Date().toISOString()
    });
  },

  async excluir(id: string): Promise<void> {
    const docRef = doc(db, REGISTROS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  async excluirTodos(): Promise<void> {
    const querySnapshot = await getDocs(collection(db, REGISTROS_COLLECTION));
    const batch = writeBatch(db);
    
    querySnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
  },

  async buscarPorFuncionarioEData(funcionarioId: string, data: string): Promise<RegistroPonto | null> {
    const q = query(
      collection(db, REGISTROS_COLLECTION),
      where('funcionarioId', '==', funcionarioId),
      where('data', '==', data)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as RegistroPonto;
    }
    return null;
  }
};

// Supervisores
export const supervisorService = {
  async criar(supervisor: Omit<Supervisor, 'id' | 'createdAt'>): Promise<string> {
    const now = new Date().toISOString();
    const docRef = await addDoc(collection(db, SUPERVISORES_COLLECTION), {
      ...supervisor,
      createdAt: now
    });
    return docRef.id;
  },

  async buscarPorEmail(email: string): Promise<Supervisor | null> {
    const q = query(
      collection(db, SUPERVISORES_COLLECTION),
      where('email', '==', email)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as Supervisor;
    }
    return null;
  },

  async buscarPorPin(pin: string): Promise<Supervisor | null> {
    const q = query(
      collection(db, SUPERVISORES_COLLECTION),
      where('pin', '==', pin)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as Supervisor;
    }
    return null;
  }
};

// Estatísticas
export const estatisticasService = {
  async obterEstatisticasDia(data: string): Promise<EstatisticasDia> {
    const funcionarios = await funcionarioService.listar();
    const funcionariosAtivos = funcionarios.filter(f => f.ativo);
    const registros = await registroService.listarPorData(data);
    
    const presentes = registros.filter(r => r.presente).length;
    const faltas = funcionariosAtivos.length - presentes;
    const atrasos = registros.filter(r => r.presente && r.horaEntrada && r.horaEntrada > '08:00').length;
    
    return {
      data,
      totalFuncionarios: funcionariosAtivos.length,
      presentes,
      faltas,
      atrasos,
      percentualPresenca: funcionariosAtivos.length > 0 ? (presentes / funcionariosAtivos.length) * 100 : 0
    };
  }
};

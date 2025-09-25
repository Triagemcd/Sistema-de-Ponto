# Sistema de Controle de Ponto

Um sistema completo de controle de ponto para funcionários, desenvolvido com React, TypeScript e Firebase.

## 🚀 Funcionalidades

### ✅ Funcionalidades Principais
- **Autenticação por PIN**: Login simples com PIN numérico (4-8 dígitos)
- **CRUD de Funcionários**: Adicionar, editar, excluir e listar funcionários
- **Controle de Ponto Diário**: Marcar presenças e faltas por funcionário
- **Personalização de Horários**: Definir horários de entrada e saída personalizados
- **Histórico Completo**: Visualizar registros de todos os dias
- **Relatórios em Excel**: Exportar dados para planilhas
- **Limpeza de Dados**: Opção para limpar registros mantendo funcionários
- **Dashboard**: Visão geral com estatísticas e alertas

### 🎯 Melhorias Implementadas
- **Interface Responsiva**: Funciona em desktop, tablet e mobile
- **Dashboard Inteligente**: Estatísticas em tempo real e comparações
- **Filtros Avançados**: Busca por nome, número, cargo e período
- **Alertas Automáticos**: Notificações para baixa presença e atrasos
- **Configurações Flexíveis**: Horários padrão e dias úteis personalizáveis
- **Exportação Detalhada**: Relatórios completos e resumidos em Excel
- **Validações**: Controle de dados e prevenção de erros
- **UX Otimizada**: Interface intuitiva e fácil de usar

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 18 + TypeScript
- **Estilização**: CSS puro com design responsivo
- **Backend**: Firebase (Firestore)
- **Hospedagem**: Firebase Hosting (plano gratuito)
- **Relatórios**: XLSX para exportação Excel
- **Ícones**: Lucide React
- **Notificações**: React Hot Toast
- **Datas**: date-fns

## 📋 Pré-requisitos

- Node.js 16+ 
- npm ou yarn
- Conta no Firebase (gratuita)

## 🔧 Instalação

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd sistema-controle-ponto
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure o Firebase**
   - Acesse [Firebase Console](https://console.firebase.google.com/)
   - Crie um novo projeto
   - Ative Authentication (Email/Password)
   - Ative Firestore Database
   - Copie as credenciais do projeto

4. **Configure as credenciais**
   - Copie `firebase.example.js` para `src/config/firebase.js`
   - Substitua as credenciais pelas do seu projeto

5. **Execute o projeto**
```bash
npm start
```

## 🔥 Configuração do Firebase

### 1. Criar Projeto
1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Digite o nome do projeto
4. Ative/desative Google Analytics conforme preferir
5. Clique em "Criar projeto"

### 2. Configurar Authentication
1. No menu lateral, clique em "Authentication"
2. Clique em "Começar"
3. Vá para a aba "Sign-in method"
4. Ative "Email/senha"
5. Clique em "Salvar"

### 3. Configurar Firestore
1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Começar no modo de teste" (para desenvolvimento)
4. Escolha a localização mais próxima
5. Clique em "Concluído"

### 4. Obter Credenciais
1. Clique na engrenagem (Configurações do projeto)
2. Vá para "Configurações do projeto"
3. Role para baixo até "Seus aplicativos"
4. Clique no ícone da web (</>)
5. Digite um nome para o app
6. Copie as credenciais do objeto `firebaseConfig`

### 5. Configurar Regras do Firestore
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir leitura/escrita apenas para usuários autenticados
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📱 Como Usar

### 1. Primeiro Acesso
1. Acesse o sistema
2. Clique em "Criar Conta"
3. Digite nome, email e senha
4. Faça login

### 2. Cadastrar Funcionários
1. Vá para "Funcionários"
2. Clique em "Adicionar Funcionário"
3. Preencha os dados (nome, número, cargo, data de admissão)
4. Salve

### 3. Marcar Ponto
1. Vá para "Controle de Ponto"
2. Selecione a data
3. Marque presença/falta para cada funcionário
4. Clique em "Horários" para personalizar horários

### 4. Gerar Relatórios
1. Vá para "Relatórios"
2. Escolha o período
3. Clique em "Gerar Relatório"
4. Clique em "Exportar Excel"

### 5. Visualizar Histórico
1. Vá para "Histórico"
2. Use os filtros para encontrar registros específicos
3. Visualize todos os dados de presença

## 🚀 Deploy no Firebase Hosting

### 1. Instalar Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Fazer Login
```bash
firebase login
```

### 3. Inicializar Projeto
```bash
firebase init hosting
```

### 4. Configurar Build
```bash
npm run build
```

### 5. Deploy
```bash
firebase deploy
```

## 📊 Estrutura do Banco de Dados

### Coleções do Firestore

#### `funcionarios`
```javascript
{
  id: string,
  nome: string,
  numero: string,
  cargo?: string,
  dataAdmissao: string,
  ativo: boolean,
  createdAt: string,
  updatedAt: string
}
```

#### `registros`
```javascript
{
  id: string,
  funcionarioId: string,
  funcionarioNome: string,
  funcionarioNumero: string,
  data: string, // YYYY-MM-DD
  presente: boolean,
  horaEntrada?: string, // HH:MM
  horaSaida?: string, // HH:MM
  observacoes?: string,
  createdAt: string,
  updatedAt: string
}
```

#### `supervisores`
```javascript
{
  id: string,
  email: string,
  nome: string,
  createdAt: string
}
```

## 🔒 Segurança

- Autenticação obrigatória para todas as operações
- Validação de dados no frontend e backend
- Regras de segurança do Firestore configuradas
- Senhas criptografadas pelo Firebase Auth

## 📈 Limites do Plano Gratuito

### Firebase (Plano Spark - Gratuito)
- **Firestore**: 1GB de armazenamento, 50K leituras/dia, 20K escritas/dia
- **Authentication**: Ilimitado
- **Hosting**: 10GB de armazenamento, 10GB de transferência/mês

### Estimativa de Uso
- **~100 funcionários**: ~30 dias de registros
- **~50 funcionários**: ~60 dias de registros
- **~20 funcionários**: ~150 dias de registros

## 🐛 Solução de Problemas

### Erro de Conexão
- Verifique se as credenciais do Firebase estão corretas
- Confirme se o projeto está ativo no Firebase Console

### Erro de Permissão
- Verifique as regras do Firestore
- Confirme se a autenticação está ativa

### Erro de Build
- Execute `npm install` novamente
- Verifique se todas as dependências estão instaladas

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte, entre em contato através de:
- Email: seu-email@exemplo.com
- Issues do GitHub

---

**Desenvolvido com ❤️ para facilitar o controle de ponto de funcionários**

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Key, Hash } from 'lucide-react';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [pin, setPin] = useState('');
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validações
    if (pin.length < 4) {
      toast.error('O PIN deve ter pelo menos 4 dígitos');
      setLoading(false);
      return;
    }

    if (pin.length > 8) {
      toast.error('O PIN deve ter no máximo 8 dígitos');
      setLoading(false);
      return;
    }

    if (!/^\d+$/.test(pin)) {
      toast.error('O PIN deve conter apenas números');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await login(pin);
        toast.success('Login realizado com sucesso!');
      } else {
        if (!nome.trim()) {
          toast.error('Nome é obrigatório');
          setLoading(false);
          return;
        }
        await register(pin, nome);
        toast.success('Conta criada com sucesso!');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <Key className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {isLogin ? 'Digite seu PIN' : 'Crie sua conta'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sistema de Controle de Ponto
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="nome" className="form-label">
                  Nome Completo
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  required={!isLogin}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="form-input"
                  placeholder="Digite seu nome completo"
                />
              </div>
            )}
            
            <div>
              <label htmlFor="pin" className="form-label">
                PIN de Acesso
              </label>
              <div className="relative">
                <input
                  id="pin"
                  name="pin"
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  className="form-input pl-10"
                  placeholder="Digite seu PIN (4-8 dígitos)"
                  maxLength={8}
                />
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Use apenas números (4 a 8 dígitos)
              </p>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="spinner w-5 h-5"></div>
              ) : (
                <>
                  <Key className="w-4 h-4 mr-2" />
                  {isLogin ? 'Entrar' : 'Criar Conta'}
                </>
              )}
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setPin('');
                setNome('');
              }}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              {isLogin 
                ? 'Não tem uma conta? Crie uma aqui' 
                : 'Já tem uma conta? Faça login aqui'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

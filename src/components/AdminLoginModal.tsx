import React, { useState } from "react";
import { Lock, Key, ShieldCheck, X, AlertCircle, Eye, EyeOff } from "lucide-react";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export default function AdminLoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
}: AdminLoginModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultPassword = "Baruchy030913$";
    const storedPassword = localStorage.getItem("baruchy_admin_password") || defaultPassword;
    
    const inputTrimmed = password.trim();
    const isValid =
      inputTrimmed === storedPassword ||
      inputTrimmed.toLowerCase() === storedPassword.toLowerCase() ||
      inputTrimmed === defaultPassword ||
      inputTrimmed.toLowerCase() === defaultPassword.toLowerCase();

    if (isValid) {
      if (!localStorage.getItem("baruchy_admin_password")) {
        localStorage.setItem("baruchy_admin_password", defaultPassword);
      }
      setError("");
      setPassword("");
      onLoginSuccess();
      onClose();
    } else {
      setError("Senha incorreta.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0e0e0e] border border-amber-950/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-gray-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 p-2 rounded-full transition-colors cursor-pointer"
          title="Fechar"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#e27826]/10 border border-[#e27826]/30 text-[#e27826] flex items-center justify-center mb-4 shadow-lg">
            <Lock size={28} />
          </div>
          <h3 className="font-serif text-2xl font-bold text-white mb-1">
            Área do Administrador
          </h3>
          <p className="text-xs text-gray-400 font-light">
            Acesso exclusivo para gerenciar fotos, logo e plano de fundo do site.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              Senha de Administrador
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Digite sua senha..."
                className="w-full bg-zinc-900 border border-zinc-700 focus:border-[#e27826] text-white px-4 py-3.5 pr-11 rounded-xl text-sm focus:outline-none transition-all placeholder:text-zinc-600"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && (
              <p className="text-red-400 text-xs mt-2 flex items-center gap-1.5 font-medium">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg hover:shadow-orange-950/40 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            <ShieldCheck size={16} />
            <span>Entrar como Administrador</span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-zinc-800/80 text-center">
          <p className="text-[11px] text-zinc-500 font-light">
            Os visitantes comuns (clientes) verão o site limpo, sem botões de alteração.
          </p>
        </div>
      </div>
    </div>
  );
}

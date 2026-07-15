import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, Mail, Lock, Sparkles } from 'lucide-react';

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    if (password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.');
      setSubmitting(false);
      return;
    }

    if (mode === 'signup') {
      const { error } = await signUp(email, password);
      if (error) setError(error);
      else setInfo('회원가입 완료! 자동으로 로그인되었습니다.');
    } else {
      const { error } = await signIn(email, password);
      if (error) setError('이메일 또는 비밀번호를 확인해 주세요.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center p-4 text-[#191919]">
      <div className="w-full max-w-md rounded-[24px] border border-[#d9d4cc] bg-white/90 shadow-[0_16px_40px_rgba(31,29,25,0.07)] backdrop-blur">
        <div className="px-8 pt-8 pb-6 text-center border-b border-[#d9d4cc]">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#2f6754] mb-4 shadow-lg">
            <CheckSquare className="w-8 h-8 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="font-['Cormorant_Garamond'] text-[42px] font-semibold tracking-[0.08em]">Todo Flow</h1>
          <p className="mt-2 text-sm text-[#756f67] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#2f6754]" />
            <span>할 일 관리를 더 스마트하게</span>
          </p>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#d9d4cc] bg-[#f0ede7] p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError(null); setInfo(null); }}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-[#191919] text-white'
                  : 'text-[#756f67] hover:text-[#191919]'
              }`}
            >
              로그인
            </button>
            <button
              onClick={() => { setMode('signup'); setError(null); setInfo(null); }}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-[#191919] text-white'
                  : 'text-[#756f67] hover:text-[#191919]'
              }`}
            >
              회원가입
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.1em] text-[#756f67] mb-2">이메일</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#756f67]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-11 pr-4 py-3 border-0 border-b border-[#aaa39a] bg-transparent text-[#191919] placeholder-[#756f67] focus:outline-none focus:border-[#191919]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-[0.1em] text-[#756f67] mb-2">비밀번호</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#756f67]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-11 pr-4 py-3 border-0 border-b border-[#aaa39a] bg-transparent text-[#191919] placeholder-[#756f67] focus:outline-none focus:border-[#191919]"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-[#d8aaa5] bg-[#f8e8e6] px-4 py-2.5 text-sm text-[#833931]">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-lg border border-[#cfe3d8] bg-[#e7f1ec] px-4 py-2.5 text-sm text-[#234c3e]">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg border border-[#191919] bg-[#191919] py-3 font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Brain, User, Lock, Eye, EyeOff } from 'lucide-react';

import { loginSchema, type LoginFormData } from '../features/auth/loginSchema';
import { useQuizStore } from '../store/quizStore';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';


export default function LoginPage() {
  const navigate = useNavigate();
  const user = useQuizStore((state) => state.user);
  const setUser = useQuizStore((state) => state.setUser);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/quiz', { replace: true });
    }
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    setUser({
      username: data.username,
      loginAt: new Date().toISOString(),
    });

    navigate('/quiz', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative overflow-hidden">
      {/* Header*/}
      <div className="absolute top-0 left-0 w-full h-14 bg-canvas border-b border-hairline flex items-center px-6 justify-between z-20">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="font-sans font-bold text-lg tracking-tight text-ink">LahKuizzz</span>
        </div>
      </div>
      {/* Main Content (Card)*/}
      <div className="w-full max-w-md bg-block-lilac border border-primary/10 rounded-lg p-8 sm:p-10 animate-scale-in relative z-10 mt-14 shadow-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-canvas border border-hairline rounded-full mb-3 text-ink">
            <Brain className="w-6 h-6" />
          </div>
          <h1 className="font-sans text-3xl font-extrabold text-ink mb-1 tracking-tight">
            LahKuizzz
          </h1>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="block font-mono text-xs uppercase tracking-[0.54px] text-ink mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-ink/40">
                <User className="w-4 h-4" />
              </div>
              <input
                id="username"
                type="text"
                placeholder="Masukkan username"
                className={cn(
                  'w-full pl-10 pr-4 py-3 rounded-md',
                  'bg-canvas border border-hairline text-ink placeholder-ink/30',
                  'font-sans text-sm transition-all duration-200',
                  'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary',
                  errors.username && 'border-accent-magenta focus:border-accent-magenta focus:ring-accent-magenta',
                )}
                {...register('username')}
              />
            </div>
            {errors.username && (
              <p className="mt-1.5 font-mono text-xs text-accent-magenta">
                {errors.username.message}
              </p>
            )}
          </div>
          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block font-mono text-xs uppercase tracking-[0.54px] text-ink mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-ink/40">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan password"
                className={cn(
                  'w-full pl-10 pr-12 py-3 rounded-md',
                  'bg-canvas border border-hairline text-ink placeholder-ink/30',
                  'font-sans text-sm transition-all duration-200',
                  'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary',
                  errors.password && 'border-accent-magenta focus:border-accent-magenta focus:ring-accent-magenta',
                )}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-ink/40 hover:text-ink/75 transition-colors focus:outline-none"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 font-mono text-xs text-accent-magenta">
                {errors.password.message}
              </p>
            )}
          </div>
          {/* Action Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            isLoading={isSubmitting}
          >
            Masuk
          </Button>
        </form>
        {/* Footer */}
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.6px] text-ink/40 mt-8">
          Coded By MuzirO - LahKuizzz - Open Trivia Database
        </p>
      </div>
    </div>
  );
}

import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

export default function LoginPage() {
  const { loginAsync, isLoggingIn } = useAuth();
  const { register, handleSubmit, formState: { errors }, setError } = useForm();

  const onSubmit = async (data) => {
    try {
      await loginAsync(data);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Login failed';
      setError('root', { message: msg });
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black text-white font-orbitron mb-2">Welcome Back</h1>
        <p className="text-gray-500 font-inter text-sm">Log in to your Redence Arena account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>}
          {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
          {...register('password', { required: 'Password is required' })}
        />

        {errors.root && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-900/20 border border-red-500/50 text-red-400 text-sm px-4 py-3 rounded-xl font-inter"
          >
            {errors.root.message}
          </motion.div>
        )}

        <Button type="submit" loading={isLoggingIn} className="w-full justify-center py-3 text-base">
          Log In
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-500 font-inter text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-medium">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  );
}

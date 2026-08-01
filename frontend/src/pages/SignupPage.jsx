import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

export default function SignupPage() {
  const { registerAsync, isRegistering } = useAuth();
  const { register, handleSubmit, formState: { errors }, watch, setError } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      await registerAsync({ name: data.name, email: data.email, password: data.password });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed';
      setError('root', { message: msg });
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black text-white font-orbitron mb-2">Create Account</h1>
        <p className="text-gray-500 font-inter text-sm">Join Redence Arena and start playing</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Name"
          placeholder="Your name"
          error={errors.name?.message}
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
          {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
        />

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
          placeholder="Min. 6 characters"
          error={errors.password?.message}
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
          {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })}
        />

        <Input
          label="Confirm Password"
          type="password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (v) => v === password || 'Passwords do not match',
          })}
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

        <Button type="submit" loading={isRegistering} className="w-full justify-center py-3 text-base">
          Create Account
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-500 font-inter text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

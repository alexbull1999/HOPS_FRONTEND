import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Login() {
  const { login, loading, error } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-6">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="text-sm text-gray-600">Use your Microsoft account to continue.</p>
        <ErrorMessage>{error?.message || error}</ErrorMessage>
        <button
          onClick={login}
          disabled={loading}
          className="w-full rounded-md bg-blue-600 text-white py-2 px-4 hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Redirecting…' : 'Sign in with Microsoft'}
        </button>
      </div>
    </div>
  );
}

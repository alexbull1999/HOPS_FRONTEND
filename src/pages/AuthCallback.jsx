import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    // The redirect has already been handled in main.jsx
    // Just navigate to dashboard
    navigate('/dashboard', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 w-full">
      <div className="w-full max-w-md space-y-4">
        <div className="text-gray-700">Completing sign-in…</div>
      </div>
    </div>
  );
}

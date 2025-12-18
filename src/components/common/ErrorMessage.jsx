export default function ErrorMessage({ children }) {
  if (!children) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm font-medium shadow-xs">
      {typeof children === 'string' ? children : String(children)}
    </div>
  );
}

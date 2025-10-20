export default function ErrorMessage({ children }) {
  if (!children) return null;
  return (
    <div className="rounded-md border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">
      {typeof children === 'string' ? children : String(children)}
    </div>
  );
}

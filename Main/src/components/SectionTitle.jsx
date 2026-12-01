function SectionTitle({ children, bar = "bg-red-600" }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className={`h-6 w-1 rounded ${bar}`} />
      <h2 className="text-2xl font-bold">{children}</h2>
    </div>
  );
}

export default SectionTitle;

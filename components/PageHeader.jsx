export default function PageHeader({ title, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
      <div>
        <h1 className="text-4xl font-black tracking-[-1px]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm font-bold leading-7 text-gray-500">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

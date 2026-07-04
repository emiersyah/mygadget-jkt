"use client";

export default function Modal({ open, onClose, title, description, children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/50 px-4 py-6">
      <div className="mx-auto flex min-h-full w-full max-w-5xl items-start justify-center">
        <div className="w-full rounded-[28px] bg-white shadow-2xl">
          <div className="sticky top-0 z-10 rounded-t-[28px] border-b border-gray-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  {title}
                </h2>

                {description && (
                  <p className="mt-2 text-sm font-bold leading-6 text-gray-500">
                    {description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-gray-100 px-4 py-2 text-sm font-black text-gray-700 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="max-h-[75vh] overflow-y-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
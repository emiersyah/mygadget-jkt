"use client";

export default function PublicFooter({ settings }) {
  const storeName = settings?.store_name || "mygadget.jkt";

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="rounded-[32px] border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
            <div>
              <div className="flex items-center gap-4">
                {settings?.logo_url ? (
                  <img
                    src={settings.logo_url}
                    alt={storeName}
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black text-lg font-black text-white">
                    MG
                  </div>
                )}

                <div>
                  <h2 className="text-2xl font-black text-gray-900">
                    {storeName}
                  </h2>

                  <p className="mt-1 text-sm font-bold text-gray-400">
                    iPhone Online Store
                  </p>
                </div>
              </div>

              <p className="mt-6 max-w-3xl text-sm font-bold leading-7 text-gray-500">
                {settings?.footer_text ||
                  "iPhone second trusted, ready stock, pre-order, tuker tambah, dan jual iPhone dengan proses yang simpel dan jelas."}
              </p>
            </div>

            <div className="rounded-[28px] bg-gray-50 p-5">
              <h3 className="text-lg font-black text-gray-900">Kontak</h3>

              <div className="mt-4 grid gap-4">
                {settings?.whatsapp_admin ? (
                  <a
                    href={`https://wa.me/${settings.whatsapp_admin}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[22px] border border-gray-200 bg-white p-4 transition hover:bg-gray-100"
                  >
                    <p className="text-xs font-black uppercase text-gray-400">
                      WhatsApp
                    </p>

                    <p className="mt-1 break-words text-sm font-black text-gray-900">
                      {settings.whatsapp_admin}
                    </p>
                  </a>
                ) : (
                  <div className="rounded-[22px] border border-gray-200 bg-white p-4">
                    <p className="text-xs font-black uppercase text-gray-400">
                      WhatsApp
                    </p>

                    <p className="mt-1 text-sm font-bold text-gray-500">
                      Belum diatur admin.
                    </p>
                  </div>
                )}

                {settings?.instagram_url ? (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[22px] border border-gray-200 bg-white p-4 transition hover:bg-gray-100"
                  >
                    <p className="text-xs font-black uppercase text-gray-400">
                      Instagram
                    </p>

                    <p className="mt-1 break-words text-sm font-black text-gray-900">
                      {settings?.instagram_username || "Instagram"}
                    </p>
                  </a>
                ) : (
                  <div className="rounded-[22px] border border-gray-200 bg-white p-4">
                    <p className="text-xs font-black uppercase text-gray-400">
                      Instagram
                    </p>

                    <p className="mt-1 text-sm font-bold text-gray-500">
                      Belum diatur admin.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-5">
            <p className="text-xs font-bold text-gray-400">
              {settings?.copyright_text ||
                `© 2026 ${storeName}. All rights reserved.`}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
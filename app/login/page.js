"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PublicLayout from "@/components/PublicLayout";
import { supabase } from "@/lib/supabaseClient";
import PublicContainer from "@/components/PublicContainer";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function login(e) {
    e.preventDefault();
    setError("");

    const form = Object.fromEntries(new FormData(e.currentTarget).entries());

    const { data } = await supabase
      .from("users_internal")
      .select("*")
      .eq("username", form.username)
      .eq("password", form.password)
      .single();

    if (!data) {
      setError("Username atau password salah.");
      return;
    }

    if (data.status === "Non-aktif") {
      setError("Akun kamu non-aktif. Hubungi admin.");
      return;
    }

    localStorage.setItem("mygadget_user", JSON.stringify(data));

    await supabase
      .from("activity_logs")
      .insert({
        user_id: data.id,
        user_name: data.name,
        role: data.role,
        activity: "Login",
        detail: `${data.name} login ke sistem`
      });

    if (data.role === "Admin") router.push("/admin");
    else router.push("/employee");
  }

  return (
    <PublicLayout>
      <PublicContainer> 
      <section className="mx-auto max-w-md px-6 py-14">
        <div className="card">
          <div className="mb-7 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-black font-black text-white">
              M
            </div>
            <h1 className="mt-4 text-3xl font-black">mygadget.jkt</h1>
          </div>

          {error && (
            <div className="mb-5 rounded-[18px] border border-red-200 bg-red-100 p-4 text-sm font-black text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={login}>
            <label className="label">Username</label>
            <input className="input" name="username" required />

            <label className="label mt-5">Password</label>
            <input className="input" name="password" type="password" required />

            <button className="btn-primary mt-6 w-full">Login</button>
          </form>

          <p className="mt-5 text-center text-xs font-black text-gray-500">
            Halaman ini hanya untuk internal mygadget.jkt
          </p>
        </div>
      </section>
      </PublicContainer>
    </PublicLayout>
  );
}

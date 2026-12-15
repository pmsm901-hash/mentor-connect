"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage(){

    const router=useRouter();

    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");

    const handleLogin=async(e:React.FromEvent)=>{
        e.preventDefault();
        setLoading(true);
        setError("");

        const {error}=await supabase.auth.signInWithPassword({email,password});
        setLoading(false);

        if(error)
        {
            setError(error.message);
            return;
        }
        else
        {
            router.push("/dashboard");
        }
    }
    return(
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
 <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

                <h1 className="text-3xl font-bold text-center text-blue-600 mb-2">
                    MentorConnect
                </h1>

                <p className="text-center text-gray-500 mb-6">
                    Login to your account
                </p>

                <form onSubmit={handleLogin} className="space-y-4">

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border p-3 rounded-lg text-gray-900"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full border p-3 rounded-lg text-gray-900"
                    />

                    {error && (
                        <p className="text-red-500 text-sm">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="text-center mt-5 text-gray-600">
                    Don't have an account?{" "}
                    <Link href="/register" className="text-blue-600 font-semibold">
                        Register
                    </Link>
                </p>

            </div>
    </div>
    )
}
"use client"

import { loginSchema } from "@/lib/validations/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {z} from "zod";


type LoginFormData = z.infer<typeof loginSchema>



export default function LoginPage() {

const {register,handleSubmit, formState:{errors} } = useForm<LoginFormData>({
  resolver:zodResolver(loginSchema)
})

 const onSubmit = (data: LoginFormData) => {
    console.log(data);
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border p-6">
        <h1 className="mb-6 text-center text-3xl font-bold">
          Welcome Back
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block">Email Address</label>
            <input
            {...register("email")}
              type="email"
              placeholder="Enter your email"
              className="w-full rounded border p-3"
            />
            {errors.email && (
                     <p className="mt-1 text-sm text-red-500" >{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block">Password</label>
            <input
            {...register("password")}
              type="password"
              placeholder="Enter your password"
              className="w-full rounded border p-3"
            />

             {errors.password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded bg-black p-3 text-white"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          Don't have an account?{" "}
          <a href="/register" className="font-semibold underline">
            Register
          </a>
        </p>
      </div>
    </main>
  );
}

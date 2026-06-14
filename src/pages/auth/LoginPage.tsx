import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, SquareStack } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { login, getMe } from "../../api/auth";
import { useAuthStore } from "../../store/auth.store";
import { loginSchema } from "../../lib/validators";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

type LoginValues = { email: string; password: string };

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setToken, setUser } = useAuthStore();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    try {
      const token = await login(values.email, values.password);
      setToken(token.access_token);
      setUser(await getMe());
      toast.success("Sesion iniciada");
      navigate({ to: "/dashboard" });
    } catch {
      toast.error("Credenciales incorrectas");
    }
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-slate-100 px-5 text-slate-900">
      <div className="absolute bottom-0 left-0 right-0 text-slate-200">
        <svg viewBox="0 -100 1440 320" aria-hidden="true"><path fill="currentColor" d="M0,96L26.7,112C53.3,128,107,160,160,181.3C213.3,203,267,213,320,192C373.3,171,427,117,480,122.7C533.3,128,587,192,640,229.3C693.3,267,747,277,800,245.3C853.3,213,907,139,960,138.7C1013.3,139,1067,213,1120,224C1173.3,235,1227,181,1280,154.7C1333.3,128,1387,128,1413,128L1440,128L1440,320L0,320Z" /></svg>
      </div>
      <div className="relative w-full max-w-xl py-6">
        <div className="mb-6 text-center">
          <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            <SquareStack className="size-8 rotate-90 text-indigo-500" />
            CRM PYMES
          </h1>
          <p className="font-medium text-slate-600">Ingresa para gestionar ventas, empresas y cotizaciones</p>
        </div>
        <div className="rounded border border-slate-200 bg-white p-6 shadow-sm lg:p-10">
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <label className="block space-y-1">
              <span className="font-medium text-slate-700">Email</span>
              <Input type="email" placeholder="correo@empresa.com" {...register("email")} />
              {errors.email ? <span className="text-sm text-red-600">{errors.email.message}</span> : null}
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-slate-700">Contrasena</span>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} placeholder="Tu contrasena" className="pr-11" {...register("password")} />
                <button type="button" className="absolute right-3 top-2.5 text-slate-400" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password ? <span className="text-sm text-red-600">{errors.password.message}</span> : null}
            </label>
            <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Ingresando..." : "Iniciar sesion"}</Button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-slate-600">{new Date().getFullYear()} &copy; Bemantis CRM</p>
      </div>
    </div>
  );
}

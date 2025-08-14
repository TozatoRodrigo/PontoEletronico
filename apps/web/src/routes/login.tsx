"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Eye, EyeOff, Clock, Shield, MapPin, BarChart3, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { Ripple } from "@/components/magicui/ripple";
import { MagicCard } from "@/components/magicui/magic-card";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Meteors } from "@/components/magicui/meteors";
import { GridPattern } from "@/components/magicui/grid-pattern";
import SparklesText from "@/components/magicui/sparkles-text";
import NumberTicker from "@/components/magicui/number-ticker";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      // Simular login
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log("Login:", data);

      // Mock authentication - simulate successful login
      const mockUser = {
        uid: "mock-user-id",
        email: data.email,
        displayName: data.email.split('@')[0],
        photoURL: null
      };

      // Simular que o usuário foi autenticado
      // Em uma implementação real, isso seria feito pelo Firebase
      window.localStorage.setItem('mockUser', JSON.stringify(mockUser));

      // Recarregar a página para simular mudança de estado de auth
      window.location.reload();

    } catch (error) {
      console.error("Erro no login:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: Clock,
      title: "Controle de Ponto",
      description: "Registre entrada, saída e pausas com precisão",
      stat: 99.9,
      statLabel: "% Precisão"
    },
    {
      icon: MapPin,
      title: "Geolocalização",
      description: "Verificação automática de localização",
      stat: 50,
      statLabel: "m Raio"
    },
    {
      icon: BarChart3,
      title: "Relatórios",
      description: "Acompanhe suas horas trabalhadas",
      stat: 24,
      statLabel: "h Análise"
    },
    {
      icon: Shield,
      title: "Segurança",
      description: "Seus dados protegidos e seguros",
      stat: 256,
      statLabel: "bit SSL"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <GridPattern
          squares={[
            [4, 4], [5, 1], [8, 2], [5, 3], [5, 5], [10, 10], [12, 15], [15, 10], [10, 15], [8, 8], [12, 4], [3, 9]
          ]}
          className="[mask-image:radial-gradient(800px_circle_at_center,white,transparent)] opacity-20"
        />
        <Meteors number={40} />
      </div>

      {/* Left Side - Features */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-cyan-600/20 backdrop-blur-sm" />
        <Ripple />
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <div className="mb-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <SparklesText
                text="Ponto Eletrônico"
                className="text-6xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent"
                colors={{
                  first: "#9E7AFF",
                  second: "#FE8BBB",
                }}
                sparklesCount={20}
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <AnimatedGradientText className="text-2xl text-slate-300 mb-6">
                Sistema Inteligente de Gestão de Tempo
              </AnimatedGradientText>
              <p className="text-lg text-slate-400 leading-relaxed">
                Revolucione o controle de ponto da sua empresa com tecnologia de ponta, 
                interface moderna e recursos avançados de análise.
              </p>
            </motion.div>
        </div>

          <div className="grid grid-cols-1 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.15, duration: 0.8 }}
                className="relative"
              >
                <MagicCard
                  className="p-6 bg-slate-800/30 backdrop-blur-lg border-slate-700/50"
                  gradientColor="#1a1a2e"
                  gradientFrom="#9E7AFF"
                  gradientTo="#FE8BBB"
                  gradientSize={250}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="flex-shrink-0">
                        <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500">
                          <feature.icon className="h-6 w-6 text-white" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-slate-300 text-sm">
                          {feature.description}
                        </p>
            </div>
          </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-purple-400">
                        <NumberTicker 
                          value={feature.stat} 
                          delay={0.8 + index * 0.2}
                          decimalPlaces={feature.title === "Controle de Ponto" ? 1 : 0}
                />
              </div>
                      <div className="text-xs text-slate-400">
                        {feature.statLabel}
                      </div>
                    </div>
                  </div>
                </MagicCard>
              </motion.div>
            ))}
            </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-purple-500/30"
          >
            <div className="flex items-center space-x-3 mb-3">
              <Zap className="h-5 w-5 text-yellow-400" />
              <span className="text-white font-semibold">Tecnologia Avançada</span>
            </div>
            <p className="text-slate-300 text-sm">
              Powered by React, TypeScript, Firebase e Magic UI para uma experiência única.
            </p>
          </motion.div>
              </div>
            </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="relative">
            <MagicCard
              className="shadow-2xl bg-slate-900/90 backdrop-blur-xl border-slate-700/50"
              gradientColor="#1a1a2e"
              gradientFrom="#9E7AFF"
              gradientTo="#FE8BBB"
              gradientSize={400}
            >
              <BorderBeam 
                duration={12} 
                size={250}
                colorFrom="#9E7AFF"
                colorTo="#FE8BBB"
                borderWidth={2}
              />
              
              <CardHeader className="text-center pb-8 relative">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                  className="flex items-center justify-center mb-6"
                >
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>
                </motion.div>
                
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                  Bem-vindo de volta!
                </CardTitle>
                <p className="text-slate-400 text-lg">
                  Entre em sua conta para continuar
                </p>
              </CardHeader>
              
              <CardContent className="relative">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7, duration: 0.6 }}
                    className="space-y-2"
                  >
                    <Label htmlFor="email" className="text-slate-300 font-medium">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      className="h-12 bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-300"
                      {...register("email")}
                    />
                    {errors.email && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-400"
                      >
                        {errors.email.message}
                      </motion.p>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="space-y-2"
                  >
                    <Label htmlFor="password" className="text-slate-300 font-medium">
                      Senha
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Sua senha"
                        className="h-12 pr-12 bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-300"
                        {...register("password")}
                      />
              <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
              </button>
            </div>
                    {errors.password && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-400"
                      >
                        {errors.password.message}
                      </motion.p>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9, duration: 0.6 }}
                    className="pt-6"
                  >
                    <ShimmerButton
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Entrando...</span>
                        </div>
                      ) : (
                        "Entrar no Sistema"
                      )}
                    </ShimmerButton>
                  </motion.div>
                </form>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.6 }}
                  className="mt-8 text-center"
                >
                  <p className="text-sm text-slate-400">
                    Esqueceu sua senha?{" "}
                    <a href="#" className="text-purple-400 hover:text-purple-300 hover:underline font-medium transition-colors">
                      Recuperar senha
                    </a>
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Protegido por criptografia de ponta
                  </p>
                </motion.div>
              </CardContent>
            </MagicCard>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
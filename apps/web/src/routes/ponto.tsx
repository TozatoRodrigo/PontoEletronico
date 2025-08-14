import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Clock, 
  MapPin, 
  Calendar, 
  User, 
  CheckCircle, 
  XCircle,
  Play,
  Pause,
  RotateCcw,
  Wifi,
  WifiOff,
  Camera,
  Zap,
  TrendingUp,
  Timer
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { Ripple } from "@/components/magicui/ripple";
import { MagicCard } from "@/components/magicui/magic-card";
import { BorderBeam } from "@/components/magicui/border-beam";
import { GridPattern } from "@/components/magicui/grid-pattern";
import NumberTicker from "@/components/magicui/number-ticker";
import SparklesText from "@/components/magicui/sparkles-text";
import { cn } from "@/lib/utils";
import { formatTime, formatDate } from "@/lib/utils";

interface PunchRecord {
  id: string;
  type: 'entrada' | 'saida' | 'pausa_inicio' | 'pausa_fim';
  timestamp: Date;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  photo?: string;
}

export default function Ponto() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [workStatus, setWorkStatus] = useState<'fora' | 'trabalhando' | 'pausa'>('fora');
  const [punchRecords, setPunchRecords] = useState<PunchRecord[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [workStartTime, setWorkStartTime] = useState<Date | null>(null);
  const [pauseStartTime, setPauseStartTime] = useState<Date | null>(null);
  const [totalWorkedTime, setTotalWorkedTime] = useState(0);
  const [totalPauseTime, setTotalPauseTime] = useState(0);

  // Mock user data
  const user = {
    name: "João Silva",
    email: "joao.silva@empresa.com",
    avatar: undefined,
    position: "Desenvolvedor Frontend"
  };

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address: "Escritório Principal - São Paulo, SP"
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocation({
            lat: -23.550520,
            lng: -46.633308,
            address: "São Paulo, SP (Aproximado)"
          });
        }
      );
    }
  }, []);

  // Calculate worked time
  useEffect(() => {
    if (workStatus === 'trabalhando' && workStartTime) {
      const timer = setInterval(() => {
        const now = new Date();
        const worked = Math.floor((now.getTime() - workStartTime.getTime()) / 1000);
        setTotalWorkedTime(worked);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [workStatus, workStartTime]);

  // Calculate pause time
  useEffect(() => {
    if (workStatus === 'pausa' && pauseStartTime) {
      const timer = setInterval(() => {
        const now = new Date();
        const paused = Math.floor((now.getTime() - pauseStartTime.getTime()) / 1000);
        setTotalPauseTime(paused);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [workStatus, pauseStartTime]);

  const handlePunch = async (type: PunchRecord['type']) => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newRecord: PunchRecord = {
        id: Date.now().toString(),
        type,
        timestamp: new Date(),
        location: location || undefined,
      };

      setPunchRecords(prev => [newRecord, ...prev]);

      // Update work status
      switch (type) {
        case 'entrada':
          setWorkStatus('trabalhando');
          setWorkStartTime(new Date());
          break;
        case 'saida':
          setWorkStatus('fora');
          setWorkStartTime(null);
          setPauseStartTime(null);
          break;
        case 'pausa_inicio':
          setWorkStatus('pausa');
          setPauseStartTime(new Date());
          break;
        case 'pausa_fim':
          setWorkStatus('trabalhando');
          setPauseStartTime(null);
          break;
      }
    } catch (error) {
      console.error("Error recording punch:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: typeof workStatus) => {
    switch (status) {
      case 'trabalhando': return 'from-green-500 to-emerald-600';
      case 'pausa': return 'from-yellow-500 to-orange-600';
      case 'fora': return 'from-gray-500 to-slate-600';
    }
  };

  const getStatusText = (status: typeof workStatus) => {
    switch (status) {
      case 'trabalhando': return 'Trabalhando';
      case 'pausa': return 'Em Pausa';
      case 'fora': return 'Fora do Expediente';
    }
  };

  const getNextAction = () => {
    switch (workStatus) {
      case 'fora': return { type: 'entrada' as const, label: 'Iniciar Expediente', icon: Play };
      case 'trabalhando': return { type: 'pausa_inicio' as const, label: 'Iniciar Pausa', icon: Pause };
      case 'pausa': return { type: 'pausa_fim' as const, label: 'Finalizar Pausa', icon: Play };
    }
  };

  const nextAction = getNextAction();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <GridPattern
          squares={[
            [2, 2], [4, 6], [6, 2], [8, 8], [10, 4], [12, 12], [14, 6], [16, 16]
          ]}
          className="[mask-image:radial-gradient(600px_circle_at_center,white,transparent)] opacity-10"
        />
        </div>

      <div className="relative z-10 container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
          <div>
              <SparklesText
                text="Ponto Eletrônico"
                className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
                colors={{
                  first: "#9E7AFF",
                  second: "#FE8BBB",
                }}
                sparklesCount={12}
              />
              <p className="text-slate-400 text-lg mt-2">
                Sistema inteligente de controle de ponto
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant={isOnline ? "default" : "destructive"} className="flex items-center space-x-1">
                {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                <span>{isOnline ? "Online" : "Offline"}</span>
              </Badge>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Clock Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <MagicCard
              className="p-8 bg-slate-900/80 backdrop-blur-xl border-slate-700/50 relative overflow-hidden"
              gradientColor="#1a1a2e"
              gradientFrom="#9E7AFF"
              gradientTo="#FE8BBB"
              gradientSize={500}
            >
              <BorderBeam 
                duration={15} 
                size={300}
                colorFrom="#9E7AFF"
                colorTo="#FE8BBB"
                borderWidth={1}
              />
              <Ripple />

              <div className="relative z-10">
                <div className="text-center mb-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                    className="text-6xl font-mono font-bold text-white mb-4"
                  >
                    {formatTime(currentTime)}
                  </motion.div>
                  <div className="text-xl text-slate-300 mb-6">
                    {formatDate(currentTime)}
        </div>
        
                  <div className="flex items-center justify-center mb-8">
                    <Badge 
                      className={cn(
                        "px-6 py-2 text-lg font-semibold bg-gradient-to-r text-white",
                        getStatusColor(workStatus)
                      )}
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span>{getStatusText(workStatus)}</span>
                      </div>
                    </Badge>
          </div>
      </div>
      
                {/* Action Buttons */}
                <div className="flex flex-col space-y-4">
                  <ShimmerButton
                    onClick={() => handlePunch(nextAction.type)}
                    disabled={isLoading}
                    className="w-full h-16 text-xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processando...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3">
                        <nextAction.icon className="h-6 w-6" />
                        <span>{nextAction.label}</span>
        </div>
      )}
                  </ShimmerButton>

                  {workStatus !== 'fora' && (
                    <Button
                      onClick={() => handlePunch('saida')}
                      variant="outline"
                      disabled={isLoading}
                      className="h-12 text-lg border-red-500 text-red-400 hover:bg-red-500/10"
                    >
                      <RotateCcw className="h-5 w-5 mr-2" />
                      Finalizar Expediente
                    </Button>
                  )}
                </div>
              </div>
            </MagicCard>
          </motion.div>

          {/* Stats Cards */}
          <div className="space-y-6">
            {/* User Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <MagicCard
                className="p-6 bg-slate-900/80 backdrop-blur-xl border-slate-700/50"
                gradientColor="#1a1a2e"
                gradientFrom="#9E7AFF"
                gradientTo="#FE8BBB"
              >
                <div className="flex items-center space-x-4">
                  <Avatar className="h-16 w-16 border-2 border-purple-400">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg font-semibold">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-white text-lg">{user.name}</h3>
                    <p className="text-slate-400">{user.position}</p>
                    <p className="text-slate-500 text-sm">{user.email}</p>
                  </div>
                </div>
              </MagicCard>
            </motion.div>

            {/* Time Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <MagicCard
                className="p-6 bg-slate-900/80 backdrop-blur-xl border-slate-700/50"
                gradientColor="#1a1a2e"
                gradientFrom="#9E7AFF"
                gradientTo="#FE8BBB"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Timer className="h-5 w-5 text-green-400" />
                      <span className="text-slate-300">Tempo Trabalhado</span>
                    </div>
                    <div className="text-2xl font-mono font-bold text-green-400">
                      {formatDuration(totalWorkedTime)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Pause className="h-5 w-5 text-yellow-400" />
                      <span className="text-slate-300">Tempo de Pausa</span>
                    </div>
                    <div className="text-2xl font-mono font-bold text-yellow-400">
                      {formatDuration(totalPauseTime)}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-5 w-5 text-purple-400" />
                        <span className="text-slate-300">Meta Diária</span>
                      </div>
                      <div className="text-lg font-semibold text-purple-400">
                        <NumberTicker value={8} delay={1} />h
                      </div>
                    </div>
                  </div>
                </div>
              </MagicCard>
            </motion.div>

            {/* Location */}
            {location && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                <MagicCard
                  className="p-6 bg-slate-900/80 backdrop-blur-xl border-slate-700/50"
                  gradientColor="#1a1a2e"
                  gradientFrom="#9E7AFF"
                  gradientTo="#FE8BBB"
                >
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-blue-400 mt-1" />
                    <div>
                      <h4 className="font-semibold text-white mb-1">Localização</h4>
                      <p className="text-slate-300 text-sm">{location.address}</p>
                      <p className="text-slate-500 text-xs mt-1">
                        {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                      </p>
                    </div>
                  </div>
                </MagicCard>
              </motion.div>
            )}
          </div>
        </div>

        {/* Recent Records */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-8"
        >
          <MagicCard
            className="p-6 bg-slate-900/80 backdrop-blur-xl border-slate-700/50"
            gradientColor="#1a1a2e"
            gradientFrom="#9E7AFF"
            gradientTo="#FE8BBB"
          >
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-white flex items-center space-x-2">
                <Clock className="h-5 w-5 text-purple-400" />
                <span>Registros Recentes</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {punchRecords.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum registro hoje</p>
                  <p className="text-sm">Faça seu primeiro registro de ponto</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {punchRecords.slice(0, 5).map((record, index) => (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700/50"
                      >
                        <div className="flex items-center space-x-3">
                          <div className={cn(
                            "p-2 rounded-full",
                            record.type === 'entrada' && "bg-green-500/20 text-green-400",
                            record.type === 'saida' && "bg-red-500/20 text-red-400",
                            record.type.includes('pausa') && "bg-yellow-500/20 text-yellow-400"
                          )}>
                            {record.type === 'entrada' && <Play className="h-4 w-4" />}
                            {record.type === 'saida' && <RotateCcw className="h-4 w-4" />}
                            {record.type.includes('pausa') && <Pause className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {record.type === 'entrada' && 'Entrada'}
                              {record.type === 'saida' && 'Saída'}
                              {record.type === 'pausa_inicio' && 'Início da Pausa'}
                              {record.type === 'pausa_fim' && 'Fim da Pausa'}
                            </p>
                            <p className="text-sm text-slate-400">
                              {formatTime(record.timestamp)}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Registrado
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>
        </div>
      )}
            </CardContent>
          </MagicCard>
        </motion.div>
      </div>
    </div>
  );
}
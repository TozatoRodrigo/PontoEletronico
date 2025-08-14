import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  Download, 
  Filter, 
  Search,
  Play,
  Pause,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AnimatedGradientText from "@/components/magicui/animated-gradient-text";
import ShimmerButton from "@/components/magicui/shimmer-button";
import { cn } from "@/lib/utils";
import { formatTime, formatDate, formatDateTime } from "@/lib/utils";

interface PunchRecord {
  id: string;
  date: Date;
  type: 'entrada' | 'saida' | 'pausa_inicio' | 'pausa_fim';
  timestamp: Date;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  status: 'approved' | 'pending' | 'rejected';
}

interface DayRecord {
  date: Date;
  punches: PunchRecord[];
  totalWorked: number; // in minutes
  totalBreak: number; // in minutes
  expectedHours: number; // in minutes
  balance: number; // in minutes (positive = extra, negative = deficit)
}

// Mock data
const generateMockData = (): DayRecord[] => {
  const records: DayRecord[] = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Skip weekends for this example
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    const punches: PunchRecord[] = [];
    let totalWorked = 0;
    let totalBreak = 0;
    
    // Generate realistic punch records
    const entryHour = 8 + Math.random() * 2; // 8-10 AM
    const lunchStart = 12 + Math.random() * 2; // 12-2 PM
    const lunchEnd = lunchStart + 1 + Math.random() * 0.5; // 1-1.5 hour lunch
    const exitHour = 17 + Math.random() * 2; // 5-7 PM
    
    const entry = new Date(date);
    entry.setHours(Math.floor(entryHour), Math.floor((entryHour % 1) * 60));
    
    const lunchStartTime = new Date(date);
    lunchStartTime.setHours(Math.floor(lunchStart), Math.floor((lunchStart % 1) * 60));
    
    const lunchEndTime = new Date(date);
    lunchEndTime.setHours(Math.floor(lunchEnd), Math.floor((lunchEnd % 1) * 60));
    
    const exit = new Date(date);
    exit.setHours(Math.floor(exitHour), Math.floor((exitHour % 1) * 60));
    
    punches.push({
      id: `${date.toISOString()}-entrada`,
      date,
      type: 'entrada',
      timestamp: entry,
      location: { lat: -23.5505, lng: -46.6333, address: "Rua Exemplo, 123 - Centro" },
      status: Math.random() > 0.1 ? 'approved' : 'pending'
    });
    
    punches.push({
      id: `${date.toISOString()}-pausa-inicio`,
      date,
      type: 'pausa_inicio',
      timestamp: lunchStartTime,
      location: { lat: -23.5505, lng: -46.6333, address: "Rua Exemplo, 123 - Centro" },
      status: Math.random() > 0.1 ? 'approved' : 'pending'
    });
    
    punches.push({
      id: `${date.toISOString()}-pausa-fim`,
      date,
      type: 'pausa_fim',
      timestamp: lunchEndTime,
      location: { lat: -23.5505, lng: -46.6333, address: "Rua Exemplo, 123 - Centro" },
      status: Math.random() > 0.1 ? 'approved' : 'pending'
    });
    
    punches.push({
      id: `${date.toISOString()}-saida`,
      date,
      type: 'saida',
      timestamp: exit,
      location: { lat: -23.5505, lng: -46.6333, address: "Rua Exemplo, 123 - Centro" },
      status: Math.random() > 0.1 ? 'approved' : 'pending'
    });
    
    // Calculate worked time
    const morningWork = (lunchStartTime.getTime() - entry.getTime()) / (1000 * 60);
    const afternoonWork = (exit.getTime() - lunchEndTime.getTime()) / (1000 * 60);
    totalWorked = Math.max(0, morningWork + afternoonWork);
    totalBreak = (lunchEndTime.getTime() - lunchStartTime.getTime()) / (1000 * 60);
    
    const expectedHours = 8 * 60; // 8 hours in minutes
    const balance = totalWorked - expectedHours;
    
    records.push({
      date,
      punches,
      totalWorked,
      totalBreak,
      expectedHours,
      balance
    });
  }
  
  return records.reverse();
};

export default function Historico() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  
  const mockData = useMemo(() => generateMockData(), []);
  
  const filteredData = useMemo(() => {
    return mockData.filter(day => {
      const matchesSearch = searchTerm === "" || 
        formatDate(day.date).includes(searchTerm) ||
        day.punches.some(p => p.location?.address.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = filterStatus === 'all' || 
        day.punches.some(p => p.status === filterStatus);
      
      const matchesMonth = day.date.getMonth() === selectedMonth.getMonth() &&
        day.date.getFullYear() === selectedMonth.getFullYear();
      
      return matchesSearch && matchesStatus && matchesMonth;
    });
  }, [mockData, searchTerm, filterStatus, selectedMonth]);
  
  const monthStats = useMemo(() => {
    const totalWorked = filteredData.reduce((sum, day) => sum + day.totalWorked, 0);
    const totalExpected = filteredData.reduce((sum, day) => sum + day.expectedHours, 0);
    const totalBalance = filteredData.reduce((sum, day) => sum + day.balance, 0);
    const workDays = filteredData.length;
    
    return {
      totalWorked: Math.floor(totalWorked / 60),
      totalWorkedMinutes: totalWorked % 60,
      totalExpected: Math.floor(totalExpected / 60),
      totalBalance: Math.floor(Math.abs(totalBalance) / 60),
      totalBalanceMinutes: Math.abs(totalBalance) % 60,
      isPositiveBalance: totalBalance >= 0,
      workDays,
      averageDaily: workDays > 0 ? totalWorked / workDays / 60 : 0
    };
  }, [filteredData]);

  const getRecordIcon = (type: PunchRecord['type']) => {
    switch (type) {
      case 'entrada': return <Play className="w-4 h-4 text-green-600" />;
      case 'saida': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pausa_inicio': return <Pause className="w-4 h-4 text-yellow-600" />;
      case 'pausa_fim': return <RotateCcw className="w-4 h-4 text-blue-600" />;
    }
  };

  const getRecordTypeText = (type: PunchRecord['type']) => {
    switch (type) {
      case 'entrada': return 'Entrada';
      case 'saida': return 'Saída';
      case 'pausa_inicio': return 'Início da Pausa';
      case 'pausa_fim': return 'Fim da Pausa';
    }
  };

  const getStatusBadge = (status: PunchRecord['status']) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success" className="text-xs">Aprovado</Badge>;
      case 'pending':
        return <Badge variant="warning" className="text-xs">Pendente</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">Rejeitado</Badge>;
    }
  };

  const formatHoursMinutes = (minutes: number) => {
    const hours = Math.floor(Math.abs(minutes) / 60);
    const mins = Math.abs(minutes) % 60;
    const sign = minutes < 0 ? '-' : '';
    return `${sign}${hours}h ${mins.toString().padStart(2, '0')}m`;
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedMonth);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedMonth(newDate);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Histórico de Pontos
              </h1>
              <AnimatedGradientText>
                <span className="font-semibold">
                  📊 Acompanhe seu registro de ponto
                </span>
              </AnimatedGradientText>
        </div>
            
            <ShimmerButton
              className="bg-gradient-to-r from-blue-600 to-purple-600"
              shimmerColor="#ffffff"
              background="linear-gradient(45deg, #3B82F6, #8B5CF6)"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar Relatório
            </ShimmerButton>
        </div>

          {/* Month Navigation and Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            {/* Month Navigation */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changeMonth('prev')}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Período</p>
                    <p className="text-lg font-bold text-gray-900">
                      {selectedMonth.toLocaleDateString('pt-BR', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changeMonth('next')}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Total Worked */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Horas Trabalhadas</p>
                    <p className="text-xl font-bold text-gray-900">
                      {monthStats.totalWorked}h {monthStats.totalWorkedMinutes.toString().padStart(2, '0')}m
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Balance */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "p-2 rounded-lg",
                    monthStats.isPositiveBalance ? "bg-green-100" : "bg-red-100"
                  )}>
                    {monthStats.isPositiveBalance ? (
                      <TrendingUp className="w-6 h-6 text-green-600" />
                    ) : (
                      <TrendingDown className="w-6 h-6 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Saldo de Horas</p>
                    <p className={cn(
                      "text-xl font-bold",
                      monthStats.isPositiveBalance ? "text-green-600" : "text-red-600"
                    )}>
                      {monthStats.isPositiveBalance ? '+' : '-'}
                      {monthStats.totalBalance}h {monthStats.totalBalanceMinutes.toString().padStart(2, '0')}m
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Work Days */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Calendar className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Dias Trabalhados</p>
                    <p className="text-xl font-bold text-gray-900">
                      {monthStats.workDays} dias
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Buscar por data ou localização..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant={filterStatus === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterStatus('all')}
                  >
                    Todos
                  </Button>
                  <Button
                    variant={filterStatus === 'approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterStatus('approved')}
                  >
                    Aprovados
                  </Button>
                  <Button
                    variant={filterStatus === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterStatus('pending')}
                  >
                    Pendentes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Records List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <AnimatePresence>
            {filteredData.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12"
              >
                <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum registro encontrado
                </h3>
                <p className="text-gray-600">
                  Tente ajustar os filtros ou selecionar outro período.
                </p>
              </motion.div>
            ) : (
              filteredData.map((dayRecord, index) => (
                <motion.div
                  key={dayRecord.date.toISOString()}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-lg">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {formatDate(dayRecord.date)}
                          </CardTitle>
                          <CardDescription>
                            {dayRecord.date.toLocaleDateString('pt-BR', { weekday: 'long' })}
                          </CardDescription>
      </div>
      
                        <div className="text-right space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Trabalhado:</span>
                            <Badge variant="outline">
                              {formatHoursMinutes(dayRecord.totalWorked)}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Saldo:</span>
                            <Badge 
                              variant={dayRecord.balance >= 0 ? "success" : "destructive"}
                              className="text-xs"
                            >
                              {dayRecord.balance >= 0 ? '+' : ''}
                              {formatHoursMinutes(dayRecord.balance)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {dayRecord.punches.map((punch) => (
                          <div
                            key={punch.id}
                            className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                          >
                            <div className="flex-shrink-0">
                              {getRecordIcon(punch.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {getRecordTypeText(punch.type)}
                                </p>
                                {getStatusBadge(punch.status)}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {formatTime(punch.timestamp)}
                              </p>
                              {punch.location && (
                                <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                                  {punch.location.address}
                                </p>
                              )}
        </div>
              </div>
            ))}
        </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
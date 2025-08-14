import { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { exportReport } from '../../lib/api';

const AdminRelatorios = () => {
  const [dateRange, setDateRange] = useState({
    from: '',
    to: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  // Fetch recent reports
  useEffect(() => {
    const fetchRecentReports = async () => {
      if (!auth.currentUser) return;
      
      try {
        setReportsLoading(true);
        
        // Get admin's tenant
        const usersQuery = query(
          collection(db, 'tenants'),
          where(`users.${auth.currentUser.uid}.role`, 'in', ['admin', 'manager'])
        );
        
        const usersSnapshot = await getDocs(usersQuery);
        if (usersSnapshot.empty) {
          throw new Error('Acesso negado');
        }
        
        const tenantDoc = usersSnapshot.docs[0];
        const tenantId = tenantDoc.id;
        setTenantId(tenantId);
        
        // Get recent reports
        const reportsQuery = query(
          collection(db, 'tenants', tenantId, 'reports'),
          orderBy('period.to', 'desc'),
          limit(10)
        );
        
        const reportsSnapshot = await getDocs(reportsQuery);
        const reportsData = reportsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setRecentReports(reportsData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setReportsLoading(false);
      }
    };
    
    fetchRecentReports();
  }, []);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dateRange.from || !dateRange.to) {
      setError('Por favor, selecione um período válido');
      return;
    }
    
    if (new Date(dateRange.from) > new Date(dateRange.to)) {
      setError('A data inicial não pode ser posterior à data final');
      return;
    }
    
    if (!tenantId) {
      setError('Não foi possível identificar o tenant');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const result = await exportReport(dateRange.from, dateRange.to, tenantId);
      
      if (result.url) {
        setSuccess('Relatório gerado com sucesso! O download começará em breve.');
        // Trigger download
        window.open(result.url, '_blank');
      } else {
        setSuccess('Relatório gerado com sucesso!');
      }
      
      // Refresh recent reports
      const reportsQuery = query(
        collection(db, 'tenants', tenantId, 'reports'),
        orderBy('period.to', 'desc'),
        limit(10)
      );
      
      const reportsSnapshot = await getDocs(reportsQuery);
      const reportsData = reportsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setRecentReports(reportsData);
    } catch (err: any) {
      setError(err.message || 'Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  const formatPeriod = (from: any, to: any) => {
    const fromDate = from.toDate ? from.toDate() : new Date(from);
    const toDate = to.toDate ? to.toDate() : new Date(to);
    
    return `${fromDate.toLocaleDateString('pt-BR')} - ${toDate.toLocaleDateString('pt-BR')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Relatórios</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{success}</span>
        </div>
      )}
      
      <div className="bg-white shadow sm:rounded-lg mb-8">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Gerar Relatório</h3>
          <div className="mt-2 max-w-xl text-sm text-gray-500">
            <p>Selecione um período para gerar um relatório de horas trabalhadas.</p>
          </div>
          <form onSubmit={handleGenerateReport} className="mt-5 sm:flex sm:items-center">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="from" className="block text-sm font-medium text-gray-700">
                Data Inicial
              </label>
              <input
                type="date"
                name="from"
                id="from"
                value={dateRange.from}
                onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="w-full sm:max-w-xs mt-4 sm:mt-0 sm:ml-4">
              <label htmlFor="to" className="block text-sm font-medium text-gray-700">
                Data Final
              </label>
              <input
                type="date"
                name="to"
                id="to"
                value={dateRange.to}
                onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-4 sm:mt-0 sm:ml-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Gerando...
                </>
              ) : 'Gerar Relatório'}
            </button>
          </form>
        </div>
      </div>
      
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Relatórios Recentes
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Lista de relatórios gerados recentemente
          </p>
        </div>
        <div className="border-t border-gray-200">
          {reportsLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : recentReports.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {recentReports.map((report) => (
                <li key={report.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-indigo-600 truncate">
                        Relatório de Horas
                      </div>
                      <div className="ml-2 flex-shrink-0 flex">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Concluído
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {formatPeriod(report.period.from, report.period.to)}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {report.period.to?.toDate ? 
                          report.period.to.toDate().toLocaleString('pt-BR') : 
                          new Date(report.period.to).toLocaleString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum relatório</h3>
              <p className="mt-1 text-sm text-gray-500">
                Gere seu primeiro relatório usando o formulário acima.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRelatorios;
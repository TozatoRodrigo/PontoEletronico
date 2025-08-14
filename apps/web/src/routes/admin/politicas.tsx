import React, { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';

const AdminPoliticas: React.FC = () => {
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddPolicy, setShowAddPolicy] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    name: '',
    geofenceRadiusM: 100,
    gpsAccuracyMaxM: 50,
    allowOffsite: false,
    requireJustification: false,
    rounding: {
      enabled: false,
      toMinutes: 15
    },
    minBreakPerShiftM: 0,
    maxShiftHours: 8,
    lateToleranceM: 0
  });

  useEffect(() => {
    const fetchPolicies = async () => {
      if (!auth.currentUser) return;
      
      try {
        setLoading(true);
        
        // Get admin's tenant
        const usersQuery = query(
          collection(db, 'tenants'),
          where(`users.${auth.currentUser.uid}.role`, 'in', ['admin', 'manager'])
        );
        
        const usersSnapshot = await getDocs(usersQuery);
        if (usersSnapshot.empty) {
          throw new Error('Acesso negado');
        }
        
        const tenantId = usersSnapshot.docs[0].id;
        
        // Get all policies
        const policiesSnapshot = await getDocs(
          collection(db, 'tenants', tenantId, 'policies')
        );
        
        const policiesData = policiesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setPolicies(policiesData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPolicies();
  }, []);

  const handleAddPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!auth.currentUser) return;
    
    try {
      // Get admin's tenant
      const usersQuery = query(
        collection(db, 'tenants'),
        where(`users.${auth.currentUser.uid}.role`, 'in', ['admin', 'manager'])
      );
      
      const usersSnapshot = await getDocs(usersQuery);
      if (usersSnapshot.empty) {
        throw new Error('Acesso negado');
      }
      
      const tenantId = usersSnapshot.docs[0].id;
      
      // Add new policy
      await addDoc(collection(db, 'tenants', tenantId, 'policies'), {
        ...newPolicy,
        geofenceRadiusM: Number(newPolicy.geofenceRadiusM),
        gpsAccuracyMaxM: Number(newPolicy.gpsAccuracyMaxM),
        minBreakPerShiftM: Number(newPolicy.minBreakPerShiftM),
        maxShiftHours: Number(newPolicy.maxShiftHours),
        lateToleranceM: Number(newPolicy.lateToleranceM),
        'rounding.toMinutes': Number(newPolicy.rounding.toMinutes)
      });
      
      // Reset form and refresh policies list
      setNewPolicy({
        name: '',
        geofenceRadiusM: 100,
        gpsAccuracyMaxM: 50,
        allowOffsite: false,
        requireJustification: false,
        rounding: {
          enabled: false,
          toMinutes: 15
        },
        minBreakPerShiftM: 0,
        maxShiftHours: 8,
        lateToleranceM: 0
      });
      setShowAddPolicy(false);
      
      // Refresh policies list
      const policiesSnapshot = await getDocs(
        collection(db, 'tenants', tenantId, 'policies')
      );
      
      const policiesData = policiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setPolicies(policiesData);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdatePolicy = async (policyId: string, field: string, value: any) => {
    if (!auth.currentUser) return;
    
    try {
      // Get admin's tenant
      const usersQuery = query(
        collection(db, 'tenants'),
        where(`users.${auth.currentUser.uid}.role`, 'in', ['admin', 'manager'])
      );
      
      const usersSnapshot = await getDocs(usersQuery);
      if (usersSnapshot.empty) {
        throw new Error('Acesso negado');
      }
      
      const tenantId = usersSnapshot.docs[0].id;
      
      // Update policy
      const policyRef = doc(db, 'tenants', tenantId, 'policies', policyId);
      await updateDoc(policyRef, {
        [field]: value
      });
      
      // Refresh policies list
      const policiesSnapshot = await getDocs(
        collection(db, 'tenants', tenantId, 'policies')
      );
      
      const policiesData = policiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setPolicies(policiesData);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gerenciamento de Políticas</h2>
        <button
          onClick={() => setShowAddPolicy(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Adicionar Política
        </button>
      </div>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      {showAddPolicy && (
        <div className="bg-white shadow sm:rounded-lg mb-8">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Adicionar Nova Política</h3>
          </div>
          <div className="border-t border-gray-200">
            <form onSubmit={handleAddPolicy} className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-6">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Nome da Política
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={newPolicy.name}
                      onChange={(e) => setNewPolicy({...newPolicy, name: e.target.value})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="geofenceRadiusM" className="block text-sm font-medium text-gray-700">
                    Raio do Geofence (metros)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="geofenceRadiusM"
                      id="geofenceRadiusM"
                      required
                      min="10"
                      max="1000"
                      value={newPolicy.geofenceRadiusM}
                      onChange={(e) => setNewPolicy({...newPolicy, geofenceRadiusM: Number(e.target.value)})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="gpsAccuracyMaxM" className="block text-sm font-medium text-gray-700">
                    Precisão Máxima do GPS (metros)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="gpsAccuracyMaxM"
                      id="gpsAccuracyMaxM"
                      required
                      min="10"
                      max="1000"
                      value={newPolicy.gpsAccuracyMaxM}
                      onChange={(e) => setNewPolicy({...newPolicy, gpsAccuracyMaxM: Number(e.target.value)})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="maxShiftHours" className="block text-sm font-medium text-gray-700">
                    Máximo de Horas por Turno
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="maxShiftHours"
                      id="maxShiftHours"
                      required
                      min="1"
                      max="24"
                      value={newPolicy.maxShiftHours}
                      onChange={(e) => setNewPolicy({...newPolicy, maxShiftHours: Number(e.target.value)})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="minBreakPerShiftM" className="block text-sm font-medium text-gray-700">
                    Pausa Mínima por Turno (minutos)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="minBreakPerShiftM"
                      id="minBreakPerShiftM"
                      required
                      min="0"
                      max="120"
                      value={newPolicy.minBreakPerShiftM}
                      onChange={(e) => setNewPolicy({...newPolicy, minBreakPerShiftM: Number(e.target.value)})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-6">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="allowOffsite"
                        name="allowOffsite"
                        type="checkbox"
                        checked={newPolicy.allowOffsite}
                        onChange={(e) => setNewPolicy({...newPolicy, allowOffsite: e.target.checked})}
                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="allowOffsite" className="font-medium text-gray-700">
                        Permitir pontos fora do local
                      </label>
                      <p className="text-gray-500">
                        Se desmarcado, pontos fora do geofence serão marcados como pendentes
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="sm:col-span-6">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="requireJustification"
                        name="requireJustification"
                        type="checkbox"
                        checked={newPolicy.requireJustification}
                        onChange={(e) => setNewPolicy({...newPolicy, requireJustification: e.target.checked})}
                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="requireJustification" className="font-medium text-gray-700">
                        Exigir justificativa para pontos fora do local
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddPolicy(false)}
                  className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {policies.map((policy) => (
            <li key={policy.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-indigo-600 truncate">
                    {policy.name || `Política ${policy.id}`}
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Raio do Geofence: <span className="font-medium">{policy.geofenceRadiusM}m</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Precisão Máxima: <span className="font-medium">{policy.gpsAccuracyMaxM}m</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      Máximo por Turno: <span className="font-medium">{policy.maxShiftHours}h</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Pausa Mínima: <span className="font-medium">{policy.minBreakPerShiftM}min</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      Fora do Local: 
                      <span className={`font-medium ml-1 ${policy.allowOffsite ? 'text-green-600' : 'text-red-600'}`}>
                        {policy.allowOffsite ? 'Permitido' : 'Não Permitido'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex space-x-4">
                  <button
                    onClick={() => handleUpdatePolicy(policy.id, 'allowOffsite', !policy.allowOffsite)}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    {policy.allowOffsite ? 'Proibir pontos fora' : 'Permitir pontos fora'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminPoliticas;
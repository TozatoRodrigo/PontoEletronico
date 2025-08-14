import React, { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';

const AdminUsuarios: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    policyId: ''
  });

  useEffect(() => {
    const fetchData = async () => {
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
        
        const tenantDoc = usersSnapshot.docs[0];
        const tenantId = tenantDoc.id;
        
        // Get all users in the tenant
        const tenantUsersSnapshot = await getDocs(
          collection(db, 'tenants', tenantId, 'users')
        );
        
        const usersData = tenantUsersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setUsers(usersData);
        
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
    
    fetchData();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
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
      
      // Add new user
      await addDoc(collection(db, 'tenants', tenantId, 'users'), {
        personal: {
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone
        },
        employment: {
          active: true,
          policyId: newUser.policyId
        },
        role: 'employee'
      });
      
      // Reset form and refresh users list
      setNewUser({ name: '', email: '', phone: '', policyId: '' });
      setShowAddUser(false);
      
      // Refresh users list
      const tenantUsersSnapshot = await getDocs(
        collection(db, 'tenants', tenantId, 'users')
      );
      
      const usersData = tenantUsersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setUsers(usersData);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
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
      
      // Update user status
      const userRef = doc(db, 'tenants', tenantId, 'users', userId);
      await updateDoc(userRef, {
        'employment.active': !currentStatus
      });
      
      // Refresh users list
      const tenantUsersSnapshot = await getDocs(
        collection(db, 'tenants', tenantId, 'users')
      );
      
      const usersData = tenantUsersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setUsers(usersData);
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
        <h2 className="text-2xl font-bold text-gray-800">Gerenciamento de Usuários</h2>
        <button
          onClick={() => setShowAddUser(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Adicionar Usuário
        </button>
      </div>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      {showAddUser && (
        <div className="bg-white shadow sm:rounded-lg mb-8">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Adicionar Novo Usuário</h3>
          </div>
          <div className="border-t border-gray-200">
            <form onSubmit={handleAddUser} className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Nome Completo
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={newUser.name}
                      onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <div className="mt-1">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      required
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Telefone
                  </label>
                  <div className="mt-1">
                    <input
                      type="tel"
                      name="phone"
                      id="phone"
                      required
                      value={newUser.phone}
                      onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="policy" className="block text-sm font-medium text-gray-700">
                    Política
                  </label>
                  <div className="mt-1">
                    <select
                      id="policy"
                      name="policy"
                      required
                      value={newUser.policyId}
                      onChange={(e) => setNewUser({...newUser, policyId: e.target.value})}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Selecione uma política</option>
                      {policies.map(policy => (
                        <option key={policy.id} value={policy.id}>
                          {policy.name || `Política ${policy.id}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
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
          {users.map((user) => (
            <li key={user.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-indigo-600 truncate">
                    {user.personal?.name || 'Nome não disponível'}
                  </div>
                  <div className="ml-2 flex-shrink-0 flex">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      user.employment?.active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.employment?.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      {user.personal?.email}
                    </p>
                    <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                      {user.personal?.phone}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                    <button
                      onClick={() => handleToggleUserStatus(user.id, user.employment?.active)}
                      className="font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      {user.employment?.active ? 'Desativar' : 'Ativar'}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminUsuarios;
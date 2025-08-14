import { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { approveEvent } from '../../lib/api';

const AdminPendencias = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tenantId, setTenantId] = useState('');

  useEffect(() => {
    const fetchPendingEvents = async () => {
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
        setTenantId(tenantId);
        
        // Get pending events
        const eventsQuery = query(
          collection(db, 'tenants', tenantId, 'events'),
          where('status', '==', 'PENDING')
        );
        
        const eventsSnapshot = await getDocs(eventsQuery);
        const eventsData = eventsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Enrich events with user data
        const enrichedEvents: any[] = [];
        for (const event of eventsData) {
          try {
            const userDoc = await getDocs(
              query(
                collection(db, 'tenants', tenantId, 'users'),
                where('id', '==', (event as any).userId)
              )
            );
            
            if (!userDoc.empty) {
              const userData = userDoc.docs[0].data();
              enrichedEvents.push({
                ...event,
                user: userData
              });
            } else {
              enrichedEvents.push(event);
            }
          } catch (err) {
            enrichedEvents.push(event);
          }
        }
        
        setEvents(enrichedEvents);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPendingEvents();
  }, []);

  const handleApproveEvent = async (eventId: string, approve: boolean) => {
    try {
      await approveEvent(eventId, approve ? 'OK' : 'REJECTED', tenantId);
      
      // Remove approved/rejected event from list
      setEvents(events.filter(event => event.id !== eventId));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'CHECK_IN': return 'Início do Turno';
      case 'BREAK_START': return 'Início da Pausa';
      case 'BREAK_END': return 'Fim da Pausa';
      case 'CHECK_OUT': return 'Fim do Turno';
      default: return type;
    }
  };

  const getLocationStatusMessage = (status: string) => {
    switch (status) {
      case 'ONSITE': return 'No local';
      case 'OFFSITE': return 'Fora do local';
      case 'UNKNOWN': return 'Localização incerta';
      default: return status;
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
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Pendências</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      {events.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma pendência</h3>
          <p className="mt-1 text-sm text-gray-500">
            Não há eventos pendentes de aprovação.
          </p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {events.map((event) => (
              <li key={event.id} className="hover:bg-gray-50">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-indigo-600 truncate">
                      {getEventTypeLabel(event.type)}
                    </div>
                    <div className="ml-2 flex-shrink-0 flex">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Pendente
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-900">
                      {event.user?.personal?.name || 'Usuário desconhecido'}
                    </p>
                  </div>
                  
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(event.client.capturedAt).toLocaleString('pt-BR')}
                      </p>
                      <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                        <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {getLocationStatusMessage(event.locationStatus)}
                      </p>
                    </div>
                    
                    {event.client.accuracyM && (
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                        Precisão: {event.client.accuracyM}m
                      </div>
                    )}
                  </div>
                  
                  {event.locationStatus === 'OFFSITE' && (
                    <div className="mt-3">
                      <div className="flex items-center text-sm text-yellow-700 bg-yellow-50 p-2 rounded-md">
                        <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span>Este evento ocorreu fora do local de trabalho</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-4 flex space-x-4">
                    <button
                      onClick={() => handleApproveEvent(event.id, true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Aprovar
                    </button>
                    <button
                      onClick={() => handleApproveEvent(event.id, false)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Rejeitar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminPendencias;
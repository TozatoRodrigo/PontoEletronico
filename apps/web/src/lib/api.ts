import { auth } from './firebase';

// Get Firebase ID token with App Check token
async function getAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User not authenticated');
  }
  
  const token = await user.getIdToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
  
  // Add App Check token if available
  try {
    // In a real implementation, we would get the App Check token here
    // For now, we'll just add a placeholder
    // const appCheckToken = await getAppCheckToken();
    // if (appCheckToken) {
    //   headers['X-Firebase-AppCheck'] = appCheckToken;
    // }
  } catch (error) {
    console.warn('Failed to get App Check token:', error);
  }
  
  return headers;
}

// Generic API call function with offline support
async function apiCall(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const headers = await getAuthHeaders();
  
  // Check if we're offline
  if (!navigator.onLine) {
    throw new Error('Você está offline. Tente novamente quando estiver online.');
  }
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...headers,
      ...options.headers
    }
  });
  
  if (!response.ok) {
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }
  
  return response;
}

// Punch clock API
export async function punchClock(data: any): Promise<any> {
  try {
    const response = await apiCall('/api/punchClock', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    
    return response.json();
  } catch (error) {
    // If offline, throw specific error for offline handling
    if (!navigator.onLine) {
      throw new Error('offline');
    }
    throw error;
  }
}

// Approve event API
export async function approveEvent(eventId: string, status: 'OK' | 'REJECTED', tenantId: string): Promise<any> {
  try {
    const response = await apiCall('/api/approveEvent', {
      method: 'POST',
      body: JSON.stringify({ eventId, status, tenantId })
    });
    
    return response.json();
  } catch (error) {
    // If offline, throw specific error for offline handling
    if (!navigator.onLine) {
      throw new Error('offline');
    }
    throw error;
  }
}

// Export report API
export async function exportReport(from: string, to: string, tenantId: string): Promise<any> {
  try {
    const response = await apiCall('/api/exportReport', {
      method: 'POST',
      body: JSON.stringify({ from, to, tenantId })
    });
    
    return response.json();
  } catch (error) {
    // If offline, throw specific error for offline handling
    if (!navigator.onLine) {
      throw new Error('offline');
    }
    throw error;
  }
}
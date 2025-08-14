import localforage from 'localforage';

// Initialize localforage
const eventQueue = localforage.createInstance({
  name: 'pontoEletronico',
  storeName: 'eventQueue'
});

// Enqueue an event for offline sending
export async function enqueueEvent(eventData: any): Promise<string> {
  try {
    const queueKey = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await eventQueue.setItem(queueKey, {
      ...eventData as object,
      queuedAt: new Date().toISOString(),
      attempts: 0
    });
    return queueKey;
  } catch (error) {
    console.error('Failed to enqueue event:', error);
    throw error;
  }
}

// Process the offline queue
export async function processOfflineQueue(): Promise<void> {
  try {
    const keys = await eventQueue.keys();
    
    for (const key of keys) {
      try {
        const eventData: any = await eventQueue.getItem(key);
        
        // Increment attempts
        const updatedEventData = {
          ...eventData,
          attempts: (eventData.attempts || 0) + 1
        };
        
        await eventQueue.setItem(key, updatedEventData);
        
        // Try to send the event
        const response = await fetch('/api/punchClock', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(eventData)
        });
        
        if (response.ok) {
          // Remove from queue if successful
          await eventQueue.removeItem(key);
          console.log(`Successfully sent queued event ${key}`);
        } else {
          console.warn(`Failed to send queued event ${key}:`, response.status);
          // If too many attempts, mark as failed
          if (updatedEventData.attempts >= 3) {
            await eventQueue.setItem(key, {
              ...updatedEventData,
              failed: true,
              lastError: `HTTP ${response.status}`
            });
          }
        }
      } catch (error) {
        console.warn(`Failed to send queued event ${key}:`, error);
        // Update attempt count
        const eventData: any = await eventQueue.getItem(key);
        const updatedEventData = {
          ...eventData,
          attempts: (eventData.attempts || 0) + 1
        };
        await eventQueue.setItem(key, updatedEventData);
        
        // If too many attempts, mark as failed
        if (updatedEventData.attempts >= 3) {
          await eventQueue.setItem(key, {
            ...updatedEventData,
            failed: true,
            lastError: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }
  } catch (error) {
    console.error('Failed to process offline queue:', error);
  }
}

// Get all queued events
export async function getQueuedEvents(): Promise<any[]> {
  try {
    const keys = await eventQueue.keys();
    const events: any[] = [];
    
    for (const key of keys) {
      const event = await eventQueue.getItem(key);
      events.push({ key, ...event as object });
    }
    
    return events;
  } catch (error) {
    console.error('Failed to get queued events:', error);
    return [];
  }
}

// Get failed events
export async function getFailedEvents(): Promise<any[]> {
  try {
    const keys = await eventQueue.keys();
    const failedEvents: any[] = [];
    
    for (const key of keys) {
      const event: any = await eventQueue.getItem(key);
      if (event.failed) {
        failedEvents.push({ key, ...event });
      }
    }
    
    return failedEvents;
  } catch (error) {
    console.error('Failed to get failed events:', error);
    return [];
  }
}

// Retry failed events
export async function retryFailedEvents(): Promise<void> {
  try {
    const failedEvents = await getFailedEvents();
    
    for (const event of failedEvents) {
      // Remove failed flag and reset attempts
      const updatedEvent = {
        ...event,
        failed: undefined,
        lastError: undefined,
        attempts: 0
      };
      
      await eventQueue.setItem(event.key, updatedEvent);
    }
    
    // Process the queue again
    await processOfflineQueue();
  } catch (error) {
    console.error('Failed to retry failed events:', error);
  }
}

// Clear the queue
export async function clearQueue(): Promise<void> {
  try {
    await eventQueue.clear();
  } catch (error) {
    console.error('Failed to clear queue:', error);
  }
}

// Clear failed events
export async function clearFailedEvents(): Promise<void> {
  try {
    const failedEvents = await getFailedEvents();
    
    for (const event of failedEvents) {
      await eventQueue.removeItem(event.key);
    }
  } catch (error) {
    console.error('Failed to clear failed events:', error);
  }
}
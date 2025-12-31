export function generateEventId(eventName: string, orderId: string, modificationType?: string): string {
  const baseId = `${eventName.toLowerCase().replace(/\s+/g, '-')}-${orderId}`;
  
  if (modificationType) {
    const timestamp = Date.now();
    return `${baseId}-${modificationType}-${timestamp}`;
  }
  
  return baseId;
}

const sentEventIds = new Set<string>();

export function isEventSent(eventId: string): boolean {
  return sentEventIds.has(eventId);
}

export function markEventAsSent(eventId: string): void {
  sentEventIds.add(eventId);
  
  if (sentEventIds.size > 1000) {
    const idsArray = Array.from(sentEventIds);
    const toRemove = idsArray.slice(0, idsArray.length - 1000);
    toRemove.forEach((id) => sentEventIds.delete(id));
  }
}


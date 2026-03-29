export interface ServerToClientEvents {
  // Classroom
  "whiteboard:update": (data: { elements: unknown; sender: string }) => void;
  "whiteboard:full-sync": (data: { elements: unknown }) => void;
  "participant:join": (data: { userId: string; name: string }) => void;
  "participant:leave": (data: { userId: string }) => void;
  "content:change": (data: { url: string; type: string }) => void;

  // Messaging
  "message:new": (data: MessagePayload) => void;
  "message:edit": (data: { id: string; content: string }) => void;
  "message:delete": (data: { id: string }) => void;
  "typing:start": (data: { userId: string; name: string }) => void;
  "typing:stop": (data: { userId: string }) => void;

  // Test
  "timer:sync": (data: { remainingSeconds: number }) => void;
  "proctor:warning": (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  // Classroom
  "whiteboard:update": (data: { elements: unknown }) => void;
  "classroom:join": (data: { sessionId: string }) => void;
  "classroom:leave": (data: { sessionId: string }) => void;
  "content:change": (data: { url: string; type: string }) => void;

  // Messaging
  "message:send": (data: { channelId: string; content: string; parentId?: string }) => void;
  "channel:join": (data: { channelId: string }) => void;
  "channel:leave": (data: { channelId: string }) => void;
  "typing:start": (data: { channelId: string }) => void;
  "typing:stop": (data: { channelId: string }) => void;

  // Test
  "test:join": (data: { testId: string }) => void;
  "proctor:tab-switch": (data: { testId: string }) => void;
}

export interface MessagePayload {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderImage?: string;
  channelId: string;
  parentId?: string;
  createdAt: string;
}

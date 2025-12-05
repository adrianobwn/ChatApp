import { Timestamp } from 'firebase/firestore';

export type MessageType = {
  id: string;
  text: string;
  user: string;
  createdAt: Timestamp | null;
  replyTo?: {
    id: string;
    text: string;
    user: string;
  };
};
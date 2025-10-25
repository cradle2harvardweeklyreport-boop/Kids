
export enum Speaker {
  User = 'USER',
  AI = 'AI',
}

export interface Message {
  speaker: Speaker;
  text: string;
}

export enum AIStatus {
  Idle = 'IDLE',
  Listening = 'LISTENING',
  Thinking = 'THINKING',
  Speaking = 'SPEAKING',
}

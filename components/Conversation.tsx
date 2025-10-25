
import React, { useRef, useEffect } from 'react';
import { Message, Speaker } from '../types';

interface ConversationProps {
  messages: Message[];
}

const Conversation: React.FC<ConversationProps> = ({ messages }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <img src="https://picsum.photos/seed/robot/200/200" alt="AI Pal" className="w-32 h-32 rounded-full mb-4"/>
            <h2 className="text-xl font-semibold">Hello! I'm Sparky!</h2>
            <p>Let's have a chat. Just press the blue button below to talk to me.</p>
        </div>
      ) : (
        messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-end gap-3 ${
              msg.speaker === Speaker.User ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.speaker === Speaker.AI && (
               <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-white font-bold flex-shrink-0">S</div>
            )}
            <div
              className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow-md ${
                msg.speaker === Speaker.User
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-white text-gray-800 rounded-bl-none'
              }`}
            >
              <p className="text-base">{msg.text}</p>
            </div>
          </div>
        ))
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default Conversation;

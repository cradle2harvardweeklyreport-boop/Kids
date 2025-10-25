
import React from 'react';
import { AIStatus } from '../types';
import { SparklesIcon } from './icons';

interface StatusIndicatorProps {
  status: AIStatus;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const statusInfo: { [key in AIStatus]: { text: string; animate: boolean } } = {
    [AIStatus.Idle]: { text: "Ready to talk! Tap the button to start.", animate: false },
    [AIStatus.Listening]: { text: "I'm listening...", animate: true },
    [AIStatus.Thinking]: { text: "Let me think...", animate: true },
    [AIStatus.Speaking]: { text: "Here's what I think...", animate: true },
  };

  const currentStatus = statusInfo[status];

  return (
    <div className="flex flex-col items-center justify-center text-center text-gray-600">
      <div className="flex items-center space-x-2">
        {currentStatus.animate && (
          <SparklesIcon className="w-5 h-5 text-yellow-500 animate-pulse" />
        )}
        <p className="text-lg font-medium">{currentStatus.text}</p>
        {currentStatus.animate && (
          <SparklesIcon className="w-5 h-5 text-yellow-500 animate-pulse" />
        )}
      </div>
    </div>
  );
};

export default StatusIndicator;

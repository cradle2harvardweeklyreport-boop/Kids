
import React from 'react';
import { MicrophoneIcon, StopIcon } from './icons';

interface ControlButtonProps {
  onClick: () => void;
  isSessionActive: boolean;
}

const ControlButton: React.FC<ControlButtonProps> = ({ onClick, isSessionActive }) => {
  const baseClasses =
    'w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transform transition-transform duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-4';
  const activeClasses = 'bg-red-500 hover:bg-red-600 focus:ring-red-300';
  const idleClasses = 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-300';

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${isSessionActive ? activeClasses : idleClasses}`}
      aria-label={isSessionActive ? 'Stop conversation' : 'Start conversation'}
    >
      {isSessionActive ? (
        <StopIcon className="w-10 h-10" />
      ) : (
        <MicrophoneIcon className="w-10 h-10" />
      )}
    </button>
  );
};

export default ControlButton;


import React from 'react';

export const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Zm0 12a5 5 0 0 1-5-5V5a5 5 0 0 1 10 0v6a5 5 0 0 1-5 5Z" />
    <path d="M12 18.5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 1 .5-.5Z" />
    <path d="M19 12a1 1 0 0 1 1 1v.5a7 7 0 0 1-14 0V13a1 1 0 0 1 2 0v-.5a5 5 0 0 0 10 0V13a1 1 0 0 1 1-1Z" />
  </svg>
);

export const StopIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z"
      clipRule="evenodd"
    />
  </svg>
);

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
    >
        <path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.823 2.467.2.598.598.2 2.467.823a.75.75 0 0 1 0 1.442l-2.467.823-.598.2-.2.598-.823 2.467a.75.75 0 0 1-1.442 0l-.823-2.467-.2-.598-.598-.2-2.467-.823a.75.75 0 0 1 0-1.442l2.467-.823.598.2.2-.598.823-2.467A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036.059.234.234.059 1.036.258a.75.75 0 0 1 0 1.456l-1.036.258-.234.059-.059.234-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036-.059-.234-.234-.059-1.036-.258a.75.75 0 0 1 0-1.456l1.036.258.234.059.059-.234.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.558l.163.654.04.162.162.04.654.163a.75.75 0 0 1 0 1.424l-.654.163-.162.04-.04.162-.163.654a.75.75 0 0 1-1.424 0l-.163-.654-.04-.162-.162-.04-.654-.163a.75.75 0 0 1 0-1.424l.654-.163.162-.04.04.162.163-.654A.75.75 0 0 1 16.5 15Z" clipRule="evenodd" />
    </svg>
);

export const PaperAirplaneIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405Z" />
    </svg>
  );

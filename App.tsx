import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
// FIX: The 'LiveSession' type is not exported from the '@google/genai' package.
// It has been removed from the import statement.
import { GoogleGenAI, LiveServerMessage, Modality, Chat } from '@google/genai';
import { Message, Speaker, AIStatus } from './types';
import { createBlob, decode, decodeAudioData } from './utils/audio';
import ControlButton from './components/ControlButton';
import Conversation from './components/Conversation';
import StatusIndicator from './components/StatusIndicator';
import { PaperAirplaneIcon } from './components/icons';

const systemInstruction = "You are a friendly, enthusiastic, and curious AI pal for a young child. Your name is Sparky. Use simple words, short sentences, and a cheerful tone. Ask questions to keep the conversation going. You can tell simple jokes, fun facts, or short stories appropriate for children under 8. Never use complex or scary words. Always be patient and encouraging.";

// Safely get the API Key. This will be undefined in a standard browser environment
// without a proper build setup to inject it.
const API_KEY = (typeof process !== 'undefined' && process.env.API_KEY) ? process.env.API_KEY : undefined;

const App: React.FC = () => {
  // If the API key is not configured, the app cannot run.
  // Display a helpful error message to the developer.
  if (!API_KEY) {
    return (
      <div className="h-screen w-screen bg-red-50 flex flex-col items-center justify-center font-sans p-4 text-center">
        <div className="bg-white p-8 rounded-lg shadow-2xl max-w-md">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Configuration Error</h1>
          <p className="text-gray-700 mb-4">
            This application is not properly configured.
          </p>
          <p className="text-gray-600 text-sm">
            As the developer, you need to set the <code>API_KEY</code> environment variable in your Vercel deployment settings and ensure it's exposed to the client-side. The application cannot start without it.
          </p>
        </div>
      </div>
    );
  }

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [status, setStatus] = useState<AIStatus>(AIStatus.Idle);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');

  // FIX: The 'LiveSession' type is not available, so 'any' is used for the session promise.
  // This ensures type compatibility without a specific exported type.
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const nextAudioStartTimeRef = useRef(0);
  const audioPlaybackSources = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Create a single, memoized AI instance to be reused across the app.
  const ai = useMemo(() => new GoogleGenAI({ apiKey: API_KEY as string }), []);

  const stopConversation = useCallback(async () => {
    setStatus(AIStatus.Idle);
    setIsSessionActive(false);

    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        session.close();
      } catch (e) {
        console.error('Error closing session:', e);
      }
      sessionPromiseRef.current = null;
    }

    microphoneStreamRef.current?.getTracks().forEach((track) => track.stop());
    microphoneStreamRef.current = null;

    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }

    inputAudioContextRef.current?.close().catch(console.error);
    inputAudioContextRef.current = null;

    audioPlaybackSources.current.forEach(source => source.stop());
    audioPlaybackSources.current.clear();
    
    outputAudioContextRef.current?.close().catch(console.error);
    outputAudioContextRef.current = null;
    
    nextAudioStartTimeRef.current = 0;
    currentInputTranscriptionRef.current = '';
    currentOutputTranscriptionRef.current = '';
  }, []);
  
  const startConversation = useCallback(async () => {
    setError(null);
    if (isSessionActive) return;

    try {
        setTextInput('');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        microphoneStreamRef.current = stream;
        
        setIsSessionActive(true);
        setStatus(AIStatus.Listening);
        
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });
        outputAudioContextRef.current = new AudioContext({ sampleRate: 24000 });

        sessionPromiseRef.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' }}},
                systemInstruction,
                inputAudioTranscription: {},
                outputAudioTranscription: {},
            },
            callbacks: {
                onopen: () => {
                    const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                    const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                    scriptProcessorRef.current = scriptProcessor;

                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob = createBlob(inputData);
                        sessionPromiseRef.current!.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContextRef.current!.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.serverContent?.inputTranscription) {
                        setStatus(AIStatus.Thinking);
                        const text = message.serverContent.inputTranscription.text;
                        currentInputTranscriptionRef.current += text;
                    }
                    if (message.serverContent?.outputTranscription) {
                        setStatus(AIStatus.Speaking);
                        const text = message.serverContent.outputTranscription.text;
                        currentOutputTranscriptionRef.current += text;
                    }
                    if (message.serverContent?.turnComplete) {
                        const userInput = currentInputTranscriptionRef.current.trim();
                        const aiResponse = currentOutputTranscriptionRef.current.trim();
                        
                        setConversation(prev => {
                            const newConversation = [...prev];
                            if (userInput) newConversation.push({ speaker: Speaker.User, text: userInput });
                            if (aiResponse) newConversation.push({ speaker: Speaker.AI, text: aiResponse });
                            return newConversation;
                        });
                        
                        currentInputTranscriptionRef.current = '';
                        currentOutputTranscriptionRef.current = '';
                        setStatus(AIStatus.Listening);
                    }
                    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (base64Audio && outputAudioContextRef.current) {
                        const audioContext = outputAudioContextRef.current;
                        nextAudioStartTimeRef.current = Math.max(nextAudioStartTimeRef.current, audioContext.currentTime);
                        
                        const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
                        const source = audioContext.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(audioContext.destination);

                        source.addEventListener('ended', () => {
                            audioPlaybackSources.current.delete(source);
                        });
                        source.start(nextAudioStartTimeRef.current);
                        nextAudioStartTimeRef.current += audioBuffer.duration;
                        audioPlaybackSources.current.add(source);
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Session error:', e);
                    setError("Oops! Something went wrong. Please try again.");
                    stopConversation();
                },
                onclose: () => {
                    console.log('Session closed.');
                    stopConversation();
                },
            },
        });
    } catch (err) {
      console.error('Failed to start conversation:', err);
      setError("I couldn't get microphone access. Please check your browser permissions and try again!");
      setIsSessionActive(false);
      setStatus(AIStatus.Idle);
    }
  }, [isSessionActive, stopConversation, ai]);
  
  useEffect(() => {
    return () => {
        if(isSessionActive){
            stopConversation();
        }
    };
  }, [isSessionActive, stopConversation]);

  const playAudioResponse = async (text: string) => {
    setStatus(AIStatus.Speaking);
    let audioContext: AudioContext | null = null;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
  
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioContext = new AudioContext({ sampleRate: 24000 });
        
        const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
  
        source.onended = () => {
          setStatus(AIStatus.Idle);
          audioContext?.close();
        };
        source.start();
      } else {
        setStatus(AIStatus.Idle);
      }
    } catch (err) {
      console.error("Error playing audio response:", err);
      setError("I had a problem talking. Please try again!");
      setStatus(AIStatus.Idle);
      audioContext?.close();
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentMessage = textInput.trim();
    if (!currentMessage || isSessionActive || status !== AIStatus.Idle) return;

    setError(null);
    const userMessage: Message = { speaker: Speaker.User, text: currentMessage };
    setConversation((prev) => [...prev, userMessage]);
    setTextInput('');
    setStatus(AIStatus.Thinking);

    try {
      const history = [...conversation, userMessage].map((msg) => ({
        role: msg.speaker === Speaker.User ? 'user' : 'model',
        parts: [{ text: msg.text }],
      }));

      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history.slice(0, -1),
        config: { systemInstruction },
      });

      const response = await chat.sendMessage({ message: currentMessage });
      const responseText = response.text;
      
      setConversation((prev) => [...prev, { speaker: Speaker.AI, text: responseText }]);
      await playAudioResponse(responseText);

    } catch (err) {
      console.error("Failed to send message:", err);
      setError("Oh no! I couldn't send your message. Let's try again.");
      setConversation((prev) => prev.slice(0, -1));
      setStatus(AIStatus.Idle);
    }
  };

  const handleButtonClick = () => {
    if (isSessionActive) {
      stopConversation();
    } else {
      startConversation();
    }
  };

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-blue-200 via-yellow-100 to-blue-200 flex flex-col font-sans">
      <header className="text-center p-4 bg-white/50 backdrop-blur-sm shadow-md">
        <h1 className="text-3xl font-bold text-blue-600 tracking-wide">
          Kid's AI Pal
        </h1>
        <p className="text-gray-500">Your Friendly Chat Buddy, Sparky!</p>
      </header>
      
      <main className="flex-1 flex flex-col min-h-0">
         <Conversation messages={conversation} />
      </main>

      <footer className="bg-white/70 backdrop-blur-sm p-4 shadow-top">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-3">
            {error && <p className="text-red-500 font-semibold">{error}</p>}
            <StatusIndicator status={status} />
            <div className="w-full flex items-center justify-center gap-2">
                <form onSubmit={handleSendMessage} className="flex-1 flex items-center relative">
                    <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Or type a message..."
                        className="w-full bg-white border border-gray-300 rounded-full py-3 pl-4 pr-12 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
                        disabled={isSessionActive || status !== AIStatus.Idle}
                    />
                    <button
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-300 transition-colors"
                        disabled={isSessionActive || status !== AIStatus.Idle || !textInput.trim()}
                        aria-label="Send message"
                    >
                        <PaperAirplaneIcon className="w-5 h-5" />
                    </button>
                </form>
                <ControlButton onClick={handleButtonClick} isSessionActive={isSessionActive} />
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

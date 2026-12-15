import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GoogleGenAI, Modality, Blob, LiveServerMessage } from '@google/genai';
import { ConsoleSettings } from './ConsoleSetup';
import {
  CodeBracketIcon,
  ChatBubbleBottomCenterTextIcon,
  SparklesIcon,
  ComputerDesktopIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  StealthLogoIcon,
  FontSizeIcon
} from './icons/Icons';

// --- Audio Encoding Helpers for Live API ---
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

interface SidebarButtonProps {
  icon: React.ReactNode; label: string; shortcut: string;
  isPrimary?: boolean; onClick?: () => void; isActive?: boolean;
}

const SidebarButton: React.FC<SidebarButtonProps> = ({ icon, label, shortcut, isPrimary = false, onClick, isActive }) => (
  <button onClick={onClick} className={`w-full flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'bg-orange-700' : (isPrimary ? 'bg-blue-600 hover:bg-blue-700' : 'bg-buzzer-orange hover:bg-orange-600')} text-white`}>
    {icon}
    <span className="text-xs font-semibold mt-1">{label}</span>
    <span className="text-[10px] opacity-70">{shortcut}</span>
  </button>
);

interface StealthConsoleProps {
  settings: ConsoleSettings | null;
  onClose: () => void;
  initialMode: 'capture' | 'display';
}

const StealthConsole: React.FC<StealthConsoleProps> = ({ settings, onClose, initialMode }) => {
    const [mode, setMode] = useState(initialMode);
    
    // Transcription state
    const [finalTranscript, setFinalTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [micStatus, setMicStatus] = useState('Initializing...');
    
    // Live API state
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    // AI Response state
    const [response, setResponse] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeAction, setActiveAction] = useState<string | null>(null);
    const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
    const [elapsedTime, setElapsedTime] = useState(0);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY! }), []);
    const channelRef = useRef<BroadcastChannel | null>(null);

    // Effect to establish and close the BroadcastChannel on mount/unmount.
    useEffect(() => {
        if (!settings) return;
        const channel = new BroadcastChannel(`buzzer_stealth_sync_${settings.id}`);
        channelRef.current = channel;

        return () => {
            channel.close();
            channelRef.current = null;
        };
    }, [settings]);

    // Effect to handle incoming messages based on the current mode.
    useEffect(() => {
        const channel = channelRef.current;
        if (!channel) return;

        const messageHandler = (event: MessageEvent) => {
            if (mode === 'display') {
                const { type, payload } = event.data;
                if (type === 'transcript') {
                    setFinalTranscript(payload.final);
                    setInterimTranscript(payload.interim);
                } else if (type === 'response') {
                    setResponse(payload.response);
                    setIsLoading(payload.isLoading);
                    if (!payload.isLoading) setActiveAction(null);
                } else if (type === 'action_started') {
                    setActiveAction(payload.action);
                } else if (type === 'timer') {
                    setElapsedTime(payload);
                }
            } else if (mode === 'capture') {
                if (event.data.type === 'action') {
                    handleActionClick(event.data.action, true);
                }
            }
        };

        channel.addEventListener('message', messageHandler);
        return () => channel.removeEventListener('message', messageHandler);
    }, [settings, mode, finalTranscript, interimTranscript]);


    // Gemini Live API and Timer Setup for Capture Mode
    useEffect(() => {
        if (mode !== 'capture') {
            setMicStatus('Display Mode');
            // Ensure any existing live session is closed
            sessionPromiseRef.current?.then(session => session.close());
            mediaStreamRef.current?.getTracks().forEach(track => track.stop());
            audioContextRef.current?.close();
            return;
        }

        let timerId: number | undefined;

        const setupLiveSession = () => {
             setMicStatus('Connecting...');
             // --- Timer logic for capture mode ---
            timerId = window.setInterval(() => {
                setElapsedTime(prevTime => {
                    const newTime = prevTime + 1;
                    channelRef.current?.postMessage({ type: 'timer', payload: newTime });
                    return newTime;
                });
            }, 1000);

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: async () => {
                        setMicStatus('Requesting mic permission...');
                         try {
                            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                            mediaStreamRef.current = stream;
                            const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                            audioContextRef.current = context;
                            
                            const source = context.createMediaStreamSource(stream);
                            const scriptProcessor = context.createScriptProcessor(4096, 1, 1);
                            
                            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                                const pcmBlob = createBlob(inputData);
                                sessionPromiseRef.current?.then((session) => {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                });
                            };
                            source.connect(scriptProcessor);
                            scriptProcessor.connect(context.destination);
                            setMicStatus('Listening...');
                        } catch (err) {
                            console.error(err);
                            setMicStatus('Microphone access denied.');
                        }
                    },
                    onmessage: (message: LiveServerMessage) => {
                        const transcription = message.serverContent?.inputTranscription;
                        if (transcription) {
                            setInterimTranscript(prevInterim => {
                                const newInterim = prevInterim + transcription.text;
                                // To broadcast, we need the latest final transcript, which is not available
                                // in this closure. We use a functional update on the final transcript's
                                // setter to get its latest value without actually changing it.
                                setFinalTranscript(currentFinal => {
                                    channelRef.current?.postMessage({ type: 'transcript', payload: { final: currentFinal, interim: newInterim } });
                                    return currentFinal;
                                });
                                return newInterim;
                            });
                        }
                        if (message.serverContent?.turnComplete) {
                            setInterimTranscript(currentInterim => {
                                if (currentInterim.trim()) {
                                    setFinalTranscript(prevFinal => {
                                        const newFinal = prevFinal + currentInterim.trim() + ' ';
                                        channelRef.current?.postMessage({ type: 'transcript', payload: { final: newFinal, interim: '' } });
                                        return newFinal;
                                    });
                                }
                                return '';
                            });
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live API Error:', e);
                        setMicStatus('Connection error.');
                    },
                    onclose: () => {
                        setMicStatus('Connection closed.');
                    }
                },
                config: {
                    inputAudioTranscription: {},
                    responseModalities: [Modality.AUDIO],
                    systemInstruction: 'Only transcribe the user\'s speech in English.',
                },
            });
        };

        setupLiveSession();

        return () => {
            clearInterval(timerId);
            sessionPromiseRef.current?.then(session => session.close());
            mediaStreamRef.current?.getTracks().forEach(track => track.stop());
            audioContextRef.current?.close();
        };
    }, [mode, ai]);
    
    const transcript = finalTranscript + interimTranscript;

    const handleGeminiRequest = async (promptPrefix: string, contextText: string) => {
        setIsLoading(true);
        setResponse('');
        channelRef.current?.postMessage({ type: 'response', payload: { response: '', isLoading: true } });

        const systemInstruction = `You are ${settings?.userName}, a highly skilled professional interviewing for a role at ${settings?.company}. You are acting as the candidate. Your persona is confident, knowledgeable, and professional. All your responses must be in the first person ("I," "my," "I've worked on..."). You are not an AI assistant; you ARE the candidate.
        
        Your background for context:
        - Role focus: ${settings?.primaryTechnology}
        - Resume Summary: ${settings?.resume}
        - Job Description: ${settings?.jobDescription}
        - Relevant Keywords: ${settings?.keywords?.join(', ')}
        ${settings?.responseInstruction ? `\nAdditional instructions on response style:\n${settings.responseInstruction}` : ''}

        Based on the interview context and the user's request, formulate the best possible response.`;

        const userPrompt = `${promptPrefix}\n\nHere is the relevant part of the interview conversation: "${contextText}"`;

        try {
            const stream = await ai.models.generateContentStream({
                model: 'gemini-2.5-flash',
                contents: userPrompt,
                config: { systemInstruction },
            });
            
            let accumulatedResponse = '';
            for await (const chunk of stream) {
                accumulatedResponse += chunk.text;
                setResponse(accumulatedResponse);
                // Post incremental updates while still loading
                channelRef.current?.postMessage({ type: 'response', payload: { response: accumulatedResponse, isLoading: true } });
            }
            
            // Final message to signal completion
            channelRef.current?.postMessage({ type: 'response', payload: { response: accumulatedResponse, isLoading: false } });
            
        } catch (e) {
            const errorMsg = `Error: ${(e as Error).message}`;
            setResponse(errorMsg);
            channelRef.current?.postMessage({ type: 'response', payload: { response: errorMsg, isLoading: false } });
        } finally {
            setIsLoading(false);
            setActiveAction(null);
        }
    };
    
    const getLastSentence = () => transcript.split('. ').filter(s => s.trim().length > 0).pop() || '';

    const handleActionClick = (action: string, remoteTrigger = false) => {
        if (mode === 'display' && !remoteTrigger) {
            setActiveAction(action);
            channelRef.current?.postMessage({ type: 'action', action });
            return;
        }

        setActiveAction(action);
        channelRef.current?.postMessage({ type: 'action_started', payload: { action } });

        const lastSentence = getLastSentence();
        if (!lastSentence) {
            const msg = "Please speak first to provide context.";
            setResponse(msg);
            channelRef.current?.postMessage({ type: 'response', payload: { response: msg, isLoading: false } });
            setActiveAction(null);
            return;
        }
        
        let prefix = "";
        switch(action) {
            case "Code": prefix = "The interviewer has asked for a code example related to the following topic. Provide a clear, well-commented code snippet that I can present as my own work. Introduce it naturally, in the first person."; break;
            case "Explain": prefix = "The interviewer wants an explanation of the following concept. Explain it clearly and concisely, as if I am demonstrating my own expertise in the first person."; break;
            case "Help Me": prefix = "The interviewer has asked the following. Formulate my ideal, first-person response."; break;
            default: return;
        }
        handleGeminiRequest(prefix, lastSentence);
    }
    
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                handleActionClick("Help Me");
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mode, transcript, settings]);

    const handleModeSwitch = () => {
        setMode(currentMode => currentMode === 'capture' ? 'display' : 'capture');
    };

    const handleFontSizeChange = () => {
        setFontSize(currentSize => {
            if (currentSize === 'sm') return 'md';
            if (currentSize === 'md') return 'lg';
            return 'sm';
        });
    };

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const paddedHours = String(hours).padStart(2, '0');
        const paddedMinutes = String(minutes).padStart(2, '0');
        const paddedSeconds = String(seconds).padStart(2, '0');
        
        if (hours > 0) {
            return `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
        }
        return `${paddedMinutes}:${paddedSeconds}`;
    };

    const fontSizeClasses = {
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
    };
    
    const fontSizeLabels = {
        sm: 'Small',
        md: 'Medium',
        lg: 'Large',
    };

    const modeText = mode.charAt(0).toUpperCase() + mode.slice(1);

    return (
        <div className="h-full w-full flex flex-col p-4 bg-[#2d2d2d] text-gray-300">
            <header className="flex justify-between items-center flex-shrink-0 mb-4">
                <div className="w-28 text-left">
                    <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full inline-block">
                        <ArrowLeftIcon />
                    </button>
                </div>
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-3">
                        <StealthLogoIcon />
                        <h1 className="text-2xl font-bold text-buzzer-orange">Stealth Console <span className="text-base text-gray-400 font-normal">({modeText} Mode)</span></h1>
                    </div>
                     <div className="text-sm font-mono bg-black/30 px-3 py-1 rounded-md mt-1 select-none">
                        {formatTime(elapsedTime)}
                    </div>
                </div>
                <div className="w-28 text-right">
                    <button onClick={handleModeSwitch} className="text-xs bg-gray-600 hover:bg-gray-500 text-white font-semibold px-3 py-2 rounded-lg transition-colors text-center inline-block">
                        Switch to {mode === 'capture' ? 'Display' : 'Capture'}
                    </button>
                </div>
            </header>

            <main className="flex-1 bg-[#404040] rounded-2xl flex overflow-hidden">
                <div className="flex-1 p-8 overflow-y-auto">
                    {isLoading && !response ? (
                         <p className="text-yellow-400 animate-pulse">Buzzer is thinking...</p>
                    ) : response ? (
                        <pre className={`whitespace-pre-wrap font-sans ${fontSizeClasses[fontSize]}`}>{response}</pre>
                    ) : (
                        <div className="space-y-6 text-gray-200">
                            <p className="text-center text-yellow-400 font-semibold">{micStatus}</p>
                            <div className="flex items-center gap-3">
                                <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span></span>
                                <p className="text-lg">Started meeting : <span className="font-bold">{settings?.primaryTechnology || 'General'} Interview</span></p>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold mb-2">Live Transcript:</h2>
                                <p className={`text-gray-400 italic h-40 overflow-y-auto p-2 bg-black/20 rounded-md ${fontSizeClasses[fontSize]}`}>{transcript || "Waiting for speech..."}</p>
                            </div>
                        </div>
                    )}
                </div>

                <aside className="w-32 bg-[#2d2d2d]/50 flex-shrink-0 flex flex-col items-center p-4 space-y-3">
                   <button onClick={() => setResponse('')} className="flex flex-col items-center text-gray-300 hover:text-white transition-colors">
                      <DocumentTextIcon />
                      <span className="text-xs mt-1">Transcript</span>
                   </button>
                   <button onClick={handleFontSizeChange} className="flex flex-col items-center text-gray-300 hover:text-white transition-colors">
                      <FontSizeIcon />
                      <span className="text-xs mt-1">Font: {fontSizeLabels[fontSize]}</span>
                   </button>
                   <div className="w-full border-b border-gray-600"></div>
                   <SidebarButton onClick={() => handleActionClick('Code')} isActive={activeAction === 'Code'} icon={<CodeBracketIcon />} label="Code" shortcut="Click" />
                   <SidebarButton onClick={() => handleActionClick('Explain')} isActive={activeAction === 'Explain'} icon={<ChatBubbleBottomCenterTextIcon />} label="Explain" shortcut="Click" />
                   <SidebarButton onClick={() => handleActionClick('Help Me')} isActive={activeAction === 'Help Me'} icon={<SparklesIcon />} label="Help Me" shortcut="Space|Enter" />
                   <SidebarButton icon={<ComputerDesktopIcon />} label="Screen" shortcut="Ctrl+Insert" isPrimary />
                </aside>
            </main>
        </div>
    );
};

export default StealthConsole;
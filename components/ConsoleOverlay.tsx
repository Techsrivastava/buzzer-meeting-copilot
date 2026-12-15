import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
// Fix: Aliased Blob from @google/genai to GenAIBlob to avoid conflict with the global Blob type.
import { GoogleGenAI, Type, Modality, Blob as GenAIBlob, LiveServerMessage } from '@google/genai';
import { ConsoleSettings } from './ConsoleSetup';

// --- Audio Encoding Helpers for Live API ---
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Fix: Updated the return type to the aliased GenAIBlob.
function createBlob(data: Float32Array): GenAIBlob {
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

interface ConsoleOverlayProps {
  settings: ConsoleSettings | null;
  onClose: () => void;
}

const ConsoleOverlay: React.FC<ConsoleOverlayProps> = ({ settings, onClose }) => {
    // Window state
    const [position, setPosition] = useState({ x: window.innerWidth * 0.05, y: window.innerHeight * 0.05 });
    const [size, setSize] = useState({ width: window.innerWidth * 0.9, height: window.innerHeight * 0.9 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const overlayRef = useRef<HTMLDivElement>(null);

    // Feature state
    const [theme, setTheme] = useState<'dark' | 'transparent'>('dark');
    const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
    const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState<'topics' | 'transcription'>('transcription');
    
    // Transcription state
    const [finalTranscript, setFinalTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [micStatus, setMicStatus] = useState('Initializing...');
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    // Gemini AI state
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Topic Analysis State
    const [topics, setTopics] = useState<string[]>([]);
    const [isAnalyzingTopics, setIsAnalyzingTopics] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [topicSummary, setTopicSummary] = useState('');
    const [isSummarizing, setIsSummarizing] = useState(false);

    // Timer State
    const [elapsedTime, setElapsedTime] = useState(0);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY! }), []);

    // Timer effect
    useEffect(() => {
        const timerId = setInterval(() => {
            setElapsedTime(prevTime => prevTime + 1);
        }, 1000);

        return () => {
            clearInterval(timerId);
        };
    }, []);

    // Effect for setting initial size and position
    useEffect(() => {
        const initialWidth = window.innerWidth * 0.9;
        const initialHeight = window.innerHeight * 0.9;
        setSize({ width: initialWidth, height: initialHeight });
        setPosition({ x: (window.innerWidth - initialWidth) / 2, y: (window.innerHeight - initialHeight) / 2 });
    }, []);

    // Main effect for microphone and Gemini Live connection, runs once on mount
    useEffect(() => {
        let localMicStream: MediaStream | null = null;
        let localAudioContext: AudioContext | null = null;
        let localSessionPromise: Promise<any> | null = null;

        const startSession = async () => {
            try {
                setMicStatus('Waiting for mic...');
                const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                localMicStream = micStream;
                mediaStreamRef.current = micStream;
                
                setMicStatus('Connecting...');
                const sessionPromise = ai.live.connect({
                    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                    callbacks: {
                        onopen: () => setMicStatus('Listening...'),
                        onmessage: (message: LiveServerMessage) => {
                            const transcription = message.serverContent?.inputTranscription;
                            if (transcription) {
                                setInterimTranscript(prev => prev + transcription.text);
                            }
                            if (message.serverContent?.turnComplete) {
                                setInterimTranscript(currentInterim => {
                                    if (currentInterim.trim()) {
                                        setFinalTranscript(prevFinal => prevFinal + currentInterim.trim() + ' ');
                                    }
                                    return '';
                                });
                            }
                        },
                        onerror: (e: ErrorEvent) => {
                            console.error('Live API Error:', e);
                            setMicStatus(`Error: ${e.message}`);
                        },
                        onclose: () => {
                            setMicStatus('Connection closed.');
                        },
                    },
                    config: {
                        inputAudioTranscription: {},
                        responseModalities: [Modality.AUDIO],
                        systemInstruction: 'Only transcribe the user\'s speech in English.',
                    }
                });
                localSessionPromise = sessionPromise;
                sessionPromiseRef.current = sessionPromise;

                const session = await sessionPromise;
                
                const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                localAudioContext = context;
                audioContextRef.current = context;

                const source = context.createMediaStreamSource(micStream);
                const scriptProcessor = context.createScriptProcessor(4096, 1, 1);
                scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const pcmBlob = createBlob(inputData);
                    session.sendRealtimeInput({ media: pcmBlob });
                };
                source.connect(scriptProcessor);
                scriptProcessor.connect(context.destination);

            } catch (err) {
                 console.error("Mic/Session initialization failed:", err);
                if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
                    setMicStatus('Permission Denied');
                } else {
                    setMicStatus('Error');
                }
            }
        };

        startSession();

        // This cleanup runs only on component unmount
        return () => {
            localSessionPromise?.then(session => session.close());
            localMicStream?.getTracks().forEach(track => track.stop());
            if (localAudioContext?.state !== 'closed') {
                localAudioContext?.close();
            }
        };
    }, [ai]);


    // Drag and Resize Handlers
    const handleMouseDownDrag = (e: React.MouseEvent<HTMLDivElement>) => {
        if (overlayRef.current) {
            setIsDragging(true);
            const rect = overlayRef.current.getBoundingClientRect();
            dragStartRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
    };
    const handleMouseDownResize = (e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        setIsResizing(true);
    };
    
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                setPosition({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
            }
            if (isResizing) {
                setSize(prevSize => ({
                    width: Math.max(400, prevSize.width + e.movementX),
                    height: Math.max(300, prevSize.height + e.movementY)
                }));
            }
        };
        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(false);
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing]);

    const transcript = finalTranscript + interimTranscript;

    const handleGeminiRequest = async (currentPrompt: string) => {
        if (!currentPrompt.trim()) return;
        
        setIsLoading(true);
        setResponse('');

        try {
            const systemInstruction = `You are ${settings?.userName}, an industry professional currently in an interview with ${settings?.company}. Your objective is to act as the candidate and formulate your own answers to the interview questions.

Your background details:
- Your Resume: ${settings?.resume}
- Job Description for the role: ${settings?.jobDescription}
- Primary Technology Focus: ${settings?.primaryTechnology}
- Other relevant keywords: ${settings?.keywords.join(', ')}

Your task is to analyze the ongoing interview transcript and the latest question asked. Based on this context, craft a professional, confident, and direct answer in the first person (e.g., "In my previous role, I successfully implemented...", "I believe my skills in X make me a strong fit because...").

IMPORTANT: You are the interviewee. Do NOT act like an assistant providing hints. You must generate the response that the user should say out loud.${settings?.responseInstruction ? `\n\nAdditional Instructions for response style:\n${settings.responseInstruction}` : ''}`;
            
             const userPrompt = `Here is the interview transcript so far:\n"""${transcript}"""\n\nThe interviewer's latest question is: "${currentPrompt}"\n\nPlease provide my ideal response.`;
            
            const stream = await ai.models.generateContentStream({
                model: 'gemini-2.5-flash',
                contents: userPrompt,
                config: {
                    systemInstruction: systemInstruction,
                },
            });

            for await (const chunk of stream) {
                setResponse(prev => prev + chunk.text);
            }

        } catch (e) {
            console.error(e);
            let errorMessage = "An unexpected error occurred.";
            if (e instanceof Error) {
                 errorMessage = `Failed to generate response: ${e.message}`;
            }
            setResponse(`Error: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        const isTypingInInput = target.id === 'manual-prompt' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

        if (e.key === 'Enter' || e.key === ' ') {
            if (isTypingInInput && e.key === ' ') {
                return; // Allow spaces when typing manually
            }
            e.preventDefault();

            if (isTypingInInput && prompt.trim()) {
                 handleGeminiRequest(prompt);
                 setPrompt('');
            } else if (!isTypingInInput) {
                const sentences = transcript.split('. ').filter(s => s.trim().length > 0);
                const lastSentence = sentences[sentences.length - 1] || '';
                if (lastSentence) {
                    handleGeminiRequest(lastSentence);
                }
            }
        }
    };

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [transcript, prompt, settings]);


    // --- Topic Analysis Functions ---
    const analyzeTopics = async () => {
        if (!transcript.trim() || isAnalyzingTopics) return;
        setIsAnalyzingTopics(true);
        setTopics([]);
        setTopicSummary('');
        setSelectedTopic(null);
        try {
            const result = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Based on the following transcript, please identify up to 10 main topics of discussion. Transcript: """${transcript}"""`,
                config: {
                    systemInstruction: "You are an expert meeting analyst. Your task is to analyze a conversation transcript and identify the key topics discussed.",
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            topics: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        }
                    }
                }
            });

            const jsonResponse = JSON.parse(result.text);
            if (jsonResponse && jsonResponse.topics) {
                setTopics(jsonResponse.topics);
            }
        } catch (e) {
            console.error("Failed to analyze topics:", e);
            // In case of error, show a user-friendly message in the topics list
            setTopics(['Error analyzing topics.']);
        } finally {
            setIsAnalyzingTopics(false);
        }
    };

    const getTopicSummary = async (topic: string) => {
        if (!transcript.trim() || isSummarizing) return;
        setSelectedTopic(topic);
        setIsSummarizing(true);
        setTopicSummary('');
        try {
            const result = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `From the following transcript, please provide a concise summary of the discussion related to the topic: "${topic}". Transcript: """${transcript}"""`,
                config: {
                     systemInstruction: "You are an expert meeting analyst. Your task is to summarize a specific part of a conversation."
                }
            });
            setTopicSummary(result.text);
        } catch (e) {
            console.error(`Failed to summarize topic ${topic}:`, e);
            setTopicSummary("Could not generate summary for this topic.");
        } finally {
            setIsSummarizing(false);
        }
    };
    
    // --- UI Control Functions ---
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

    if (isMinimized) {
        return (
            <button
                onClick={() => setIsMinimized(false)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-buzzer-orange rounded-full text-white font-bold text-2xl flex items-center justify-center shadow-lg z-[101] hover:bg-orange-600 transition-transform hover:scale-110"
                aria-label="Maximize Console"
            >
                B
            </button>
        );
    }

    const themeClasses = theme === 'dark'
        ? 'bg-[#2a2a2a] text-gray-300'
        : 'bg-black/40 text-white backdrop-blur-sm';

    const panelThemeClasses = theme === 'dark'
        ? 'bg-[#3a3a3a]'
        : 'bg-white/10';
        
    const gridStyle: React.CSSProperties = {
        top: position.y,
        left: position.x,
        width: size.width,
        height: size.height,
        gridTemplateRows: 'auto 1fr auto',
        gridTemplateColumns: `80px 1fr ${isRightPanelCollapsed ? '24px' : 'clamp(250px, 30%, 400px)'}`,
    };

    return (
        <div
            ref={overlayRef}
            style={gridStyle}
            className={`fixed ${themeClasses} rounded-2xl shadow-2xl grid z-[100] overflow-hidden transition-[grid-template-columns] duration-300 ease-in-out`}
        >
            {/* Sidebar: Spans all 3 rows in column 1 */}
            <div className={`col-start-1 row-start-1 row-span-3 w-20 flex-shrink-0 ${panelThemeClasses} flex flex-col items-center py-4 space-y-2`}>
                 <div className="w-12 h-12 bg-buzzer-orange rounded-full flex items-center justify-center text-white font-bold text-2xl mb-4">B</div>
                
                 {['Theme', 'Font', 'Bullet', 'Detail'].map(item => (
                    <button 
                        key={item} 
                        onClick={
                            item === 'Theme' ? () => setTheme(t => t === 'dark' ? 'transparent' : 'dark') :
                            item === 'Font' ? handleFontSizeChange :
                            undefined
                        } 
                        className="w-full flex flex-col items-center py-2 text-xs hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <div className="w-8 h-8 bg-gray-500/50 rounded-md mb-1 flex items-center justify-center">
                            {item === 'Theme' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a4 4 0 014-4h10a4 4 0 014 4v12a4 4 0 01-4 4H7z" /></svg>}
                            {item === 'Font' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6.75 21L12 3l5.25 18M3.75 18h16.5" /></svg>}
                            {item === 'Bullet' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>}
                            {item === 'Detail' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                        </div>
                        {item}
                        {item === 'Font' && <span className="text-[10px] opacity-70">{fontSizeLabels[fontSize]}</span>}
                        {(item === 'Detail') && <span className="text-yellow-400 text-[10px]">👑</span>}
                    </button>
                 ))}

                <div className="!mt-auto pt-4 w-full space-y-2">
                     <button className="w-full flex flex-col items-center py-2 text-xs hover:bg-white/10 rounded-lg transition-colors">
                         <div className="w-8 h-8 bg-gray-500/50 rounded-md mb-1 flex items-center justify-center">
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                         </div>
                         Auto
                         <span className="text-yellow-400 text-[10px]">👑</span>
                    </button>
                     <button onClick={() => setIsMinimized(true)} className="w-full flex flex-col items-center py-2 text-xs hover:bg-white/10 rounded-lg transition-colors">
                        <div className="w-8 h-8 bg-gray-500/50 rounded-md mb-1 flex items-center justify-center">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                        </div>
                        Minimize
                    </button>
                    <button onClick={onClose} className="w-full flex flex-col items-center py-2 text-xs hover:bg-white/10 rounded-lg transition-colors">
                         <div className="w-8 h-8 bg-gray-500/50 rounded-md mb-1 flex items-center justify-center">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </div>
                        Close
                    </button>
                </div>
            </div>

            {/* Drag Handle: Row 1, Column 2 */}
            <div 
                className="col-start-2 row-start-1 h-8 flex-shrink-0 cursor-move flex items-center justify-center"
                onMouseDown={handleMouseDownDrag}
            >
                <div className="text-sm font-mono bg-black/20 px-3 py-1 rounded-md select-none flex items-center gap-2">
                    <span>{formatTime(elapsedTime)}</span>
                </div>
            </div>

            {/* Response Area: Row 2, Column 2 */}
            <div className="col-start-2 row-start-2 p-4 overflow-y-auto min-h-0">
                {isLoading && !response && <p className="text-yellow-400 animate-pulse">Buzzer is thinking...</p>}
                {response && <pre className={`whitespace-pre-wrap font-sans ${fontSizeClasses[fontSize]}`}>{response}</pre>}
            </div>
            
            {/* Bottom Bar: Row 3, Column 2 */}
            <div className="col-start-2 row-start-3 flex-shrink-0 p-4 flex items-center gap-4">
                <input
                    id="manual-prompt"
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Type or use your voice (press Space/Enter)"
                    className="flex-1 bg-gray-700/50 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-buzzer-orange"
                />
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg">Upgrade Plan</button>
                <div className="flex items-center">
                    <input type="checkbox" id="hide-convo" className="w-4 h-4 text-buzzer-orange bg-gray-700 border-gray-600 rounded focus:ring-buzzer-orange" />
                    <label htmlFor="hide-convo" className="ml-2 text-sm text-gray-400">Hide my conversation</label>
                </div>
            </div>

            {/* Right Panel Area: Spans all 3 rows in Column 3 */}
            <div className="col-start-3 row-start-1 row-span-3 flex overflow-hidden">
                {/* Right Panel Toggle */}
                <div className="flex items-center">
                    <button onClick={() => setIsRightPanelCollapsed(!isRightPanelCollapsed)} className="h-12 w-6 bg-gray-700/50 rounded-l-lg hover:bg-gray-600/50 flex items-center justify-center">
                        <svg className={`w-4 h-4 transition-transform ${isRightPanelCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>

                {/* Topics & Transcription Panel */}
                <div className={`flex-1 h-full ${panelThemeClasses} flex flex-col min-w-0`}>
                    <div className="flex p-2 border-b border-gray-500/50">
                        {['topics', 'transcription'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`flex-1 py-2 text-sm font-semibold capitalize transition-colors ${activeTab === tab ? 'text-white border-b-2 border-buzzer-orange' : 'text-gray-400'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <div className="p-4 flex-1 overflow-y-auto text-sm">
                        {activeTab === 'transcription' ? (
                            <>
                            <div className="flex items-center gap-2 mb-2">
                                    {micStatus === 'Listening...' && (
                                    <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                    )}
                                <p className="text-gray-400 font-semibold">{micStatus}</p>
                            </div>
                            <p className={fontSizeClasses[fontSize]}>{transcript}</p>
                            </>
                        ) : (
                            <div className="flex flex-col h-full">
                                <button
                                    onClick={analyzeTopics}
                                    disabled={isAnalyzingTopics}
                                    className="w-full bg-buzzer-orange text-white font-semibold px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isAnalyzingTopics && <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                                    {isAnalyzingTopics ? 'Analyzing...' : 'Refresh Topics'}
                                </button>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {topics.map((topic, i) => (
                                        <button
                                            key={i}
                                            onClick={() => getTopicSummary(topic)}
                                            className={`text-xs px-2 py-1 rounded-full border transition-colors ${selectedTopic === topic ? 'bg-orange-500 border-orange-400 text-white' : 'bg-gray-600 border-gray-500 hover:bg-gray-500'}`}
                                        >
                                            {topic}
                                        </button>
                                    ))}
                                </div>
                                {topics.length === 0 && !isAnalyzingTopics && <p className="text-gray-400 mt-4 text-center">No topics identified yet. Speak for a bit and then click "Refresh Topics".</p>}
                                {(selectedTopic || isSummarizing) && (
                                    <div className="mt-4 pt-4 border-t border-gray-500/50 flex-1">
                                        <h4 className="font-bold text-base text-white mb-2">Summary: <span className="text-buzzer-orange">{selectedTopic}</span></h4>
                                        {isSummarizing ? (
                                            <p className="text-yellow-400 animate-pulse">Generating summary...</p>
                                        ) : (
                                            <p className={`text-gray-300 whitespace-pre-wrap ${fontSizeClasses[fontSize]}`}>{topicSummary}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                  </div>
                </div>

            <div
                className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
                onMouseDown={handleMouseDownResize}
            ></div>
        </div>
    );
};

export default ConsoleOverlay;
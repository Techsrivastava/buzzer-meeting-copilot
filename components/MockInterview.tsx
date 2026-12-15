import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Blob } from '@google/genai';
import { ConsoleSettings } from './ConsoleSetup';
import { StealthLogoIcon, Cog6ToothIcon } from './icons/Icons';

// --- Audio Encoding/Decoding Helpers ---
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

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


interface MockInterviewProps {
    settings: ConsoleSettings;
    durationInMinutes: number;
    onClose: () => void;
}

interface ConversationTurn {
    speaker: 'Interviewer' | 'You';
    text: string;
}

const MockInterview: React.FC<MockInterviewProps> = ({ settings, durationInMinutes, onClose }) => {
    const [statusText, setStatusText] = useState('Initializing session...');
    const [timeLeft, setTimeLeft] = useState(durationInMinutes * 60);
    const [isFinished, setIsFinished] = useState(false);
    
    // Conversation Transcript State
    const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
    const [currentUserTurn, setCurrentUserTurn] = useState('');
    const [currentAiTurn, setCurrentAiTurn] = useState('');

    // Audio Settings State
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [volume, setVolume] = useState(1); // 0 to 2
    const [clarity, setClarity] = useState(50); // 0 to 100

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY! }), []);
    
    // Live API refs
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    
    // Audio playback refs
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const compressorNodeRef = useRef<DynamicsCompressorNode | null>(null);
    const audioQueue = useRef<AudioBuffer[]>([]);
    const isPlayingAudio = useRef(false);
    const nextStartTime = useRef(0);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    
    const isFinishedRef = useRef(isFinished);
    useEffect(() => {
        isFinishedRef.current = isFinished;
    }, [isFinished]);

    // Effect to update audio settings in real-time when sliders are moved
    useEffect(() => {
        const audioCtx = outputAudioContextRef.current;
        if (audioCtx) {
            if (gainNodeRef.current) {
                gainNodeRef.current.gain.setValueAtTime(volume, audioCtx.currentTime);
            }
            if (compressorNodeRef.current) {
                // Map clarity (0-100) to compressor threshold (-50dB to 0dB) and ratio (1 to 20)
                const threshold = -(clarity / 100) * 50;
                const ratio = 1 + (clarity / 100) * 19;
                compressorNodeRef.current.threshold.setValueAtTime(threshold, audioCtx.currentTime);
                compressorNodeRef.current.ratio.setValueAtTime(ratio, audioCtx.currentTime);
            }
        }
    }, [volume, clarity]);

    const processAudioQueue = () => {
        if (isPlayingAudio.current || audioQueue.current.length === 0 || !outputAudioContextRef.current) {
            return;
        }
        isPlayingAudio.current = true;
        const audioBuffer = audioQueue.current.shift();
        if (!audioBuffer) {
            isPlayingAudio.current = false;
            return;
        }

        const source = outputAudioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        
        if (gainNodeRef.current) {
            source.connect(gainNodeRef.current);
        } else {
            source.connect(outputAudioContextRef.current.destination);
        }
        
        source.onended = () => {
            isPlayingAudio.current = false;
            processAudioQueue();
        };
        
        const currentTime = outputAudioContextRef.current.currentTime;
        const startTime = Math.max(currentTime, nextStartTime.current);
        source.start(startTime);
        nextStartTime.current = startTime + audioBuffer.duration;
    };


    useEffect(() => {
        const systemInstruction = `You are an AI interviewer conducting a mock interview with a candidate named ${settings.userName}. Your name is Rohan. You are hiring for ${settings.company} for the role of ${settings.interviewTitle}. You must be professional, friendly, and engaging.

**Your Task:**
1.  Start the interview by introducing yourself and asking the first question.
2.  Listen carefully to the candidate's responses.
3.  Ask relevant follow-up questions based on their answers. If they ask for clarification (e.g., "can you repeat that?"), you must rephrase your last question. Do not move on to a new topic until their question is addressed.
4.  Mix behavioral and technical questions based on their resume and the job description.
5.  Maintain a natural conversational flow. Do not speak over the user.
6.  Towards the end of the session, wrap up the interview and ask if the candidate has any questions for you.
7.  Keep the interview within the total duration of ${durationInMinutes} minutes.
8.  **IMPORTANT**: Conduct the entire interview in Indian English. Use common Indian slang and conversational phrases where appropriate to make the interview feel authentic (e.g., "achha", "theek hai", "what's the scene?", "let's get started, shall we?").

**Context:**
- Candidate's Resume: ${settings.resume}
- Job Description: ${settings.jobDescription}`;

        setStatusText('Connecting to AI...');

        sessionPromiseRef.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: async () => {
                    setStatusText('Requesting microphone...');
                    try {
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        mediaStreamRef.current = stream;
                        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                        
                        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                        const gainNode = outputAudioContextRef.current.createGain();
                        const compressorNode = outputAudioContextRef.current.createDynamicsCompressor();
                        
                        compressorNode.knee.setValueAtTime(30, outputAudioContextRef.current.currentTime);
                        compressorNode.attack.setValueAtTime(0.003, outputAudioContextRef.current.currentTime);
                        compressorNode.release.setValueAtTime(0.25, outputAudioContextRef.current.currentTime);

                        gainNode.connect(compressorNode);
                        compressorNode.connect(outputAudioContextRef.current.destination);

                        gainNodeRef.current = gainNode;
                        compressorNodeRef.current = compressorNode;

                        // Trigger effect to set initial audio values
                        setVolume(v => v);
                        setClarity(c => c);

                        const source = audioContextRef.current.createMediaStreamSource(stream);
                        const scriptProcessor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(audioContextRef.current.destination);
                        setStatusText('Connected. The interview will begin shortly.');
                    } catch (err) {
                        console.error(err);
                        alert('Microphone access denied. This feature requires a microphone.');
                        onClose();
                    }
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.serverContent) {
                        const { inputTranscription, outputTranscription, modelTurn, turnComplete } = message.serverContent;
                        
                        if (inputTranscription) {
                            setStatusText('Listening...');
                            setCurrentUserTurn(prev => prev + inputTranscription.text);
                        }

                        if (outputTranscription) {
                            setStatusText('Interviewer is speaking...');
                            setCurrentAiTurn(prev => prev + outputTranscription.text);
                        }
                        
                        if (modelTurn?.parts[0]?.inlineData?.data && outputAudioContextRef.current) {
                           const audioData = decode(modelTurn.parts[0].inlineData.data);
                           const audioBuffer = await decodeAudioData(audioData, outputAudioContextRef.current, 24000, 1);
                           audioQueue.current.push(audioBuffer);
                           processAudioQueue();
                        }

                        if (turnComplete) {
                            const userTurnText = currentUserTurn.trim();
                            const aiTurnText = currentAiTurn.trim();
                            
                            setConversationHistory(prev => {
                                const newHistory = [...prev];
                                if (userTurnText) newHistory.push({ speaker: 'You', text: userTurnText });
                                if (aiTurnText) newHistory.push({ speaker: 'Interviewer', text: aiTurnText });
                                return newHistory;
                            });

                            setCurrentUserTurn('');
                            setCurrentAiTurn('');
                        }
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Live API Error:', e);
                    setStatusText(`Error: ${e.message}`);
                },
                onclose: () => {
                    if (!isFinishedRef.current) {
                        setStatusText('The session has ended.');
                    }
                },
            },
            config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                systemInstruction: systemInstruction,
            }
        });

        return () => {
            sessionPromiseRef.current?.then(session => session.close());
            mediaStreamRef.current?.getTracks().forEach(track => track.stop());
            audioContextRef.current?.close();
            outputAudioContextRef.current?.close();
        };
    }, [ai, settings, durationInMinutes, onClose]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    if (!isFinished) {
                        setIsFinished(true);
                        setStatusText('Mock interview complete!');
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isFinished]);
    
    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversationHistory, currentAiTurn, currentUserTurn]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="fixed inset-0 bg-[#2d2d2d] text-white flex flex-col p-8 z-[200]">
            <header className="flex justify-between items-start mb-6 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <StealthLogoIcon />
                    <h1 className="text-2xl font-bold text-buzzer-orange">Mock Interview</h1>
                </div>
                <div className="text-center">
                    <p className="font-mono text-3xl">{formatTime(timeLeft)}</p>
                    <p className="text-gray-400 text-sm">Time Remaining</p>
                </div>
                <div className="relative">
                     <button onClick={() => setIsSettingsOpen(prev => !prev)} className="p-2 hover:bg-gray-700 rounded-full">
                        <Cog6ToothIcon />
                    </button>
                    {isSettingsOpen && (
                         <div className="absolute top-12 right-0 bg-[#404040] w-64 p-4 rounded-lg shadow-lg border border-gray-600 z-10">
                            <h3 className="font-bold mb-3 text-center">Audio Settings</h3>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="volume" className="block text-sm font-medium mb-1">Volume</label>
                                    <input
                                        id="volume"
                                        type="range"
                                        min="0"
                                        max="2"
                                        step="0.1"
                                        value={volume}
                                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                                 <div>
                                    <label htmlFor="clarity" className="block text-sm font-medium mb-1">Clarity (Dynamics)</label>
                                    <input
                                        id="clarity"
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="1"
                                        value={clarity}
                                        onChange={(e) => setClarity(parseInt(e.target.value, 10))}
                                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <button onClick={onClose} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-semibold ml-4">End Session</button>
            </header>

            <main className="flex-1 bg-[#404040] rounded-2xl flex flex-col p-6 overflow-hidden">
                {isFinished ? (
                     <div className="flex-1 flex flex-col justify-center items-center text-center">
                         <h2 className="text-4xl font-bold mb-4">Great work!</h2>
                         <p className="text-lg text-gray-300 mb-8">You have completed the mock interview. You can close this window to return to your dashboard.</p>
                         <button onClick={onClose} className="bg-buzzer-orange text-white font-semibold px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-lg">
                            Back to Dashboard
                        </button>
                     </div>
                ) : (
                    <>
                        <div className="flex-1 overflow-y-auto pr-4 space-y-4">
                            {conversationHistory.map((turn, index) => (
                                <div key={index} className={`flex ${turn.speaker === 'You' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xl lg:max-w-2xl px-4 py-2 rounded-xl ${turn.speaker === 'You' ? 'bg-indigo-600' : 'bg-gray-600'}`}>
                                        <p className="font-bold text-sm mb-1">{turn.speaker}</p>
                                        <p className="whitespace-pre-wrap">{turn.text}</p>
                                    </div>
                                </div>
                            ))}
                            {currentAiTurn && (
                                 <div className="flex justify-start">
                                    <div className="max-w-xl lg:max-w-2xl px-4 py-2 rounded-xl bg-gray-600">
                                        <p className="font-bold text-sm mb-1">Interviewer</p>
                                        <p className="whitespace-pre-wrap">{currentAiTurn}</p>
                                    </div>
                                </div>
                            )}
                             {currentUserTurn && (
                                 <div className="flex justify-end">
                                    <div className="max-w-xl lg:max-w-2xl px-4 py-2 rounded-xl bg-indigo-600">
                                        <p className="font-bold text-sm mb-1">You</p>
                                        <p className="whitespace-pre-wrap">{currentUserTurn}</p>
                                    </div>
                                </div>
                            )}
                            <div ref={transcriptEndRef} />
                        </div>
                         <div className="flex-shrink-0 pt-4 text-center">
                            <p className="font-semibold text-yellow-400 animate-pulse">{statusText}</p>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default MockInterview;

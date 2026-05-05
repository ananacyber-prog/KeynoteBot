import React, { useState, useRef, useEffect } from 'react';
import { Mic, Monitor, StopCircle, Save, Trash2, Loader2, AlertCircle, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { transcribeAudio } from '../services/geminiService';
import { Transcript } from '../types';
import { audioBufferToWav } from '../lib/audioUtils';

export default function Recorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSource, setRecordingSource] = useState<'microphone' | 'system'>('microphone');
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      setError(null);
      chunksRef.current = [];
      let stream: MediaStream;

      if (recordingSource === 'microphone') {
        stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } 
        });
      } else {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          },
        });
        
        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length === 0) {
          stream.getTracks().forEach(t => t.stop());
          throw new Error("Audio tidak terpilih. Pastikan anda mencentang 'Bagikan Audio System' saat memilih tab/layar.");
        }
        stream.getVideoTracks().forEach(t => t.stop());
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await handleProcessing(audioBlob, recordingSource, duration);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal memulai rekaman.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleProcessing = async (blob: Blob, source: 'microphone' | 'system', dur: number) => {
    setIsProcessing(true);
    try {
      // Convert to WAV for higher quality output storage
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const wavBlob = audioBufferToWav(audioBuffer);
      
      const reader = new FileReader();
      reader.readAsDataURL(blob); // Still use original blob for AI to keep it simple, or wavBlob
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        const text = await transcribeAudio(base64Audio, 'audio/webm');
        
        const newTranscript: Transcript = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          duration: dur,
          text,
          source,
          blobUrl: URL.createObjectURL(wavBlob), // Use WAV blob for user download
        };

        setTranscripts(prev => [newTranscript, ...prev]);
        setIsProcessing(false);
      };
    } catch (err) {
      console.error(err);
      setError("Gagal memproses transkripsi atau konversi audio.");
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const deleteTranscript = (id: string) => {
    setTranscripts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      {/* Recording Console */}
      <div className="hardware-card p-8 relative">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="status-label">Device Status</h2>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 is-recording' : 'bg-gray-600'}`} />
              <span className="font-mono text-sm tracking-widest">
                {isRecording ? 'LIVE RECORDING' : 'STANDBY'}
              </span>
            </div>
            <div className="timer-display mt-4 font-mono text-5xl">
              {formatTime(duration)}
            </div>
          </div>

          <div className="flex flex-col gap-4 items-center">
            <div className="flex bg-gray-800 p-1 rounded-lg">
              <button
                onClick={() => setRecordingSource('microphone')}
                disabled={isRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
                  recordingSource === 'microphone' ? 'bg-gray-700 text-white shadow-inner' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Mic size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Microphone</span>
              </button>
              <button
                onClick={() => setRecordingSource('system')}
                disabled={isRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
                  recordingSource === 'system' ? 'bg-gray-700 text-white shadow-inner' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Monitor size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">System Audio</span>
              </button>
            </div>

            <div className="flex gap-4">
              {!isRecording ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startRecording}
                  className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-lg transition-colors"
                >
                  <div className="w-6 h-6 bg-white rounded-sm" />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={stopRecording}
                  className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-lg transition-colors text-black"
                >
                  <StopCircle size={32} />
                </motion.button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-200 text-sm"
          >
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        {isProcessing && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center space-y-4">
            <Loader2 className="animate-spin text-blue-400" size={48} />
            <div className="text-center">
              <p className="font-bold text-lg">Processing Transcription...</p>
              <p className="text-sm text-gray-400">Gemini AI is analyzing your audio</p>
            </div>
          </div>
        )}
      </div>

      {/* Transcription Results */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-gray-300 pb-2">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <Wand2 size={24} className="text-indigo-600" />
            Recent Transcripts
          </h3>
          <span className="text-sm bg-white px-3 py-1 rounded-full shadow-sm border border-gray-200 font-medium">
            {transcripts.length} Records
          </span>
        </div>

        <AnimatePresence mode="popLayout">
          {transcripts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gray-100 rounded-2xl p-12 text-center border-2 border-dashed border-gray-300"
            >
              <p className="text-gray-500">Belum ada rekaman. Mulai rekam untuk melihat hasil transkripsi di sini.</p>
            </motion.div>
          ) : (
            <div className="grid gap-6">
              {transcripts.map((transcript) => (
                <motion.div
                  key={transcript.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-gray-100 p-2 rounded-lg">
                          {transcript.source === 'microphone' ? <Mic size={20} className="text-gray-700" /> : <Monitor size={20} className="text-gray-700" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                            {transcript.source === 'microphone' ? 'Microphone' : 'System Audio'}
                          </p>
                          <p className="text-sm font-semibold">
                            {new Date(transcript.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {formatTime(transcript.duration)}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteTranscript(transcript.id)}
                        className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors rounded-lg"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 min-h-[100px]">
                      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap italic">
                        "{transcript.text}"
                      </p>
                    </div>

                    {transcript.blobUrl && (
                      <div className="flex items-center gap-4">
                        <audio src={transcript.blobUrl} controls className="h-8 grow" />
                        <a 
                          href={transcript.blobUrl} 
                          download={`transcript-${transcript.id}.wav`}
                          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-800"
                        >
                          <Save size={16} />
                          Simpan WAV
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

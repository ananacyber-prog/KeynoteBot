import React from 'react';
import Recorder from './components/Recorder';
import { Github, Info } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-xl italic select-none">K</span>
            </div>
            <h1 className="text-xl font-black tracking-tighter text-[#151619] select-none">
              KEYNOTE <span className="text-indigo-600">BOT</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="text-gray-500 hover:text-black transition-colors" title="How to use">
              <Info size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mt-8">
        <div className="max-w-4xl mx-auto px-4 text-center mb-12">
          <h2 className="text-5xl font-black tracking-tight text-[#151619] mb-4">
            Ubah Suara Menjadi <span className="text-indigo-600 italic">Teks.</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Rekam rapat Zoom, video YouTube, atau bicara langsung secara real-time. 
            AI kami akan mentranskripsi semuanya secara otomatis untuk Anda.
          </p>
        </div>

        <Recorder />
      </main>

      {/* Footer Info */}
      <footer className="mt-20 text-center py-10 border-t border-gray-200 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mb-10">
            <div className="space-y-3">
              <h4 className="font-bold text-sm uppercase tracking-wider text-gray-400">Fitur Utama</h4>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>• Rekam Mic & System Audio</li>
                <li>• Transkripsi Bertenaga AI</li>
                <li>• Support Multi-Bahasa</li>
                <li>• Tanpa Instalasi</li>
              </ul>
            </div>
            <div className="space-y-3 col-span-2">
              <h4 className="font-bold text-sm uppercase tracking-wider text-gray-400">Catatan Penting</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                Untuk merekam <strong>Zoom</strong> atau <strong>YouTube</strong>, gunakan opsi <strong>System Audio</strong>. 
                Saat dialog "Share Screen" muncul, pilih Tab/Window yang diinginkan dan pastikan centang kotak <strong>"Share Tab Audio"</strong> (pada Chrome) agar suara dapat terekam.
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-400 font-medium">
            © 2026 Keynote Bot. Desain by : Antay Lee • Made with Google AI.
          </p>
        </div>
      </footer>
    </div>
  );
}


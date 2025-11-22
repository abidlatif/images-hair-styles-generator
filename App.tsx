import React, { useState, useRef, useCallback } from 'react';
import { generateHairstyleGrid } from './services/geminiService';
import { Button, Card, LoadingSkeleton } from './components/UIComponents';
import { DEFAULT_PROMPT, GenerationState } from './types';
import { Camera, Download, Sparkles, Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [state, setState] = useState<GenerationState>({
    isLoading: false,
    error: null,
    generatedImage: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setState(prev => ({ ...prev, error: "File size too large. Please keep it under 5MB." }));
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setState({ isLoading: false, error: null, generatedImage: null });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage) return;

    setState({ isLoading: true, error: null, generatedImage: null });

    try {
      const result = await generateHairstyleGrid(selectedImage, prompt);
      setState({
        isLoading: false,
        error: null,
        generatedImage: result,
      });
    } catch (error: any) {
      setState({
        isLoading: false,
        error: error.message || "Failed to generate images. Please try again.",
        generatedImage: null,
      });
    }
  };

  const handleDownload = () => {
    if (state.generatedImage) {
      const link = document.createElement('a');
      link.href = state.generatedImage;
      link.download = 'hairstyle-grid-generated.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setState({ isLoading: false, error: null, generatedImage: null });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark to-slate-900 text-slate-200">
      {/* Header */}
      <header className="border-b border-slate-800 bg-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              StudioStyle AI
            </h1>
          </div>
          <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
            About
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Controls & Input */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-white leading-tight">
                Transform Your Look with <span className="text-indigo-400">AI Portraits</span>
              </h2>
              <p className="text-slate-400 text-lg">
                Upload a photo to generate a studio-quality 3x3 grid of different hairstyles instantly.
              </p>
            </div>

            <Card className="p-6 space-y-6">
              {/* Image Uploader */}
              <div 
                className={`relative border-2 border-dashed rounded-xl transition-all duration-300 aspect-[4/3] flex flex-col items-center justify-center
                  ${selectedImage ? 'border-indigo-500/50 bg-slate-900/50' : 'border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/50 cursor-pointer'}
                `}
                onClick={() => !selectedImage && fileInputRef.current?.click()}
              >
                {selectedImage ? (
                  <div className="relative w-full h-full group">
                    <img 
                      src={selectedImage} 
                      alt="Original" 
                      className="w-full h-full object-contain rounded-lg p-2" 
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                      <Button variant="secondary" onClick={(e) => { e.stopPropagation(); handleReset(); }}>
                        Change Photo
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-4 p-8">
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-indigo-400" />
                    </div>
                    <div className="space-y-2">
                      <p className="font-semibold text-white text-lg">Click to upload photo</p>
                      <p className="text-sm text-slate-500">JPG, PNG up to 5MB</p>
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {/* Prompt Editor */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <span className="bg-slate-700 w-1.5 h-1.5 rounded-full"></span>
                  Prompt Configuration
                </label>
                <textarea 
                  className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all placeholder-slate-600"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the grid you want..."
                />
              </div>

              {/* Action Button */}
              <Button 
                onClick={handleGenerate} 
                className="w-full" 
                isLoading={state.isLoading}
                disabled={!selectedImage}
              >
                {!selectedImage ? 'Upload a Photo First' : 'Generate Variations'}
              </Button>

              {state.error && (
                <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p>{state.error}</p>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 flex flex-col h-full">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                  Generated Result
                </h3>
                {state.generatedImage && (
                  <Button variant="outline" onClick={handleDownload} className="text-sm py-2 px-4">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                )}
             </div>

             <div className="flex-1 min-h-[500px] relative">
                {state.isLoading ? (
                  <div className="w-full h-full bg-slate-900/50 border border-slate-700/50 rounded-2xl flex items-center justify-center p-8">
                     <div className="grid grid-cols-3 gap-4 w-full max-w-lg aspect-square">
                        {[...Array(9)].map((_, i) => (
                           <LoadingSkeleton key={i} />
                        ))}
                     </div>
                  </div>
                ) : state.generatedImage ? (
                  <div className="w-full h-full bg-slate-900/50 border border-slate-700/50 rounded-2xl p-4 flex flex-col items-center justify-center">
                    <img 
                      src={state.generatedImage} 
                      alt="Generated Hair Styles" 
                      className="max-w-full max-h-[70vh] rounded-lg shadow-2xl object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-600 p-12 text-center">
                    <Camera className="w-16 h-16 mb-6 opacity-20" />
                    <p className="text-xl font-medium mb-2">Ready to Create</p>
                    <p>Upload a photo and hit generate to see the magic happen.</p>
                  </div>
                )}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

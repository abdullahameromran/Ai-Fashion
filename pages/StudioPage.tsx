import React, { useState, useCallback } from 'react';
import { AppState } from '../types';
import { toBase64, getMimeType } from '../utils/fileUtils';
import { generateAllAssets } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';

import ImageUploader from '../components/ImageUploader';
import Loader from '../components/Loader';
import ResultsDisplay from '../components/ResultsDisplay';
import { SparklesIcon } from '../components/icons';
import CategoryPicker from '../components/CategoryPicker';

const StudioPage: React.FC = () => {
  const { user } = useAuth();
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [productImage, setProductImage] = useState<File | null>(null);
  const [productImageUrl, setProductImageUrl] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['City Street', 'Night Time']);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File) => {
    setProductImage(file);
    setProductImageUrl(URL.createObjectURL(file));
    setAppState(AppState.READY);
    setError(null);
  }, []);

  const handleGenerate = async () => {
    if (!productImage) {
      setError("Please upload an image.");
      return;
    }
    if (selectedCategories.length === 0) {
      setError("Please select at least one category to describe the scene.");
      return;
    }
    
    setAppState(AppState.GENERATING);
    setError(null);
    setGeneratedImages([]);
    setGeneratedVideoUrl(null);
    setLoadingMessage('Preparing your assets...');

    const prompt = `A stylish model in a scene described by the following keywords: ${selectedCategories.join(', ')}.`;

    try {
      const base64Image = await toBase64(productImage);
      const mimeType = getMimeType(productImage);
      
      generateAllAssets({
          base64ImageData: base64Image,
          mimeType,
          prompt,
          onProgressUpdate: setLoadingMessage,
          onImageGenerated: (imageUrl) => {
              setGeneratedImages(prev => [...prev, imageUrl]);
          },
          onVideoGenerated: (videoUrl) => {
              setGeneratedVideoUrl(videoUrl);
          },
          onComplete: () => {
              setAppState(AppState.DONE);
          },
          onError: (e) => {
              console.error(e);
              const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
              setError(`Generation failed: ${errorMessage}`);
              setAppState(AppState.ERROR);
          }
      });
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(`Failed to process image: ${errorMessage}`);
      setAppState(AppState.ERROR);
    }
  };
  
  const handleReset = () => {
    setAppState(AppState.IDLE);
    setProductImage(null);
    if(productImageUrl) URL.revokeObjectURL(productImageUrl);
    setProductImageUrl(null);
    setGeneratedImages([]);
    setGeneratedVideoUrl(null);
    setError(null);
    setSelectedCategories(['City Street', 'Night Time']);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.hash = '/';
  };
  
  const renderContent = () => {
    switch (appState) {
      case AppState.IDLE:
        return <ImageUploader onImageSelect={handleImageSelect} />;
      case AppState.READY:
      case AppState.ERROR:
        return (
          <div className="w-full max-w-2xl mx-auto space-y-6">
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
              <img src={productImageUrl!} alt="Product Preview" className="max-h-80 mx-auto rounded-md" />
            </div>
            
            <CategoryPicker 
              selectedCategories={selectedCategories}
              onSelectionChange={setSelectedCategories}
            />

            {appState === AppState.ERROR && error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-sm">
                <p className="font-bold">Error:</p>
                <p>{error}</p>
              </div>
            )}
            <div className="flex justify-center space-x-4">
              <button
                onClick={handleReset}
                className="px-6 py-3 rounded-lg bg-gray-600 hover:bg-gray-500 text-white font-semibold transition-colors"
              >
                Start Over
              </button>
              <button
                onClick={handleGenerate}
                disabled={selectedCategories.length === 0}
                className="flex items-center justify-center px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SparklesIcon className="w-5 h-5 mr-2" />
                Generate
              </button>
            </div>
          </div>
        );
      case AppState.GENERATING:
      case AppState.DONE:
        return (
          <div className="w-full max-w-5xl mx-auto space-y-8">
            {appState === AppState.GENERATING && <Loader message={loadingMessage} />}
            {(generatedImages.length > 0 || generatedVideoUrl) && (
              <ResultsDisplay images={generatedImages} videoUrl={generatedVideoUrl} />
            )}
            {appState === AppState.DONE && (
              <div className="text-center">
                <button
                  onClick={handleReset}
                  className="px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold shadow-lg transform hover:scale-105 transition-all"
                >
                  Create Another
                </button>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
       <header className="w-full max-w-5xl mx-auto text-center mb-10 relative">
        <div className="absolute top-0 right-0 flex items-center space-x-4">
            <span className="text-sm text-gray-400">{user?.email}</span>
            <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold transition-colors"
            >
                Logout
            </button>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
          AI Fashion Studio
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          Transform your product photos into professional fashion shoots with a single click.
        </p>
      </header>
      <main className="w-full max-w-5xl mx-auto flex-grow flex items-center justify-center">
        {renderContent()}
      </main>
    </div>
  );
};

export default StudioPage;

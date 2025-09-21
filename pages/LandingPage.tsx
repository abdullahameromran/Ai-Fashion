import React, { useState, useCallback, useEffect } from 'react';
import { AppState } from '../types';
import { toBase64, getMimeType } from '../utils/fileUtils';
import { generateAllAssets } from '../services/geminiService';
import { supabase } from '../lib/supabaseClient';

import ImageUploader from '../components/ImageUploader';
import Loader from '../components/Loader';
import ResultsDisplay from '../components/ResultsDisplay';
import { SparklesIcon } from '../components/icons';
import CategoryPicker from '../components/CategoryPicker';

const LandingPage = () => {
  // State for the interactive demo
  const [demoState, setDemoState] = useState<AppState>(AppState.IDLE);
  const [productImage, setProductImage] = useState<File | null>(null);
  const [productImageUrl, setProductImageUrl] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['City Street', 'Night Time']);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [demoError, setDemoError] = useState<string | null>(null);
  const [remainingCredits, setRemainingCredits] = useState<number | null>(null);

  useEffect(() => {
    // Fetch remaining credits for the anonymous user on page load
    const fetchCredits = async () => {
      const { data, error } = await supabase.rpc('get_remaining_anonymous_credits');
      if (error) {
        console.error('Error fetching anonymous credits:', error);
        setRemainingCredits(0);
      } else {
        setRemainingCredits(data);
      }
    };
    fetchCredits();
  }, []);

  const handleImageSelect = useCallback((file: File) => {
    setProductImage(file);
    setProductImageUrl(URL.createObjectURL(file));
    setDemoState(AppState.READY);
    setDemoError(null);
  }, []);

  const handleGenerateDemo = async () => {
    if (!productImage) {
      setDemoError("Please upload an image.");
      return;
    }
    if (selectedCategories.length === 0) {
      setDemoError("Please select at least one category to describe the scene.");
      return;
    }

    setDemoState(AppState.GENERATING);
    setDemoError(null);
    setGeneratedImages([]);
    setGeneratedVideoUrl(null);
    setLoadingMessage('Checking your free credits...');

    try {
      // 1. Call the Supabase function to use a credit. It will error out if none are left.
      const { data: newRemainingCredits, error: rpcError } = await supabase.rpc('use_anonymous_credit');
      
      if (rpcError) {
        // The error message from the database function is user-friendly
        throw new Error(rpcError.message);
      }
      
      setRemainingCredits(newRemainingCredits);

      // 2. Proceed with generation
      const base64Image = await toBase64(productImage);
      const mimeType = getMimeType(productImage);
      const prompt = `A stylish model in a scene described by the following keywords: ${selectedCategories.join(', ')}.`;
      
      generateAllAssets({
        base64ImageData: base64Image,
        mimeType,
        prompt,
        onProgressUpdate: setLoadingMessage,
        onImageGenerated: (imageUrl) => setGeneratedImages(prev => [...prev, imageUrl]),
        onVideoGenerated: (videoUrl) => setGeneratedVideoUrl(videoUrl),
        onComplete: () => setDemoState(AppState.DONE),
        onError: (e) => {
          throw e; // Propagate error to the catch block
        }
      });
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setDemoError(`Generation failed: ${errorMessage}`);
      setDemoState(AppState.ERROR);
    }
  };

  const handleResetDemo = () => {
    setDemoState(AppState.IDLE);
    setProductImage(null);
    if (productImageUrl) URL.revokeObjectURL(productImageUrl);
    setProductImageUrl(null);
    setGeneratedImages([]);
    setGeneratedVideoUrl(null);
    setDemoError(null);
    setSelectedCategories(['City Street', 'Night Time']);
  };
  
  const showcaseItems = [
    {
      title: 'Classic White Tee',
      description: 'From a simple hanger shot to a compelling, urban streetwear look.',
      before: 'https://images.pexels.com/photos/428338/pexels-photo-428338.jpeg?auto=compress&cs=tinysrgb&w=400',
      after: 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
        title: 'Stylish Sunglasses',
        description: 'Turned a standard product photo into a sun-drenched, high-fashion lifestyle shot.',
        before: 'https://images.pexels.com/photos/702350/pexels-photo-702350.jpeg?auto=compress&cs=tinysrgb&w=400',
        after: 'https://images.pexels.com/photos/1368382/pexels-photo-1368382.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
        title: 'Elegant Timepiece',
        description: 'Elevated a studio watch photo into a detailed, professional on-model shot.',
        before: 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=400',
        after: 'https://images.pexels.com/photos/125779/pexels-photo-125779.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
  ];

  const renderDemoContent = () => {
    const hasCredits = remainingCredits !== null && remainingCredits > 0;
    
    if (remainingCredits === null) {
      return <div className="text-center text-gray-400">Checking free credits...</div>;
    }
    
    switch (demoState) {
      case AppState.IDLE:
        return hasCredits ? <ImageUploader onImageSelect={handleImageSelect} /> : null;
      case AppState.READY:
      case AppState.ERROR:
        return (
          <div className="w-full max-w-2xl mx-auto space-y-6">
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
              <img src={productImageUrl!} alt="Product Preview" className="max-h-80 mx-auto rounded-md" />
            </div>
            <CategoryPicker selectedCategories={selectedCategories} onSelectionChange={setSelectedCategories} />
            {demoState === AppState.ERROR && demoError && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-sm">
                <p className="font-bold">Error:</p>
                <p>{demoError}</p>
              </div>
            )}
            <div className="flex justify-center space-x-4">
              <button onClick={handleResetDemo} className="px-6 py-3 rounded-lg bg-gray-600 hover:bg-gray-500 text-white font-semibold transition-colors">Start Over</button>
              <button onClick={handleGenerateDemo} disabled={selectedCategories.length === 0} className="flex items-center justify-center px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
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
            {demoState === AppState.GENERATING && <Loader message={loadingMessage} />}
            {(generatedImages.length > 0 || generatedVideoUrl) && (
              <ResultsDisplay images={generatedImages} videoUrl={generatedVideoUrl} />
            )}
            {demoState === AppState.DONE && (
              <div className="text-center">
                <button onClick={handleResetDemo} className="px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold shadow-lg transform hover:scale-105 transition-all">Create Another</button>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Header */}
      <header className="container mx-auto px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
          AI Fashion Studio
        </h1>
        <nav>
          <a href="#/login" className="text-gray-300 hover:text-white px-4">Login</a>
          <a href="#/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
            Sign Up
          </a>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 pt-24 pb-16 text-center">
        <h2 className="text-5xl font-extrabold md:text-6xl leading-tight mb-4">
          Create Stunning Fashion Shoots in Seconds
        </h2>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
          Upload your product. Our AI generates endless, professional, on-model photos and videos. No studio required.
        </p>
        <a href="#/signup" className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-transform transform hover:scale-105 inline-block">
          Get Started for Free
        </a>
      </main>

      {/* Interactive Demo Section */}
      <section id="try-it-now" className="bg-gray-900 py-20">
        <div className="container mx-auto px-6 text-center border-t border-b border-gray-700 py-16">
          <h3 className="text-4xl font-bold mb-4">Try It Instantly</h3>
          <p className="text-gray-400 mb-2">No account needed. You have {remainingCredits ?? 0} free attempts remaining.</p>
          {remainingCredits !== null && remainingCredits <= 0 && demoState !== AppState.DONE && (
            <div className="max-w-md mx-auto bg-yellow-900/50 border border-yellow-700 text-yellow-300 p-4 rounded-lg">
                <p className="font-bold">You've used all your free attempts!</p>
                <p>Please <a href="#/signup" className="font-semibold underline hover:text-white">sign up</a> to continue generating.</p>
            </div>
          )}
          <div className="mt-12 min-h-[300px] flex items-center justify-center">
            {renderDemoContent()}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-800 py-20">
        <div className="container mx-auto px-6 text-center">
          <h3 className="text-4xl font-bold mb-12">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="p-6">
              <h4 className="text-2xl font-semibold mb-2">1. Upload Image</h4>
              <p className="text-gray-400">
                Start with a single photo of your fashion product. A clean background works best.
              </p>
            </div>
            <div className="p-6">
              <h4 className="text-2xl font-semibold mb-2">2. Pick Your Scene</h4>
              <p className="text-gray-400">
                Choose from dozens of locations, styles, and lighting setups to create the perfect vibe.
              </p>
            </div>
            <div className="p-6">
              <h4 className="text-2xl font-semibold mb-2">3. Generate Assets</h4>
              <p className="text-gray-400">
                Our AI gets to work, creating 5 photorealistic images and a professional video ad for your product.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section id="showcase" className="py-20 bg-gray-900">
        <div className="container mx-auto px-6 text-center">
          <h3 className="text-4xl font-bold mb-4">See What's Possible</h3>
          <p className="text-gray-400 max-w-2xl mx-auto mb-12">
            Witness how basic product photos are transformed into dynamic, professional marketing assets.
          </p>
          <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-8">
            {showcaseItems.map((item, index) => (
              <div key={index} className="bg-gray-800/50 rounded-lg p-6 text-left transform hover:scale-105 hover:bg-gray-800 transition-all duration-300">
                <div className="flex space-x-4 mb-4">
                  <div className="w-1/2">
                    <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">Before</span>
                    <img src={item.before} alt="Product before AI" className="rounded-md mt-1 aspect-square object-cover shadow-lg" />
                  </div>
                  <div className="w-1/2">
                    <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">After</span>
                    <img src={item.after} alt="Product after AI" className="rounded-md mt-1 aspect-square object-cover shadow-lg border-2 border-indigo-500/50" />
                  </div>
                </div>
                <h4 className="text-xl font-semibold mb-2 text-white">{item.title}</h4>
                <p className="text-gray-400 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} AI Fashion Studio. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
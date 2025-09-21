import React, { useState } from 'react';

interface ResultsDisplayProps {
  images: string[];
  videoUrl: string | null;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ images, videoUrl }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div className="w-full space-y-8">
      {videoUrl && (
        <div>
          <h2 className="text-3xl font-bold text-center mb-6">Generated Video</h2>
          <div className="bg-gray-800 p-2 rounded-lg shadow-lg">
            <video
              src={videoUrl}
              controls
              className="w-full max-w-2xl mx-auto rounded-md"
              autoPlay
              loop
              muted
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
      {images.length > 0 && (
        <div>
          <h2 className="text-3xl font-bold text-center mb-6">Generated Images</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {images.map((image, index) => (
              <div
                key={index}
                className="aspect-w-1 aspect-h-1 bg-gray-800 rounded-lg overflow-hidden cursor-pointer transform hover:scale-105 transition-transform duration-300"
                onClick={() => setSelectedImage(image)}
              >
                <img src={image} alt={`Generated fashion model ${index + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div className="relative p-4">
            <button
                onClick={closeModal}
                className="absolute -top-4 -right-4 bg-white text-black rounded-full h-8 w-8 flex items-center justify-center text-xl font-bold z-10"
            >
              &times;
            </button>
            <img 
              src={selectedImage} 
              alt="Enlarged view" 
              className="max-w-[90vw] max-h-[90vh] rounded-lg" 
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;

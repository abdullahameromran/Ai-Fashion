
import React from 'react';
import { SpinnerIcon } from './icons';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800/50 rounded-lg">
      <SpinnerIcon className="h-16 w-16 animate-spin text-indigo-400" />
      <p className="mt-6 text-lg font-medium text-gray-200">Generating Your Assets...</p>
      <p className="mt-2 text-sm text-gray-400 transition-all duration-300 min-h-[40px]">{message}</p>
    </div>
  );
};

export default Loader;

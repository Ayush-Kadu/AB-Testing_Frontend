// src/components/WireFrame.tsx
import React from 'react';

interface WireFrameProps {
  children: React.ReactNode;
}

const WireFrame: React.FC<WireFrameProps> = ({ children }) => {
  return (
    <div
      className="w-full md:w-2/3 flex items-start justify-center bg-cover bg-center overflow-auto min-h-screen py-6"
      style={{
        backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
        backgroundRepeat: 'no-repeat',
      }}
    >
      {children}
    </div>
  );
};

export default WireFrame;

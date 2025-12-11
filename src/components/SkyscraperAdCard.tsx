
'use client';

import React, { useEffect } from 'react';

const SkyscraperAdCard = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-gray-200" style={{ width: '160px', height: '600px' }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: '160px', height: '600px' }}
        data-ad-client="ca-pub-4631472959109930" // Replace with your ad client ID
        data-ad-slot="1122334455" // Replace with your ad slot ID
      ></ins>
    </div>
  );
};

export default SkyscraperAdCard;

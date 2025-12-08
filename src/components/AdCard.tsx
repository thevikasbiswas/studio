'use client';

import React, { useEffect } from 'react';

const AdCard = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-gray-200" style={{ width: '300px', height: '250px' }}>
      {/* 
        This is a placeholder for your square ad. 
        The ad will be 300x250 as specified.
      */}
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: '300px', height: '250px' }}
        data-ad-client="ca-pub-4631472959109930"
        data-ad-slot="1200816859"
      ></ins>
    </div>
  );
};

export default AdCard;

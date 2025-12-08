
'use client';

import React, { useEffect } from 'react';

const VerticalAdCard = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-gray-200" style={{ aspectRatio: '1 / 2' }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: '300px', height: '600px' }}
        data-ad-client="ca-pub-4631472959109930"
        data-ad-slot="8755873243"
      ></ins>
    </div>
  );
};

export default VerticalAdCard;

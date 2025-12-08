'use client';

import React, { useEffect } from 'react';

const BannerAdCard = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="w-full my-8 flex justify-center">
      <div className="rounded-lg overflow-hidden" style={{ width: '728px', height: '90px' }}>
        <ins
          className="adsbygoogle"
          style={{ display: 'inline-block', width: '728px', height: '90px' }}
          data-ad-client="ca-pub-4631472959109930"
          data-ad-slot="5555555555" // Replace with your actual 728x90 ad slot ID
        ></ins>
      </div>
    </div>
  );
};

export default BannerAdCard;

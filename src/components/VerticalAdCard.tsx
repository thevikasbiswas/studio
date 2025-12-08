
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
    <div className="w-full rounded-2xl overflow-hidden bg-gray-200" style={{ aspectRatio: '9 / 16' }}>
      {/* 
        This is a placeholder for your vertical ad. 
        Replace the data-ad-slot with your actual AdSense slot ID.
        The ad will be responsive and fill the container, maintaining a 9:16 aspect ratio.
      */}
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', height: '100%' }}
        data-ad-client="ca-pub-4631472959109930" // Replace with your client ID if different
        data-ad-slot="1234567890" // IMPORTANT: Replace with your new vertical ad slot ID
        data-ad-format="auto"
        data-full-width-responsive="true"
      ></ins>
    </div>
  );
};

export default VerticalAdCard;

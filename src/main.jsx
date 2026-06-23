import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { CvComposition, CV_HEIGHT, CV_WIDTH } from './CvComposition';
import './styles.css';

const root = createRoot(document.getElementById('root'));

root.render(
  <>
    <main className="viewer-shell">
      <a className="screen-download" href="./Kumar-Shantanu-CV.pdf" download>
        <span aria-hidden="true">↓</span> Download as PDF
      </a>
      <div className="app-shell">
        <Player
          component={CvComposition}
          compositionWidth={CV_WIDTH}
          compositionHeight={CV_HEIGHT}
          durationInFrames={1}
          fps={30}
          controls={false}
          autoPlay={false}
          loop={false}
          acknowledgeRemotionLicense
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </main>
    <section className="print-document" aria-hidden="true">
      <CvComposition />
    </section>
  </>
);

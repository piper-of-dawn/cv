import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { CvComposition, CV_HEIGHT, CV_WIDTH } from './CvComposition';
import './styles.css';

const roles = import.meta.glob('./roles/*.json', { eager: true, import: 'default' });
const roleSlug = window.location.pathname.match(/^\/roles\/([a-z0-9-]+)\/?$/)?.[1];
const role = roles[`./roles/${roleSlug}.json`];
const pdfPath = role ? `/roles/${roleSlug}/Kumar-Shantanu-CV.pdf` : './Kumar-Shantanu-CV.pdf';

if (role) document.title = `Kumar Shantanu — ${role.title} | ${role.company}`;

const root = createRoot(document.getElementById('root'));

root.render(
  <>
    <main className="viewer-shell">
      <a className="screen-download" href={pdfPath} download>
        <span aria-hidden="true">↓</span> Download as PDF
      </a>
      <div className="app-shell">
        <Player
          component={CvComposition}
          inputProps={{ role }}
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
      <CvComposition role={role} />
    </section>
  </>
);

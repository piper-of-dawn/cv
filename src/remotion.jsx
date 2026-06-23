import { registerRoot } from 'remotion';
import { Composition } from 'remotion';
import { CvComposition, CV_HEIGHT, CV_WIDTH } from './CvComposition';
import './styles.css';

const RemotionRoot = () => (
  <Composition
    id="KumarShantanuCV"
    component={CvComposition}
    width={CV_WIDTH}
    height={CV_HEIGHT}
    fps={30}
    durationInFrames={1}
  />
);

registerRoot(RemotionRoot);

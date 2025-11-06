import WebcamCard from '../WebcamCard';

export default function WebcamCardExample() {
  return <WebcamCard onDetect={(result) => console.log('Detected:', result)} />;
}

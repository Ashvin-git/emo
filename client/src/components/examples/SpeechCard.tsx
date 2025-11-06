import SpeechCard from '../SpeechCard';

export default function SpeechCardExample() {
  return <SpeechCard onAnalyze={(result) => console.log('Speech analyzed:', result)} />;
}

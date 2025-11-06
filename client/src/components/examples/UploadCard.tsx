import UploadCard from '../UploadCard';

export default function UploadCardExample() {
  return <UploadCard onAnalyze={(result) => console.log('Analyzed:', result)} />;
}

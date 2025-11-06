import TextInputCard from '../TextInputCard';

export default function TextInputCardExample() {
  return <TextInputCard onAnalyze={(result) => console.log('Text analyzed:', result)} />;
}

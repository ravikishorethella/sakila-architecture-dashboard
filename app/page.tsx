import fs from 'fs';
import path from 'path';
import Dashboard from './dashboard';
import architectureData from '../src/data/output.json';

export default async function Page() {
  const readMdFile = (fileName: string) => {
    const filePath = path.join(process.cwd(), 'src/data', fileName);
    return fs.readFileSync(filePath, 'utf8');
  };

  // Define both variables before passing them to the component
  const archMapContent = readMdFile('ARCHITECTURE_MAP.md');
  const readmeContent = readMdFile('README.md');
  
  return (
    <Dashboard 
      architectureData={architectureData} 
      archMapContent={archMapContent} 
      readmeContent={readmeContent} 
    />
  );
}
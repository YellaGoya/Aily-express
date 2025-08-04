import fs from 'fs';
import path from 'path';

await fs.readdir('/mnt/aily/da41c87b-12eb-4a75-b5ab-e49bd2b63d2a/a582ac8b-1323-45a7-b0ec-5cdd23f22bc5', (e, f) => {
  if (e) throw e;
  console.log(f);
});
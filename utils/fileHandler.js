import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// __dirname replacement in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const counterFilePath = path.join(__dirname, '..', 'data', 'counter.txt');

// Ensure the counter file exists with a default value
export const ensureFileExists = () => {
  if (!fs.existsSync(counterFilePath)) {
    console.log('Creating counter file...');
    fs.writeFileSync(counterFilePath, '0');
  }
};

export const readCount = () => {
  return new Promise((resolve, reject) => {
    let data = '';
    const readStream = fs.createReadStream(counterFilePath, 'utf8');

    readStream.on('data', (chunk) => {
      data += chunk;
    });

    readStream.on('end', () => {
      resolve(parseInt(data, 10) || 0);
    });

    readStream.on('error', (err) => {
      reject(err);
    });
  });
};

export const writeCount = (count) => {
  return new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(counterFilePath);
    writeStream.write(count.toString());
    writeStream.end();
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });
};

export const updateCount = async (change) => {
  try {
    let currentCount = await readCount();
    let newCount;
    if (change === 'reset') {
      newCount = 0;
    } else {
      newCount = currentCount + change;
    }
    await writeCount(newCount);
    return newCount;
  } catch (err) {
    console.error('Error updating counter:', err);
    throw err;
  }
};

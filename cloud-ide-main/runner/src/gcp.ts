import { Storage } from "@google-cloud/storage";  // Import the Google Cloud Storage client
import fs from "fs";
import path from "path";

// Initialize Google Cloud Storage client
const storage = new Storage({
    projectId: process.env.GCP_PROJECT_ID,   // Google Cloud Project ID
    keyFilename: process.env.GCP_KEYFILE_PATH    // Path to the service account key file
});

const bucketName = process.env.GCS_BUCKET ?? "";  // The Google Cloud Storage bucket name

export const fetchGCSFolder = async (prefix: string, localPath: string): Promise<void> => {
    const [files] = await storage.bucket(bucketName).getFiles({ prefix });
    
    for (const file of files) {
        const fileKey = file.name;
        const filePath = `${localPath}/${fileKey.replace(prefix, "")}`;
        
        const fileData = await file.download();
        await writeFile(filePath, fileData[0]);
    }
};

export async function copyGCSFolder(sourcePrefix: string, destinationPrefix: string): Promise<void> {
    try {
        const [files] = await storage.bucket(bucketName).getFiles({ prefix: sourcePrefix });

        if (files.length === 0) return;

        // Copy each object to the new location
        for (const file of files) {
            const sourceFile = file.name;
            let destinationKey = sourceFile.replace(sourcePrefix, destinationPrefix);

            // Perform the copy operation in GCS
            await storage.bucket(bucketName).file(sourceFile).copy(storage.bucket(bucketName).file(destinationKey));
            console.log(`Copied ${sourceFile} to ${destinationKey}`);
        }
    } catch (error) {
        console.error('Error copying folder:', error);
    }
}

function writeFile(filePath: string, fileData: Buffer): Promise<void> {
    return new Promise(async (resolve, reject) => {
        await createFolder(path.dirname(filePath));
        
        fs.writeFile(filePath, fileData, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

function createFolder(dirName: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        fs.mkdir(dirName, { recursive: true }, (err) => {
            if (err) {
                return reject(err);
            }
            resolve();
        });
    });
}

export const saveToGCS = async (key: string, filePath: string, content: string): Promise<void> => {
    const file = storage.bucket(bucketName).file(`${key}${filePath}`);
    await file.save(content);  // Save the content to the specified file in Google Cloud Storage
    console.log(`Saved content to ${key}${filePath}`);
};

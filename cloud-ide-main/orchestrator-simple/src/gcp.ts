import { Storage } from "@google-cloud/storage";
import fs from "fs";
import path from "path";

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET ?? "";

// Fetch a folder from GCS and save it locally
export const fetchGCSFolder = async (key: string, localPath: string): Promise<void> => {
    const [files] = await storage.bucket(bucketName).getFiles({ prefix: key });
    for (const file of files) {
        const destinationPath = `${localPath}/${file.name.replace(key, "")}`;
        await writeFile(destinationPath, await file.download());
    }
};

// Copy a folder within GCS
export async function copyGCSFolder(sourcePrefix: string, destinationPrefix: string): Promise<void> {
    const [files] = await storage.bucket(bucketName).getFiles({ prefix: sourcePrefix });

    for (const file of files) {
        const destinationPath = file.name.replace(sourcePrefix, destinationPrefix);
        await file.copy(storage.bucket(bucketName).file(destinationPath));
        console.log(`Copied ${file.name} to ${destinationPath}`);
    }
}

function writeFile(filePath: string, fileData: Buffer | [Buffer]): Promise<void> {
    return new Promise(async (resolve, reject) => {
        await createFolder(path.dirname(filePath));
        fs.writeFile(filePath, Array.isArray(fileData) ? fileData[0] : fileData, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

function createFolder(dirName: string) {
    return new Promise<void>((resolve, reject) => {
        fs.mkdir(dirName, { recursive: true }, (err) => {
            if (err) {
                return reject(err);
            }
            resolve();
        });
    });
}

// Save a file to GCS
export const saveToGCS = async (key: string, filePath: string, content: string): Promise<void> => {
    const destination = `${key}${filePath}`;
    const file = storage.bucket(bucketName).file(destination);

    await file.save(content, {
        metadata: { contentType: "text/plain" }, // Adjust content type as needed
    });

    console.log(`Saved ${filePath} to GCS at ${destination}`);
};

import { Storage } from "@google-cloud/storage";

const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID,
  keyFilename: process.env.GCP_KEYFILE_PATH, // Path to your service account key file
});

const bucketName = process.env.GCS_BUCKET ?? "";

export async function copyGCSFolder(sourcePrefix: string, destinationPrefix: string, pageToken?: string): Promise<void> {
  try {
    const bucket = storage.bucket(bucketName);

    // List all objects in the source folder, with pagination support
    const options = {
      prefix: sourcePrefix,
      pageToken: pageToken,
    };

    const [files, metadata] = await bucket.getFiles(options);

    if (files.length === 0) return;

    // Copy each object to the new location
    await Promise.all(
      files.map(async (file) => {
        const destinationFileName = file.name.replace(sourcePrefix, destinationPrefix);
        console.log(`Copying ${file.name} to ${destinationFileName}`);
        await file.copy(bucket.file(destinationFileName));
        console.log(`Copied ${file.name} to ${destinationFileName}`);
      })
    );

    // Check if there is another page of results and continue if necessary
    if (metadata.pageToken) {
      console.log("Continuing to next page...");
      await copyGCSFolder(sourcePrefix, destinationPrefix, metadata.pageToken);
    }
  } catch (error) {
    console.error("Error copying folder:", error);
  }
}

export const saveToGCS = async (key: string, filePath: string, content: string): Promise<void> => {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(`${key}${filePath}`);

    await file.save(content);
    console.log(`Saved file to ${file.name}`);
  } catch (error) {
    console.error("Error saving file to GCS:", error);
  }
};

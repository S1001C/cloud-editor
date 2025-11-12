"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveToGCS = void 0;
exports.copyGCSFolder = copyGCSFolder;
const storage_1 = require("@google-cloud/storage");
const storage = new storage_1.Storage({
    projectId: process.env.GCP_PROJECT_ID,
    keyFilename: process.env.GCP_KEYFILE_PATH, // Path to your service account key file
});
const bucketName = (_a = process.env.GCS_BUCKET) !== null && _a !== void 0 ? _a : "";
function copyGCSFolder(sourcePrefix, destinationPrefix, pageToken) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const bucket = storage.bucket(bucketName);
            // List all objects in the source folder, with pagination support
            const options = {
                prefix: sourcePrefix,
                pageToken: pageToken,
            };
            const [files, metadata] = yield bucket.getFiles(options);
            if (files.length === 0)
                return;
            // Copy each object to the new location
            yield Promise.all(files.map((file) => __awaiter(this, void 0, void 0, function* () {
                const destinationFileName = file.name.replace(sourcePrefix, destinationPrefix);
                console.log(`Copying ${file.name} to ${destinationFileName}`);
                yield file.copy(bucket.file(destinationFileName));
                console.log(`Copied ${file.name} to ${destinationFileName}`);
            })));
            // Check if there is another page of results and continue if necessary
            if (metadata.pageToken) {
                console.log("Continuing to next page...");
                yield copyGCSFolder(sourcePrefix, destinationPrefix, metadata.pageToken);
            }
        }
        catch (error) {
            console.error("Error copying folder:", error);
        }
    });
}
const saveToGCS = (key, filePath, content) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(`${key}${filePath}`);
        yield file.save(content);
        console.log(`Saved file to ${file.name}`);
    }
    catch (error) {
        console.error("Error saving file to GCS:", error);
    }
});
exports.saveToGCS = saveToGCS;

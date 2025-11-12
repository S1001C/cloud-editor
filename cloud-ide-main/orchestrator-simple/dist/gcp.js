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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveToGCS = exports.copyGCSFolder = exports.fetchGCSFolder = void 0;
const storage_1 = require("@google-cloud/storage");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const storage = new storage_1.Storage();
const bucketName = (_a = process.env.GCS_BUCKET) !== null && _a !== void 0 ? _a : "";
// Fetch a folder from GCS and save it locally
const fetchGCSFolder = (key, localPath) => __awaiter(void 0, void 0, void 0, function* () {
    const [files] = yield storage.bucket(bucketName).getFiles({ prefix: key });
    for (const file of files) {
        const destinationPath = `${localPath}/${file.name.replace(key, "")}`;
        yield writeFile(destinationPath, yield file.download());
    }
});
exports.fetchGCSFolder = fetchGCSFolder;
// Copy a folder within GCS
function copyGCSFolder(sourcePrefix, destinationPrefix) {
    return __awaiter(this, void 0, void 0, function* () {
        const [files] = yield storage.bucket(bucketName).getFiles({ prefix: sourcePrefix });
        for (const file of files) {
            const destinationPath = file.name.replace(sourcePrefix, destinationPrefix);
            yield file.copy(storage.bucket(bucketName).file(destinationPath));
            console.log(`Copied ${file.name} to ${destinationPath}`);
        }
    });
}
exports.copyGCSFolder = copyGCSFolder;
function writeFile(filePath, fileData) {
    return new Promise((resolve, reject) => __awaiter(this, void 0, void 0, function* () {
        yield createFolder(path_1.default.dirname(filePath));
        fs_1.default.writeFile(filePath, Array.isArray(fileData) ? fileData[0] : fileData, (err) => {
            if (err) {
                reject(err);
            }
            else {
                resolve();
            }
        });
    }));
}
function createFolder(dirName) {
    return new Promise((resolve, reject) => {
        fs_1.default.mkdir(dirName, { recursive: true }, (err) => {
            if (err) {
                return reject(err);
            }
            resolve();
        });
    });
}
// Save a file to GCS
const saveToGCS = (key, filePath, content) => __awaiter(void 0, void 0, void 0, function* () {
    const destination = `${key}${filePath}`;
    const file = storage.bucket(bucketName).file(destination);
    yield file.save(content, {
        metadata: { contentType: "text/plain" }, // Adjust content type as needed
    });
    console.log(`Saved ${filePath} to GCS at ${destination}`);
});
exports.saveToGCS = saveToGCS;

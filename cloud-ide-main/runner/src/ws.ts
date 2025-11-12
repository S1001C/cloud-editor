import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { fetchDir, fetchFileContent, saveFile } from "./fs";
import { TerminalManager } from "./pty";
import { saveToGCS } from "./gcp";

const terminalManager = new TerminalManager();

export function initWs(httpServer: HttpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });

    io.on("connection", async (socket) => {
        const host = socket.handshake.headers.host;
        console.log(`host is ${host}`);
        const replId = host?.split(".")[0];
        console.log(`Socket connection established for ${replId}`);


        if (!replId) {
            socket.disconnect();
            terminalManager.clear(socket.id);
            return;
        }

        socket.emit("loaded", {
            rootContent: await fetchDir("/workspace", ""),
        });

        initHandlers(socket, replId);
    });
}

function initHandlers(socket: Socket, replId: string) {
    socket.on("disconnect", () => {
        console.log("user disconnected");
    });

    socket.on("ping", (data, callback) => {
        console.log("Ping received");
        callback({ status: "ok" });
    });

    socket.on("fetchDir", async (dir: string, callback) => {
        const dirPath = `/workspace/${dir}`;
        const contents = await fetchDir(dirPath, dir);
        callback(contents);
    });

    socket.on("fetchContent", async ({ path: filePath }: { path: string }, callback) => {
        const fullPath = `/workspace/${filePath}`;
        const data = await fetchFileContent(fullPath);
        callback(data);
    });

    socket.on("updateContent", async ({ path: filePath, content }: { path: string, content: string }) => {
        const fullPath = `/workspace/${filePath}`;
        await saveFile(fullPath, content);
        await saveToGCS(`code/${replId}`, filePath, content);
    });

    socket.on("requestTerminal", async () => {
        terminalManager.createPty(socket.id, replId, (data, id) => {
            socket.emit("terminal", {
                data: Buffer.from(data, "utf-8"),
            });
        });
    });

    socket.on("terminalData", async ({ data }: { data: string; terminalId: number }) => {
        terminalManager.write(socket.id, data);
    });
}

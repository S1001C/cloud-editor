// import { useSearchParams } from "react-router-dom";

export const Output = ({ replId }: { replId: string }) => {
    const INSTANCE_URI = `http://${replId}.prashantz.live:3000/user`;

    return (
        <div style={{ height: "40vh", background: "white" }}>
            <iframe width="100%" height="100%" src={`${INSTANCE_URI}`} />
        </div>
    );
};

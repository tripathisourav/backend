import { useRef, useState } from "react";
import { detect, init } from "../utils/utils";
import './face.scss'

export default function FaceExpression({ onClick = () => { } }) {
    const videoRef = useRef(null);
    const landmarkerRef = useRef(null);
    const streamRef = useRef(null);

    const [expression, setExpression] = useState("Ready");
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);

    async function startCamera() {
        await init({ landmarkerRef, videoRef, streamRef });
        setIsCameraOn(true);
        setExpression("Camera Active");
    }

    async function handleDetect() {
        setIsDetecting(true);
        setExpression("Analyzing...");

        const exp = detect({
            landmarkerRef,
            videoRef,
            setExpression,
        });

        if (!exp) {
            setIsDetecting(false);
            return;
        }

        // Stop camera
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject
                .getTracks()
                .forEach((track) => track.stop());
        }

        setIsCameraOn(false);
        setIsDetecting(false);
        setExpression(`Detected: ${exp}`);

        onClick(exp);
    }

    // Inside FaceExpression return:
    return (
        <div className="face-container">
            <div className="glass-panel camera-glass-frame">
                <video ref={videoRef} className="face__video" playsInline autoPlay />

                {!isCameraOn && (
                    <div className="camera-controls">
                        <button className="glass-btn" onClick={startCamera}>Activate Camera</button>
                    </div>
                )}
            </div>

            <div className="glass-panel status-pill">
                <p>Mood Detected: <span>{expression === "Ready" || expression === "Camera Active" ? "--" : expression}</span></p>

                {isCameraOn && (
                    <button className="glass-btn" onClick={handleDetect} disabled={isDetecting}>
                        {isDetecting ? "Scanning..." : "Detect Mood 💧"}
                    </button>
                )}
            </div>
        </div>
    );
}
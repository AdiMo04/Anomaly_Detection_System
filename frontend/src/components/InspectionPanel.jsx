
import { useEffect, useState } from "react";
import {
  Upload,
  ScanSearch,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
  Image as ImageIcon,
} from "lucide-react";

import api from "../services/api";

function InspectionPanel({ onInspectionComplete }) {
  const [file, setFile] = useState(null);
  const [model, setModel] = useState("patchcore");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedPrediction, setSelectedPrediction] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);


  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setFile(selectedFile || null);
    setResult(null);
    setError("");

    setPreviewUrl(
        selectedFile ? URL.createObjectURL(selectedFile) : null
    );
  };

  const handleInspection = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        `/predict/${model}`,
        formData
      );

      setResult(response.data);

      if (onInspectionComplete) {
        onInspectionComplete();
      }


    } catch (err) {
      console.error("Inspection error:", err);

      setError(
        err.response?.data?.detail ||
        "Inspection failed. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="inspection-section">
      <div className="section-heading">
        <h2>New Inspection</h2>
        <p>Upload a bottle image to detect manufacturing defects.</p>
      </div>

      <div className="inspection-grid">

        {/* Upload panel */}
        <div className="inspection-card">
          <h3>Upload Image</h3>
          <p className="card-description">
            Select a bottle image for quality inspection.
          </p>

          <label className="upload-area">
            <Upload size={32} />

            <strong>
              {file ? file.name : "Choose an image"}
            </strong>

            <span>
              Click to browse image files
            </span>

            <input
              id="inspection-image"
              name="file"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              hidden
            />
          </label>

          {previewUrl && (
            <div className="image-preview">
                <h4>Selected Image</h4>
                <img
                src={previewUrl}
                alt="Selected bottle preview"
                />
            </div>
          )}

          {file && (
            <div className="selected-file">
              <ImageIcon size={18} />
              <span>{file.name}</span>
            </div>
          )}

          <div className="model-selection">
            <label htmlFor="model">Select Detection Model</label>

            <select
                id="model"
                name="model"
                value={model}
                onChange={(event) => {
                    setModel(event.target.value);
                    setResult(null);
                }}
            >
              <option value="patchcore">PatchCore</option>
              <option value="autoencoder">CNN Autoencoder</option>
            </select>
          </div>

          <button
            className="inspect-button"
            onClick={handleInspection}
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="spinner" />
                Inspecting...
              </>
            ) : (
              <>
                <ScanSearch size={18} />
                Run Inspection
              </>
            )}
          </button>

          {error && (
            <p className="inspection-error">{error}</p>
          )}
        </div>

        {/* Result panel */}
        <div className="inspection-card">
          <h3>Inspection Result</h3>
          <p className="card-description">
            Detection results and anomaly localization.
          </p>

          {!result ? (
            <div className="result-placeholder">
              <ScanSearch size={42} />
              <p>Inspection results will appear here.</p>
            </div>
          ) : (
            <div className="result-content">

              <div
                className={`prediction-status ${
                  result.prediction === "Normal"
                    ? "normal"
                    : "defective"
                }`}
              >
                {result.prediction === "Normal" ? (
                  <CheckCircle2 size={25} />
                ) : (
                  <AlertTriangle size={25} />
                )}

                <div>
                  <span>Inspection Status</span>
                  <strong>{result.prediction}</strong>
                </div>
              </div>

              <div className="result-details">
                <div>
                  <span>Model</span>
                  <strong>{result.model}</strong>
                </div>

                <div>
                  <span>Anomaly Score</span>
                  <strong>{Number(result.anomaly_score).toFixed(6)}</strong>
                </div>

                <div>
                  <span>Threshold</span>
                  <strong>{Number(result.threshold).toFixed(6)}</strong>
                </div>

                <div>
                  <span>Inspection ID</span>
                  <strong>#{result.inspection_id}</strong>
                </div>
              </div>


              <div className="score-indicator">
                <div className="score-heading">
                    <h4>Anomaly Score vs Threshold</h4>
                    <span>
                    {result.prediction === "Defective"
                        ? "Threshold exceeded"
                        : "Within threshold"}
                    </span>
                </div>

                <div className="score-track">
                    <div
                    className={`score-fill ${
                        result.prediction === "Defective" ? "defective" : "normal"
                    }`}
                    style={{
                        width: `${
                        result.threshold > 0
                            ? Math.min(
                                (result.anomaly_score / result.threshold) * 100,
                                100
                            )
                            : 0
                        }%`,
                    }}
                    />
                </div>

                <p>
                    The model classifies the image as defective when its anomaly
                    score exceeds the configured threshold.
                </p>
              </div>



              <div className="image-comparison">
                <div className="comparison-item">
                    <h4>Original Image</h4>
                    <img
                    src={previewUrl}
                    alt="Original bottle"
                    />
                </div>

                <div className="comparison-item">
                    <h4>Anomaly Heatmap</h4>
                    <img
                    src={`data:image/png;base64,${result.heatmap}`}
                    alt="Inspection anomaly heatmap"
                    />
                </div>
              </div>




              <p className="result-message">
                {result.message}
              </p>

            </div>
          )}
        </div>

      </div>
    </section>
  );
}

export default InspectionPanel;

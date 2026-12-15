
import { useEffect, useState } from "react";
import { RefreshCw, History } from "lucide-react";
import api from "../services/api";

function InspectionHistory() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedPrediction, setSelectedPrediction] = useState("");
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");


const pageSize = 10;
const totalPages = Math.ceil(total / pageSize);

  useEffect(() => {
      const timer = setTimeout(() => {
        setDebouncedSearch(searchTerm);
      }, 400);

      return () => clearTimeout(timer);
  }, [searchTerm]);



  const fetchInspections = async () => {
    try {
      setLoading(true);
      setError("");


      const response = await api.get("/inspections", {
        params: {
            skip: (currentPage - 1) * pageSize,
            limit: pageSize,
            model_name: selectedModel || undefined,
            prediction: selectedPrediction || undefined,
            search: debouncedSearch.trim() || undefined,
        },
      });

      setInspections(response.data.inspections);
      setTotal(response.data.total);



    } catch (err) {
      console.error("History fetch error:", err);
      setError("Unable to load inspection history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspections();
  }, [selectedModel, selectedPrediction, currentPage, debouncedSearch]);


  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedInspection(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);


  useEffect(() => {
    if (selectedInspection) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedInspection]);


  console.log("Inspection records:", inspections);
  console.log(
    "Inspection IDs:",
    inspections.map((item) => item.inspection_id)
  );

  return (
    <section className="history-section">
      <div className="history-heading">
        <div>
          <h2>Inspection History</h2>
          <p>View previously completed quality inspections.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchInspections}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="history-card">

        <div className="history-filters">
          <div className="filter-group">
            <label htmlFor="model-filter">Filter by Model</label>
            <select
              id="model-filter"
              value={selectedModel}
              onChange={(event) => setSelectedModel(event.target.value)}
            >
              <option value="">All Models</option>
              <option value="patchcore">PatchCore</option>
              <option value="autoencoder">CNN Autoencoder</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="prediction-filter">Filter by Result</label>
            <select
              id="prediction-filter"
              value={selectedPrediction}
              onChange={(event) => setSelectedPrediction(event.target.value)}
            >
              <option value="">All Results</option>
              <option value="Normal">Normal</option>
              <option value="Defective">Defective</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filename-search">Search by Filename</label>
            <input
              id="filename-search"
              type="text"
              placeholder="e.g. 009.png"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <button
            className="clear-filters-button"
            onClick={() => {
              setSelectedModel("");
              setSelectedPrediction("");
              setSearchTerm("");
              setCurrentPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>



        {loading ? (
            <p className="history-message">
              Searching inspections...
            </p>
            ) : error ? (
            <p className="history-error">{error}</p>
            ) : inspections.length === 0 ? (
                  <div className="history-empty">
                    <History size={40} />

                    {searchTerm.trim() || selectedModel || selectedPrediction ? (
                      <>
                        <p>No matching inspections found.</p>
                        <span>Try changing your search or filters.</span>
                      </>
                    ) : (
                      <p>No inspections found yet.</p>
                    )}
                  </div>
                ) : (
            <>
                <div className="search-results-count">
                  {loading
                    ? "Searching..."
                    : `${total} matching inspections found`}
                </div>

                <div className="history-table-wrapper">
                <table className="history-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Filename</th>
                        <th>Model</th>
                        <th>Anomaly Score</th>
                        <th>Prediction</th>
                        <th>Inspection Date</th>
                    </tr>
                    </thead>

                    <tbody>
                      {inspections.length > 0 ? (
                        inspections.map((item) => (
                          <tr
                            key={item.inspection_id}
                            className="clickable-row"
                            onClick={() => setSelectedInspection(item)}
                          >
                            <td>{item.inspection_id}</td>
                            <td>{item.filename}</td>
                            <td>{item.model}</td>
                            <td>{Number(item.anomaly_score).toFixed(6)}</td>
                            <td>
                              <span
                                className={`history-status ${
                                  item.prediction === "Normal" ? "normal" : "defective"
                                }`}
                              >
                                {item.prediction}
                              </span>
                            </td>
                            <td>{new Date(item.inspected_at).toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="history-message">
                            No inspections match your search.
                          </td>
                        </tr>
                      )}
                    </tbody>
                </table>
                </div>

                <div className="pagination">
                <button
                    className="pagination-button"
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    disabled={currentPage === 1 || loading}
                >
                    Previous
                </button>

                <span className="pagination-info">
                    Page {currentPage} of {totalPages || 1}
                </span>

                <button
                    className="pagination-button"
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    disabled={currentPage >= totalPages || loading}
                >
                    Next
                </button>
                </div>
            </>
        )}


        {selectedInspection && (
          <div
            className="modal-overlay"
            onClick={() => setSelectedInspection(null)}
          >
            <div
              className="inspection-modal"
              onClick={(event) => event.stopPropagation()}
            >

              <div className="modal-header">
                <div>
                  <h2>Inspection Details</h2>
                  <p>Complete information about this inspection.</p>
                </div>

                <button
                  className="modal-close"
                  onClick={() => setSelectedInspection(null)}
                >
                  &times;
                </button>
              </div>

              <div className="modal-body">

                <div className="detail-item">
                  <span>Inspection ID</span>
                  <strong>{selectedInspection.inspection_id}</strong>
                </div>

                <div className="detail-item">
                  <span>Filename</span>
                  <strong>{selectedInspection.filename}</strong>
                </div>

                <div className="detail-item">
                  <span>Model Used</span>
                  <strong>{selectedInspection.model}</strong>
                </div>

                <div className="detail-item">
                  <span>Anomaly Score</span>
                  <strong>
                    {Number(selectedInspection.anomaly_score).toFixed(6)}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Threshold</span>
                  <strong>
                    {Number(selectedInspection.threshold).toFixed(6)}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Prediction</span>
                  <strong
                    className={
                      selectedInspection.prediction === "Normal"
                        ? "normal"
                        : "defective"
                    }
                  >
                    {selectedInspection.prediction}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Inspection Date</span>
                  <strong>
                    {new Date(selectedInspection.inspected_at).toLocaleString()}
                  </strong>
                </div>

              </div>

              <div className="modal-footer">
                <button
                  className="modal-close-button"
                  onClick={() => setSelectedInspection(null)}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )}


      </div>
    </section>
  );
}

export default InspectionHistory;

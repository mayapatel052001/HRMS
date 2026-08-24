import { useEffect, useState } from "react";
import { Eye, Download, Pencil, Trash2, Plus, Search, FileText } from "lucide-react";
import { getAllCvsApi, deleteCvApi } from "../../../api/cvApi";
import { itFieldOptions } from "../../../data/Dummy-Data";
import { showError, showToast, showConfirm } from "../../../utils/alert";
import Loader from "../../../components/Loader";
import CVFormModal from "../../HR-component/cv-components/CVFormModal";
import DocumentModal from "../../HR-component/model/DocumentModal";

const getStatusBadge = (status) => {
  switch (status) {
    case "Pending":
      return "badge badge-info";
    case "Shortlisted":
      return "badge badge-primary";
    case "Interview":
      return "badge badge-warning";
    case "Rejected":
      return "badge badge-error";
    default:
      return "badge";
  }
};

export default function CVManagement() {
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [itField, setItField] = useState("All");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCvs, setTotalCvs] = useState(0);

  const [formModal, setFormModal] = useState({ open: false, mode: "create", data: null });
  const [previewUrl, setPreviewUrl] = useState(null);

  // Debounce the search box so we don't fire a request on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchCvs = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getAllCvsApi({
        page: currentPage,
        limit: rowsPerPage,
        itField,
        search,
      });
      setCvs(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotalCvs(res.totalCvs || 0);
    } catch (err) {
      setError(err.message || "Failed to load candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCvs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itField, search]);

  const handleDelete = async (cv) => {
    const confirmed = await showConfirm({
      title: "Delete candidate?",
      text: `This will permanently remove ${cv.firstName} ${cv.lastName}'s CV.`,
      confirmButtonText: "Yes, delete",
      danger: true,
    });
    if (!confirmed) return;

    try {
      await deleteCvApi(cv._id);
      showToast("success", "Candidate deleted");
      fetchCvs();
    } catch (err) {
      showError("Delete failed", err.message || "Please try again");
    }
  };

  return (
    <div className="bg-slate-50 p-4 space-y-4 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white/80 backdrop-blur-xl border border-sky-100 rounded-2xl p-4 shadow-sm">
        <div>
          <h1 className="text-sky-600 text-xl font-bold">CV Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and review candidate resumes.</p>
        </div>
        <button
          onClick={() => setFormModal({ open: true, mode: "create", data: null })}
          className="btn btn-sm sm:btn-md bg-sky-600 hover:bg-sky-700 text-white border-0 gap-1.5 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Candidate / Upload CV
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white/80 backdrop-blur-xl border border-sky-100 rounded-2xl p-4 shadow-sm">
        <select
          className="select select-bordered select-sm sm:select-md w-full sm:w-64 border-sky-200 bg-white text-gray-700 focus:border-sky-400 focus:outline-none"
          value={itField}
          onChange={(e) => {
            setItField(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Fields</option>
          {itFieldOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <label className="input input-bordered input-sm sm:input-md flex items-center gap-2 w-full border-sky-200 focus-within:border-sky-400">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <input
            type="text"
            className="grow"
            placeholder="Search by name, email or mobile"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
      </div>

      {/* TABLE CARD */}
      <div className="overflow-x-auto rounded-2xl border border-sky-100 bg-white/80 backdrop-blur-xl shadow-lg">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <p className="text-sm text-error">{error}</p>
            <button onClick={fetchCvs} className="btn btn-sm btn-outline">
              Retry
            </button>
          </div>
        ) : cvs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <FileText className="h-10 w-10 text-base-content/20" />
            <p className="text-sm text-gray-500">No candidates found.</p>
          </div>
        ) : (
          <table className="table table-zebra min-w-[900px]">
            <thead className="bg-sky-600 shadow-lg">
              <tr className="text-md uppercase tracking-wider text-white">
                <th className="py-3">Sr. No.</th>
                <th className="py-3">Candidate Name</th>
                <th className="py-3">Email</th>
                <th className="py-3">Mobile Number</th>
                <th className="py-3">IT Field</th>
                <th className="py-3">CV / Resume</th>
                <th className="py-3">Uploaded Date</th>
                <th className="py-3">Status</th>
                <th className="py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cvs.map((cv, index) => (
                <tr
                  key={cv._id}
                  className={`hover:bg-sky-50/50 transition-all duration-200 ${
                    index % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                  }`}
                >
                  <td>{(currentPage - 1) * rowsPerPage + index + 1}</td>
                  <td>
                    <p className="font-semibold text-sm text-gray-800">
                      {cv.firstName} {cv.lastName}
                    </p>
                  </td>
                  <td className="text-sm text-gray-600">{cv.email}</td>
                  <td className="text-sm text-gray-600">{cv.mobile}</td>
                  <td>
                    <span className="bg-sky-100 px-2 py-1 rounded-lg text-[11px] font-medium text-sky-700 border border-sky-100">
                      {cv.itField}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => setPreviewUrl(cv.cvFile)}
                      className="text-sky-600 hover:underline text-sm font-medium"
                    >
                      {cv.cvFileName || "View CV"}
                    </button>
                  </td>
                  <td className="text-sm text-gray-600">
                    {new Date(cv.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <span
                      className={`${getStatusBadge(
                        cv.status
                      )} text-[11px] px-3 py-1 rounded-xl font-semibold shadow-sm`}
                    >
                      {cv.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setPreviewUrl(cv.cvFile)}
                        title="View"
                        className="bg-sky-500 w-8 h-8 rounded-lg text-white flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200"
                      >
                        <Eye size={16} />
                      </button>
                      <a
                        href={cv.cvFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        title="Download CV"
                        className="bg-slate-500 w-8 h-8 rounded-lg text-white flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200"
                      >
                        <Download size={16} />
                      </a>
                      <button
                        onClick={() => setFormModal({ open: true, mode: "edit", data: cv })}
                        title="Edit"
                        className="bg-green-500 w-8 h-8 rounded-lg text-white flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(cv)}
                        title="Delete"
                        className="bg-red-500 w-8 h-8 rounded-lg text-white flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      {!loading && !error && cvs.length > 0 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white/80 backdrop-blur-xl border border-sky-100 rounded-2xl p-4 shadow-sm">
          <div className="text-sm text-gray-600">
            Showing <span className="font-semibold">{(currentPage - 1) * rowsPerPage + 1}</span>{" "}
            to{" "}
            <span className="font-semibold">
              {Math.min(currentPage * rowsPerPage, totalCvs)}
            </span>{" "}
            of <span className="font-semibold">{totalCvs}</span> entries
          </div>
          <div className="join">
            <button
              className="join-item btn btn-sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              «
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                className={`join-item btn btn-sm ${
                  currentPage === i + 1 ? "bg-sky-600 text-white border-0" : ""
                }`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="join-item btn btn-sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              »
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {formModal.open && (
        <CVFormModal
          mode={formModal.mode}
          cvData={formModal.data}
          onClose={() => setFormModal({ open: false, mode: "create", data: null })}
          onSuccess={fetchCvs}
        />
      )}

      {/* VIEW / PREVIEW MODAL */}
      {previewUrl && (
        <DocumentModal url={previewUrl} label="Candidate CV" onClose={() => setPreviewUrl(null)} />
      )}
    </div>
  );
}

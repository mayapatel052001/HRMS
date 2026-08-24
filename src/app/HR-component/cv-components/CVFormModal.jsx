import { useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import BaseModal from "../../../components/BaseModal";
import { showError, showToast } from "../../../utils/alert";
import { itFieldOptions } from "../../../data/Dummy-Data";
import { createCvApi, updateCvApi } from "../../../api/cvApi";

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  itField: "",
  experience: "",
  skills: "",
};

export default function CVFormModal({ mode = "create", cvData = null, onClose, onSuccess }) {
  const isEdit = mode === "edit";

  const [form, setForm] = useState(
    isEdit && cvData
      ? {
          firstName: cvData.firstName || "",
          lastName: cvData.lastName || "",
          email: cvData.email || "",
          mobile: cvData.mobile || "",
          itField: cvData.itField || "",
          experience: cvData.experience || "",
          skills: (cvData.skills || []).join(", "),
        }
      : emptyForm
  );
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_FILE_TYPES.includes(selected.type)) {
      setErrors((prev) => ({ ...prev, file: "Only PDF, DOC and DOCX files are allowed" }));
      return;
    }

    setFile(selected);
    setErrors((prev) => ({ ...prev, file: undefined }));
  };

  const removeFile = () => setFile(null);

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = "First name is required";
    if (!form.lastName.trim()) next.lastName = "Surname is required";
    if (!form.email.trim()) next.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.mobile.trim()) next.mobile = "Mobile number is required";
    if (!form.itField) next.itField = "Please select an IT field";
    if (!isEdit && !file) next.file = "CV/resume file is required";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("cvFile", file);

    try {
      setLoading(true);

      if (isEdit) {
        await updateCvApi(cvData._id, formData);
        showToast("success", "Candidate updated");
      } else {
        await createCvApi(formData);
        showToast("success", "Candidate added");
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      showError("Something went wrong", err.message || "Please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      title={isEdit ? "Edit Candidate" : "Add Candidate / Upload CV"}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn btn-outline btn-sm sm:btn-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="cv-form"
            disabled={loading}
            className="btn btn-primary btn-sm sm:btn-md"
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                {isEdit ? "Saving..." : "Uploading..."}
              </>
            ) : isEdit ? (
              "Save Changes"
            ) : (
              "Submit / Upload CV"
            )}
          </button>
        </>
      }
    >
      <form id="cv-form" onSubmit={handleSubmit} className="space-y-5">
        {/* PERSONAL INFORMATION */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/50">
            Personal Information
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  First Name <span className="text-error">*</span>
                </span>
              </label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="e.g. Priya"
                className={`input input-bordered w-full ${errors.firstName ? "input-error" : ""}`}
              />
              {errors.firstName && (
                <span className="mt-1 text-xs text-error">{errors.firstName}</span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Surname / Last Name <span className="text-error">*</span>
                </span>
              </label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="e.g. Sharma"
                className={`input input-bordered w-full ${errors.lastName ? "input-error" : ""}`}
              />
              {errors.lastName && (
                <span className="mt-1 text-xs text-error">{errors.lastName}</span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Email <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="candidate@example.com"
                className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`}
              />
              {errors.email && <span className="mt-1 text-xs text-error">{errors.email}</span>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Mobile Number <span className="text-error">*</span>
                </span>
              </label>
              <input
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="9876543210"
                className={`input input-bordered w-full ${errors.mobile ? "input-error" : ""}`}
              />
              {errors.mobile && <span className="mt-1 text-xs text-error">{errors.mobile}</span>}
            </div>
          </div>
        </div>

        {/* PROFESSIONAL INFORMATION */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/50">
            Professional Information
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  IT Field / Category <span className="text-error">*</span>
                </span>
              </label>
              <select
                name="itField"
                value={form.itField}
                onChange={handleChange}
                className={`select select-bordered w-full ${errors.itField ? "select-error" : ""}`}
              >
                <option value="">Select IT Field</option>
                {itFieldOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.itField && (
                <span className="mt-1 text-xs text-error">{errors.itField}</span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Experience</span>
              </label>
              <input
                name="experience"
                value={form.experience}
                onChange={handleChange}
                placeholder="e.g. 2 years"
                className="input input-bordered w-full"
              />
            </div>

            <div className="form-control sm:col-span-2">
              <label className="label">
                <span className="label-text">Skills</span>
              </label>
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="Comma separated, e.g. React, Node.js, MongoDB"
                className="input input-bordered w-full"
              />
            </div>
          </div>
        </div>

        {/* CV UPLOAD */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/50">
            CV Upload
          </h4>

          {isEdit && cvData?.cvFileName && !file && (
            <p className="mb-2 text-xs text-base-content/60">
              Current file: <span className="font-medium">{cvData.cvFileName}</span> — choose a
              new file below only if you want to replace it.
            </p>
          )}

          {file ? (
            <div className="flex items-center justify-between rounded-lg border border-base-300 bg-base-100 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate text-sm">{file.name}</span>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="ml-2 shrink-0 text-base-content/50 hover:text-error"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="cv-file-input"
              className={`flex cursor-pointer items-center gap-3 rounded-lg border border-dashed px-3 py-3 transition-colors hover:border-primary/50 hover:bg-primary/5 ${
                errors.file ? "border-error" : "border-base-300"
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UploadCloud className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-base-content">
                  Click to upload CV/resume
                </span>
                <span className="text-xs text-base-content/40">PDF, DOC or DOCX</span>
              </span>
            </label>
          )}

          <input
            id="cv-file-input"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="hidden"
          />
          {errors.file && <span className="mt-1 block text-xs text-error">{errors.file}</span>}
        </div>
      </form>
    </BaseModal>
  );
}

import { useEffect, useState } from "react";
import {
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Globe,
  Briefcase,
  FileText,
  Pencil,
  Trash2,
  Save,
  X,
  Plus,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/companyprofile";

const emptyForm = {
  companyName: "",
  contactPerson: "",
  phone: "",
  companyEmail: "",
  address: "",
  website: "",
  industry: "",
  description: "",
};

export default function CompanyProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const requestHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/my-profile`, {
        headers: requestHeaders,
      });

      const data = await response.json();

      if (response.status === 404) {
        setProfile(null);
        setForm(emptyForm);
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load company profile.");
      }

      setProfile(data.profile);
      setForm({
        companyName: data.profile.companyName || "",
        contactPerson: data.profile.contactPerson || "",
        phone: data.profile.phone || "",
        companyEmail: data.profile.companyEmail || "",
        address: data.profile.address || "",
        website: data.profile.website || "",
        industry: data.profile.industry || "",
        description: data.profile.description || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        profile ? `${API_URL}/my-profile` : API_URL,
        {
          method: profile ? "PUT" : "POST",
          headers: requestHeaders,
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save company profile.");
      }

      setProfile(data.profile);
      setEditing(false);
      setMessage(data.message || "Company profile saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your company profile?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/my-profile`, {
        method: "DELETE",
        headers: requestHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete company profile.");
      }

      setProfile(null);
      setForm(emptyForm);
      setEditing(false);
      setMessage(data.message || "Company profile deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditing = () => {
    setMessage("");
    setError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);

    if (profile) {
      setForm({
        companyName: profile.companyName || "",
        contactPerson: profile.contactPerson || "",
        phone: profile.phone || "",
        companyEmail: profile.companyEmail || "",
        address: profile.address || "",
        website: profile.website || "",
        industry: profile.industry || "",
        description: profile.description || "",
      });
    } else {
      setForm(emptyForm);
    }
  };

  const statusStyle = {
    Pending: "warning",
    Approved: "success",
    Rejected: "danger",
  };

  const fields = [
    {
      name: "companyName",
      label: "Company Name",
      icon: Building2,
      type: "text",
    },
    {
      name: "contactPerson",
      label: "Contact Person",
      icon: User,
      type: "text",
    },
    {
      name: "phone",
      label: "Phone Number",
      icon: Phone,
      type: "tel",
    },
    {
      name: "companyEmail",
      label: "Company Email",
      icon: Mail,
      type: "email",
    },
    {
      name: "website",
      label: "Website",
      icon: Globe,
      type: "url",
    },
  ];

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-3 text-secondary">Loading company profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <p className="text-primary fw-semibold mb-1">EXHIBITOR PORTAL</p>
          <h2 className="fw-bold mb-1">Company Profile</h2>
          <p className="text-secondary mb-0">
            Manage your company's information and details.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={loadProfile}
        >
          <RefreshCw size={16} className="me-2" />
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success" role="alert">
          {message}
        </div>
      )}

      {/* Profile exists and user is viewing it */}
      {profile && !editing ? (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "58px",
                    height: "58px",
                    backgroundColor: "rgba(139, 92, 246, 0.12)",
                    color: "#8b5cf6",
                  }}
                >
                  <Building2 size={29} />
                </div>

                <div>
                  <h4 className="fw-bold mb-1">{profile.companyName}</h4>
                  <span className="text-secondary">
                    {profile.industry}
                  </span>
                </div>
              </div>

              <span
                className={`badge bg-${statusStyle[profile.status] || "secondary"}-subtle text-${statusStyle[profile.status] || "secondary"} px-3 py-2`}
              >
                {profile.status || "Pending"}
              </span>
            </div>

            <hr />

            <div className="row g-4 mt-1">
              {[
                ["Contact Person", profile.contactPerson, User],
                ["Phone Number", profile.phone, Phone],
                ["Company Email", profile.companyEmail, Mail],
                ["Website", profile.website || "Not provided", Globe],
                ["Address", profile.address, MapPin],
              ].map(([label, value, Icon]) => (
                <div className="col-md-6" key={label}>
                  <div className="d-flex gap-3">
                    <Icon size={19} className="text-primary mt-1" />
                    <div>
                      <small className="text-secondary d-block">{label}</small>
                      <span className="fw-semibold">{value}</span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="col-12">
                <div className="d-flex gap-3">
                  <FileText size={19} className="text-primary mt-1" />
                  <div>
                    <small className="text-secondary d-block">Description</small>
                    <p className="mb-0">
                      {profile.description || "No description provided."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <hr className="my-4" />

            <div className="d-flex flex-wrap gap-2 justify-content-end">
              <button
                type="button"
                className="btn btn-primary"
                onClick={startEditing}
              >
                <Pencil size={16} className="me-2" />
                Edit Profile
              </button>

              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={handleDelete}
              >
                <Trash2 size={16} className="me-2" />
                Delete Profile
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Create or edit form */
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4">
            <div className="mb-4">
              <h4 className="fw-bold">
                {profile ? "Edit Company Details" : "Create Company Profile"}
              </h4>
              <p className="text-secondary mb-0">
                Enter your company's information below.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {fields.map((field) => {
                  const Icon = field.icon;

                  return (
                    <div className="col-md-6" key={field.name}>
                      <label className="form-label fw-semibold">
                        {field.label}
                      </label>

                      <div className="input-group">
                        <span className="input-group-text">
                          <Icon size={17} />
                        </span>

                        <input
                          type={field.type}
                          name={field.name}
                          className="form-control"
                          value={form[field.name]}
                          onChange={handleChange}
                          required={field.name !== "website"}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Industry</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Briefcase size={17} />
                    </span>

                    <select
                      name="industry"
                      className="form-select"
                      value={form.industry}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Industry</option>
                      <option value="Technology">Technology</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Food & Beverage">Food & Beverage</option>
                      <option value="Education">Education</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Automotive">Automotive</option>
                      <option value="Gaming">Gaming</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Address</label>
                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    value={form.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">
                    Company Description
                  </label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Tell us about your company..."
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEditing}
                >
                  <X size={16} className="me-2" />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  <Save size={16} className="me-2" />
                  {saving
                    ? "Saving..."
                    : profile
                    ? "Update Profile"
                    : "Create Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

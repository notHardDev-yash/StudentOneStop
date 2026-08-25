import React, { useState } from "react";
import "./HackathonHub.css";

const hackathonsData = [
  {
    id: 1,
    title: "Smart India Hackathon 2026",
    organizer: "Government of India",
    date: "15 Sep 2026",
    deadline: "10 Sep 2026",
    mode: "Online + Offline",
    prize: "₹1,00,000",
    teamSize: "2 - 6 Members",
    category: "AI / Software",
    difficulty: "Advanced",
    description:
      "Build innovative technology solutions for real-world problems.",
  },
  {
    id: 2,
    title: "Google Solution Challenge",
    organizer: "Google",
    date: "28 Sep 2026",
    deadline: "20 Sep 2026",
    mode: "Online",
    prize: "₹75,000",
    teamSize: "1 - 4 Members",
    category: "AI / Cloud",
    difficulty: "Intermediate",
    description:
      "Build solutions using Google technologies to solve meaningful problems.",
  },
  {
    id: 3,
    title: "Microsoft Imagine Cup",
    organizer: "Microsoft",
    date: "05 Oct 2026",
    deadline: "25 Sep 2026",
    mode: "Online",
    prize: "₹2,00,000",
    teamSize: "1 - 4 Members",
    category: "Technology",
    difficulty: "Advanced",
    description:
      "Create technology-powered solutions that can make a real impact.",
  },
];

const initialForm = {
  name: "",
  email: "",
  phone: "",
  college: "",
  branch: "",
  year: "",
  teamName: "",
  teamSize: "",
  role: "",
  skills: "",
  github: "",
  linkedin: "",
};

export default function HackathonHub() {
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState("join");
  const [selectedHackathon, setSelectedHackathon] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const openForm = (hackathon, type) => {
    console.log("FORM OPEN:", hackathon.title, type);

    setSelectedHackathon(hackathon);
    setFormType(type);
    setForm(initialForm);
    setErrors({});
    setSuccess(false);
    setShowForm(true);

    document.body.style.overflow = "hidden";
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedHackathon(null);
    setErrors({});
    setSuccess(false);

    document.body.style.overflow = "auto";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter valid email";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^[0-9]{10}$/.test(form.phone)) {
      newErrors.phone = "Enter 10 digit phone number";
    }

    if (!form.college.trim()) {
      newErrors.college = "College is required";
    }

    if (!form.branch) {
      newErrors.branch = "Select branch";
    }

    if (!form.year) {
      newErrors.year = "Select year";
    }

    if (!form.teamName.trim()) {
      newErrors.teamName = "Team name is required";
    }

    if (!form.teamSize) {
      newErrors.teamSize = "Select team size";
    }

    if (!form.role) {
      newErrors.role = "Select your role";
    }

    if (!form.skills.trim()) {
      newErrors.skills = "Enter your skills";
    }

    if (!form.github.trim()) {
      newErrors.github = "GitHub profile is required";
    }

    if (!form.linkedin.trim()) {
      newErrors.linkedin = "LinkedIn profile is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const registration = {
      ...form,
      hackathon: selectedHackathon.title,
      organizer: selectedHackathon.organizer,
      type: formType,
      registeredAt: new Date().toISOString(),
    };

    try {
      const response = await fetch(import.meta.env.VITE_API_BASE_URL + "/hackathon/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registration),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      
      const data = await response.json();
      console.log("REGISTERED IN MONGODB:", data);
      
      // Still saving to local storage as backup / for immediate UI rendering
      const oldData = JSON.parse(localStorage.getItem("hackathonRegistrations")) || [];
      localStorage.setItem(
        "hackathonRegistrations",
        JSON.stringify([...oldData, data.data || registration])
      );
      
      setSuccess(true);
    } catch (error) {
      console.error("Failed to register:", error);
      alert("Failed to connect to the database. Please try again later.");
    }
  };

  return (
    <div className="hackathon-page">

      {/* HEADER */}

      <header className="hack-header">
        <div>
          <div className="hack-logo">
            🏆 HackathonHub
          </div>

          <p className="hack-subtitle">
            Discover hackathons, build teams & register.
          </p>
        </div>

        <div className="header-badge">
          🚀 StudentOneStop
        </div>
      </header>

      {/* HERO */}

      <section className="hack-hero">
        <span className="hero-tag">
          🔥 Trending Hackathons
        </span>

        <h1>
          Find Your Next
          <br />
          <span>Hackathon Challenge</span>
        </h1>

        <p>
          Explore upcoming hackathons, find teammates,
          create your own team and register in one place.
        </p>
      </section>

      {/* HACKATHONS */}

      <main className="hackathon-container">

        <h2>Upcoming Hackathons</h2>

        <div className="hackathon-grid">

          {hackathonsData.map((hackathon) => (

            <div className="hack-card" key={hackathon.id}>

              <div className="company-logo">
                {hackathon.organizer.charAt(0)}
              </div>

              <h3>{hackathon.title}</h3>

              <p className="organizer">
                {hackathon.organizer}
              </p>

              <p className="card-description">
                {hackathon.description}
              </p>

              <div className="card-info">
                <div>
                  📅
                  <span>{hackathon.date}</span>
                </div>

                <div>
                  🏆
                  <span>{hackathon.prize}</span>
                </div>

                <div>
                  👥
                  <span>{hackathon.teamSize}</span>
                </div>

                <div>
                  💻
                  <span>{hackathon.category}</span>
                </div>
              </div>

              {/* BUTTONS */}

              <div className="card-buttons">

                <button
                  type="button"
                  className="join-btn"
                  onClick={() =>
                    openForm(hackathon, "join")
                  }
                >
                  👥 Join Team
                </button>

                <button
                  type="button"
                  className="create-btn"
                  onClick={() =>
                    openForm(hackathon, "create")
                  }
                >
                  ➕ Create Team
                </button>

              </div>

            </div>

          ))}

        </div>

      </main>

      {/* ================= MODAL ================= */}

      {showForm && (

        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeForm();
            }
          }}
        >

          <div className="registration-modal">

            {!success ? (

              <>
                {/* MODAL HEADER */}

                <div className="modal-header">

                  <div>
                    <small>
                      {formType === "join"
                        ? "JOIN TEAM"
                        : "CREATE TEAM"}
                    </small>

                    <h2>
                      {formType === "join"
                        ? "Join Hackathon Team"
                        : "Create Your Team"}
                    </h2>

                    <p>
                      {selectedHackathon?.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="close-btn"
                    onClick={closeForm}
                  >
                    ✕
                  </button>

                </div>

                {/* FORM */}

                <form
                  className="registration-form"
                  onSubmit={handleSubmit}
                  noValidate
                >

                  <h3>👤 Personal Information</h3>

                  <div className="form-grid">

                    <FormInput
                      label="Full Name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      error={errors.name}
                      placeholder="Enter your full name"
                    />

                    <FormInput
                      label="Email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      error={errors.email}
                      placeholder="example@gmail.com"
                    />

                    <FormInput
                      label="Phone Number"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      error={errors.phone}
                      placeholder="10 digit mobile number"
                      maxLength={10}
                    />

                    <FormInput
                      label="College / University"
                      name="college"
                      value={form.college}
                      onChange={handleChange}
                      error={errors.college}
                      placeholder="Enter college name"
                    />

                    <FormSelect
                      label="Branch"
                      name="branch"
                      value={form.branch}
                      onChange={handleChange}
                      error={errors.branch}
                      options={[
                        "Computer Science",
                        "Information Technology",
                        "Electronics",
                        "Electrical",
                        "Mechanical",
                        "Civil",
                        "AI & Data Science",
                        "Other",
                      ]}
                    />

                    <FormSelect
                      label="Current Year"
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      error={errors.year}
                      options={[
                        "1st Year",
                        "2nd Year",
                        "3rd Year",
                        "4th Year",
                        "Graduate",
                      ]}
                    />

                  </div>

                  <h3>👥 Team Information</h3>

                  <div className="form-grid">

                    <FormInput
                      label={
                        formType === "create"
                          ? "Team Name"
                          : "Team Name to Join"
                      }
                      name="teamName"
                      value={form.teamName}
                      onChange={handleChange}
                      error={errors.teamName}
                      placeholder="Enter team name"
                    />

                    <FormSelect
                      label="Team Size"
                      name="teamSize"
                      value={form.teamSize}
                      onChange={handleChange}
                      error={errors.teamSize}
                      options={[
                        "1 Member",
                        "2 Members",
                        "3 Members",
                        "4 Members",
                        "5 Members",
                        "6 Members",
                      ]}
                    />

                    <FormSelect
                      label="Your Role"
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      error={errors.role}
                      options={[
                        "Team Leader",
                        "Frontend Developer",
                        "Backend Developer",
                        "Full Stack Developer",
                        "AI / ML Engineer",
                        "Data Analyst",
                        "UI / UX Designer",
                        "DevOps Engineer",
                        "Other",
                      ]}
                    />

                    <FormInput
                      label="Skills"
                      name="skills"
                      value={form.skills}
                      onChange={handleChange}
                      error={errors.skills}
                      placeholder="React, Python, ML..."
                    />

                  </div>

                  <h3>🔗 Developer Profiles</h3>

                  <div className="form-grid">

                    <FormInput
                      label="GitHub Profile"
                      name="github"
                      value={form.github}
                      onChange={handleChange}
                      error={errors.github}
                      placeholder="https://github.com/username"
                    />

                    <FormInput
                      label="LinkedIn Profile"
                      name="linkedin"
                      value={form.linkedin}
                      onChange={handleChange}
                      error={errors.linkedin}
                      placeholder="https://linkedin.com/in/username"
                    />

                  </div>

                  {/* FOOTER */}

                  <div className="form-footer">

                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={closeForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="submit-btn"
                    >
                      {formType === "join"
                        ? "✓ Confirm & Join Team"
                        : "🚀 Create Team"}
                    </button>

                  </div>

                </form>
              </>

            ) : (

              /* SUCCESS */

              <div className="success-screen">

                <div className="success-icon">
                  ✓
                </div>

                <h2>
                  Registration Successful!
                </h2>

                <p>
                  Your request for
                  <strong>
                    {" "}
                    {selectedHackathon?.title}
                  </strong>{" "}
                  has been submitted successfully.
                </p>

                <div className="success-details">

                  <div>
                    <small>Name</small>
                    <strong>{form.name}</strong>
                  </div>

                  <div>
                    <small>Email</small>
                    <strong>{form.email}</strong>
                  </div>

                  <div>
                    <small>Team</small>
                    <strong>{form.teamName}</strong>
                  </div>

                  <div>
                    <small>Role</small>
                    <strong>{form.role}</strong>
                  </div>

                </div>

                <button
                  className="success-close"
                  onClick={closeForm}
                >
                  Done
                </button>

              </div>

            )}

          </div>

        </div>

      )}

    </div>
  );
}


/* ================= INPUT ================= */

function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  maxLength,
}) {
  return (
    <div className="form-group">

      <label>
        {label}
        <span>*</span>
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        className={error ? "error" : ""}
      />

      {error && (
        <small className="error-text">
          ⚠ {error}
        </small>
      )}

    </div>
  );
}


/* ================= SELECT ================= */

function FormSelect({
  label,
  name,
  value,
  onChange,
  error,
  options,
}) {
  return (
    <div className="form-group">

      <label>
        {label}
        <span>*</span>
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className={error ? "error" : ""}
      >

        <option value="">
          Select {label}
        </option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}

      </select>

      {error && (
        <small className="error-text">
          ⚠ {error}
        </small>
      )}

    </div>
  );
}
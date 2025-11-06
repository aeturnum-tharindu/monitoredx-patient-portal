import React, { useEffect, useState } from "react";

// backend url
const API_URL = "http://localhost:8080/monitoredx-patient-service/api/patients";

export default function App() {
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        phone_number: "",
        email: "",
        address: {
            address: "",
            city: "",
            state: "",
            zip_code: "",
        },
    });

    const [editingId, setEditingId] = useState(null);
    const [editedPatient, setEditedPatient] = useState({});

    // Fetch all patients
    const fetchPatients = async () => {
        const response = await fetch(API_URL);
        const data = await response.json();
        setPatients(data);
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    // Handle add or update
    const savePatient = async (e) => {
        e.preventDefault();

        const method = editingId ? "PUT" : "POST";
        const url = editingId ? `${API_URL}/${editingId}` : API_URL;

        try {
            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            if (!response.ok) {
                // Backend responded with 4xx/5xx — parse the JSON body for error
                const errorData = await response.json();
                const errorMessage = errorData.message || "Something went wrong.";
                alert(`Error: ${errorMessage}`);
                return;
            }

            alert(`Patient added successfully!`);

            setForm({
                first_name: "",
                last_name: "",
                email: "",
                phone_number: "",
                address: {
                    address: "",
                    city: "",
                    state: "",
                    zip_code: ""
                },
            });
            setEditingId(null);
            fetchPatients();
        } catch (error) {
            console.error("Error submitting form:", error);
            alert("Network error or backend servc unavailable.");
        }

    };

    const editPatient = (patient) => {
        setForm({
            first_name: patient.first_name,
            last_name: patient.last_name,
            phone_number: patient.phone_number,
            email: patient.email,
            // address details
            address: {
                address: patient.address.address,
                city: patient.address.city,
                state: patient.address.state,
                zip_code: patient.address.zipCode
            }

        });
        setEditingId(patient.id);
    };

    const deletePatient = async (id) => {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        fetchPatients();
    };

    const handleEditClick = (patient) => {
        setEditingId(patient.id);
        setEditedPatient({ ...patient });
    };

    const handleCancelClick = () => {
        setEditingId(null);
        setEditedPatient({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Check if it's a nested field (like "address.city")
        if (name.includes(".")) {
            const [parent, child] = name.split(".");
            setEditedPatient((prev) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value,
                },
            }));
        } else {
            setEditedPatient((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSaveClick = async (id) => {
        try {
            const response = await fetch(`http://localhost:8080/monitoredx-patient-service/api/patients/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editedPatient),
            });

            if (response.ok) {
                alert("Patient updated successfully!");
                setEditingId(null);
                fetchPatients(); // reload data
            } else {
                const error = await response.json();
                alert("Error updating patient: " + error.message);
            }
        } catch (error) {
            alert("Something went wrong: " + error.message);
        }
    };

    return (
        <div style={{ padding: 20, fontFamily: "Arial" }}>
            <h2>Patients CRUD</h2>

            <form onSubmit={savePatient} style={{ marginBottom: 20 }}>
                <input
                    name="first_name"
                    placeholder="First Name"
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                // required
                />
                <input
                    name="last_name"
                    placeholder="Last Name"
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
                <input
                    name="phone_number"
                    placeholder="Phone Number"
                    value={form.phone_number}
                    onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                    required
                />
                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                />
                <input
                    name="address"
                    placeholder="Address"
                    value={form.address.address}
                    onChange={(e) => setForm({
                        ...form,
                        address: {
                            ...form.address,
                            address: e.target.value
                        }
                    })}
                />
                <input
                    name="city"
                    placeholder="City"
                    value={form.address.city}
                    onChange={(e) => setForm({
                        ...form,
                        address: {
                            ...form.address,
                            city: e.target.value
                        }
                    })}
                />
                <input
                    name="state"
                    placeholder="State"
                    value={form.address.state}
                    onChange={(e) => setForm({
                        ...form,
                        address: {
                            ...form.address,
                            state: e.target.value
                        }
                    })}
                />
                <input
                    name="zip_code"
                    placeholder="Zip Code"
                    value={form.address.zip_code}
                    onChange={(e) => setForm({
                        ...form,
                        address: {
                            ...form.address,
                            zip_code: e.target.value
                        }
                    })}
                />
                <button type="submit" style={{ marginLeft: 10 }}>
                    {editingId ? "Update" : "Add"}
                </button>
            </form>

            <table border="1" cellPadding="6" style={{ borderCollapse: "collapse" }}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>First</th>
                        <th>Last</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Address</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Zip Code</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {patients.map((p) => (
                        <tr key={p.id}>
                            <td>{p.id}</td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="first_name"
                                        value={editedPatient.first_name || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.first_name
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="last_name"
                                        value={editedPatient.last_name || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.last_name
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="phone_number"
                                        value={editedPatient.phone_number || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.phone_number
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="email"
                                        name="email"
                                        value={editedPatient.email || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.email
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="address.address"
                                        value={editedPatient.address?.address || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.address.address
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="address.city"
                                        value={editedPatient.address?.city || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.address.city
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="address.state"
                                        value={editedPatient.address?.state || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.address.state
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <input
                                        type="text"
                                        name="address.zip_code"
                                        value={editedPatient.address?.zip_code || ""}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    p.address.zip_code
                                )}
                            </td>
                            <td>
                                {editingId === p.id ? (
                                    <>
                                        <button onClick={() => handleSaveClick(p.id)}>Save</button>
                                        <button onClick={handleCancelClick}>Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={() => handleEditClick(p)}>Edit</button>
                                        <button onClick={() => deletePatient(p.id)}>Delete</button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

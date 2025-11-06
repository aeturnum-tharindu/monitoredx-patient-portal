import React, { useEffect, useState } from "react";

// You can change this if your backend runs elsewhere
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
                            <td>{p.first_name}</td>
                            <td>{p.last_name}</td>
                            <td>{p.phone_number}</td>
                            <td>{p.email}</td>
                            <td>{p.address.address}</td>
                            <td>{p.address.city}</td>
                            <td>{p.address.state}</td>
                            <td>{p.address.zip_code}</td>
                            <td>
                                <button onClick={() => editPatient(p)}>Edit</button>
                                <button onClick={() => deletePatient(p.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

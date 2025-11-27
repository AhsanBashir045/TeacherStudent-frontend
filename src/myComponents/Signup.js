import axios from "axios";
import "./Signup.css";
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from "react-hot-toast";


function Signup() {
    const [username, setUsername] = useState("");
    const [userpassword, setUserpassword] = useState("");
    const [confirmpassword, setConfirmpassword] = useState("");
    const [useremail, setUseremail] = useState("");
    const [userage, setUserage] = useState(18);
    const [dataObj, setDataObj] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editEmail, setEditEmail] = useState(null);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const res = await fetch('http://localhost:5000/user/getUsers');
            const data = await res.json();
            setDataObj(data);
        } catch (err) {
            console.error("Error fetching users:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const clearForm = () => {
        setUsername("");
        setUserpassword("");
        setConfirmpassword("");
        setUseremail("");
        setUserage(18);
        setErrors({});
        setIsEditing(false);
        setEditEmail(null);
    };

    const validateField = (fieldName, value) => {
        let message = "";

        switch (fieldName) {
            case "name":
                const trimmedValue = value.trim();
                if (!trimmedValue) {
                    message = "Name is required";
                } else if (trimmedValue.length < 3) {
                    message = "Name must be at least 3 characters";
                } else if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(trimmedValue)) {
                    message = "Name must contain only alphabets and one space (no extra spaces)";
                }
                break;
            case "email":
                const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;

                if (!value.trim()) message = "Email is required";
                else if (!emailRegex.test(value)) message = "Invalid email format";
                break;
            case "age":
                if (!value) message = "Age is required";
                else if (value < 18) message = "Age must be at least 18";
                else if (value > 120) message = "Age must be at less than or equal to 120";
                break;
            case "password":
                const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,14}$/;
                if (!isEditing && !value.trim()) message = "Password is required";
                else if (!passwordRegex.test(value)) message = "Password must be 8-14 chars, with one UpperCase letters, numbers & special char";
                break;
            case "confirmPassword":
                if (!isEditing && value !== userpassword) message = "Passwords do not match";
                break;
            default:
                break;
        }

        setErrors((prev) => ({ ...prev, [fieldName]: message }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!username.trim()) newErrors.name = "Name is required";
        if (!useremail.trim()) newErrors.email = "Email is required";
        else if (!/^\S+@\S+\.\S+$/.test(useremail)) newErrors.email = "Invalid email format";

        if (!userage || userage < 18) newErrors.age = "Age must be at least 18";

        if (!isEditing) {
            if (!userpassword.trim()) newErrors.password = "Password is required";
            else if (userpassword.length < 8) newErrors.password = "Password must be at least 8 characters";
            if (userpassword !== confirmpassword) newErrors.confirmPassword = "Passwords do not match";
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }

        const userPayload = {
            name: username.trim(),
            email: useremail.trim().toLowerCase(),
            age: userage,
        };

        if (userpassword) userPayload.password = userpassword;

        try {
            if (isEditing) {
                const res = await axios.put("http://localhost:5000/user/update", userPayload);
                if (res.status === 200) {
                    toast.success(res.data.message||"User updated successfully");
                }
            } else {
                const res = await axios.post("http://localhost:5000/user/signup", userPayload);
                if (res.status === 201) {
                    toast.success(res.data.message || "Signup successful");
                    navigate('/login');
                }
            }
            clearForm();
            fetchData();
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || "Unexpected error";

            if (status === 400) {
                toast.error("All fields are required.");
            } else if (status === 409) {
                setErrors({ email: "User already exists with this email." });
            } else if (status >= 500) {
                toast.error("Server error. Please try again later.");
            } else {
                toast.error(message);
            }
        }
    };

    const handleDelete = async (email) => {
        try {
            await axios.delete(`http://localhost:5000/user/delete/${email}`);
            toast.success("User deleted");
            if (editEmail === email) clearForm();
            fetchData();
        } catch (err) {
            toast.error("Delete failed");
            console.error(err);
        }
    };

    const emailKey = (e) => {
        if (e.key === ' ') {
            e.preventDefault();
        }
    };

    const passwordKey = (e) => {
        if (e.key === ' ') {
            e.preventDefault();
        }
    };




    const handleNameKeyDown = (e) => {
        const key = e.key;
        const value = e.target.value;
        const cursorPos = e.target.selectionStart;

        // Allow: Backspace, Tab, Arrow keys, Delete
        if (
            key === "Backspace" ||
            key === "ArrowLeft" ||
            key === "ArrowRight" ||
            key === "Delete"
        ) {
            return;
        }

        // Block digits and special characters
        if (!/^[a-zA-Z ]$/.test(key)) {
            e.preventDefault();
            return;
        }

        // Block leading space
        if (cursorPos === 0 && key === " ") {
            e.preventDefault();
            return;
        }

        // Block consecutive spaces
        if (
            key === " " &&
            (value[cursorPos - 1] === " " || value[cursorPos] === " ")
        ) {
            e.preventDefault();
            return;
        }
    };

    const handleEdit = (user) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setUsername(user.name);
        setUseremail(user.email);
        setUserage(user.age);
        setIsEditing(true);
        setEditEmail(user.email);
        setUserpassword("");
        setConfirmpassword("");
        setErrors({});
    };

    return (
        <>
            <div>
                <form id="userForm" onSubmit={handleSubmit} autoComplete="off">
                    <h2>{isEditing ? "Update User" : "Signup Form"}</h2>
                    <input
                        type="text"
                        placeholder="Name"
                        value={username}
                        onChange={(e) => {
                            setUsername(e.target.value);
                            validateField("name", e.target.value);
                        }}
                        onKeyDown={handleNameKeyDown}
                        id="Name"
                    />

                    {errors.name && <p className="error">{errors.name}</p>}

                    <input
                        type="email"
                        placeholder="Email"
                        value={useremail}
                        onChange={(e) => {
                            setUseremail(e.target.value);
                            validateField("email", e.target.value);
                        }}
                        onKeyDown={emailKey}
                        readOnly={isEditing}
                    />
                    {errors.email && <p className="error">{errors.email}</p>}

                    <input
                        type="number"
                        placeholder="Age"
                        value={userage}
                        onChange={(e) => {
                            setUserage(Number(e.target.value));
                            validateField("age", e.target.value);
                        }}
                        min={18}
                    />
                    {errors.age && <p className="error">{errors.age}</p>}

                    {!isEditing && (
                        <>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={userpassword}
                                onChange={(e) => {
                                    setUserpassword(e.target.value);
                                    validateField("password", e.target.value);
                                }}
                                onKeyDown={passwordKey}
                            />
                            {errors.password && <p className="error">{errors.password}</p>}

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Confirm Password"
                                value={confirmpassword}
                                onChange={(e) => {
                                    setConfirmpassword(e.target.value);
                                    validateField("confirmPassword", e.target.value);
                                }}
                                onKeyDown={passwordKey}
                            />
                            {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}
                            <div style={{ marginBottom: "10px" }}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={showPassword}
                                        onChange={(e) => setShowPassword(e.target.checked)}
                                    />{" "}
                                    Show Password
                                </label>
                            </div>
                        </>
                    )}

                    <button type="submit">{isEditing ? "Update" : "Signup"}</button>
                    <p style={{ textAlign: "center", marginTop: "10px" }}>Already have an account?<Link to="/login" style={{ color: "#007bff" }}>Sign In</Link></p>
                </form>

                {/* <div className="table-wrapper">
                <table id="dataTable">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Age</th>
                            <th>Password</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="tableBody">
                        {dataObj.map((user) => (
                            <tr key={user._id}>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.age}</td>
                                <td>{user.password}</td>
                                <td>
                                    <button onClick={() => handleEdit(user)}>Edit</button>
                                    <button onClick={() => handleDelete(user.email)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div> */}
            </div>
        </>
    );
}

export default Signup;


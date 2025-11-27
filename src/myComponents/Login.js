import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import "./Signup.css";



function Login() {
    const [userpassword, setUserpassword] = useState("");
    const [useremail, setUseremail] = useState("");
    const [errors, setErrors] = useState({});
    const [role, setRole] = useState("teacher");


    const navigate = useNavigate();


    const validateField = (fieldName, value) => {
        let message = "";

        switch (fieldName) {
            case "email":
                const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;
                if (!value.trim()) {
                    message = "Email is required";
                } else if (!emailRegex.test(value)) {
                    message = "Invalid email format";
                }
                break;

            case "password":
                // const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,14}$/;
                const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,14}$/;

                if (!value.trim()) message = "Password is required";
                else if (!passwordRegex.test(value)) message = "Password must be 8-14 chars, with one UpperCase letters, numbers & special char";
                break;

            default:
                break;
        }

        setErrors((prev) => ({ ...prev, [fieldName]: message }));
    };

    const validateForm = () => {
        const newErrors = {};

        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;

        if (!useremail.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(useremail)) {
            newErrors.email = "Invalid email format";
        }

        if (!userpassword.trim()) {
            newErrors.password = "Password is required";
        } else if (userpassword.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        }

        return newErrors;
    };

    const clearForm = () => {
        setUseremail("");
        setUserpassword("");
        setErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }

        if (role === "student") {
            try {
                const formObject = {
                    email: useremail.trim().toLowerCase(),
                    password: userpassword,
                };

                const res = await axios.post("http://localhost:5000/student/signin/", formObject);
                console.log(res.status)
                if (res.status === 200) {
                    toast.success(res.data.message);
                    clearForm();
                    localStorage.setItem("StudentID", res.data.token);
                    navigate("/student-dashboard");
                } else {
                    toast.error(res.data.message || "Signin failed");
                }
            } catch (err) {
                const status = err.response?.status;
                const message = err.response?.data?.message;

                if (status === 400 || status === 401 || status === 404 || status === 409) {
                    toast.error(message);
                } else if (status >= 500) {
                    toast.error("Something went wrong, please try again later.");
                }
            }
            return;
        }

        if (role === "teacher") {
            try {
                const formObject = {
                    email: useremail.trim().toLowerCase(),
                    password: userpassword,
                };

                const res = await axios.post("http://localhost:5000/user/signin/", formObject);
                console.log(res.status)

                if (res.status === 200) {
                    toast.success(res.data.message);
                    clearForm();
                    localStorage.setItem("TeacherID", res.data.token);
                    navigate("/dashboard");
                } else {
                    toast.error(res.data.message || "Signin failed");
                }
            } catch (err) {
                const status = err.response?.status;
                const message = err.response?.data?.message;

                if (status === 400 || status === 401 || status === 404 || status === 409) {
                    toast.error(message);
                } else if (status >= 500) {
                    toast.error("Something went wrong, please try again later.");
                }
            }
        }
    };

    useEffect(() => {
        clearForm();
    }, []);

    return (
        <div>
            <dashboard Email={useremail} />
            <form id="userForm" autoComplete="off" onSubmit={handleSubmit}>
                <h2>Login Form</h2>

                <input
                    id="Email"
                    type="text"
                    placeholder="Email"
                    value={useremail}
                    onChange={(e) => {
                        setUseremail(e.target.value);
                        validateField("email", e.target.value);
                    }}
                    autoComplete="off"
                />
                {errors.email && <p className="error">{errors.email}</p>}

                <input
                    id="Password"
                    type="password"
                    placeholder="Password"
                    value={userpassword}
                    onChange={(e) => {
                        setUserpassword(e.target.value);
                        validateField("password", e.target.value);
                    }}
                    autoComplete="new-password"
                />
                {errors.password && <p className="error">{errors.password}</p>}

                <div className="role-selection">
                    <label>
                        <input
                            type="radio"
                            name="role"
                            value="teacher"
                            checked={role === "teacher"}
                            onChange={() => setRole("teacher")}
                        />
                        Teacher
                    </label>
                    <label>
                        <input
                            type="radio"
                            name="role"
                            value="student"
                            checked={role === "student"}
                            onChange={() => setRole("student")}
                        />
                        Student
                    </label>
                </div>


                <button type="submit" id="signinButton">
                    Sign in
                </button>
                <p style={{ textAlign: "center", marginTop: "10px" }}>Don't have an account?<Link to="/" style={{ color: "#007bff" }}>Sign Up</Link></p>
            </form>
        </div>
    );
}

export default Login;

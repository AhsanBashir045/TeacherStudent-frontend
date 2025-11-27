import axios from "axios";
import "./Signup.css";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';
import toast from "react-hot-toast";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./pagination.css";


const Dashboard = (props) => {
    const navigate = useNavigate();
    const formikRef = useRef();
    const [students, setStudents] = useState([]);
    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);
    const [totalStudents, setTotalStudents] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const studentsPerPage = 5;

    const totalPages = Math.ceil(totalStudents / studentsPerPage);

    const thStyle = {
        border: '1px solid #ccc',
        padding: '8px',
        backgroundColor: '#007bff',
        textAlign: 'center',
        color: 'white'
    };

    const tdStyle = {
        border: '1px solid #ccc',
        padding: '8px',
        textAlign: 'center'
    };

    const getAuthHeaders = () => {
        const token = localStorage.getItem("TeacherID");
        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };

    const fetchStudents = async (page = 1) => {
        const authToken = localStorage.getItem("TeacherID");
        try {
            const res = await axios.get(`http://localhost:5000/student/getStudents?page=${page}&size=${studentsPerPage}`, getAuthHeaders())
            setStudents(res.data)
            setStudents(res.data.students);
            setTotalStudents(res.data.total);
            setCurrentPage(page);
        } catch (err) {
            toast.error("Failed to fetch students");
            console.error(err);
        }
    };

    useEffect(() => {
        fetchStudents(1);
    }, []);

    const loggedInEmail = localStorage.getItem("TeacherID");
    const handleDelete = async (student) => {
        try {
            await axios.delete(`http://localhost:5000/student/deleteStudent/${student.email}`, getAuthHeaders());
            toast.success("Student deleted");
            fetchStudents();
        } catch (err) {
            toast.error("Delete failed");
            console.error(err);
        }
    };



    const nameRegex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;

    const nameKey = (e) => {
        if (!/^[A-Za-z ]+$/.test(e.key)) e.preventDefault();
        if (e.key === " " && e.target.selectionStart === 0) e.preventDefault();
        if (e.key === " " && e.target.value[e.target.selectionStart - 1] === " ") e.preventDefault();
    };

    const emailKey = (e) => {
        if (e.key === ' ') e.preventDefault();
    };

    const courseKey = (e) => {
        if (e.key === ' ') e.preventDefault();
    };

    const StudentSchema = yup.object().shape({
        name: yup.string()
            .required('Name is required')
            .min(3, 'Name must be at least 3 characters')
            .matches(nameRegex, 'Name must contain only alphabets and one space (no extra spaces)'),
        email: yup.string()
            .required('Email is required')
            .matches(emailRegex, 'Invalid email format'),
        course: yup.string()
            .required("Course is required"),
        dob: yup.date()
            .required("Date of birth is required")
    });
    const handleEdit = (student) => {
        setEditMode(true);
        setEditId(student._id);

        formikRef.current.setValues({
            name: student.name,
            email: student.email,
            course: student.course,
            dob: student.dob.slice(0, 10),
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };


    const handleSubmit = async (values, { resetForm }) => {
        try {
            // const teacherID = localStorage.getItem("TeacherID");

            const dataToSend = {
                ...values
            };
            if (editMode) {
                const res = await axios.put(`http://localhost:5000/student/updateStudent`, dataToSend, getAuthHeaders());
                // toast.success("Student updated");
                // setEditMode(false);
                // setEditId(null);

                if (res.status === 200) {
                    toast.success(res.data.message || "Student updated");
                    setEditMode(false);
                    setEditId(null);
                }

            } else {
                const res = await axios.post("http://localhost:5000/student/addStudent", dataToSend, getAuthHeaders());
                // toast.success("Student added");
                if (res.status === 201) {
                    toast.success(res.data.message || "Student added");
                }
            }

            resetForm();
            fetchStudents();
        } catch (err) {
            toast.error("Submission failed");
            console.error(err);

            const status = err.response?.status;
            const message = err.response?.data?.message || "Submission failed";

            if (status === 400) {
                toast.error("Missing or invalid student data.");
            } else if (status === 404) {
                toast.error(message);
            } else if (status === 409) {
                toast.error("Student with this info already exists.");
            } else if (status >= 500) {
                toast.error(message);
            } else {
                toast.error(message);
            }

            console.error("Submission error:", message);

        }
    };

    const handleLogout = () => {
        localStorage.removeItem("TeacherID");
        navigate("/login");
    };


    return (
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>

            <Formik
                innerRef={formikRef}
                initialValues={{
                    name: '',
                    email: '',
                    course: '',
                    dob: '',
                }}
                validationSchema={StudentSchema}
                enableReinitialize={true}
                onSubmit={handleSubmit}
            >
                {({ values, handleChange, setFieldError, setFieldTouched, setValues, handleEdit }) => (
                    <Form>
                        <h2 style={{ textAlign: 'center', marginTop: "5px" }}>{editMode ? "Edit Student" : "Student Form"}</h2>
                        <div style={{ marginBottom: '15px' }}>
                            <Field
                                name="name"
                                type="text"
                                placeholder="Name"
                                onKeyDown={nameKey}
                                onChange={(e) => {
                                    handleChange(e);
                                }}
                                onBlur={() => setFieldTouched("name", true)}
                            />
                            <ErrorMessage name="name" component="div" style={{ color: 'red' }} />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <Field
                                name="email"
                                type="email"
                                placeholder="Email"
                                onKeyDown={emailKey}
                                onChange={(e) => {
                                    handleChange(e);
                                }}
                                onBlur={() => setFieldTouched("email", true)}
                                disabled={editMode} // email should not be edited
                            />
                            <ErrorMessage name="email" component="div" style={{ color: 'red' }} />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <Field
                                name="course"
                                type="text"
                                placeholder="Course"
                                onKeyDown={courseKey}
                                onChange={(e) => {
                                    handleChange(e);
                                }}
                                onBlur={() => setFieldTouched("course", true)}
                            />
                            <ErrorMessage name="course" component="div" style={{ color: 'red' }} />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <Field name="dob" type="date" />
                            <ErrorMessage name="dob" component="div" style={{ color: 'red' }} />
                        </div>

                        <button type="submit">{editMode ? "Update Student" : "Add Student"}</button>
                    </Form>
                )}
            </Formik>

            <h3 style={{ marginTop: '40px', textAlign: 'center' }}>Submitted Students</h3>
            {students.length === 0 ? (
                <p style={{ textAlign: 'center' }}>No students found.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                    <thead>
                        <tr>
                            <th style={thStyle}>Name</th>
                            <th style={thStyle}>Email</th>
                            <th style={thStyle}>Course</th>
                            <th style={thStyle}>DOB</th>
                            <th style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student, index) => (
                            <tr key={index}>
                                <td style={tdStyle}>{student.name}</td>
                                <td style={tdStyle}>{student.email}</td>
                                <td style={tdStyle}>{student.course}</td>
                                <td style={tdStyle}>{new Date(student.dob).toLocaleDateString()}</td>
                                <td style={tdStyle}>
                                    <button onClick={() => handleEdit(student)} style={{ marginRight: '8px' }}>
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(student)}
                                        style={{ backgroundColor: 'red', color: 'white' }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <p style={{ textAlign: 'left', marginTop: '10px' }}>
                Students in this page: {students.length}
            </p>

            <div className="pagination-container">
                {[...Array(totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                        <button
                            key={pageNum}
                            onClick={() => fetchStudents(pageNum)}
                            className={`pagination-button ${pageNum === currentPage ? 'active' : ''}`}
                        >
                            {pageNum}
                        </button>
                    );
                })}
            </div>


            <button style={{ backgroundColor: "red", color: "white", marginTop: '10px' }} onClick={handleLogout}>Logout</button>
        </div>


    );
};

export default Dashboard;



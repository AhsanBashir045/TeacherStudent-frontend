import { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import './Signup.css'

function StudentDashboard() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [editingCourseId, setEditingCourseId] = useState(null);
    const [filters, setFilters] = useState({
        courseName: "",
        courseCode: "",
        credits: ""
    });



    const thStyle = {
        border: "1px solid #ccc",
        padding: "8px",
        textAlign: "center",
        backgroundColor: '#007bff',
        fontWeight: "bold"

    };

    const tdStyle = {
        border: "1px solid #ccc",
        padding: "8px",
        textAlign: "left"
    };

    const editBtnStyle = {
        backgroundColor: "#007bff",
        color: "white",
        border: "none",
        padding: "5px 10px",
        marginRight: "5px",
        cursor: "pointer",
        borderRadius: "3px"
    };

    const deleteBtnStyle = {
        backgroundColor: "red",
        color: "white",
        border: "none",
        padding: "5px 10px",
        cursor: "pointer",
        borderRadius: "3px"
    };



    const getStudentAuthHeaders = () => {
        const token = localStorage.getItem("StudentID");
        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };


    const fetchCourses = async () => {
        try {
            const res = await axios.get("http://localhost:5000/studentcourses/getcourses", getStudentAuthHeaders());
            setCourses(res.data);
        } catch (err) {
            toast.error("Failed to load courses");
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);


    const formik = useFormik({
        initialValues: {
            courseName: "",
            courseCode: "",
            credits: "",
        },
        validationSchema: Yup.object({
            courseName: Yup.string().required("Course name is required"),
            courseCode: Yup.string().required("Course code is required"),
            credits: Yup.number()
                .required("Credits are required")
                .positive("Must be a positive number")
                .integer("Must be an integer"),
        }),
        onSubmit: async (values, { resetForm }) => {

            try {
                if (editingCourseId) {
                    const res = await axios.put(
                        `http://localhost:5000/studentcourses/updatecourse/${editingCourseId}`,
                        values,
                        getStudentAuthHeaders()
                    );
                    toast.success("Course updated successfully");
                } else {
                    const res = await axios.post(
                        "http://localhost:5000/studentcourses/register-course",
                        values,
                        getStudentAuthHeaders()
                    );
                    toast.success("Course registered successfully");
                }

                fetchCourses();
                resetForm();
                setEditingCourseId(null);

            } catch (err) {
                const message = err.response?.data?.message || "Server error";
                toast.error(message);
            }
        }

    });

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/studentcourses/deletecourse/${id}`, getStudentAuthHeaders());
            toast.success("Course deleted");
            setCourses(courses.filter((c) => c._id !== id));
        } catch (err) {
            toast.error("Failed to delete course");
        }
    };

    const handleEdit = (course) => {
        formik.setValues({
            courseName: course.courseName,
            courseCode: course.courseCode,
            credits: course.credits,
        });
        setEditingCourseId(course._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };




    const filteredCourses = courses.filter(course =>
        course.courseName.toLowerCase().includes(filters.courseName.toLowerCase()) &&
        course.courseCode.toLowerCase().includes(filters.courseCode.toLowerCase()) &&
        course.credits.toString().includes(filters.credits)
    );

    // Determine whether any filters are active
    const isFiltering = filters.courseName || filters.courseCode || filters.credits;

    // Choose what to display: filtered or all
    const displayedCourses = isFiltering ? filteredCourses : courses;


    const handleLogout = () => {
        localStorage.removeItem("StudentID");
        navigate("/login");
    };

    return (
        <div style={{ maxWidth: "400px", margin: "auto", paddingTop: "50px" }}>

            <form onSubmit={formik.handleSubmit}>
                <h3 style={{ textAlign: 'center' }}> Course Registeration </h3>

                <input
                    type="text"
                    name="courseName"
                    placeholder="Course Name"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.courseName}
                />
                {formik.touched.courseName && formik.errors.courseName && (
                    <div style={{ color: "red", fontSize: "12px" }}>{formik.errors.courseName}</div>
                )}

                <input
                    type="text"
                    name="courseCode"
                    placeholder="Course Code"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.courseCode}
                />
                {formik.touched.courseCode && formik.errors.courseCode && (
                    <div style={{ color: "red", fontSize: "12px" }}>{formik.errors.courseCode}</div>
                )}

                <input
                    type="number"
                    name="credits"
                    placeholder="Credits"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.credits}
                />
                {formik.touched.credits && formik.errors.credits && (
                    <div style={{ color: "red", fontSize: "12px" }}>{formik.errors.credits}</div>
                )}

                <button type="submit" style={{ marginTop: "10px" }}>
                    {editingCourseId ? "Update Course" : "Register Course"}
                </button>

            </form>

            {courses.length === 0 ? (
                <p style={{ textAlign: "center", marginTop: "20px" }}>No courses registered.</p>
            ) : (
                <table style={{ width: "100%", marginTop: "20px", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#f2f2f2" }}>
                            <th style={thStyle}>Course Name</th>
                            <th style={thStyle}>Course Code</th>
                            <th style={thStyle}>Credits</th>
                            <th style={thStyle}>Actions</th>
                        </tr>
                        <tr>
                            <th style={thStyle}>
                                <input
                                    type="text"
                                    placeholder="Search Name"
                                    value={filters.courseName}
                                    onChange={(e) => setFilters({ ...filters, courseName: e.target.value })}
                                    style={{ width: "90%" }}
                                />
                            </th>
                            <th style={thStyle}>
                                <input
                                    type="text"
                                    placeholder="Search Code"
                                    value={filters.courseCode}
                                    onChange={(e) => setFilters({ ...filters, courseCode: e.target.value })}
                                    style={{ width: "90%" }}
                                />
                            </th>
                            <th style={thStyle}>
                                <input
                                    type="text"
                                    placeholder="Search Credits"
                                    value={filters.credits}
                                    onChange={(e) => setFilters({ ...filters, credits: e.target.value })}
                                    style={{ width: "90%" }}
                                />
                            </th>
                            <th style={thStyle}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* {courses.map((course) => ( */}
                            {displayedCourses.map((course) => (

                            <tr key={course._id}>
                                <td style={tdStyle}>{course.courseName}</td>
                                <td style={tdStyle}>{course.courseCode}</td>
                                <td style={tdStyle}>{course.credits}</td>
                                <td style={tdStyle}>
                                    <button onClick={() => handleEdit(course)} style={editBtnStyle}>Edit</button>
                                    <button onClick={() => handleDelete(course._id)} style={deleteBtnStyle}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <br />
            <button style={{ backgroundColor: "red", color: "white", marginTop: '10px' }} onClick={handleLogout}>Logout</button>
        </div>
    );
}

export default StudentDashboard;

import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:4000';

function StudentSystem({ onLogout }) {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({ firstname: '', lastname: '', course: '', year: '' });

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/students?search=${searchTerm}`);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      alert('Could not fetch students. Is the backend server running?');
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [searchTerm]);

  const handleInputChange = (e, formType) => {
    const { name, value } = e.target;
    if (formType === 'new') {
      setNewStudent(prev => ({ ...prev, [name]: value }));
    } else if (formType === 'edit') {
      setCurrentStudent(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      });

      if (response.ok) {
        setNewStudent({ firstname: '', lastname: '', course: '', year: '' });
        setShowAddModal(false);
        fetchStudents();
      } else {
        alert('Failed to add student.');
      }
    } catch (error) {
      console.error('Add student error:', error);
      alert('Error adding student.');
    }
  };

  const handleEditStudent = async (e) => {
    e.preventDefault();
    if (!currentStudent) return;

    try {
      const response = await fetch(`${API_URL}/students/${currentStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentStudent),
      });

      if (response.ok) {
        setShowEditModal(false);
        setCurrentStudent(null);
        fetchStudents();
      } else {
        alert('Failed to update student.');
      }
    } catch (error) {
      console.error('Update student error:', error);
      alert('Error updating student.');
    }
  };

  const openEditModal = (student) => {
    setCurrentStudent(student);
    setShowEditModal(true);
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const response = await fetch(`${API_URL}/students/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          fetchStudents();
        } else {
          alert('Failed to delete student.');
        }
      } catch (error) {
        console.error('Delete student error:', error);
        alert('Error deleting student.');
      }
    }
  };

  return (
    <div className="crud-container">
      <header className="crud-header">
        <h2>Student Information System</h2>
        <button onClick={onLogout} className="logout-button">Logout</button>
      </header>

      <div className="controls">
        <input
          type="text"
          placeholder="Search Names Here..."
          className="search-bar"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button onClick={() => setShowAddModal(true)} className="add-button">
          + Add Student
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Course</th>
              <th>Year Level</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length > 0 ? (
              students.map(student => (
                <tr key={student.id}>
                  <td>{student.studentId}</td>
                  <td>{student.firstname}</td>
                  <td>{student.lastname}</td>
                  <td>{student.course}</td>
                  <td>{student.year}</td>
                  <td>
                    <button onClick={() => openEditModal(student)} className="action-button edit">
                      Edit
                    </button>
                    <button onClick={() => handleDeleteStudent(student.id)} className="action-button delete">
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <form onSubmit={handleAddStudent}>
              <h2>Add New Student</h2>
              <div className="input-group">
                <label>First Name</label>
                <input type="text" name="firstname" value={newStudent.firstname} onChange={(e) => handleInputChange(e, 'new')} required />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input type="text" name="lastname" value={newStudent.lastname} onChange={(e) => handleInputChange(e, 'new')} required />
              </div>
              <div className="input-group">
                <label>Course</label>
                <input type="text" name="course" value={newStudent.course} onChange={(e) => handleInputChange(e, 'new')} required />
              </div>
              <div className="input-group">
                <label>Year Level</label>
                <input type="text" name="year" value={newStudent.year} onChange={(e) => handleInputChange(e, 'new')} required />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAddModal(false)} className="button-cancel">Cancel</button>
                <button type="submit" className="button-confirm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && currentStudent && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <form onSubmit={handleEditStudent}>
              <h2>Edit Student</h2>
              <div className="input-group">
                <label>Student ID</label>
                <input type="text" name="studentId" value={currentStudent.studentId} onChange={(e) => handleInputChange(e, 'edit')} required />
              </div>
              
              <div className="input-group">
                <label>First Name</label>
                <input type="text" name="firstname" value={currentStudent.firstname} onChange={(e) => handleInputChange(e, 'edit')} required />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input type="text" name="lastname" value={currentStudent.lastname} onChange={(e) => handleInputChange(e, 'edit')} required />
              </div>
              <div className="input-group">
                <label>Course</label>
                <input type="text" name="course" value={currentStudent.course} onChange={(e) => handleInputChange(e, 'edit')} required />
              </div>
              <div className="input-group">
                <label>Year Level</label>
                <input type="text" name="year" value={currentStudent.year} onChange={(e) => handleInputChange(e, 'edit')} required />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEditModal(false)} className="button-cancel">Cancel</button>
                <button type="submit" className="button-confirm">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentSystem;
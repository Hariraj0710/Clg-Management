const API_URL = 'http://localhost:5000/api/students';

// DOM Elements
const form = document.getElementById('student-form');
const studentsList = document.getElementById('students-list');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const rollNumberInput = document.getElementById('roll-number');
const departmentInput = document.getElementById('department');
const emailInput = document.getElementById('email');

let isEditing = false;

// Fetch all students on load
document.addEventListener('DOMContentLoaded', fetchStudents);

async function fetchStudents() {
    try {
        const response = await fetch(API_URL);
        const students = await response.json();
        renderStudents(students);
    } catch (error) {
        console.error('Error fetching students:', error);
    }
}

function renderStudents(students) {
    studentsList.innerHTML = '';
    
    if (students.length === 0) {
        studentsList.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No students found. Add one!</td></tr>';
        return;
    }

    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${student.roll_number}</strong></td>
            <td>${student.name}</td>
            <td><span style="background-color: #EF444420; color: #B91C1C; padding: 0.25rem 0.5rem; border-radius: 999px; font-size: 0.875rem;">${student.department}</span></td>
            <td>${student.email}</td>
            <td class="action-buttons">
                <button class="btn edit-btn" onclick="editStudent('${student.id}', '${student.name}', '${student.roll_number}', '${student.department}', '${student.email}')">Edit</button>
                <button class="btn danger" onclick="deleteStudent('${student.id}')">Delete</button>
            </td>
        `;
        studentsList.appendChild(tr);
    });
}

// Add or Update student form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const studentData = {
        name: nameInput.value,
        roll_number: rollNumberInput.value,
        department: departmentInput.value,
        email: emailInput.value
    };

    try {
        let response;
        if (isEditing) {
            response = await fetch(`${API_URL}/${studentIdInput.value}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        }

        if (!response.ok) {
            const data = await response.json();
            alert(data.error || 'Something went wrong');
            return;
        }

        resetForm();
        fetchStudents();
    } catch (error) {
        console.error('Error saving student:', error);
        alert('Failed to connect to the server');
    }
});

// Setup editing
window.editStudent = function(id, name, rollNumber, department, email) {
    isEditing = true;
    studentIdInput.value = id;
    nameInput.value = name;
    rollNumberInput.value = rollNumber;
    departmentInput.value = department;
    emailInput.value = email;

    submitBtn.textContent = 'Update Student';
    cancelBtn.classList.remove('hidden');
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Reset form
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    isEditing = false;
    form.reset();
    studentIdInput.value = '';
    submitBtn.textContent = 'Save Student';
    cancelBtn.classList.add('hidden');
}

// Delete student
window.deleteStudent = async function(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchStudents();
        } else {
            alert('Failed to delete student');
        }
    } catch (error) {
        console.error('Error deleting student:', error);
    }
};

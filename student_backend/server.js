import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'student_info_db'
};

async function initializeDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to the MySQL database (student_info_db).');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId VARCHAR(20) NOT NULL UNIQUE,
        firstname VARCHAR(100) NOT NULL,
        lastname VARCHAR(100) NOT NULL,
        course VARCHAR(255) NOT NULL,
        year VARCHAR(50) NOT NULL
      )
    `);

    const [rows] = await connection.query('SELECT COUNT(*) as count FROM students');
    if (rows[0].count === 0) {
      console.log('Database is empty, populating with initial data...');
      
      const initialStudents = [
        ['2025-0001', 'Jaybee', 'Dayoha', 'Bachelor of Science in Information Technology', '3rd Year'],
        ['2025-0002', 'Pitch Gerald', 'Revilla', 'Bachelor of Science in Information Technology', '3rd Year'],
      ];
      
      const query = 'INSERT INTO students (studentId, firstname, lastname, course, year) VALUES ?';
      await connection.query(query, [initialStudents]);
      
      console.log('Initial data populated.');
    }

  } catch (err) {
    console.error('Error connecting to database or creating table:', err.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'ayaw' && password === 'kalimot') {
    res.status(200).json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.get('/students', async (req, res) => {
  const searchTerm = req.query.search || '';
  const query = `
    SELECT * FROM students 
    WHERE firstname LIKE ? OR 
          lastname LIKE ? OR 
          studentId LIKE ? OR
          course LIKE ?
  `;
  const params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) await connection.end();
  }
});

const generateNewStudentId = async (connection) => {
  const query = "SELECT studentId FROM students ORDER BY studentId DESC LIMIT 1";
  const [rows] = await connection.query(query);
  
  let nextNumericId = 1;
  if (rows.length > 0) {
    const highestNumericId = parseInt(rows[0].studentId.split('-')[1]);
    nextNumericId = highestNumericId + 1;
  }
  return `2025-${nextNumericId.toString().padStart(4, '0')}`;
};

app.post('/students', async (req, res) => {
  const { firstname, lastname, course, year } = req.body;
  
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const newStudentId = await generateNewStudentId(connection);
    
    const query = 'INSERT INTO students (studentId, firstname, lastname, course, year) VALUES (?, ?, ?, ?, ?)';
    const params = [newStudentId, firstname, lastname, course, year];
    
    const [result] = await connection.query(query, params);
    
    res.status(201).json({
      id: result.insertId,
      studentId: newStudentId,
      ...req.body
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) await connection.end();
  }
});

app.put('/students/:id', async (req, res) => {
  const { firstname, lastname, course, year, studentId } = req.body;
  const { id } = req.params;

  const query = `
    UPDATE students 
    SET firstname = ?, lastname = ?, course = ?, year = ?, studentId = ?
    WHERE id = ?
  `;
  const params = [firstname, lastname, course, year, studentId, id];

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    await connection.query(query, params);
    res.json({ id: id, ...req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) await connection.end();
  }
});

app.delete('/students/:id', async (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM students WHERE id = ?";

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [result] = await connection.query(query, [id]);
    res.status(200).json({ message: 'Student deleted successfully', rowsAffected: result.affectedRows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) await connection.end();
  }
});

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:4000`);
  initializeDatabase();
});
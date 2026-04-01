const express = require('express');
const mysql   = require('mysql2/promise');
const router  = express.Router();

// ============================================================
// DATABASE CONNECTION
// ============================================================

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'Luke',
});

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const handleServerError = (res, err) => {
  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
};

const checkDeptExists = async (DeptID) => {
  const [rows] = await db.execute('SELECT DeptID FROM department WHERE DeptID = ?', [DeptID]);
  return rows.length > 0;
};

const checkPostExists = async (PostID) => {
  const [rows] = await db.execute('SELECT PostID FROM post WHERE PostID = ?', [PostID]);
  return rows.length > 0;
};

const checkStaffExists = async (EmployeeID) => {
  const [rows] = await db.execute('SELECT EmployeeID FROM staff WHERE EmployeeID = ?', [EmployeeID]);
  return rows.length > 0;
};


// STAFF ROUTES


// GET /api/staff
router.get('/staff', async (req, res) => {
  const { deptID, postID, search } = req.query;

  let query = `
    SELECT s.EmployeeID, s.FirstName, s.LastName, s.Gender,
           s.DOB, s.Email, s.Phone, s.Address,
           d.DeptName, p.PostTitle
    FROM staff s
    JOIN department d ON s.DeptID = d.DeptID
    JOIN post p       ON s.PostID = p.PostID
    WHERE 1=1
  `;

  const params = [];

  if (deptID) {
    query += ' AND s.DeptID = ?';
    params.push(deptID);
  }

  if (postID) {
    query += ' AND s.PostID = ?';
    params.push(postID);
  }

  if (search) {
    query += ' AND (s.FirstName LIKE ? OR s.LastName LIKE ? OR s.Email LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  query += ' ORDER BY s.EmployeeID DESC';

  try {
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    handleServerError(res, err);
  }
});

// GET /api/staff/:id
router.get('/staff/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT s.*, d.DeptName, p.PostTitle
       FROM staff s
       JOIN department d ON s.DeptID = d.DeptID
       JOIN post p       ON s.PostID = p.PostID
       WHERE s.EmployeeID = ?`,
      [req.params.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: 'Staff member not found.' });

    res.json(rows[0]);

  } catch (err) {
    handleServerError(res, err);
  }
});

// POST /api/staff
router.post('/staff', async (req, res) => {
  const { FirstName, LastName, Gender, DOB, Email, Phone, Address, DeptID, PostID } = req.body;

  if (!FirstName || !LastName || !Gender || !DOB || !Email || !DeptID || !PostID)
    return res.status(400).json({ message: 'Missing required fields.' });

  try {
    // ✅ Validate foreign keys
    if (!(await checkDeptExists(DeptID)))
      return res.status(400).json({ message: 'Invalid DeptID.' });

    if (!(await checkPostExists(PostID)))
      return res.status(400).json({ message: 'Invalid PostID.' });

    const [result] = await db.execute(
      `INSERT INTO staff 
       (FirstName, LastName, Gender, DOB, Email, Phone, Address, DeptID, PostID)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [FirstName, LastName, Gender, DOB, Email, Phone || null, Address || null, DeptID, PostID]
    );

    res.status(201).json({
      message: 'Staff member added.',
      employeeID: result.insertId
    });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Email already exists.' });

    handleServerError(res, err);
  }
});

// PUT /api/staff/:id
router.put('/staff/:id', async (req, res) => {
  const { FirstName, LastName, Gender, DOB, Email, Phone, Address, DeptID, PostID } = req.body;

  try {
    if (!(await checkStaffExists(req.params.id)))
      return res.status(404).json({ message: 'Staff member not found.' });

    if (!(await checkDeptExists(DeptID)))
      return res.status(400).json({ message: 'Invalid DeptID.' });

    if (!(await checkPostExists(PostID)))
      return res.status(400).json({ message: 'Invalid PostID.' });

    await db.execute(
      `UPDATE staff SET FirstName=?, LastName=?, Gender=?, DOB=?, Email=?,
       Phone=?, Address=?, DeptID=?, PostID=? WHERE EmployeeID=?`,
      [FirstName, LastName, Gender, DOB, Email, Phone || null, Address || null, DeptID, PostID, req.params.id]
    );

    res.json({ message: 'Staff member updated.' });

  } catch (err) {
    handleServerError(res, err);
  }
});

// DELETE /api/staff/:id
router.delete('/staff/:id', async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM staff WHERE EmployeeID = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Staff member not found.' });

    res.json({ message: 'Staff member deleted.' });

  } catch (err) {
    handleServerError(res, err);
  }
});


// RECRUITMENT


// GET
router.get('/recruitment', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT r.RecrId, r.HireDate, r.Salary, r.Status,
             s.FirstName, s.LastName, d.DeptName, p.PostTitle
      FROM recruitment r
      JOIN staff s      ON r.EmployeeID = s.EmployeeID
      JOIN department d ON s.DeptID = d.DeptID
      JOIN post p       ON s.PostID = p.PostID
      ORDER BY r.RecrId DESC
    `);

    res.json(rows);

  } catch (err) {
    handleServerError(res, err);
  }
});

// POST
router.post('/recruitment', async (req, res) => {
  const { EmployeeID, HireDate, Salary, Status } = req.body;

  if (!EmployeeID || !HireDate || !Salary)
    return res.status(400).json({ message: 'Required fields missing.' });

  try {
    if (!(await checkStaffExists(EmployeeID)))
      return res.status(400).json({ message: 'Invalid EmployeeID.' });

    const [result] = await db.execute(
      'INSERT INTO recruitment (EmployeeID, HireDate, Salary, Status) VALUES (?,?,?,?)',
      [EmployeeID, HireDate, Salary, Status || 'Active']
    );

    res.status(201).json({
      message: 'Recruitment record added.',
      RecrId: result.insertId
    });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Already recruited.' });

    handleServerError(res, err);
  }
});


// DEPARTMENTS


// GET
router.get('/departments', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM department ORDER BY DeptName'
    );
    res.json(rows);
  } catch (err) {
    handleServerError(res, err);
  }
});

// POST
router.post('/departments', async (req, res) => {
  const { DeptName } = req.body;

  if (!DeptName)
    return res.status(400).json({ message: 'DeptName is required.' });

  try {
    const [result] = await db.execute(
      'INSERT INTO department (DeptName) VALUES (?)',
      [DeptName]
    );

    res.status(201).json({
      message: 'Department created.',
      DeptID: result.insertId
    });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Department already exists.' });

    handleServerError(res, err);
  }
});

// DELETE
router.delete('/departments/:id', async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM department WHERE DeptID = ?',
      [req.params.id]
    );

    res.json({ message: 'Department deleted.' });

  } catch (err) {
    res.status(400).json({
      message: 'Cannot delete — department has staff assigned.'
    });
  }
});


// POSTS


// GET
router.get('/posts', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM post ORDER BY PostTitle'
    );
    res.json(rows);
  } catch (err) {
    handleServerError(res, err);
  }
});

// POST
router.post('/posts', async (req, res) => {
  const { PostTitle } = req.body;

  if (!PostTitle)
    return res.status(400).json({ message: 'PostTitle is required.' });

  try {
    const [result] = await db.execute(
      'INSERT INTO post (PostTitle) VALUES (?)',
      [PostTitle]
    );

    res.status(201).json({
      message: 'Post created.',
      PostID: result.insertId
    });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Post already exists.' });

    handleServerError(res, err);
  }
});

// DELETE
router.delete('/posts/:id', async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM post WHERE PostID = ?',
      [req.params.id]
    );

    res.json({ message: 'Post deleted.' });

  } catch (err) {
    res.status(400).json({
      message: 'Cannot delete — post has staff assigned.'
    });
  }
});

module.exports = router;
const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 5000;
const API_ORIGIN = process.env.API_ORIGIN || 'http://localhost:5173';

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vrb',
  connectionLimit: 10,
});

db.getConnection((err, connection) => {
  if (err) {
    console.error('Unable to connect to MySQL:', err.message || err);
  } else {
    console.log('Connected to MySQL database');
    connection.release();
  }
});

function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (error, results) => {
      if (error) return reject(error);
      resolve(results);
    });
  });
}

app.use(cors({ origin: API_ORIGIN, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'swiftwheels-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 3 * 60 * 60 * 1000,
      sameSite: 'lax',
      secure: false,
    },
  }),
);

function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
}

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const users = await query('SELECT username, password, role FROM users WHERE username = ? LIMIT 1', [username]);
    const user = users[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const rawPassword = String(password);
    const storedPassword = String(user.password ?? '');
    const valid = storedPassword === rawPassword || await bcrypt.compare(rawPassword, storedPassword).catch(() => false);

    if (!valid) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    req.session.user = {
      username: user.username,
      role: user.role,
    };

    return res.json({ username: user.username, role: user.role });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Could not process login.' });
  }
});

app.post('/api/signup', async (req, res) => {
  const { username, password, role = 'user' } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required for signup.' });
  }

  try {
    const existing = await query('SELECT username FROM users WHERE username = ? LIMIT 1', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    const hashed = await bcrypt.hash(String(password), 10);
    await query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, role]);
    res.json({ success: true });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Unable to create account.' });
  }
});

app.get('/api/users', requireAuth, async (req, res) => {
  try {
    const users = await query('SELECT username, role FROM users ORDER BY username');
    res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ error: 'Unable to load users.' });
  }
});

app.post('/api/users', requireAuth, async (req, res) => {
  const { username, password, role = 'user' } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const existing = await query('SELECT username FROM users WHERE username = ? LIMIT 1', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    const hashed = await bcrypt.hash(String(password), 10);
    await query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, role]);
    res.json({ success: true });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Unable to create user.' });
  }
});

app.put('/api/users/:username', requireAuth, async (req, res) => {
  const { username } = req.params;
  const { password, role } = req.body;

  if (!password && !role) {
    return res.status(400).json({ error: 'Password or role is required to update.' });
  }

  try {
    const updates = [];
    const params = [];

    if (password) {
      const hashed = await bcrypt.hash(String(password), 10);
      updates.push('password = ?');
      params.push(hashed);
    }

    if (role) {
      updates.push('role = ?');
      params.push(role);
    }

    params.push(username);
    await query(`UPDATE users SET ${updates.join(', ')} WHERE username = ?`, params);
    res.json({ success: true });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Unable to update user.' });
  }
});

app.delete('/api/users/:username', requireAuth, async (req, res) => {
  const { username } = req.params;
  try {
    await query('DELETE FROM users WHERE username = ?', [username]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Unable to delete user.' });
  }
});

app.post('/api/logout', requireAuth, (req, res) => {
  req.session.destroy((err) => {
    res.clearCookie('connect.sid');
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Logout failed.' });
    }
    res.json({ success: true });
  });
});

app.get('/api/profile', requireAuth, (req, res) => {
  res.json(req.session.user);
});

app.get('/api/customers', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = 'SELECT customer_id AS CustomerID, full_name AS FullName, national_id AS NationalID, phone AS Phone, email AS Email, address AS Address FROM customer';
  const params = [];
  if (search) {
    sql += ' WHERE full_name LIKE ? OR national_id LIKE ? OR phone LIKE ? OR email LIKE ? OR address LIKE ?';
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }
  sql += ' ORDER BY full_name';

  try {
    const customers = await query(sql, params);
    res.json(customers);
  } catch (error) {
    console.error('Fetch customers error:', error);
    res.status(500).json({ error: 'Unable to load customers.' });
  }
});

app.post('/api/customers', requireAuth, async (req, res) => {
  const { FullName, NationalID, Phone, Email, Address } = req.body;
  if (!FullName || !NationalID) {
    return res.status(400).json({ error: 'Full Name and National ID are required.' });
  }

  try {
    await query('INSERT INTO customer (full_name, national_id, phone, email, address) VALUES (?, ?, ?, ?, ?)', [FullName, NationalID, Phone, Email, Address]);
    res.json({ success: true });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ error: 'Unable to create customer.' });
  }
});

app.put('/api/customers/:nationalID', requireAuth, async (req, res) => {
  const { nationalID } = req.params;
  const { FullName, Phone, Email, Address } = req.body;
  try {
    await query('UPDATE customer SET full_name = ?, phone = ?, email = ?, address = ? WHERE national_id = ?', [FullName, Phone, Email, Address, nationalID]);
    res.json({ success: true });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Unable to update customer.' });
  }
});

app.delete('/api/customers/:nationalID', requireAuth, async (req, res) => {
  const { nationalID } = req.params;
  try {
    await query('DELETE FROM customer WHERE national_id = ?', [nationalID]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ error: 'Unable to delete customer.' });
  }
});

app.get('/api/vehicles', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = 'SELECT vehicle_id AS VehicleID, plate_number AS PlateNumber, brand AS Brand, model AS Model, year AS Year, vehicle_type AS VehicleType, purchase_price AS PurchasePrice, status AS Status FROM vehicle';
  const params = [];
  if (search) {
    sql += ' WHERE plate_number LIKE ? OR brand LIKE ? OR model LIKE ? OR year LIKE ? OR vehicle_type LIKE ? OR status LIKE ?';
    const term = `%${search}%`;
    params.push(term, term, term, term, term, term);
  }
  sql += ' ORDER BY plate_number';

  try {
    const vehicles = await query(sql, params);
    res.json(vehicles);
  } catch (error) {
    console.error('Fetch vehicles error:', error);
    res.status(500).json({ error: 'Unable to load vehicles.' });
  }
});

app.post('/api/vehicles', requireAuth, async (req, res) => {
  const { PlateNumber, Brand, Model, Year, VehicleType, PurchasePrice, Status } = req.body;
  if (!PlateNumber || !Brand || !Model) {
    return res.status(400).json({ error: 'Plate Number, Brand, and Model are required.' });
  }

  try {
    await query('INSERT INTO vehicle (plate_number, brand, model, year, vehicle_type, purchase_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [PlateNumber, Brand, Model, Year, VehicleType, PurchasePrice, Status]);
    res.json({ success: true });
  } catch (error) {
    console.error('Create vehicle error:', error);
    res.status(500).json({ error: 'Unable to create vehicle.' });
  }
});

app.put('/api/vehicles/:plateNumber', requireAuth, async (req, res) => {
  const { plateNumber } = req.params;
  const { Brand, Model, Year, VehicleType, PurchasePrice, Status } = req.body;
  try {
    await query('UPDATE vehicle SET brand = ?, model = ?, year = ?, vehicle_type = ?, purchase_price = ?, status = ? WHERE plate_number = ?', [Brand, Model, Year, VehicleType, PurchasePrice, Status, plateNumber]);
    res.json({ success: true });
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({ error: 'Unable to update vehicle.' });
  }
});

app.delete('/api/vehicles/:plateNumber', requireAuth, async (req, res) => {
  const { plateNumber } = req.params;
  try {
    await query('DELETE FROM vehicle WHERE plate_number = ?', [plateNumber]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ error: 'Unable to delete vehicle.' });
  }
});

const reservationJoinSql = `
  SELECT
    r.reservation_id AS ReservationID,
    r.reservation_date AS ReservationDate,
    r.start_date AS StartDate,
    r.end_date AS EndDate,
    r.reservation_status AS ReservationStatus,
    r.rental_date AS RentalDate,
    r.return_date AS ReturnDate,
    r.rental_fee AS RentalFee,
    r.rental_status AS RentalStatus,
    COALESCE(c.full_name, '') AS CustomerFullName,
    COALESCE(c.national_id, '') AS CustomerNationalID,
    COALESCE(c.phone, '') AS CustomerPhone,
    COALESCE(v.plate_number, '') AS VehiclePlateNumber,
    COALESCE(v.brand, '') AS VehicleBrand,
    COALESCE(v.model, '') AS VehicleModel,
    COALESCE(v.year, '') AS VehicleYear,
    COALESCE(v.vehicle_type, '') AS VehicleType
  FROM reservationrental r
  LEFT JOIN customer c ON r.customer_id = c.customer_id
  LEFT JOIN vehicle v ON r.vehicle_id = v.vehicle_id
`;

app.get('/api/reservations', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = reservationJoinSql;
  const params = [];
  if (search) {
    sql += ' WHERE r.reservation_date LIKE ? OR r.start_date LIKE ? OR r.end_date LIKE ? OR r.reservation_status LIKE ? OR r.rental_date LIKE ? OR r.return_date LIKE ? OR r.rental_fee LIKE ? OR r.rental_status LIKE ? OR c.full_name LIKE ? OR c.national_id LIKE ? OR v.plate_number LIKE ? OR v.brand LIKE ? OR v.model LIKE ?';
    const term = `%${search}%`;
    params.push(term, term, term, term, term, term, term, term, term, term, term, term, term);
  }
  sql += ' ORDER BY r.reservation_date DESC';

  try {
    const reservations = await query(sql, params);
    res.json(reservations);
  } catch (error) {
    console.error('Fetch reservations error:', error);
    res.status(500).json({ error: 'Unable to load reservations.' });
  }
});

async function getCustomerIdByNationalID(nationalID) {
  const rows = await query('SELECT customer_id FROM customer WHERE national_id = ? LIMIT 1', [nationalID]);
  return rows.length ? rows[0].customer_id : null;
}

async function getVehicleIdByPlateNumber(plateNumber) {
  const rows = await query('SELECT vehicle_id FROM vehicle WHERE plate_number = ? LIMIT 1', [plateNumber]);
  return rows.length ? rows[0].vehicle_id : null;
}

app.post('/api/reservations', requireAuth, async (req, res) => {
  const {
    CustomerNationalID,
    VehiclePlateNumber,
    ReservationDate,
    StartDate,
    EndDate,
    ReservationStatus,
    RentalDate,
    ReturnDate,
    RentalFee,
    RentalStatus,
  } = req.body;

  if (!CustomerNationalID || !VehiclePlateNumber || !ReservationDate || !StartDate || !EndDate) {
    return res.status(400).json({ error: 'Customer, vehicle, reservation date, start date and end date are required.' });
  }

  try {
    const customerId = await getCustomerIdByNationalID(CustomerNationalID);
    const vehicleId = await getVehicleIdByPlateNumber(VehiclePlateNumber);
    if (!customerId || !vehicleId) {
      return res.status(400).json({ error: 'Customer or vehicle could not be identified.' });
    }

    await query(
      'INSERT INTO reservationrental (customer_id, vehicle_id, reservation_date, start_date, end_date, reservation_status, rental_date, return_date, rental_fee, rental_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [customerId, vehicleId, ReservationDate, StartDate, EndDate, ReservationStatus, RentalDate, ReturnDate, RentalFee, RentalStatus],
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ error: 'Unable to create reservation.' });
  }
});

app.put('/api/reservations/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const {
    CustomerNationalID,
    VehiclePlateNumber,
    ReservationDate,
    StartDate,
    EndDate,
    ReservationStatus,
    RentalDate,
    ReturnDate,
    RentalFee,
    RentalStatus,
  } = req.body;

  try {
    const customerId = await getCustomerIdByNationalID(CustomerNationalID);
    const vehicleId = await getVehicleIdByPlateNumber(VehiclePlateNumber);
    if (!customerId || !vehicleId) {
      return res.status(400).json({ error: 'Customer or vehicle could not be identified.' });
    }

    await query(
      'UPDATE reservationrental SET customer_id = ?, vehicle_id = ?, reservation_date = ?, start_date = ?, end_date = ?, reservation_status = ?, rental_date = ?, return_date = ?, rental_fee = ?, rental_status = ? WHERE reservation_id = ?',
      [customerId, vehicleId, ReservationDate, StartDate, EndDate, ReservationStatus, RentalDate, ReturnDate, RentalFee, RentalStatus, id],
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Update reservation error:', error);
    res.status(500).json({ error: 'Unable to update reservation.' });
  }
});

app.delete('/api/reservations/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM reservationrental WHERE reservation_id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete reservation error:', error);
    res.status(500).json({ error: 'Unable to delete reservation.' });
  }
});

app.get('/api/report', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = reservationJoinSql;
  const params = [];
  if (search) {
    sql += ' WHERE r.reservation_date LIKE ? OR r.start_date LIKE ? OR r.end_date LIKE ? OR r.reservation_status LIKE ? OR r.rental_date LIKE ? OR r.return_date LIKE ? OR r.rental_fee LIKE ? OR r.rental_status LIKE ? OR c.full_name LIKE ? OR c.national_id LIKE ? OR v.plate_number LIKE ? OR v.brand LIKE ? OR v.model LIKE ?';
    const term = `%${search}%`;
    params.push(term, term, term, term, term, term, term, term, term, term, term, term, term);
  }
  sql += ' ORDER BY r.reservation_date DESC';

  try {
    const report = await query(sql, params);
    res.json(report);
  } catch (error) {
    console.error('Fetch report error:', error);
    res.status(500).json({ error: 'Unable to load report.' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

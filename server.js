const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/employeeDB')
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(err));

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  salary: { type: Number, required: true, min: 1 }
});

const Employee = mongoose.model('Employee', employeeSchema);

function isInvalid(data) {
  return !data.name || !data.department || data.salary == null || Number(data.salary) <= 0 || Number.isNaN(Number(data.salary));
}

app.post('/employees', async (req, res) => {
  try {
    if (isInvalid(req.body)) return res.status(400).json({ message: 'All fields are required and salary must be greater than 0' });
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/employees', async (req, res) => {
  const employees = await Employee.find();
  res.json(employees);
});

app.get('/employees/high-salary', async (req, res) => {
  const employees = await Employee.find({ salary: { $gt: 50000 } });
  res.json(employees);
});

app.get('/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
});

app.put('/employees/:id', async (req, res) => {
  try {
    if (isInvalid(req.body)) return res.status(400).json({ message: 'All fields are required and salary must be greater than 0' });
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(400).json({ message: 'Invalid input or id' });
  }
});

app.delete('/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
});

app.listen(5000, () => console.log('Server running on port 5000'));
